#!/bin/bash
# отдать кусок другой сессии: send_part.sh out/part2.mp4 → «ССЫЛКА MD5» (temp.sh, без регистрации, 3 дня)
echo "$(curl -s --max-time 300 -F file=@"$1" https://temp.sh/upload) $(md5sum "$1" | cut -d' ' -f1)"
