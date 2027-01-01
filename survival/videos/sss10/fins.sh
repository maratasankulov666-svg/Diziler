#!/bin/bash
# fins.sh <рендер с e/yoops14_<буква>N_*.mp4> <дубляж> <буква> <ИМЯ> [частей=10] → <дубляж>/out: ИТАЛЬЯНСКОЕ видео 1080p/720p (картинка без пересжатия), mp3 дорожки, субтитры IT
set -e; H=$(cd "$(dirname "$0")";pwd); N=${5:-10}; python3 $H/syncs.py $1 $2 $3 $N; R=$1/e; D=$2; O=$D/out; mkdir -p $O
for q in 1080p 720p; do rm -f $D/l_$q.txt; for n in $(seq $N); do f=$R/yoops14_$3${n}_$q.mp4; [ -s $f ] || { echo "нет $f"; exit 1; }; ffmpeg -v error -y -i $f -map 0:v -c copy -an $D/v_${n}_$q.mp4; echo "file 'v_${n}_$q.mp4'" >> $D/l_$q.txt; done
ffmpeg -v error -y -f concat -safe 0 -i $D/l_$q.txt -i $D/tracks/it.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -map_metadata -1 -metadata:s:a:0 language=ita -movflags +faststart $O/$4_ITALIANO_$q.mp4; rm -f $D/v_*_$q.mp4; done
for l in en ru es de fr pt; do ffmpeg -v error -y -i $D/tracks/$l.wav -c:a libmp3lame -b:a 256k $O/$4_audio_${l^^}.mp3; done
python3 $H/srts.py $D/it_sync.json $O/$4_sottotitoli_IT.srt; ls -la $O
for f in $O/*.mp4 $O/*.mp3; do echo "$(basename $f) $(ffprobe -v error -show_entries format=duration -of csv=p=0 $f)"; done
