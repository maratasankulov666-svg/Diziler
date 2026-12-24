#!/bin/bash
# полный рендер: 4 процесса, готовые кадры не пересчитываются → out/video.mp4
cd "$(dirname "$0")"; O=${1:-/tmp/claude-0/s/196603641695/scratchpad/e/full}; mkdir -p "$O" out
for r in 0-149 150-299 300-449 450-599; do node render.mjs "$O" $r 1920 & done; wait
[ "$(ls "$O"/*.jpg | wc -l)" = 600 ] || { echo "не все кадры"; exit 1; }
ffmpeg -v error -y -framerate 25 -i "$O/%05d.jpg" -i audio/mix.wav -c:v libx264 -preset medium -crf 16 -pix_fmt yuv420p -vf "scale=in_range=pc:out_range=tv,format=yuv420p" -color_range tv -c:a aac -b:a 192k -shortest -movflags +faststart out/video.mp4 && ls -la out
