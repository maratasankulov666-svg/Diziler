#!/bin/bash
# frames.sh <часть> <кадров> [процессов=3] — кадры в $SCR/e/f_<часть>; каждый процесс перезапускается, пока кадры не готовы; брошенный блок забирают через 3 минуты
cd "$(dirname "$0")"; O=${SCR:-/tmp/ep}/e/f_$1; mkdir -p $O; N=$2; rm -rf $O/.[a-z]*
n(){ find $O -name '[0-9]*.jpg' -size +0 | wc -l; }
w(){ while [ $(n) -lt $N ]; do nice -n 12 node render.mjs $O 0-$((N-1)) 1920 "ep=$1" 2>&1 | grep -v useProgram; sleep $((5+RANDOM%6)); done; }
for q in $(seq ${3:-3}); do w $1 & sleep 1; done; wait; echo "$1 готово $(n)"
