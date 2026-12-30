#!/bin/bash
# wt.sh <часть> — фразы с секундами
cd "$(dirname "$0")"; node -e "import('./src/words_$1.js').then(m=>{let s='',p=0;for(const w of m.W){if(w[0]-p>.35)s+='\n'+w[0]+' '+w[3]+': ';s+=w[2]+' ';p=w[1]}console.log(s,m.END)})"
