#!/bin/bash
# langs.sh <рабочая папка> ru es … → <папка>/tracks/ep10_<lang>.mp3 (голос уже записан rec.py в <папка>/<lang>)
W=$(realpath $1); shift; H=$(cd "$(dirname "$0")";pwd); mkdir -p $W/tracks $W/lm; cd $H; PY=$([ -x /opt/dizi-venv/bin/python ] && echo /opt/dizi-venv/bin/python || echo python3)
for l in "$@"; do
 TH=4 $PY build.py asr $W $l; $PY build.py join $W $l; cd $H/../../../engine25/audio
 for p in q1 q2 q3 q4 q5; do $PY mixlib.py $p $W/${l}_$p.wav $W/lm/${l}_$p.wav > $W/lm/$l$p.log 2>&1 || { echo ОШИБКА $l $p; tail -3 $W/lm/$l$p.log; }; done
 $PY - $W/lm $l <<'P'
import sys
d,l=sys.argv[1:];open(f'{d}/{l}.txt','w').write(''.join(f"file '{l}_{p}.wav'\noutpoint {t}\n" for p,t in(('q1',163.4),('q2',210.8),('q3',224.8),('q4',162.2),('q5',254.4))))
P
 ffmpeg -v error -y -f concat -safe 0 -i $W/lm/$l.txt -c:a libmp3lame -b:a 256k $W/tracks/ep10_$l.mp3; cd $H
 echo "$l дорожка $(ffprobe -v error -show_entries format=duration -of csv=p=0 $W/tracks/ep10_$l.mp3) (надо 1015.6)"; ffmpeg -hide_banner -i $W/tracks/ep10_$l.mp3 -af ebur128=peak=true -f null - 2>&1 | grep "I:\|Peak:" | tail -2
done; echo языки готовы
