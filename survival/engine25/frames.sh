#!/bin/bash
# frames.sh <часть p2> <кадров> [процессов=4] — кадры в фоне: scratchpad/e/f_<часть>; упавшие процессы не страшны: пропуски досчитываются новыми проходами
cd "$(dirname "$0")"; O=/tmp/claude-0/s/196603641695/scratchpad/e/f_$1; mkdir -p $O
n(){ find $O -name '[0-9]*.jpg' -size +0 | wc -l; }
for k in b c d e f; do [ $(n) -ge $2 ] && break
 for q in $(seq ${3:-4}); do LK=$k nice -n 12 node render.mjs $O 0-$(($2-1)) 1920 "ep=$1" 2>&1 | grep -v useProgram & done; wait; done; echo "$1 готово $(n)"
