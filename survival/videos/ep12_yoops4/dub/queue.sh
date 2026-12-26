#!/bin/bash
# queue.sh <папка> — пишет языки по очереди (лимит Fish общий); язык начинается, когда появился его <язык>.txt
cd "$(dirname "$0")"; for l in ru es de it fr pt; do while [ ! -s $l.txt ]; do sleep 10; done; python3 rec.py $1 $l; done; python3 cta.py $1 en ru es de it fr pt; echo ВСЕ
