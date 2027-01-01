#!/bin/bash
# tracks.sh <папка> <язык> <серия sss10> <буква> <папка эпизода> [частей=10] — дубляж → эффекты+музыка → <папка>/tracks/<язык>.wav (en = свой голос)
set -e; D=$1;l=$2;H=$(cd "$(dirname "$0")";pwd);A=$H/../../engine25/audio;N=${6:-10};mkdir -p $D/tracks
[ $l = en ] || python3 $H/dubs.py $D $l $3 $4 $5 $N > $D/$l.log; cd $A
for n in $(seq $N);do p=$4$n;v=$D/${l}_$p.wav;[ $l = en ] && v=$A/${p}_vo.wav;echo "$p $v $D/mix_${l}_$p.wav";done | xargs -L1 -P${NP:-2} sh -c 'python3 mixlib.py $0 $1 $2 >/dev/null'
python3 - $D $l $4 $N <<'P'
import wave,sys,re
D,l,x,n=sys.argv[1:];o=None
for i in range(1,int(n)+1):
    w=wave.open(f'{D}/mix_{l}_{x}{i}.wav');r=w.getframerate();b=w.getsampwidth()*w.getnchannels();N=round(float(re.search(r'END=([\d.]+)',open(f'../src/words_{x}{i}.js').read())[1])*25)*r//25
    if o is None:o=wave.open(f'{D}/all_{l}.wav','wb');o.setparams(w.getparams())
    d=w.readframes(N);o.writeframes(d+b'\0'*(N*b-len(d)))
o.close()
P
rm -f $D/mix_${l}_*.wav;ffmpeg -v error -y -i $D/all_$l.wav -af loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000 $D/tracks/$l.wav;rm $D/all_$l.wav;echo $l $(ffprobe -v error -show_entries format=duration -of csv=p=0 $D/tracks/$l.wav)
