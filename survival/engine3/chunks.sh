#!/bin/bash
# Рендер длинного ролика кусками по 10 с, 4 потока; прерванный запуск продолжается с готовых кусков.
# engine3/chunks.sh "<page?scene=…&lang=ru>" <папка кусков> <длительность, с> [fps] [потоков]
cd "$(dirname "$0")/.."; PG=$1; D=$2; DUR=$3; F=${4:-24}; J=${5:-4}; mkdir -p "$D"
one() { k=$1; o=$(printf "$D/c%03d.mp4" $k); [ -s "$o" ] && exit 0; a=$((k*10)); b=$(python3 -c "print(min($a+10,round($DUR*$F)/$F))"); node engine2/render.js "$PG" "$o.part.mp4" $F $a $b > "$o.log" 2>&1 && grep -q "^done" "$o.log" && ! grep -qE "ERR" "$o.log" && mv "$o.part.mp4" "$o" && rm -f "$o.log"; }
export -f one; export PG D DUR F
N=$(python3 -c "import math;print(math.ceil($DUR/10-1e-6))"); seq 0 $((N-1)) | xargs -P $J -I{} bash -c 'one {}'
echo "готово $(ls $D/c???.mp4 | wc -l) из $N"
