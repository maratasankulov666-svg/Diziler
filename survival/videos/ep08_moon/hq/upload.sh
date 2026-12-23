#!/bin/bash
# upload.sh en|it|ru — 1080p и версия для телефона в одну папку gofile, до 5 попыток, сверка md5
HS=(upload-eu-par upload upload-na-phx upload-ap-sgp upload-eu-par); L=$1; D="$(cd "$(dirname "$0")" && pwd)/out_$L"; G=; P=; U=
up(){ for a in 1 2 3 4 5; do
  if [ -n "$P" ]; then R=$(curl -sS -m 280 -H "Authorization: Bearer $G" -F folderId=$P -F file=@$1 https://${HS[$((a-1))]}.gofile.io/uploadfile)
  else R=$(curl -sS -m 280 -F file=@$1 https://${HS[$((a-1))]}.gofile.io/uploadfile); fi
  if echo "$R" | grep -q '"status":"ok"'; then
    read G2 P U M < <(echo "$R" | python3 -c "import json,sys;d=json.load(sys.stdin)['data'];print(d.get('guestToken') or '-',d['parentFolder'],d['downloadPage'],d['md5'])")
    [ -z "$G" ] && G=$G2; [ "$M" = "$(md5sum < $1 | cut -d' ' -f1)" ] && echo "ok $(basename $1) $U" && return 0; echo "md5 не совпал"; fi
  echo "попытка $a не удалась"; sleep $((a*4)); done; return 1; }
up $D/moon_hq_$L.mp4 && up $D/moon_hq_${L}_phone.mp4
