#!/usr/bin/env bash
# Ждёт конца озвучки -> склейка (align) -> полная сборка. Из survival/: nohup bash videos/ep06_insects/pipeline.sh > videos/ep06_insects/pipeline.log 2>&1 &
D=videos/ep06_insects
until grep -q ALL_DONE $D/tts.log; do sleep 60; done
echo "TTS done $(date)"
(cd $D && /home/user/.venvs/qwen/bin/python align.py .96) || exit 1
echo "align done $(date)"
bash $D/run_all.sh && echo "ALL BUILT $(date)" || exit 1
cd videos/ep06_insects && bash upload.sh > link.txt && echo "UPLOADED $(cat link.txt)"
