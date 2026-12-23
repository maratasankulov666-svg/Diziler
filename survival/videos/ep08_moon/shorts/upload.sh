#!/bin/bash
# upload.sh — все три шортса в одну папку gofile (запасные серверы, сверка md5)
cd "$(dirname "$0")"; G=; P=
for f in ru/short_ru.mp4 en/short_en.mp4 it/short_it.mp4; do ok=; for h in upload-eu-par upload upload-na-phx upload-ap-sgp upload-eu-par; do
  if [ -n "$P" ]; then R=$(curl -sS -m 120 -H "Authorization: Bearer $G" -F folderId=$P -F file=@$f https://$h.gofile.io/uploadfile); else R=$(curl -sS -m 120 -F file=@$f https://$h.gofile.io/uploadfile); fi
  echo "$R" | grep -q '"status":"ok"' || { sleep 4; continue; }
  read G2 P U M < <(echo "$R" | python3 -c "import json,sys;d=json.load(sys.stdin)['data'];print(d.get('guestToken') or '-',d['parentFolder'],d['downloadPage'],d['md5'])"); [ -z "$G" ] && G=$G2
  [ "$M" = "$(md5sum < $f | cut -d' ' -f1)" ] && { echo "ok $f $U"; ok=1; break; }; done; [ -z "$ok" ] && echo "НЕ ЗАГРУЖЕН $f"; done
