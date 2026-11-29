#!/usr/bin/env python3
"""Validate generated local hyperlinks and fragments across every book."""
from __future__ import annotations

import argparse
import bisect
import html
import json
import os
import re
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
from urllib.parse import unquote, urlsplit

COMMENT_OR_RAW_RE = re.compile(
    r'<!--.*?-->|<script\b(?:[^>"\']|"[^"]*"|\'[^\']*\')*>.*?</script\s*>|<style\b(?:[^>"\']|"[^"]*"|\'[^\']*\')*>.*?</style\s*>',
    re.I | re.S,
)
# Match only <a>, <area>, or any tag carrying an id= attribute (skips millions of KaTeX spans).
LINK_OR_ID_TAG_RE = re.compile(
    r'<((?:a|area)(?=[\s/>])(?:[^>"\']|"[^"]*"|\'[^\']*\')*|[a-zA-Z][^\s/>]*(?:[^>"\']|"[^"]*"|\'[^\']*\')*\bid\s*=(?:[^>"\']|"[^"]*"|\'[^\']*\')*)>',
    re.I | re.S,
)
ATTR_RE = re.compile(
    r'([a-zA-Z_:][-a-zA-Z0-9_:.]*)(?:\s*=\s*(?:"([^"]*)"|\'([^\']*)\'|([^\s"\'=<>`]+)))?'
)
NON_NEWLINE_RE = re.compile(r'[^\n]')


def _blank_preserving_lines(match: re.Match[str]) -> str:
    return NON_NEWLINE_RE.sub(' ', match.group(0))


def _parse_attrs(body: str) -> dict[str, str]:
    attrs: dict[str, str] = {}
    for m in ATTR_RE.finditer(body):
        k = m.group(1).lower()
        if k in attrs:
            continue
        val = m.group(2) if m.group(2) is not None else (m.group(3) if m.group(3) is not None else (m.group(4) or ''))
        attrs[k] = html.unescape(val)
    return attrs


def _scan_chunk(paths: list[str]) -> list[tuple[str, set[str], list[tuple[int, str]]]]:
    out: list[tuple[str, set[str], list[tuple[int, str]]]] = []
    for full in paths:
        text = Path(full).read_text(encoding='utf-8')
        cleaned = COMMENT_OR_RAW_RE.sub(_blank_preserving_lines, text)
        newlines: list[int] | None = None
        ids: set[str] = set()
        links: list[tuple[int, str]] = []

        for m in LINK_OR_ID_TAG_RE.finditer(cleaned):
            raw = m.group(1)
            parts = raw.split(None, 1)
            if len(parts) < 2:
                continue
            tag = parts[0].lower().rstrip('/')
            attrs = _parse_attrs(parts[1])
            if attrs.get('id'):
                ids.add(attrs['id'])
            if tag == 'a' and attrs.get('name'):
                ids.add(attrs['name'])
            if tag in ('a', 'area') and attrs.get('href'):
                if newlines is None:
                    newlines = [i for i, ch in enumerate(cleaned) if ch == '\n']
                line = bisect.bisect_left(newlines, m.start()) + 1
                links.append((line, attrs['href']))
        out.append((full, ids, links))
    return out


def audit(root, site_url='https://juanwang-buaa.github.io/tutorials/'):
    root_path = Path(root).resolve()
    root_str = str(root_path)
    root_prefix = root_str + os.sep
    site = urlsplit(site_url)
    site_netloc = site.netloc.lower()
    prefix = site.path.rstrip('/') + '/'
    prefix_bare = prefix.rstrip('/')

    existing_files: set[str] = set()
    existing_dirs: set[str] = set()
    html_paths: list[str] = []

    if root_path.is_dir():
        for dirpath, dirnames, filenames in os.walk(root_str):
            existing_dirs.add(dirpath)
            for dn in dirnames:
                existing_dirs.add(os.path.join(dirpath, dn))
            for fn in filenames:
                full = os.path.join(dirpath, fn)
                existing_files.add(full)
                if fn.endswith('.html'):
                    html_paths.append(full)
    html_paths.sort()

    pages_ids: dict[str, set[str]] = {}
    pages_links: list[tuple[str, list[tuple[int, str]]]] = []

    workers = min(os.cpu_count() or 1, 6)
    if len(html_paths) >= 64 and workers > 1:
        chunk_size = (len(html_paths) + workers - 1) // workers
        chunks = [html_paths[i:i + chunk_size] for i in range(0, len(html_paths), chunk_size)]
        with ProcessPoolExecutor(max_workers=workers) as ex:
            for chunk_res in ex.map(_scan_chunk, chunks):
                for full, ids, links in chunk_res:
                    pages_ids[full] = ids
                    pages_links.append((full, links))
    elif html_paths:
        for full, ids, links in _scan_chunk(html_paths):
            pages_ids[full] = ids
            pages_links.append((full, links))

    broken = []
    checked = 0
    for full, links in pages_links:
        page_dir = os.path.dirname(full)
        is_404 = os.path.basename(full) == '404.html'
        rel_page = os.path.relpath(full, root_str).replace(os.sep, '/')
        for line, href in links:
            url = urlsplit(href)
            if url.scheme or url.netloc:
                if url.scheme not in ('', 'http', 'https') or url.netloc.lower() != site_netloc:
                    continue
            url_path = unquote(url.path)
            if url_path.startswith('/'):
                if url_path == prefix_bare:
                    url_path += '/'
                if not url_path.startswith(prefix):
                    continue  # Outside this deployed project's route.
                target = os.path.normpath(os.path.join(root_str, url_path[len(prefix):]))
            else:
                # mdBook serves this page at the missing URL, whose depth is unknown.
                if is_404:
                    continue
                target = os.path.normpath(os.path.join(page_dir, url_path)) if url_path else full
            if target in existing_dirs:
                target = os.path.join(target, 'index.html')
            checked += 1
            reason = None
            if target != root_str and not target.startswith(root_prefix):
                reason = 'outside_site'
            elif target not in existing_files:
                reason = 'missing_file'
            else:
                fragment = unquote(url.fragment).split(':~:', 1)[0]
                if fragment and target in pages_ids and fragment not in pages_ids[target]:
                    reason = 'missing_anchor'
            if reason:
                broken.append({'page': rel_page, 'line': line,
                               'href': href, 'reason': reason})
    return {'pages': len(pages_ids), 'checked_links': checked, 'broken_links': broken}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('root', nargs='?', default='_site')
    parser.add_argument('--site-url', default='https://juanwang-buaa.github.io/tutorials/')
    args = parser.parse_args()
    result = audit(args.root, args.site_url)
    print(json.dumps(result, ensure_ascii=False))
    return int(not result['pages'] or bool(result['broken_links']))


if __name__ == '__main__':
    raise SystemExit(main())
