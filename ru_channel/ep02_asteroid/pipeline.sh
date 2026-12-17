#!/usr/bin/env bash
# Ждёт конца озвучки -> добор пропусков -> align -> сборка -> gofile. Из survival/: nohup bash ru_channel/ep02_asteroid/pipeline.sh > ru_channel/ep02_asteroid/pipeline.log 2>&1 &
D=ru_channel/ep02_asteroid
until grep -q ALL_DONE $D/tts.log; do sleep 60; done
echo "TTS done $(date)"
(cd $D && for k in 1 2; do n=$(ls vo/p*.wav | wc -l); [ "$n" -ge 147 ] && break; echo "missing $((147-n)), retry"; python3 tts.py >> tts2.log 2>&1; done; ls vo/p*.wav | wc -l)
(cd $D && /opt/dizi-venv/bin/python align.py .913) || exit 1
echo "align done $(date)"
bash $D/run_all.sh && echo "ALL BUILT $(date)" || exit 1
bash $D/upload.sh > $D/link.txt && echo "UPLOADED $(cat $D/link.txt)"
