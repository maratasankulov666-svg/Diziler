#!/bin/bash
# langs.sh ru es … → scratch/tracks/ep09_<lang>.mp3
S=/tmp/claude-0/s/196603641695/scratchpad; D=/home/user/Diziler/survival; mkdir -p $S/tracks $S/lm
for l in "$@"; do
 cd $D/videos/ep09_grandpa/dub; until [ $(ls $S/dub/$l/*_0.wav 2>/dev/null | wc -l) -ge 91 ]; do sleep 15; done; sleep 5
 nice -n 13 python3 build.py asr $S/dub $l; python3 build.py join $S/dub $l
 cd $D/engine25/audio; export SFX=$S/sfx
 VO=$S/dub/${l}_m1.wav OUT=$S/lm/${l}_m1.wav nice -n 8 python3 mix_m2.py >/dev/null || echo ОШИБКА $l m1
 for p in p2 p3 p4 p5; do nice -n 8 python3 mixlib.py $p $S/dub/${l}_$p.wav $S/lm/${l}_$p.wav > $S/lm/$l$p.log 2>&1 || echo ОШИБКА $l $p; done
 python3 - $S/lm $l <<'P'
import sys,os
d,l=sys.argv[1:];open(f'{d}/{l}.txt','w').write(''.join(f"file '{l}_{p}.wav'\noutpoint {t}\n" for p,t in(('m1',61.6),('p2',226.8),('p3',262.75),('p4',303.5),('p5',207.5))))
P
 ffmpeg -v error -y -f concat -safe 0 -i $S/lm/$l.txt -c:a libmp3lame -b:a 256k $S/tracks/ep09_$l.mp3
 echo "$l дорожка $(ffprobe -v error -show_entries format=duration -of csv=p=0 $S/tracks/ep09_$l.mp3)"; ffmpeg -hide_banner -i $S/tracks/ep09_$l.mp3 -af ebur128=peak=true -f null - 2>&1 | grep "I:\|Peak:" | tail -2
done; echo языки готовы
