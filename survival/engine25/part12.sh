#!/bin/bash
# part12.sh w2 … — по очереди: звук, кадры (3 процесса), сборка → $SCR/e/yoops4_<часть>_1080p.mp4
cd "$(dirname "$0")"; for p in "$@"; do node events.mjs $p > audio/ev_$p.json; python3 audio/mixlib.py $p | tail -1; N=$(node -e "import('./src/words_$p.js').then(m=>console.log(Math.floor(m.END*25)))"); bash frames.sh $p $N ${NP:-3} | tail -1; bash fin11.sh $p yoops4_$p $SCR; done
