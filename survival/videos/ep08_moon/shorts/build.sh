#!/bin/bash
# build.sh ru|en|it — звук + вертикальный рендер кусками + сведение (после voice.sh)
cd "$(dirname "$0")/../../.."; L=$1; D=videos/ep08_moon/shorts/$L; PG="engine3/page.html?scene=videos/ep08_moon/shorts/scene.js&vert=1&lang=$L"
node engine2/render.js "$PG" --sfx $D/sfx_events.json && /opt/dizi-venv/bin/python engine2/sound.py $D || exit 1
DUR=$(python3 -c "import json;print(json.load(open('$D/words.json'))['duration'])"); engine3/chunks.sh "$PG" $PWD/$D/out $DUR 30 ${2:-4}
ls $D/out/c???.mp4 | sed "s#$D/out/#file '#; s#\$#'#" > $D/out/list.txt
ffmpeg -loglevel error -y -f concat -safe 0 -i $D/out/list.txt -i $D/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -shortest -movflags +faststart $D/short_$L.mp4
ffprobe -v error -count_packets -select_streams v -show_entries stream=nb_read_packets,width,height:format=duration,size -of csv=p=0 $D/short_$L.mp4
ffmpeg -hide_banner -i $D/short_$L.mp4 -af ebur128=peak=true -vn -f null - 2>&1 | tail -14 | grep -E "I:|Peak:"; echo SHORT_OK $L
