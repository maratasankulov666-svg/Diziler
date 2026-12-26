#!/bin/bash
# look_g.sh <папка> "<секунды через запятую>" [ширина=540] [колонок] — контрольный лист шортса Гоши (ep=gs1), 3 процесса
O=$1; D=$(cd "$(dirname "$0")";pwd); rm -rf "$O"; mkdir -p "$O"; IFS=, read -ra T <<< "$2"
for p in 0 1 2; do L=""; for((i=p;i<${#T[@]};i+=3)); do L+="${L:+,}${T[i]}"; done; [ -n "$L" ] && (timeout 170 node "$D/render.mjs" "$O" "$L" ${3:-540} "sec&ep=${EP:-gs1}" 2>&1 | grep -v useProgram | head -8) & done; wait
cd "$O"; i=0; for f in $(ls s*.jpg | sort); do printf -v n "q%03d.jpg" $i; ln -sf $f $n; i=$((i+1)); done; C=${4:-6}
ffmpeg -v error -y -i q%03d.jpg -vf "tile=${C}x$(( (i+C-1)/C )):padding=6,scale='min(2000,iw)':-1" -frames:v 1 -q:v 3 sheet.jpg
