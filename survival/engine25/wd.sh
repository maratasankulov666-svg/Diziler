#!/bin/bash
# wd.sh <часть> — слова части по ролям
node -e "import('./src/words_$1.js').then(m=>{let o='',w='';for(const q of m.W){if(q[3]!=w){o+='\n['+q[3]+' '+q[0]+'] ';w=q[3]}o+=q[2]+' '}console.log(o,m.END)})"
