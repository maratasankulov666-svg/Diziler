#!/bin/bash
# usage: stills.sh comp outprefix f1,f2,... [scale]
C=$1; P=$2; S=${4:-0.5}
for f in ${3//,/ }; do npx remotion still build $C ${P}_$f.png --frame $f --scale $S --timeout 600000 > /dev/null 2>${P}_err.txt || tail -5 ${P}_err.txt; done
