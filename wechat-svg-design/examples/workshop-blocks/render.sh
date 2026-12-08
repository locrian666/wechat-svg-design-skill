#!/bin/zsh
cd "$(dirname "$0")"; S=$PWD/../..   # 范例在 skill 的 examples/ 里；复制到新项目后改成 skill 的实际路径
node gen.mjs || exit 1
for n in hero 01 02 03 04 quiz end; do node $S/scripts/browser.mjs shot art/$n.html images/$n.jpg 750 $(cat art/$n.h) --scale 1.2 --quality 55 || exit 1; done
node $S/scripts/browser.mjs shot art/cover.html images/cover.png 900 383 --scale 1.5; node $S/scripts/browser.mjs shot art/square.html images/cover-square.png 500 500
node $S/scripts/build.mjs . --profile profile.json
