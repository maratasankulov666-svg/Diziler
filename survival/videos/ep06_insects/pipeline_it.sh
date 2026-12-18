#!/usr/bin/env bash
# Итальянская версия: ждёт конца озвучки -> склейка -> главы -> сборка -> загрузка. Из survival/:
# nohup bash videos/ep06_insects/pipeline_it.sh > videos/ep06_insects/pipeline_it.log 2>&1 &
D=videos/ep06_insects
until grep -q ALL_DONE $D/tts_it.log; do sleep 60; done
echo "TTS done $(date)"
(cd $D && /opt/dizi-venv/bin/python align_it.py 1.0) || exit 1
(cd $D && python3 chapters_it.py) && echo "align done $(date)"
bash $D/run_all_it.sh && echo "ALL BUILT $(date)" || exit 1
cd $D && bash upload_it.sh > it/link.txt && echo "UPLOADED $(cat it/link.txt)"
