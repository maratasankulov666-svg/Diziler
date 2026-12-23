#!/usr/bin/env bash
# Полный ролик: 3 процесса по 300 кадров → out/dance15/{dance15_1080p60,dance15_phone}.mp4
set -e; cd "$(dirname "$0")"; O=../out/dance15; mkdir -p $O
for i in 0 1 2; do node frames.mjs $O/f $((i*300))-$((i*300+299)) 1 > $O/log$i.txt 2>&1 & done; wait
[ "$(ls $O/f/*.jpg | wc -l)" = 900 ] || { echo "не все кадры"; tail -3 $O/log*.txt; exit 1; }
ffmpeg -v error -y -framerate 60 -i $O/f/f%04d.jpg -i mix.wav -c:v libx264 -preset medium -crf 16 -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -vf "scale=out_color_matrix=bt709:out_range=tv" -c:a aac -b:a 256k -shortest -movflags +faststart $O/dance15_1080p60.mp4
ffmpeg -v error -y -i $O/dance15_1080p60.mp4 -vf scale=720:-2 -c:v libx264 -preset medium -crf 21 -c:a copy -movflags +faststart $O/dance15_phone.mp4
ls -la $O/*.mp4; echo ГОТОВО
