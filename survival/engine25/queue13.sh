#!/bin/bash
# queue13.sh <папка> — по очереди собирает части из файла <папка>/queue (по строке на часть), ждёт новых; stop = конец
S=$1; D=$(cd "$(dirname "$0")";pwd); i=1
while :; do p=$(sed -n ${i}p $S/queue); [ "$p" = stop ] && exit; [ -z "$p" ] && { sleep 10; continue; }
[ -f $S/e/yoops13_${p}_720p.mp4 ] || bash $D/part.sh $p $S ${NP:-2} > $S/part_$p.log 2>&1; i=$((i+1)); done
