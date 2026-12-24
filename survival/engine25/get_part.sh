#!/bin/bash
cd "$(dirname "$0")"; mkdir -p out; curl -sL --max-time 300 -H "Cookie: accountToken=$4" -o "out/$3" "https://$1.gofile.io/download/web/$2/$3"; [ "$(md5sum "out/$3" | cut -d' ' -f1)" = "$5" ] && echo "ок $3" || { echo "файл не сошёлся: $3"; exit 1; }
