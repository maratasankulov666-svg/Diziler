#!/bin/bash
# забрать кусок: get_part.sh 'ССЫЛКА' MD5 [папка=out] → папка/имя
o=${3:-$(cd "$(dirname "$0")";pwd)/out}; mkdir -p "$o"; u=${1%%#*}; f=$o/$(basename "$u")
if [[ "$1" == *#* ]]; then curl -sL --max-time 500 -H "Cookie: accountToken=${1#*#}" -o "$f" "$u"; else curl -s -X POST --max-time 300 -o "$f" "$u"; fi
[ "$(md5sum "$f" | cut -d' ' -f1)" = "$2" ] && echo "ок $f" || { echo "файл не сошёлся: $f"; exit 1; }
