#!/bin/bash
# lang.sh <папка> <язык> — голос по частям → звук серии (эффекты+музыка) → tracks/ep12_<язык>.mp3 и short_<язык>.mp3
set -e; D=$1; l=$2; H="$(cd "$(dirname "$0")";pwd)"; A=$H/../../../engine25/audio; mkdir -p $D/tracks; cd $A
echo w1 w2 w3 w4 w5 w6 w7 w8 w9 wa wb | xargs -n1 -P${NP:-3} sh -c 'python3 mixlib.py $2 $0/$1_$2.wav $0/mix_$1_$2.wav | cut -c1-200' $D $l
python3 - $D $l <<'P'
import wave,sys
D,l=sys.argv[1:];o=None
for p,n in zip('w1 w2 w3 w4 w5 w6 w7 w8 w9 wa wb'.split(),(2420,3454,3056,2529,3211,3513,3960,3297,3570,3098,3237)):
    w=wave.open(f'{D}/mix_{l}_{p}.wav');r=w.getframerate();b=w.getsampwidth()*w.getnchannels();N=n*r//25
    if o is None:o=wave.open(f'{D}/all_{l}.wav','wb');o.setparams(w.getparams())
    d=w.readframes(N);o.writeframes(d+b'\0'*(N*b-len(d)))
o.close()
P
rm -f $D/mix_${l}_w?.wav; ffmpeg -v error -y -i $D/all_$l.wav -af loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000 -c:a libmp3lame -b:a 256k $D/tracks/ep12_$l.mp3
D12=$D python3 mix_short12.py $l; ffmpeg -v error -y -i $D/short/$l.wav -c:a libmp3lame -b:a 256k $D/tracks/short_$l.mp3
ls -la $D/tracks/*_$l.mp3; ffprobe -v error -show_entries format=duration -of csv=p=0 $D/tracks/ep12_$l.mp3
