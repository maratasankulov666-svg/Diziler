#!/usr/bin/env bash
# ep04: ждёт конца озвучки -> переозвучка абзацев, изменённых после старта (77–84, 94, 97) -> align -> полная сборка.
# Запуск из survival/: nohup bash videos/ep04_dark/pipeline.sh > videos/ep04_dark/pipeline.log 2>&1 &
D=videos/ep04_dark; PY=/home/user/.venvs/qwen/bin/python
until grep -q ALL_DONE $D/tts.log; do sleep 60; done
echo "TTS done $(date)"
if [ ! -f $D/fix_done ]; then
  (cd $D && for i in 077 078 079 080 081 082 083 084 094 097; do rm -f vo/p$i.wav vo/seg/p${i}_*; done
   NARR=C $PY tts.py 77 85 && NARR=C $PY tts.py 94 95 && NARR=C $PY tts.py 97 98) > $D/tts_fix.log 2>&1 && touch $D/fix_done
fi
echo "fix done $(date)"
until [ -f $D/scene_ready ]; do sleep 60; done
(cd $D && /opt/dizi-venv/bin/python align.py .96) || exit 1
echo "align done $(date)"
bash $D/run_all.sh && echo "PIPE_OK $(date)"
