#!/usr/bin/env bash
# 本地一键构建：与 .github/workflows/deploy.yml 的步骤一一对应。
#
# 为什么需要它：mdbook build 会清空 book/ 目录，而中文搜索索引与术语数据都是
# **构建后产物**；只跑 mdbook build 会得到一个没有索引、没有术语气泡的站点
# （前端会静默降级，但页面上会多出 404）。mdbook serve 同样不含这两步。
#
#   ./build.sh            并行构建十四本 → _site/（与线上一致的目录结构）
#   ./build.sh serve      构建后用 python 起静态服务器（默认 8000 端口）
set -euo pipefail
cd "$(dirname "$0")"

books=(robot numerical matrix deeplearning linux agent-systems distributed compilers algorithms embodied cpp-rust edge mlm arm-embed)

jobs="${BUILD_JOBS:-$(getconf _NPROCESSORS_ONLN 2>/dev/null || nproc 2>/dev/null || sysctl -n hw.ncpu 2>/dev/null || echo 4)}"
if [ "$jobs" -gt 6 ]; then jobs=6; fi
if [ "$jobs" -lt 1 ]; then jobs=1; fi

# 并行构建十四本书（兼容 macOS bash 3.2 与 Linux GNU bash）；任一本失败立即终止
printf '%s\n' "${books[@]}" | xargs -P "$jobs" -I {} bash -euo pipefail -c '
  book="$1"
  mdbook build "$book" >/dev/null
  s_out="$(node tools/build_search_js.mjs "$book" | tail -1)"
  g_out="$(python3 tools/build_glossary.py "$book" | tail -1)"
  printf "[%s] %s | %s\n" "$book" "$s_out" "$g_out"
' _ {}

rm -rf _site && mkdir -p _site
cp site-index.html _site/index.html
mkdir -p _site/shared/theme
cp -R shared/theme/. _site/shared/theme/
mkdir -p _site/shared
cp -R shared/fonts _site/shared/fonts
for book in "${books[@]}"; do cp -R "$book/book" "_site/$book"; done
python3 tools/optimize_site.py _site
python3 tools/optimize_assets.py _site
python3 tools/audit_site_assets.py _site
python3 tools/check_site_links.py _site
echo "构建完成：_site/（十四本 + 导览页）"

if [ "${1:-}" = "serve" ]; then
  echo "本地预览：http://127.0.0.1:8000/"
  cd _site && exec python3 -m http.server 8000 --bind 127.0.0.1
fi
