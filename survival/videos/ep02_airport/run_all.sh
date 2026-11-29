#!/usr/bin/env bash
# Полная сборка ep02 (после озвучки и align.py): SFX-события -> звук -> рендер 3 частями параллельно -> склейка -> сведение.
# Запуск из survival/: bash videos/ep02_airport/run_all.sh
set -e
D=videos/ep02_airport; PG="engine2/page.html?scene=$D/scene.js"
node engine2/render.js "$PG" --sfx $D/sfx_events.json
/opt/dizi-venv/bin/python engine2/sound.py $D
DUR=$(python3 -c "import json;print(json.load(open('$D/words.json'))['duration'])")
A=$(python3 -c "print(round($DUR/3,2))"); B=$(python3 -c "print(round(2*$DUR/3,2))")
node engine2/render.js "$PG" $D/part_a.mp4 30 0 $A > $D/render_a.log 2>&1 &
node engine2/render.js "$PG" $D/part_b.mp4 30 $A $B > $D/render_b.log 2>&1 &
node engine2/render.js "$PG" $D/part_c.mp4 30 $B $DUR > $D/render_c.log 2>&1 &
wait
printf "file 'part_a.mp4'\nfile 'part_b.mp4'\nfile 'part_c.mp4'\n" > $D/parts.txt
(cd $D && ffmpeg -v error -y -f concat -safe 0 -i parts.txt -c copy video_noaudio.mp4)
ffmpeg -v error -y -i $D/video_noaudio.mp4 -i $D/mix.wav -c:v copy -c:a aac -b:a 192k -shortest $D/ep02.mp4
ffmpeg -v error -y -i $D/ep02.mp4 -vf scale=1280:720 -c:v libx264 -crf 27 -preset medium -c:a aac -b:a 128k $D/ep02_phone.mp4
echo BUILD_OK
