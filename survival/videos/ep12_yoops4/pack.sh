#!/bin/bash
# pack.sh — записи голоса full2/*.wav → ogg для git (wav в .gitignore)
cd "$(dirname "$0")/full2"; for f in ??_?.wav; do [ -s ${f%.wav}.ogg ] || ffmpeg -v error -y -i $f -c:a libvorbis -q:a 7 ${f%.wav}.ogg; done; du -ch *.ogg | tail -1
