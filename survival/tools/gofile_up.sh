#!/bin/bash
# gofile_up.sh файл1 файл2 … → одна папка gofile (повторы, проверка md5; если api.gofile.io молчит, идёт прямо на store1)
T=;P=
for f in "$@"; do for k in 1 2 3 4 5; do
 Sv=$(curl -s -m 20 https://api.gofile.io/servers | python3 -c "import json,sys;print(json.load(sys.stdin)['data']['servers'][0]['name'])" 2>/dev/null)
 Sv=${Sv:-store1}
 if [ -z "$T" ]; then R=$(curl -s -m 500 -F "file=@$f" https://$Sv.gofile.io/uploadFile); else R=$(curl -s -m 500 -H "Authorization: Bearer $T" -F folderId=$P -F "file=@$f" https://$Sv.gofile.io/uploadFile); fi
 O=$(python3 -c "import json,sys;d=json.loads(sys.argv[1]);x=d['data'];assert d['status']=='ok';print(x.get('guestToken') or '-',x['parentFolder'],x['downloadPage'],x.get('md5'))" "$R" 2>/dev/null) || { sleep $((k*3)); continue; }
 read a b l m <<<"$O"; [ -z "$T" ] && { T=$a; P=$b; echo "$l"; }; [ "$m" = "$(md5sum "$f"|cut -d' ' -f1)" ] && echo "ok $(basename $f)" || echo "MD5? $f $m"; break
done; done
