#!/bin/bash
# chk12.sh w6 [имя листа] [доли .7] [номера планов] — события, имена звуков, столкновения, лист кадров; ошибка печатается одной строкой
cd "$(dirname "$0")"; p=$1; E1=$(node events.mjs $p 2>&1 >audio/ev_$p.json | grep -m1 "^Error"); [ -n "$E1" ] && { echo "$E1"; exit 1; }
python3 audio/names.py $p; node collide.mjs $p 2>&1 | grep -v "^ *at\|^$" | head -${L:-8} | cut -c1-170; T=$(node shots12.mjs $p ${3:-.7}); echo "планов $(echo $T | tr , '\n' | wc -l)"; [ -n "$4" ] && T=$(echo $T | cut -d, -f$4)
[ -n "$2" ] && NP=1 ./look.sh $2 "$T" 480 7 "ep=$p" 2>&1 | grep -v "useP\|кадр" | grep -m2 -i err
