#!/bin/bash
# redo11.sh <uN> <с-по кадры> — переснять диапазон кадров части (3 процесса) после правки плана
cd "$(dirname "$0")"; O=/tmp/claude-0/s/196603641695/scratchpad/e/f_$1; a=${2%-*}; b=${2#*-}
for i in $(seq $a $b); do rm -f $O/$(printf %05d $i).jpg; done; K=z$RANDOM
for q in 1 2 3; do LK=$K node render.mjs $O $2 1920 "ep=$1" 2>&1 | grep -v useProgram & done; wait
for i in $(seq $a $b); do [ -s $O/$(printf %05d $i).jpg ] || echo "нет $i"; done; find $O -maxdepth 1 -name ".$K*" -type d -empty -delete
