#!/bin/bash
# finish.sh ru|en|it — склейка кусков, звук ../<lang>/mix.wav, версия для телефона, проверка
set -e; L=$1; cd "$(dirname "$0")"; D=out_$L; O=$D/moon_hq_$L.mp4
ls $D/c???.mp4 | sed "s#$D/#file '#; s#\$#'#" > $D/list.txt
ffmpeg -loglevel error -y -f concat -safe 0 -i $D/list.txt -i ../$L/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -shortest -movflags +faststart $O
ffmpeg -loglevel error -y -i $O -vf scale=1280:-2 -c:v libx264 -preset fast -crf 26 -c:a aac -b:a 128k -movflags +faststart $D/moon_hq_${L}_phone.mp4
for f in $O $D/moon_hq_${L}_phone.mp4; do ls -la $f | awk '{print $5/1e6" МБ"}'; ffprobe -v error -count_packets -select_streams v -show_entries stream=nb_read_packets,width,height,r_frame_rate:format=duration -of csv=p=0 $f; done
