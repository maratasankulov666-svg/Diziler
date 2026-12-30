#!/bin/bash
# lang.sh <папка> <язык> — голос по частям → звук серии (эффекты+музыка) → tracks/ep13_<язык>.mp3
set -e; D=$1; l=$2; H="$(cd "$(dirname "$0")";pwd)"; A=$H/../../../engine25/audio; mkdir -p $D/tracks; cd $A
echo x1 x2 x3 x4 x5 x6 x7 x8 x9 | xargs -n1 -P${NP:-3} sh -c 'python3 mixlib.py $2 $0/$1_$2.wav $0/mix_$1_$2.wav | cut -c1-200' $D $l
python3 - $D $l <<'P'
import wave,sys
D,l=sys.argv[1:];o=None
for p,n in zip('x1 x2 x3 x4 x5 x6 x7 x8 x9'.split(),(1077,2654,2875,4697,2442,4701,4150,3634,2431)):
    w=wave.open(f'{D}/mix_{l}_{p}.wav');r=w.getframerate();b=w.getsampwidth()*w.getnchannels();N=n*r//25
    if o is None:o=wave.open(f'{D}/all_{l}.wav','wb');o.setparams(w.getparams())
    d=w.readframes(N);o.writeframes(d+b'\0'*(N*b-len(d)))
o.close()
P
rm -f $D/mix_${l}_x?.wav; ffmpeg -v error -y -i $D/all_$l.wav -af loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000 $D/all_${l}_n.wav; ffmpeg -v error -y -i $D/all_${l}_n.wav -c:a libmp3lame -b:a 256k $D/tracks/ep13_$l.mp3
ls -la $D/tracks/*_$l.mp3; ffprobe -v error -show_entries format=duration -of csv=p=0 $D/tracks/ep13_$l.mp3
