#!/bin/bash
# farm_home.sh <папка rn> — домашняя машина фермы: рендерит свои части (замок в общей корзине, имя в rn/bin) из снимков и забирает чужие, добавляя звук; запускать две копии: «render» и «fetch»
R=$1; H=$(cd "$(dirname "$0")";pwd); B=https://filebin.net/$(cat $R/bin); M=$2
ls_(){ r=$(curl -s -m 60 -A curl -H 'Accept: application/json' $B); python3 -c "import json,sys,base64;[print(f['filename'],base64.b64decode(f.get('md5','')).hex()) for f in json.loads(sys.argv[1])['files'] or []]" "$r" 2>/dev/null; }
while [ ! -f $R/stop_$M ]; do L=$(ls_) || { sleep 20; continue; }
if [ $M = render ]; then p=$(cat $R/cur 2>/dev/null); [ -n "$p" ] && grep -qx $p $R/done && p=
 [ -z "$p" ] && for q in $(cat $H/farm_queue.txt); do grep -q "^$q\.\(lock\|mp4\) " <<<"$L" || grep -qx $q $R/done || { p=$q; break; }; done; [ -z "$p" ] && { sleep 60; continue; }
 if [ "$(cat $R/cur 2>/dev/null)" != $p ]; then { echo home; head -c 90 /dev/urandom | base64; } > $R/lock; curl -s -m 60 -o /dev/null --data-binary @$R/lock $B/$p.lock; sleep 6; curl -sL -m 60 -A curl $B/$p.lock | cmp -s - $R/lock || { sleep 5; continue; }; echo $p > $R/cur; fi
 (cd $R/snap_$p; N=$(node -e "import('./src/words_$p.js').then(m=>console.log(Math.round(m.END*25)))"); SCR=$R bash frames.sh $p $N 2; bash fin11.sh $p yoops14_$p $R) > $R/$p.log 2>&1; [ -s $R/e/yoops14_${p}_720p.mp4 ] && { echo $p >> $R/done; rm -rf $R/e/f_$p; }
else while read f m; do p=${f%.mp4}; [ "$f" = "$p" ] && continue; grep -qx $p $H/farm_queue.txt && ! grep -qx $p $R/done || continue
  curl -sL -m 900 -A curl -o $R/in_$p.mp4 $B/$f; [ "$(md5sum < $R/in_$p.mp4 | cut -d' ' -f1)" = "$m" ] || { echo "$p md5 не сошёлся"; continue; }
  ffmpeg -v error -y -i $R/in_$p.mp4 -i $R/snap_$p/audio/mix_$p.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart $R/e/yoops14_${p}_1080p.mp4 </dev/null && nice -n 8 ffmpeg -v error -y -i $R/e/yoops14_${p}_1080p.mp4 -vf scale=-2:720 -c:v libx264 -crf 21 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a copy -movflags +faststart $R/e/yoops14_${p}_720p.mp4 </dev/null && { echo $p >> $R/done; rm $R/in_$p.mp4; curl -s -m 30 -X DELETE -o /dev/null $B/$f; echo "$p принято $(date +%H:%M)"; }; done <<<"$L"; sleep 60; fi; done
