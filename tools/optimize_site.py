#!/usr/bin/env python3
"""Static-site postprocess: image weight + native lazy loading.

Runs on _site/ only; source assets stay untouched.
"""
from __future__ import annotations

import os
import re
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

try:
    from PIL import Image
except Exception as exc:  # pragma: no cover
    print("optimize_site: Pillow unavailable, HTML attrs only:", exc)
    Image = None

ROOT = Path(sys.argv[1] if len(sys.argv) > 1 else "_site")
IMG_RE = re.compile(r"<img\b([^>]*)>", re.I)
ATTR_RE = re.compile(r"""([a-zA-Z_:][-a-zA-Z0-9_:.]*)\s*=\s*(?:"([^"]*)"|'([^']*)')""")


def attrs_of(raw: str) -> dict[str, str]:
    out = {}
    for m in ATTR_RE.finditer(raw):
        out[m.group(1).lower()] = m.group(2) if m.group(2) is not None else m.group(3)
    return out


def _optimize_one_image(path_str: str) -> tuple[int, int, int]:
    path = Path(path_str)
    size = path.stat().st_size
    try:
        with Image.open(path) as im:
            width, height = im.size
            if size < 150_000 and max(width, height) <= 1600:
                return 0, 0, 0
            if max(width, height) > 1600:
                im.thumbnail((1600, 1600), Image.Resampling.LANCZOS)
            out = path.with_name(path.name + ".opt")
            if path.suffix.lower() == ".png":
                im.save(out, "PNG", optimize=True)
            else:
                if im.mode not in ("RGB", "L"):
                    im = im.convert("RGB")
                im.save(out, "JPEG", quality=82, optimize=True, progressive=True)
            new_size = out.stat().st_size
            if new_size < size * 0.94:
                out.replace(path)
                return size, new_size, 1
            out.unlink()
            return size, size, 0
    except Exception as exc:
        print("optimize_site: skip", path, exc)
        return 0, 0, 0


def optimize_images() -> None:
    if Image is None:
        return
    candidates: list[str] = []
    for dirpath, _, filenames in os.walk(str(ROOT)):
        for fn in filenames:
            ext = os.path.splitext(fn)[1].lower()
            if ext in {".jpg", ".jpeg", ".png"}:
                full = os.path.join(dirpath, fn)
                if os.path.getsize(full) >= 120_000:
                    candidates.append(full)
    if not candidates:
        return
    before = after = changed = 0
    workers = min(os.cpu_count() or 1, 6)
    if len(candidates) >= 4 and workers > 1:
        with ProcessPoolExecutor(max_workers=workers) as ex:
            for b, a, c in ex.map(_optimize_one_image, candidates):
                before += b
                after += a
                changed += c
    else:
        for p in candidates:
            b, a, c = _optimize_one_image(p)
            before += b
            after += a
            changed += c
    if before:
        print(f"optimize_site: images {changed} changed, {before/1048576:.1f}M → {after/1048576:.1f}M")


def optimize_html() -> None:
    root_res = str(ROOT.resolve())
    root_prefix = root_res + os.sep
    dim_cache: dict[str, tuple[int, int] | None] = {}
    pages = 0

    for dirpath, _, filenames in os.walk(root_res):
        for fn in filenames:
            if not fn.endswith(".html"):
                continue
            html_path = Path(dirpath) / fn
            text = html_path.read_text(encoding="utf-8")
            if "<img" not in text and "<IMG" not in text:
                continue
            seen = 0

            def repl(match: re.Match[str]) -> str:
                nonlocal seen
                raw = match.group(1)
                attrs = attrs_of(raw)
                src = attrs.get("src", "")
                first = seen == 0
                seen += 1
                additions = []
                if first:
                    if "loading" not in attrs:
                        additions.append('loading="eager"')
                    if "fetchpriority" not in attrs:
                        additions.append('fetchpriority="high"')
                elif "loading" not in attrs:
                    additions.append('loading="lazy"')
                if "decoding" not in attrs:
                    additions.append('decoding="async"')
                if Image is not None and "width" not in attrs and "height" not in attrs:
                    if src and not src.startswith(("data:", "http:", "https:", "//")):
                        clean_src = src.split("#", 1)[0].split("?", 1)[0]
                        cand = os.path.normpath(os.path.join(dirpath, clean_src))
                        if cand.startswith(root_prefix):
                            if cand not in dim_cache:
                                if os.path.isfile(cand):
                                    try:
                                        with Image.open(cand) as im:
                                            dim_cache[cand] = (im.width, im.height)
                                    except Exception:
                                        dim_cache[cand] = None
                                else:
                                    dim_cache[cand] = None
                            dims = dim_cache[cand]
                            if dims:
                                additions.append(f'width="{dims[0]}" height="{dims[1]}"')
                if not additions:
                    return match.group(0)
                return "<img" + raw.rstrip() + " " + " ".join(additions) + ">"

            new = IMG_RE.sub(repl, text)
            if new != text:
                html_path.write_text(new, encoding="utf-8")
                pages += 1
    print(f"optimize_site: lazy/dimensions on {pages} pages")


if __name__ == "__main__":
    if not ROOT.is_dir():
        raise SystemExit(f"optimize_site: {ROOT} not found")
    optimize_images()
    optimize_html()
