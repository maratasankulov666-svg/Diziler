#!/bin/bash
# rv.sh <часть> "<номер плана>[:доля/доля] …" — лист выбранных планов → /tmp/e25/rv_<часть>.jpg; с ошибкой раскадровки останавливается
export EE=/tmp/e25 LOG=3; r=$(./chk.sh $1); [ "$r" = ок ] || { echo "$r"; exit 1; }
L=""; for q in $2; do i=${q%%:*}; f=.5; [[ $q == *:* ]] && f=${q#*:}; L="$L,$(node mid.mjs $1 $f $i $((i+1)))"; done
NP=1 timeout 170 ./look.sh rv_$1 "${L#,}" 480 6 ep=$1 2>&1 | grep -i "err" | head -3
