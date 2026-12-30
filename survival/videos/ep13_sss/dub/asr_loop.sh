#!/bin/bash
# asr_loop.sh <папка> — распознаёт записи языков по мере готовности (50 пачек на язык)
cd "$(dirname "$0")"; for l in ru it es de fr pt; do while [ $(ls $1/$l/??_0.wav 2>/dev/null | wc -l) -lt 50 ]; do sleep 10; done; TH=3 python3 build.py asr $1 $l > $1/asr_$l.log 2>&1; python3 build.py join $1 $l > $1/join_$l.log 2>&1; echo $l; done
