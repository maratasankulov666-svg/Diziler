#!/usr/bin/env bash
# Очередь (из survival/): ждать голос языка -> выровнять темп под цель -> собрать.  bash chain.sh en it
cd "$(dirname "$0")"; declare -A WPM=([en]=160 [it]=150 [ru]=128)
for L in "$@"; do
  until grep -q "VOICE_READY $L" voice.log; do sleep 5; done
  K=$(python3 -c "import json;j=json.load(open('$L/words.json'));r=${WPM[$L]}/(len(j['words'])/j['duration']*60);print(round(min(1.08,max(.95,r)),3))")
  python3 tempo.py $L $K; echo "tempo $L $K"
  while pgrep -f "engine2/render.js.*mp4" > /dev/null; do sleep 5; done
  (cd ../.. && bash videos/ep08_moon/build.sh $L)
done; echo CHAIN_DONE
