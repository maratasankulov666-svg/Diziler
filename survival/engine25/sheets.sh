#!/bin/bash
# sheets.sh имя "q1:фраза@.5,фраза@.9" "q2:…" — моменты касаний из разных частей на одном листе (по одному браузеру на часть, 3 сразу)
cd "$(dirname "$0")";S=/tmp/claude-0/s/196603641695/scratchpad/e;N=$1;shift;i=0;L=();[ -z "$N" ]&&exit 1
for a in "$@";do q=${a%%:*};T=$(node contact.mjs $q "${a#*:}")||exit 1;O=$S/${N}_$q;mkdir -p $O;find $O -name '*.jpg' -delete;(timeout 170 node render.mjs $O "$T" 640 "sec&ep=$q" 2>&1|grep -v useProgram|head -12)& L+=($O);i=$((i+1));[ $((i%3)) = 0 ]&&wait;done;wait
F=();for o in ${L[@]};do F+=($(ls $o/s*.jpg|sort));done;[ ${#F[@]} = 0 ]&&exit 1;T=$S/${N}_t;mkdir -p $T;find $T -name '*.jpg' -delete;i=0;for f in ${F[@]};do ln -sf $f $T/$(printf %03d $i).jpg;i=$((i+1));done
ffmpeg -v error -y -i $T/%03d.jpg -vf "tile=${C:-5}x$(((i+${C:-5}-1)/${C:-5})):padding=6,scale='min(2000,iw)':-1" -frames:v 1 -q:v 3 $S/$N.jpg;echo $S/$N.jpg $i
