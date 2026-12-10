#!/usr/bin/env bash
# Перерендер последней трети (после фикса blurBG) тремя кусками параллельно и финальная склейка. Запуск из survival/.
set -e
D=videos/ep04_dark; PG="engine2/page.html?scene=$D/scene.js"
DUR=$(python3 -c "import json;print(json.load(open('$D/words.json'))['duration'])")
B=$(python3 -c "print(round(2*$DUR/3,2))")
C1=$(python3 -c "print(round($B+($DUR-$B)/3,2))"); C2=$(python3 -c "print(round($B+2*($DUR-$B)/3,2))")
node engine2/render.js "$PG" $D/part_c1.mp4 30 $B $C1 > $D/render_c1.log 2>&1 &
node engine2/render.js "$PG" $D/part_c2.mp4 30 $C1 $C2 > $D/render_c2.log 2>&1 &
node engine2/render.js "$PG" $D/part_c3.mp4 30 $C2 $DUR > $D/render_c3.log 2>&1 &
wait
printf "file 'part_a.mp4'\nfile 'part_b.mp4'\nfile 'part_c1.mp4'\nfile 'part_c2.mp4'\nfile 'part_c3.mp4'\n" > $D/parts.txt
(cd $D && ffmpeg -v error -y -f concat -safe 0 -i parts.txt -c copy video_noaudio.mp4)
ffmpeg -v error -y -i $D/video_noaudio.mp4 -i $D/mix.wav -c:v copy -c:a aac -b:a 192k -shortest $D/ep04.mp4
ffmpeg -v error -y -i $D/ep04.mp4 -vf scale=1280:720 -c:v libx264 -crf 27 -preset medium -c:a aac -b:a 128k $D/ep04_phone.mp4
echo BUILD_OK
