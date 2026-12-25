#!/bin/bash
# kids.sh <папка> "<кадры l через пробел-группы: 12,0 1,2>" [ширина] — листы героев шортс-каналов, процессы параллельно
O=$1; mkdir -p "$O"; for r in $2; do timeout 100 node render.mjs "$O" "$r" ${3:-1280} "sec&ep=${EP:-kids}" 2>&1 | grep -v useProgram | head -8 & done; wait
