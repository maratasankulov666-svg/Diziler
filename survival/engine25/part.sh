#!/bin/bash
# part.sh <часть> <папка> [процессов=2] — снимок кода → звук → кадры → 1080p и 720p; код можно править дальше, рендер не заденет
D=$(cd "$(dirname "$0")";pwd); SN=$2/snap_$1; mkdir -p $SN; tar -C "$D" --exclude=./node_modules --exclude=./out -cf - . | tar -C $SN -xf -; ln -sfn "$D/node_modules" $SN/node_modules
cd $SN; N=$(node -e "import('./src/words_$1.js').then(m=>console.log(Math.round(m.END*25)))")
SCR=$2 bash frames.sh $1 $N ${3:-2}; bash fin11.sh $1 yoops14_$1 $2
