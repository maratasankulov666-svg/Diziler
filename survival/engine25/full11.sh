#!/bin/bash
# full11.sh [процессов=3: четыре не помещаются в 16 ГБ] — все кадры серии 11: части u1…u5 подряд (число кадров — из words_uN.js)
cd "$(dirname "$0")"
for p in u1 u2 u3 u4 u5; do n=$(python3 -c "
import re;print(int(float(re.search(r'END=([\d.]+)',open('src/words_$p.js').read())[1])*25))"); echo "$(date +%T) $p $n"; ./frames.sh $p $n ${1:-3}; done; echo ВСЁ
