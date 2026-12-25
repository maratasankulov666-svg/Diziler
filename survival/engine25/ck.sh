#!/bin/bash
# ck.sh u1 — собрать часть без картинки: планы со временем или первая ошибка + слишком далёкие хваты
cd "$(dirname "$0")"; if node events.mjs $1 > audio/ev_$1.json 2>/tmp/ck_$1; then python3 -c "
import json
for e in json.load(open('audio/ev_$1.json')):print(e['i'],e['a'],e['b'],e['ph'][:46])"; else grep -m4 "Error\|\.js:" /tmp/ck_$1 | cut -c1-300; fi
