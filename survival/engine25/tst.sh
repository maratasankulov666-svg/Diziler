#!/bin/bash
# tst.sh <ep> <кадров> <колонок> [ширина=640] — смотр кадров i+.5 → /tmp/e25/t_<ep>.jpg
cd "$(dirname "$0")";O=/tmp/e25/t_$1;rm -rf $O;mkdir -p $O;node render.mjs $O "$(seq -s, 0.5 1 $(($2-1)).5)" ${4:-640} "sec&ep=$1" 2>&1 | grep -i "error" | head -4;montage $(ls $O/s*.jpg | sort) -tile $3x -geometry +3+3 $O.jpg;ls $O/s*.jpg | wc -l
