#!/bin/bash
# queue.sh <папка> — после русского: призывы и остальные языки по очереди (лимит Fish общий)
cd "$(dirname "$0")"; while pgrep -f '[r]ec.py .* ru$' >/dev/null; do sleep 3; done
python3 cta.py $1 es de it fr pt; for l in es de it fr pt; do python3 rec.py $1 $l; done; echo ВСЕ
