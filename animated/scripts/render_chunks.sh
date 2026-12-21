#!/usr/bin/env bash
# usage: scripts/render_chunks.sh <Comp> <total_frames> <outdir> [chunk]   -> outdir/video.mp4 (no audio); skips done chunks
set -e
COMP=$1; TOTAL=$2; OUT=$3; CH=${4:-300}
export TEMP=/home/user/rtmp TMP=/home/user/rtmp
mkdir -p "$OUT"; : > "$OUT/list.txt"
for ((a=0; a<TOTAL; a+=CH)); do
  b=$((a+CH-1)); [ $b -ge $TOTAL ] && b=$((TOTAL-1))
  f="$OUT/c_$(printf %05d $a).mp4"
  if [ ! -s "$f" ]; then
    for try in 1 2 3; do
      npx remotion render src/index.ts $COMP "$f" --frames=$a-$b --codec h264 --crf 17 --concurrency=${CONC:-1} --gl=swangle --timeout=300000 \
        --browser-executable=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome --log=error && break
      echo "retry $a ($try)"; rm -f "$f"
    done
    [ -s "$f" ] || { echo "FAILED chunk $a"; exit 1; }
  fi
  echo "file '$(basename $f)'" >> "$OUT/list.txt"; echo "done $a-$b $(date +%T)"
done
ffmpeg -v error -y -f concat -safe 0 -i "$OUT/list.txt" -c copy "$OUT/video.mp4"
echo FINISHED
