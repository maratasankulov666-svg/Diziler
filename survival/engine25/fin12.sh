#!/bin/bash
# fin12.sh — склейка частей серии: $SCR/e/yoops4_{part1,w2…wb}_1080p.mp4 → yoops4_full_1080p.mp4 и 720p, громкость −14 LUFS
cd $SCR/e; rm -f l.txt; for p in part1 w2 w3 w4 w5 w6 w7 w8 w9 wa wb; do [ -s yoops4_${p}_1080p.mp4 ] || { echo "нет $p"; exit 1; }; echo "file 'yoops4_${p}_1080p.mp4'" >> l.txt; done
T="-colorspace bt709 -color_primaries bt709 -color_trc bt709"
ffmpeg -v error -y -f concat -safe 0 -i l.txt -c:v copy -af "loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000" -c:a aac -b:a 192k -movflags +faststart yoops4_full_1080p.mp4
ffmpeg -v error -y -i yoops4_full_1080p.mp4 -vf scale=-2:720 -c:v libx264 -crf 23 $T -c:a copy -movflags +faststart yoops4_full_720p.mp4; ls -la yoops4_full_*
