#!/bin/bash
# frames.sh <часть p2> <кадров> [процессов] — только кадры, в фоне с низким приоритетом: scratchpad/e/f_<часть>
cd "$(dirname "$0")"; O=/tmp/claude-0/s/196603641695/scratchpad/e/f_$1; mkdir -p $O
for q in $(seq ${3:-4}); do nice -n 12 node render.mjs $O ${4:-0-$(($2-1))} 1920 "ep=$1" 2>&1 | grep -v useProgram & done; wait; echo "$1 готово $(ls $O | grep -c '^[0-9]')"
