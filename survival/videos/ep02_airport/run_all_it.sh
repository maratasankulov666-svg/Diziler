#!/usr/bin/env bash
# Полная сборка ИТАЛЬЯНСКОЙ версии ep02 (Аэропорт) (после tts_it.py и align_it.py). Выход: it/ep02_it.mp4 и it/ep02_it_phone.mp4.
# Запуск из survival/: bash videos/ep02_airport/run_all_it.sh
set -e
D=videos/ep02_airport; O=$D/it; PG="engine2/page.html?scene=$D/scene.js&lang=it"
node engine2/render.js "$PG" --sfx $O/sfx_events.json
/opt/dizi-venv/bin/python engine2/sound.py $O
DUR=$(python3 -c "import json;print(json.load(open('$O/words.json'))['duration'])")
A=$(python3 -c "print(round($DUR/3,2))"); B=$(python3 -c "print(round(2*$DUR/3,2))")
node engine2/render.js "$PG" $O/part_a.mp4 30 0 $A > $O/render_a.log 2>&1 &
node engine2/render.js "$PG" $O/part_b.mp4 30 $A $B > $O/render_b.log 2>&1 &
node engine2/render.js "$PG" $O/part_c.mp4 30 $B $DUR > $O/render_c.log 2>&1 &
wait
printf "file 'part_a.mp4'\nfile 'part_b.mp4'\nfile 'part_c.mp4'\n" > $O/parts.txt
(cd $O && ffmpeg -v error -y -f concat -safe 0 -i parts.txt -c copy video_noaudio.mp4)
ffmpeg -v error -y -i $O/video_noaudio.mp4 -i $O/mix.wav -c:v copy -c:a aac -b:a 192k -shortest $O/ep02_it.mp4
ffmpeg -v error -y -i $O/ep02_it.mp4 -vf scale=1280:720 -c:v libx264 -crf 27 -preset medium -c:a aac -b:a 128k $O/ep02_it_phone.mp4
echo BUILD_OK
