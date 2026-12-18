#!/usr/bin/env bash
# Загрузка ИТАЛЬЯНСКОЙ ep06 (1080p + телефон) в одну папку gofile.io. Запуск из папки эпизода, файлы в it/.
set -e
for i in 1 2 3 4 5; do S=$(curl -s https://api.gofile.io/servers | python3 -c "import json,sys;d=json.load(sys.stdin)['data'];print((d['servers'] or d['serversAllZone'])[0]['name'])" 2>/dev/null) && [ -n "$S" ] && break; sleep 10; done
R=$(curl -s -F file=@it/ep06_it.mp4 https://$S.gofile.io/uploadFile); echo "$R" > it/gofile.json
TOK=$(echo "$R" | python3 -c "import json,sys;print(json.load(sys.stdin)['data']['guestToken'])")
FID=$(echo "$R" | python3 -c "import json,sys;print(json.load(sys.stdin)['data']['parentFolder'])")
curl -s -H "Authorization: Bearer $TOK" -F folderId=$FID -F file=@it/ep06_it_phone.mp4 https://$S.gofile.io/uploadFile > it/gofile2.json
echo "$R" | python3 -c "import json,sys;print(json.load(sys.stdin)['data']['downloadPage'])"
