#!/bin/bash
# забрать кусок: get_part.sh ССЫЛКА MD5 [папка=out] → папка/имя
o=${3:-$(cd "$(dirname "$0")";pwd)/out}; mkdir -p "$o"; f=$o/$(basename "$1")
case "$1" in *filebin.net*) curl -sL --max-time 500 -A curl -o "$f" "$1";; *) curl -s -X POST --max-time 300 -o "$f" "$1";; esac
[ "$(md5sum "$f" | cut -d' ' -f1)" = "$2" ] && echo "ок $f" || { echo "файл не сошёлся: $f"; exit 1; }
