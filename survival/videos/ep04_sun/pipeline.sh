#!/usr/bin/env bash
# Ждёт конца озвучки -> склейка (align) -> полная сборка. Запуск из survival/: nohup bash videos/ep04_sun/pipeline.sh > videos/ep04_sun/pipeline.log 2>&1 &
D=videos/ep04_sun
until grep -q ALL_DONE $D/tts.log; do sleep 60; done
echo "TTS done $(date)"
(cd $D && /opt/dizi-venv/bin/python align.py .96) || exit 1
echo "align done $(date)"
# рендер запускает куратор после приёмки раскадровки: bash $D/run_all.sh
