#!/bin/bash
# queue.sh <папка> — пишет языки по очереди (лимит Fish общий); язык начинается, когда появился его <язык>.txt
cd "$(dirname "$0")"; for l in ru it es de fr pt; do while [ ! -s $l.txt ]; do sleep 5; done; python3 rec.py $1 $l; done; echo ВСЕ
