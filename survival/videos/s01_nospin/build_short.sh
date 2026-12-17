#!/usr/bin/env bash
# Сборка шортса (из survival/): звук -> вертикальный рендер -> сведение. Выход videos/s01_nospin/e0/short.mp4
set -e
D=videos/s01_nospin/e0; PG="engine2/page.html?scene=videos/s01_nospin/e0.js&vert=1"
node engine2/render.js "$PG" --sfx $D/sfx_events.json
/opt/dizi-venv/bin/python engine2/sound.py $D
node engine2/render.js "$PG" $D/video_noaudio.mp4 30
ffmpeg -v error -y -i $D/video_noaudio.mp4 -i $D/mix.wav -c:v libx264 -crf 19 -preset medium -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart $D/short.mp4
echo SHORT_OK
