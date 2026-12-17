#!/usr/bin/env bash
# Загрузка файлов в одну папку gofile (без регистрации): bash upload.sh f1.mp4 f2.mp4 ... -> ссылка
set -e
S=$(curl -s https://api.gofile.io/servers | python3 -c "import json,sys;print(json.load(sys.stdin)['data']['servers'][0]['name'])")
R=$(curl -s -F file=@"$1" https://$S.gofile.io/uploadFile)
TOK=$(echo "$R" | python3 -c "import json,sys;print(json.load(sys.stdin)['data'].get('guestToken',''))")
FOL=$(echo "$R" | python3 -c "import json,sys;print(json.load(sys.stdin)['data']['parentFolder'])")
URL=$(echo "$R" | python3 -c "import json,sys;print(json.load(sys.stdin)['data']['downloadPage'])")
shift
for f in "$@"; do curl -s -H "Authorization: Bearer $TOK" -F folderId=$FOL -F file=@"$f" https://$S.gofile.io/uploadFile > /dev/null; done
echo "$URL"
