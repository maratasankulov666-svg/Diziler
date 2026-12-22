#!/usr/bin/env bash
# Сборка одного языка (из survival/): bash videos/ep08_moon/build.sh ru|en|it   (words.json и voice.wav уже есть: align.py <lang>)
set -e
L=$1; D=videos/ep08_moon/$L; PG="engine2/page.html?scene=videos/ep08_moon/scene.js&lang=$L"
node engine2/render.js "$PG" --sfx $D/sfx_events.json; /opt/dizi-venv/bin/python engine2/sound.py $D
DUR=$(python3 -c "import json;print(json.load(open('$D/words.json'))['duration'])"); N=4; pids=()
for k in $(seq 0 $((N-1))); do A=$(python3 -c "print(round(round($DUR*30/$N)*$k/30,4))"); B=$(python3 -c "print(round(round($DUR*30/$N)*($k+1)/30,4) if $k<$N-1 else $DUR)"); node engine2/render.js "$PG" $D/part_$k.mp4 30 $A $B > $D/render_$k.log 2>&1 & pids+=($!); done
for p in "${pids[@]}"; do wait $p; done
for k in $(seq 0 $((N-1))); do echo "file 'part_$k.mp4'"; done > $D/parts.txt
(cd $D && ffmpeg -v error -y -f concat -safe 0 -i parts.txt -c copy video_noaudio.mp4)
ffmpeg -v error -y -i $D/video_noaudio.mp4 -i $D/mix.wav -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart $D/moon_$L.mp4
ffmpeg -v error -y -i $D/moon_$L.mp4 -vf scale=1280:720 -c:v libx264 -crf 27 -preset fast -c:a aac -b:a 128k -movflags +faststart $D/moon_${L}_phone.mp4
echo BUILD_OK $L
