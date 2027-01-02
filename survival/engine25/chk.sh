#!/bin/bash
# chk.sh <часть> — первая ошибка раскадровки одной строкой, иначе «ок» и таблица планов
node mid.mjs $1 .6 > /tmp/e25/chk_$1 2>&1 && { node ev.mjs $1; } || { grep -m1 "^Error\|^[A-Za-z]*Error" /tmp/e25/chk_$1; grep -m1 "ep[12][0-9]_$1.js:" /tmp/e25/chk_$1; }
