#!/bin/zsh
# 一键：生成 → 渲染全部块 → build（不含删除命令）。sh render.sh 出月历版（本目录）；sh render.sh v2 出孔版号外版（孔版号外/）
cd "$(dirname "$0")"; S=$PWD/../..
node gen.mjs $1 || exit 1
[ "$1" = "v2" ] && cd 孔版号外
for n in $(cat order.txt); do node $S/scripts/browser.mjs shot art/$n.html images/$n.jpg 750 $(cat art/$n.h) --scale 1.2 --quality 55 || exit 1; done
node $S/scripts/browser.mjs shot art/cover.html images/cover.png 900 383 --scale 1.5
node $S/scripts/browser.mjs shot art/square.html images/cover-square.png 500 500 --scale 1.5
node $S/scripts/build.mjs . --profile profile.json
