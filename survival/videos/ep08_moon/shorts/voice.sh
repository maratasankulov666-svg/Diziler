#!/bin/bash
# voice.sh ru|en|it — озвучка и слова (код из ../tts.py, ../parse.py)
export PYTHONPATH=/home/user/Diziler/tools:$(cd ..;pwd); P=/opt/dizi-venv/bin/python
for L in "$@"; do $P -u ../tts.py $L && $P align.py $L; done
