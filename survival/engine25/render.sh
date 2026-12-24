#!/bin/bash
# render.sh [папка кадров] [часть/всего] [доп. параметры, напр. ws=1]
# 4 процесса; готовые кадры не пересчитываются. Весь ролик → out/video.mp4; часть (1/3) → out/part1.mp4 без звука
cd "$(dirname "$0")"; O=${1:-/tmp/claude-0/s/196603641695/scratchpad/e/full}; P=${2:-1/1}; X=$3; N=${FRAMES:-600}
i=${P%/*}; n=${P#*/}; a=$(( (i-1)*N/n )); b=$(( i*N/n-1 )); mkdir -p "$O" out; rmdir "$O"/.b* 2>/dev/null; T0=$(date +%s)
for q in 1 2 3 4; do node render.mjs "$O" $a-$b 1920 "$X" 2>&1 | grep -v useProgram & done; wait
c=$(find "$O" -name '[0-9]*.jpg' | wc -l); [ $c = $((b-a+1)) ] || { echo "не все кадры: $c"; exit 1; }
echo "часть $P: $c кадров за $(( $(date +%s)-T0 )) с"
V="-c:v libx264 -preset medium -pix_fmt yuv420p -vf scale=in_range=pc:out_range=tv,format=yuv420p -color_range tv"
if [ $n = 1 ]; then ffmpeg -v error -y -framerate 25 -i "$O/%05d.jpg" -i ${AUD:-audio/mix.wav} $V -crf 16 -c:a aac -b:a 192k -shortest -movflags +faststart ${OUT:-out/video.mp4}
else ffmpeg -v error -y -framerate 25 -start_number $a -i "$O/%05d.jpg" $V -crf 13 out/part$i.mp4; fi; ls -la out
