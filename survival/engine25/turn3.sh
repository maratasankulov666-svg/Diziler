#!/bin/bash
# turn3.sh — проверка семьи на перещёлкивания при полном обороте (≈35 с): список худших кадров, герой, угол
S=/tmp/claude-0/s/697618036904/scratchpad/e; cd "$(dirname "$0")"; mkdir -p $S/turn; rm -rf $S/turn/*.jpg $S/turn/.turn*
for i in 1 2 3 4; do LK=turn node render.mjs $S/turn 701-879 960 "ep=fam" 2>&1 | grep -v "useProgram\|кадр" & done; wait; python3 pop3.py $S/turn
