#!/usr/bin/env bash
# Перерендер первой трети и финальная склейка (после правки part1).
set -e
D=videos/ep04_sun; PG="engine2/page.html?scene=$D/scene.js"
node engine2/render.js "$PG" $D/part_a.mp4 30 0 391.08 > $D/render_a.log 2>&1
printf "file 'part_a.mp4'\nfile 'part_b.mp4'\nfile 'part_c.mp4'\n" > $D/parts.txt
(cd $D && ffmpeg -v error -y -f concat -safe 0 -i parts.txt -c copy video_noaudio.mp4)
ffmpeg -v error -y -i $D/video_noaudio.mp4 -i $D/mix.wav -c:v copy -c:a aac -b:a 192k -shortest $D/ep04.mp4
ffmpeg -v error -y -i $D/ep04.mp4 -vf scale=1280:720 -c:v libx264 -crf 27 -preset medium -c:a aac -b:a 128k $D/ep04_phone.mp4
echo BUILD_OK
