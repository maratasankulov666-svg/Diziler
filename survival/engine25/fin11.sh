#!/bin/bash
# fin11.sh <часть> <имя> <папка с e/> — кадры + звук → 1080p и 720p с правильной матрицей цвета (jpg = bt601 → видео bt709 с метками)
S=$3/e; cd "$(dirname "$0")"; T="-colorspace bt709 -color_primaries bt709 -color_trc bt709"
nice -n 8 ffmpeg -v error -y -framerate 25 -i $S/f_$1/%05d.jpg -i audio/mix_$1.wav -c:v libx264 -preset medium -crf 17 -vf "scale=in_range=pc:in_color_matrix=bt601:out_range=tv:out_color_matrix=bt709,format=yuv420p" -color_range tv $T -c:a aac -b:a 192k -shortest -movflags +faststart $S/$2_1080p.mp4
ffmpeg -v error -y -i $S/$2_1080p.mp4 -vf scale=-2:720 -c:v libx264 -crf 21 $T -c:a copy -movflags +faststart $S/$2_720p.mp4; ls -la $S/$2_*
