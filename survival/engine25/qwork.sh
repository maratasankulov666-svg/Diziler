#!/bin/bash
# qwork.sh <папка> [процессов=2] — берёт части из очереди по одной; файл stop завершает
S=$1; touch $S/queue $S/done; while [ ! -f $S/stop ]; do p=$(grep -vxFf $S/done $S/queue | head -1); if [ -z "$p" ]; then sleep 10; continue; fi
(cd $S/snap_$p; N=$(node -e "import('./src/words_$p.js').then(m=>console.log(Math.round(m.END*25)))"); SCR=$S bash frames.sh $p $N ${2:-2}; bash fin11.sh $p yoops14_$p $S) > $S/$p.log 2>&1; echo $p >> $S/done; done
