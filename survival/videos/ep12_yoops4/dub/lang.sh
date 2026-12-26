#!/bin/bash
# lang.sh <папка> <язык> — голос по частям → звук серии (эффекты+музыка) → tracks/ep11_<язык>.mp3 и short_<язык>.mp3
set -e; D=$1; l=$2; H="$(cd "$(dirname "$0")";pwd)"; A=$H/../../../engine25/audio; mkdir -p $D/tracks; cd $A
for p in u1 u2 u3 u4 u5; do python3 mixlib.py $p $D/${l}_$p.wav $D/mix_${l}_$p.wav | cut -c1-200; done
python3 - $D $l <<'P'
import wave,sys
D,l=sys.argv[1:];o=None
for p,n in zip(('u1','u2','u3','u4','u5'),(2562,3167,3610,2941,4657)):
    w=wave.open(f'{D}/mix_{l}_{p}.wav');r=w.getframerate();b=w.getsampwidth()*w.getnchannels();N=n*r//25
    if o is None:o=wave.open(f'{D}/all_{l}.wav','wb');o.setparams(w.getparams())
    d=w.readframes(N);o.writeframes(d+b'\0'*(N*b-len(d)))
o.close()
P
rm -f $D/mix_${l}_u?.wav; ffmpeg -v error -y -i $D/all_$l.wav -c:a libmp3lame -b:a 256k $D/tracks/ep11_$l.mp3
D11=$D python3 mix_short11.py $l; ffmpeg -v error -y -i $D/short/$l.wav -c:a libmp3lame -b:a 256k $D/tracks/short_$l.mp3
ls -la $D/tracks/*_$l.mp3; ffprobe -v error -show_entries format=duration -of csv=p=0 $D/tracks/ep11_$l.mp3
