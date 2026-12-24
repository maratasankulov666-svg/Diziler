#!/bin/bash
# join.sh 3 — склеить out/part1..3.mp4 со звуком → out/video.mp4 (без пересжатия картинки)
cd "$(dirname "$0")"; for i in $(seq $1); do echo "file 'part$i.mp4'"; done > out/list.txt
ffmpeg -v error -y -f concat -safe 0 -i out/list.txt -i audio/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart out/video.mp4 && ffprobe -v error -select_streams v -count_packets -show_entries stream=nb_read_packets -of csv=p=0 out/video.mp4
