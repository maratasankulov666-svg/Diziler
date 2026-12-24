#!/bin/bash
# забрать кусок: get_part.sh ССЫЛКА MD5 → out/имя
cd "$(dirname "$0")"; mkdir -p out; f=out/$(basename "$1"); curl -s -X POST --max-time 300 -o "$f" "$1"; [ "$(md5sum "$f" | cut -d' ' -f1)" = "$2" ] && echo "ок $f" || { echo "файл не сошёлся: $f"; exit 1; }
