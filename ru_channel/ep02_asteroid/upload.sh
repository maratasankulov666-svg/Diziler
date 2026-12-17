#!/usr/bin/env bash
# gofile: 1080p + 720p в одну папку, печатает ссылку
cd "$(dirname "$0")"
S=$(curl -s https://api.gofile.io/servers | python3 -c "import json,sys;d=json.load(sys.stdin)['data'];s=d.get('servers') or d.get('serversAllZone');print(s[0]['name'])")
R=$(curl -s -F file=@asteroid_ru.mp4 https://$S.gofile.io/uploadFile)
TOK=$(echo "$R" | python3 -c "import json,sys;print(json.load(sys.stdin)['data']['guestToken'])"); FOL=$(echo "$R" | python3 -c "import json,sys;print(json.load(sys.stdin)['data']['parentFolder'])")
curl -s -H "Authorization: Bearer $TOK" -F folderId=$FOL -F file=@asteroid_ru_phone.mp4 https://$S.gofile.io/uploadFile > /dev/null
echo "$R" | python3 -c "import json,sys;print(json.load(sys.stdin)['data']['downloadPage'])"
