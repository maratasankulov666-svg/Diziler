#!/bin/bash
# отдать кусок другой сессии: send_part.sh out/part2.mp4 → строка «СЕРВЕР ID ИМЯ ТОКЕН MD5» (gofile, без регистрации)
# забрать: get_part.sh СЕРВЕР ID ИМЯ ТОКЕН MD5 → out/ИМЯ
curl -s --max-time 300 -F file=@"$1" https://upload.gofile.io/uploadfile | python3 -c "import json,sys;d=json.load(sys.stdin)['data'];print(d['servers'][0],d['id'],d['name'],d['guestToken'],d['md5'])"
