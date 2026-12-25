#!/bin/bash
# sheet11.sh <uN> [ширина] — контрольный лист всей части: 3 кадра на план (.15,.5,.88), имя scratchpad/e/all_uN.jpg
T=$(python3 -c "
import json
a=0;o=[]
for e in json.load(open('audio/ev_$1.json')):
    d=e['b']-e['a'];n=3 if d<9 else 5;o+=['%.2f'%(e['a']+d*(.12+.78*i/(n-1))) for i in range(n)]
print(','.join(o))");LOG=8 bash look.sh all_$1 "$T" ${2:-640} 8 "ep=$1"
