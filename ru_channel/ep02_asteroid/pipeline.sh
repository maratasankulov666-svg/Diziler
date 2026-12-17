#!/usr/bin/env bash
# Ждёт конца озвучки -> align -> сборка -> gofile. Из survival/: nohup bash ru_channel/ep02_asteroid/pipeline.sh > ru_channel/ep02_asteroid/pipeline.log 2>&1 &
D=ru_channel/ep02_asteroid
until grep -q ALL_DONE $D/tts.log; do sleep 60; done
echo "TTS done $(date)"
(cd $D && /opt/dizi-venv/bin/python align.py .913) || exit 1
echo "align done $(date)"
bash $D/run_all.sh && echo "ALL BUILT $(date)" || exit 1
bash $D/upload.sh > $D/link.txt && echo "UPLOADED $(cat $D/link.txt)"
