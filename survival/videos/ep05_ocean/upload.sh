#!/usr/bin/env bash
# Загрузка ep05 (1080p + телефон) в одну папку gofile.io. Запуск из папки эпизода.
set -e
S=$(curl -s https://api.gofile.io/servers | python3 -c "import json,sys;print(json.load(sys.stdin)['data']['servers'][0]['name'])")
R=$(curl -s -F file=@ep05.mp4 https://$S.gofile.io/uploadFile); echo "$R" > gofile.json
TOK=$(echo "$R" | python3 -c "import json,sys;print(json.load(sys.stdin)['data']['guestToken'])")
FID=$(echo "$R" | python3 -c "import json,sys;print(json.load(sys.stdin)['data']['parentFolder'])")
curl -s -H "Authorization: Bearer $TOK" -F folderId=$FID -F file=@ep05_phone.mp4 https://$S.gofile.io/uploadFile > gofile2.json
echo "$R" | python3 -c "import json,sys;print(json.load(sys.stdin)['data']['downloadPage'])"
