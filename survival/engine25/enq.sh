#!/bin/bash
# enq.sh <часть> <папка> — звук + снимок кода + в очередь; рендерит qwork.sh
D=$(cd "$(dirname "$0")";pwd); cd $D; node events.mjs $1 > audio/ev_$1.json && python3 audio/mixlib.py $1 | tail -4; SN=$2/snap_$1; rm -rf $SN; mkdir -p $SN; tar -C "$D" --exclude=./node_modules --exclude=./out --exclude='./audio/*.wav' -cf - . | tar -C $SN -xf -; cp audio/mix_$1.wav $SN/audio/; ln -sfn "$D/node_modules" $SN/node_modules; echo $1 >> $2/queue
