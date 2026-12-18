#!/usr/bin/env bash
# ИТАЛЬЯНСКАЯ версия серии 1 и шортса (после tts_it.py e0/e1). Запуск из survival/: bash videos/s01_nospin/build_it.sh
# Выход: e1/it/s01e01_it.mp4, e1/it/s01e01_it_phone.mp4, e0/it/short_it.mp4
set -e
S=videos/s01_nospin; PY=/opt/dizi-venv/bin/python
(cd $S && $PY align_it.py e1 1.0 "6,10,14,24,29" .55 && $PY align_it.py e0 1.05 "" .35)
# шортс
D=$S/e0/it; PG="engine2/page.html?scene=$S/e0.js&vert=1&lang=it"
node engine2/render.js "$PG" --sfx $D/sfx_events.json
$PY engine2/sound.py $D
node engine2/render.js "$PG" $D/video_noaudio.mp4 30 > $D/render.log 2>&1
ffmpeg -v error -y -i $D/video_noaudio.mp4 -i $D/mix.wav -c:v libx264 -crf 19 -preset medium -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart $D/short_it.mp4
# серия 1
D=$S/e1/it; PG="engine2/page.html?scene=$S/e1.js&lang=it"
node engine2/render.js "$PG" --sfx $D/sfx_events.json
$PY engine2/sound.py $D
DUR=$(python3 -c "import json;print(json.load(open('$D/words.json'))['duration'])")
A=$(python3 -c "print(round($DUR/3,2))"); B=$(python3 -c "print(round(2*$DUR/3,2))")
node engine2/render.js "$PG" $D/part_a.mp4 30 0 $A > $D/render_a.log 2>&1 &
node engine2/render.js "$PG" $D/part_b.mp4 30 $A $B > $D/render_b.log 2>&1 &
node engine2/render.js "$PG" $D/part_c.mp4 30 $B $DUR > $D/render_c.log 2>&1 &
wait
printf "file 'part_a.mp4'\nfile 'part_b.mp4'\nfile 'part_c.mp4'\n" > $D/parts.txt
(cd $D && ffmpeg -v error -y -f concat -safe 0 -i parts.txt -c copy video_noaudio.mp4)
ffmpeg -v error -y -i $D/video_noaudio.mp4 -i $D/mix.wav -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart $D/s01e01_it.mp4
ffmpeg -v error -y -i $D/s01e01_it.mp4 -vf scale=1280:720 -c:v libx264 -crf 27 -preset medium -c:a aac -b:a 128k -movflags +faststart $D/s01e01_it_phone.mp4
echo BUILD_OK
