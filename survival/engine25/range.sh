#!/bin/bash
# range.sh q5 3300 4319 — отрендерить кадры a..b части на другой машине и отдать куском: печатает «ЧАСТЬ a b ССЫЛКА MD5»
cd "$(dirname "$0")"; [ -d node_modules/three ] || npm ci --no-audit --no-fund >/dev/null 2>&1; O=$PWD/out/fr_$1_$2; mkdir -p $O; N=$(($3-$2+1)); T=$(date +%s)
n(){ find $O -name '[0-9]*.jpg' -size +0 | wc -l; }
for k in b c d e; do [ $(n) -ge $N ] && break; for q in 1 2 3 4; do LK=$k node render.mjs $O $2-$3 1920 "ep=$1" 2>&1 | grep -v useProgram & done; wait; done
[ $(n) = $N ] || { echo "НЕ ВСЕ КАДРЫ: $(n) из $N"; exit 1; }; echo "$N кадров за $(($(date +%s)-T)) с"
F=out/$1_$2.mp4; ffmpeg -v error -y -framerate 25 -start_number $2 -i $O/%05d.jpg -c:v libx264 -preset fast -crf 11 -vf scale=in_range=pc:out_range=tv,format=yuv420p -color_range tv $F && echo "ЧАСТЬ $2 $3 $(./send_part.sh $F)"
