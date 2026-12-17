#!/usr/bin/env bash
# Полная сборка RU ep01 (после align.py): SFX-события -> звук -> рендер 3 частями -> склейка -> сведение -16 LUFS -> версия для телефона.
# Запуск из survival/: bash ru_channel/ep02_asteroid/run_all.sh
set -e
D=ru_channel/ep02_asteroid; PG="engine2/page.html?scene=$D/scene.js"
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
ffmpeg -v error -y -i $D/mix.wav -af loudnorm=I=-16:TP=-1.5 -ar 48000 $D/mix16.wav
ffmpeg -v error -y -i $D/video_noaudio.mp4 -i $D/mix16.wav -c:v copy -c:a aac -b:a 192k -shortest $D/asteroid_ru.mp4
ffmpeg -v error -y -i $D/asteroid_ru.mp4 -vf scale=1280:720 -c:v libx264 -crf 27 -preset medium -c:a aac -b:a 128k $D/asteroid_ru_phone.mp4
echo BUILD_OK
