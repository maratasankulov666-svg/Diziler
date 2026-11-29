#!/usr/bin/env bash
# Полная сборка ep01v2: SFX-события -> звук -> рендер -> сведение. Запуск из survival/.
set -e
D=videos/ep01v2
node engine2/render.js "engine2/page.html?scene=$D/scene.js" --sfx $D/sfx_events.json
/opt/dizi-venv/bin/python engine2/sound.py $D
node engine2/render.js "engine2/page.html?scene=$D/scene.js" $D/video_noaudio.mp4 30
ffmpeg -v error -y -i $D/video_noaudio.mp4 -i $D/mix.wav -c:v copy -c:a aac -b:a 192k -shortest $D/ep01v2.mp4
ffmpeg -v error -y -i $D/ep01v2.mp4 -vf scale=1280:720 -c:v libx264 -crf 27 -preset medium -c:a aac -b:a 128k $D/ep01v2_phone.mp4
echo BUILD_OK
