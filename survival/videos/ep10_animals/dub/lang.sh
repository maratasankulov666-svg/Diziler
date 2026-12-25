#!/bin/bash
# lang.sh es ссылка md5 — принять дорожку, сделать тизер, проверить
S=/tmp/claude-0/s/196603641695/scratchpad; l=$1; R=/home/user/Diziler/survival; [ -n "$2" ] && { $R/engine25/get_part.sh $2 $3 $S/${l}_in || exit 1; mkdir -p $S/${l}_x; tar xf $S/${l}_in/*.tar -C $S/${l}_x --no-same-owner; }
X=$S/${l}_x; find $X -name "${l}_q*.flac" -exec cp {} $S/dub10/ \; ; cp $(find $X -name $l.txt) $R/videos/ep10_animals/dub/$l.txt; mkdir -p $S/tr10; cp $(find $X -name ep10_$l.mp3) $S/tr10/
ls $S/dub10/${l}_q*.flac | wc -l; wc -l < $R/videos/ep10_animals/dub/$l.txt; ffprobe -v error -show_entries format=duration -of csv=p=0 $S/tr10/ep10_$l.mp3
python3 $S/cta10.py $l; cd $R/engine25/audio; python3 mix_short10.py $l | tail -1; ffmpeg -v error -y -i $S/short10/$l.wav -c:a libmp3lame -b:a 256k $S/tr10/short_$l.mp3
timeout 80 /opt/dizi-venv/bin/python $S/asr.py $S/short10/$l.wav $l 2>&1 | grep -vi warn
