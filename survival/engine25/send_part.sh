#!/bin/bash
# отдать кусок другой сессии: send_part.sh out/part2.mp4 → «ССЫЛКА MD5» (temp.sh, если лежит — filebin; без регистрации, несколько дней)
f=$1; m=$(md5sum "$f" | cut -d' ' -f1); u=$(curl -s --max-time 300 -F file=@"$f" https://temp.sh/upload)
case "$u" in https://*) echo "$u $m"; exit;; esac
for k in 1 2 3 4 5; do u=https://filebin.net/p$(date +%s)$RANDOM/$(basename "$f"); [ "$(curl -s --max-time 500 -o /dev/null -w '%{http_code}' --data-binary @"$f" $u)" = 201 ] && { echo "$u $m"; exit; }; sleep 5; done; echo "НЕ ОТПРАВЛЕНО"; exit 1
