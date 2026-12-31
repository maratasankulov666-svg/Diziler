#!/bin/bash
# short13.sh — рендер тизера эп.13 1080×1920, 1416 кадра, 3 процесса с перезапуском → $SCR/e/f_sh13
cd "$(dirname "$0")"; O=$SCR/e/f_sh13; N=1416; mkdir -p $O; rm -rf $O/.[a-z]*
n(){ find $O -name '[0-9]*.jpg' -size +0 | wc -l; }
w(){ while [ $(n) -lt $N ]; do nice -n 12 node render.mjs $O 0-$((N-1)) 1080 "ep=sh13" 2>&1 | grep -v useProgram; sleep $((5+RANDOM%6)); done; }
for q in $(seq ${NP:-3}); do w & sleep 1; done; wait; echo "готово $(n)"
