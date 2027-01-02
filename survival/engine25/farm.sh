#!/bin/bash
# farm.sh <корзина filebin> <имя машины> — рендер-ферма: берёт свободную часть из farm_queue.txt (замок <часть>.lock в корзине), рендерит 2 процессами,
# кладёт немое видео <часть>.mp4 в ту же корзину. Новую часть не берёт после MAXMIN=75 минут (печатает «ЕЩЁ ЕСТЬ»), в конце печатает «ОЧЕРЕДЬ ПУСТА».
cd "$(dirname "$0")"; B=https://filebin.net/$1; ID=$2; T0=$(date +%s); O=${OUT:-$PWD/out/farm}; mkdir -p $O; [ -d node_modules/three ] || npm i --no-audit --no-fund >/dev/null 2>&1; [ -d node_modules/three ] || { echo "НЕТ three"; exit 1; }
ls_(){ for k in 1 2 3 4 5 6; do r=$(curl -s -m 60 -A curl -H 'Accept: application/json' $B) && python3 -c "import json,sys;[print(f['filename'],f.get('md5','')) for f in json.loads(sys.argv[1])['files'] or []]" "$r" 2>/dev/null && return 0; sleep $((k*10)); done; return 1; }
put(){ for k in 1 2 3 4 5 6; do [ "$(curl -s -m 900 -o /dev/null -w '%{http_code}' --data-binary @$1 $B/$2)" = 201 ] && return 0; sleep $((k*10)); done; return 1; }
while :; do [ $(($(date +%s)-T0)) -gt $((${MAXMIN:-75}*60)) ] && { echo "ЕЩЁ ЕСТЬ: запусти снова"; exit 0; }
 L=$(ls_) || { echo "КОРЗИНА НЕДОСТУПНА"; exit 1; }; p=; for q in $(cat farm_queue.txt); do grep -q "^$q\.\(lock\|mp4\) " <<<"$L" || { p=$q; break; }; done
 # своя недоделанная часть (машина перезапускалась) — раньше новых
 [ -f $O/cur ] && { c=$(cat $O/cur); grep -q "^$c\.mp4 " <<<"$L" || p=$c; }
 [ -z "$p" ] && { echo "ОЧЕРЕДЬ ПУСТА"; exit 0; }
 if [ "$(cat $O/cur 2>/dev/null)" != $p ]; then { echo "$ID"; head -c 90 /dev/urandom | base64; } > $O/lock; put $O/lock $p.lock || continue; sleep 6; curl -sL -m 60 -A curl $B/$p.lock | cmp -s - $O/lock || { sleep 5; continue; }; echo $p > $O/cur; fi
 N=$(node -e "import('./src/words_$p.js').then(m=>console.log(Math.round(m.END*25)))"); t=$(date +%s); mkdir -p $O/e; SCR=$O bash frames.sh $p $N 2 > $O/$p.log 2>&1
 nice -n 8 ffmpeg -v error -y -framerate 25 -i $O/e/f_$p/%05d.jpg -frames:v $N -c:v libx264 -preset medium -crf 17 -vf "scale=in_range=pc:in_color_matrix=bt601:out_range=tv:out_color_matrix=bt709,format=yuv420p" -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 -movflags +faststart $O/$p.mp4
 n=$(ffprobe -v error -count_packets -select_streams v -show_entries stream=nb_read_packets -of csv=p=0 $O/$p.mp4); [ "$n" = $N ] || { echo "$p: кадров $n из $N, повтор"; rm -rf $O/e/f_$p; continue; }
 put $O/$p.mp4 $p.mp4 || { echo "$p НЕ ОТПРАВЛЕНО"; exit 1; }; echo "$p готово: $N кадров за $((($(date +%s)-t)/60)) мин"; rm -rf $O/e/f_$p $O/$p.mp4 $O/cur; done
