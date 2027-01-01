#!/bin/bash
# look.sh <имя> "<секунды через запятую>" [ширина] [колонок] [доп] — контрольный лист, 3 процесса
O=${EE:-${TMPDIR:-/tmp}/e25}/$1; D=$(cd "$(dirname "$0")";pwd); rm -rf "$O"; mkdir -p "$O"
IFS=, read -ra T <<< "$2"; NP=${NP:-2}; for((p=0;p<NP;p++)); do L=""; for((i=p;i<${#T[@]};i+=NP)); do L+="${L:+,}${T[i]}"; done; [ -n "$L" ] && (timeout 400 node "$D/render.mjs" "$O" "$L" ${3:-960} "sec&$5" 2>&1 | grep -v useProgram | sed -n "1,${LOG:-12}p") & done; wait
cd "$O"; i=0; for f in $(ls s*.jpg | sort); do printf -v n "q%03d.jpg" $i; ln -sf $f $n; i=$((i+1)); done
[ -n "$NOMONT" ] || ffmpeg -v error -y -i q%03d.jpg -vf "tile=${4:-3}x$(( (i+${4:-3}-1)/${4:-3} )):padding=6,scale='min(2000,iw)':-1" -frames:v 1 -q:v 3 ../$1.jpg
