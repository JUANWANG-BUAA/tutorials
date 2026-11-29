#!/usr/bin/env python3
"""Check generated runtime references without assuming a deployment prefix."""
from __future__ import annotations

import html
import json
import os
import re
import sys
from collections import Counter
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
from urllib.parse import unquote, urlsplit

PREFS_NAME_RE = re.compile(r'prefs-config-[0-9a-f]+\.js')
COMMENT_OR_RAW_RE = re.compile(
    r'<!--.*?-->|(<script\b(?:[^>"\']|"[^"]*"|\'[^\']*\')*>).*?</script\s*>|<style\b(?:[^>"\']|"[^"]*"|\'[^\']*\')*>.*?</style\s*>',
    re.I | re.S,
)
# Match head markers, script/img/link tags, or any tag carrying id / data-scene / data-worker / data-glossary.
RELEVANT_TAG_RE = re.compile(
    r'<(/?head\b[^>]*|(?:script|img|link)\b(?:[^>"\']|"[^"]*"|\'[^\']*\')*|[a-zA-Z][^\s/>]*(?:[^>"\']|"[^"]*"|\'[^\']*\')*\b(?:id|data-scene|data-worker|data-glossary)\s*=(?:[^>"\']|"[^"]*"|\'[^\']*\')*)>',
    re.I | re.S,
)
ATTR_RE = re.compile(
    r'([a-zA-Z_:][-a-zA-Z0-9_:.]*)(?:\s*=\s*(?:"([^"]*)"|\'([^\']*)\'|([^\s"\'=<>`]+)))?'
)
CSS_URL_RE = re.compile(r'''url\(\s*(['"]?)([^)'"\s]+)\1\s*\)''')


def _parse_attrs(body: str) -> dict[str, str]:
    attrs: dict[str, str] = {}
    for m in ATTR_RE.finditer(body):
        k = m.group(1).lower()
        if k in attrs:
            continue
        val = m.group(2) if m.group(2) is not None else (m.group(3) if m.group(3) is not None else (m.group(4) or ''))
        attrs[k] = html.unescape(val)
    return attrs


def _scan_html_chunk(args: tuple[list[tuple[str, str]], str, frozenset[str]]) -> tuple[list, list, list]:
    items, root_str, existing_files = args
    missing, duplicate, invalid_prepaint = [], [], []
    for full_str, rel_str in items:
        text = Path(full_str).read_text(encoding='utf-8')
        # Keep opening <script ...> tag, strip comment / script body / style block
        cleaned = COMMENT_OR_RAW_RE.sub(lambda m: m.group(1) or '', text)
        in_head = False
        preferences: list[bool] = []
        ids: list[str] = []
        page_dir = os.path.dirname(full_str)

        for m in RELEVANT_TAG_RE.finditer(cleaned):
            raw = m.group(1)
            if not raw:
                continue
            if raw[0] == '/':
                if raw[1:5].lower() == 'head':
                    in_head = False
                continue
            parts = raw.split(None, 1)
            tag = parts[0].lower().rstrip('/')
            if tag == 'head':
                in_head = True
                continue
            if len(parts) < 2:
                continue
            attrs = _parse_attrs(parts[1])
            if tag == 'script':
                src = attrs.get('src', '')
                if src and PREFS_NAME_RE.fullmatch(os.path.basename(urlsplit(src).path)):
                    preferences.append(
                        in_head
                        and 'async' not in attrs
                        and 'defer' not in attrs
                        and attrs.get('type', '').lower() != 'module'
                    )
            if attrs.get('id'):
                ids.append(attrs['id'])

            references: list[str] = []
            if tag in ('script', 'img') and attrs.get('src'):
                references.append(attrs['src'])
            if tag == 'link' and attrs.get('rel') in ('stylesheet', 'preload', 'icon', 'shortcut icon'):
                references.append(attrs.get('href', ''))
            for key in ('data-scene', 'data-worker', 'data-glossary'):
                val = attrs.get(key)
                if val and val != '1':
                    references.append(val)
            for value in references:
                parsed = urlsplit(value)
                if parsed.scheme or parsed.netloc or not parsed.path:
                    continue
                target = os.path.normpath(os.path.join(page_dir, unquote(parsed.path)))
                if target not in existing_files:
                    missing.append([rel_str, value])

        if preferences != [True]:
            invalid_prepaint.append(rel_str)
        name = os.path.basename(full_str)
        if name not in ('print.html', 'toc.html'):
            duplicate.extend([rel_str, key, n] for key, n in Counter(ids).items() if n > 1)
    return missing, duplicate, invalid_prepaint


def audit(root):
    root = Path(root).resolve()
    root_str = str(root)
    existing_set: set[str] = set()
    html_items: list[tuple[str, str]] = []
    css_paths: list[Path] = []

    if root.is_dir():
        for dirpath, _, filenames in os.walk(root_str):
            for fn in filenames:
                full = os.path.join(dirpath, fn)
                existing_set.add(full)
                if fn.endswith('.html'):
                    html_items.append((full, os.path.relpath(full, root_str).replace(os.sep, '/')))
                elif fn.endswith('.css'):
                    css_paths.append(Path(full))

    existing_files = frozenset(existing_set)
    missing, duplicate, invalid_prepaint = [], [], []

    workers = min(os.cpu_count() or 1, 6)
    if len(html_items) >= 64 and workers > 1:
        chunk_size = (len(html_items) + workers - 1) // workers
        chunks = [
            (html_items[i:i + chunk_size], root_str, existing_files)
            for i in range(0, len(html_items), chunk_size)
        ]
        with ProcessPoolExecutor(max_workers=workers) as ex:
            for m, d, inv in ex.map(_scan_html_chunk, chunks):
                missing.extend(m)
                duplicate.extend(d)
                invalid_prepaint.extend(inv)
    elif html_items:
        m, d, inv = _scan_html_chunk((html_items, root_str, existing_files))
        missing.extend(m)
        duplicate.extend(d)
        invalid_prepaint.extend(inv)

    for path in css_paths:
        css_dir = str(path.parent)
        rel_css = os.path.relpath(str(path), root_str).replace(os.sep, '/')
        for _, value in CSS_URL_RE.findall(path.read_text(encoding='utf-8')):
            parsed = urlsplit(value)
            if parsed.scheme or parsed.netloc or not parsed.path:
                continue
            target = os.path.normpath(os.path.join(css_dir, unquote(parsed.path)))
            if target not in existing_files:
                missing.append([rel_css, value])

    result = {
        'pages': len(html_items),
        'missing_runtime_assets': missing,
        'duplicate_ids': duplicate,
        'invalid_prepaint_preferences': invalid_prepaint,
    }
    print(json.dumps(result, ensure_ascii=False))
    return bool(not html_items or missing or duplicate or invalid_prepaint)


if __name__ == '__main__':
    raise SystemExit(audit(Path(sys.argv[1] if len(sys.argv) > 1 else '_site')))
