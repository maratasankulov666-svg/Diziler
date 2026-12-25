#!/bin/bash
# отдать кусок другой сессии: send_part.sh out/part2.mp4 → «ССЫЛКА MD5» (temp.sh; если лежит — gofile, тогда ссылка вида URL#ключ)
f=$1; m=$(md5sum "$f" | cut -d' ' -f1); u=$(curl -s --max-time 300 -F file=@"$f" https://temp.sh/upload)
case "$u" in https://*) echo "$u $m"; exit;; esac
for k in 1 2 3 4 5 6; do r=$(curl -s --max-time 500 -F file=@"$f" https://store$((RANDOM%10+1)).gofile.io/contents/uploadfile); u=$(python3 -I - "$r" "$m" <<'P'
import sys,json,urllib.parse as U
try:
    d=json.loads(sys.argv[1])['data'];assert d['md5']==sys.argv[2];print(f"https://{d['servers'][0]}.gofile.io/download/web/{d['id']}/{U.quote(d['name'])}#{d['guestToken']}")
except Exception:pass
P
); [ -n "$u" ] && { echo "$u $m"; exit; }; sleep 5; done; echo "НЕ ОТПРАВЛЕНО"; exit 1
