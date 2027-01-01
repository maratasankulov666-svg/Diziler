#!/bin/bash
# lk.sh <часть> <с плана> <по план> [доля .5] [имя] — лист кадров одной командой (1 процесс)
export EE=/tmp/e25 LOG=3; T=$(node mid.mjs $1 ${4:-.5} $2 $3); NP=1 timeout 115 ./look.sh ${5:-$1_$2} "$T" 480 6 "ep=$1" 2>&1 | grep -i "ERR" | head -5; ls /tmp/e25/${5:-$1_$2}/s*.jpg | wc -l
