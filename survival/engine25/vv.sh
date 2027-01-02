#!/bin/bash
# vv.sh <часть> [доля .6] — все планы части листами по 12 → /tmp/e25/vv_<часть>_K.jpg
r=$(./chk.sh $1); [ "$r" = ок ] || { echo "$r"; exit 1; }
N=$(node mid.mjs $1 .5 | tail -1 | tr ',' '\n' | wc -l); k=0
for((a=0;a<N;a+=12));do L=""; for((i=a;i<a+12&&i<N;i++));do L+="$i:${2:-.6} "; done; for t in 1 2 3;do ./rv.sh $1 "$L"; n=$(ls /tmp/e25/rv_$1/s*.jpg 2>/dev/null|wc -l); m=$(echo $L|wc -w); [ $n -ge $m ] && break; echo "повтор $a ($n/$m)"; done; cp /tmp/e25/rv_$1.jpg /tmp/e25/vv_$1_$k.jpg; k=$((k+1)); done; echo листов $k планов $N
