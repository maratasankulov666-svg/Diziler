#!/bin/bash
# shortr.sh sh15 [процессов=1] — рендер тизера 1080×1920 → $SCR/e/f_sh15 (длина берётся из src/epNN_short.js)
cd "$(dirname "$0")"; O=$SCR/e/f_$1; mkdir -p $O; rm -rf $O/.[a-z]*; N=$(node --input-type=module -e "import{buildSync}from'esbuild';const r=buildSync({entryPoints:['src/ep${1#sh}_short.js'],bundle:true,write:false,format:'esm',logLevel:'silent'});globalThis.document={createElement:()=>new Proxy(function(){},{get:(t,k)=>k=='getContext'?()=>new Proxy({},{get:()=>()=>({addColorStop(){}}),set:()=>true}):undefined,set:()=>true})};globalThis.location={search:''};const s=r.outputFiles[0].text.match(/short\(\{[^}]*\}, (\[\[[\s\S]*?\]\]), \{/)[1];console.log(Math.round(eval(s).reduce((a,q)=>a+(q[2]-q[1])/(q[3]||1),0)*25))")
[ -n "$N" ] || exit 1; echo "$1 кадров $N"; n(){ find $O -name '[0-9]*.jpg' -size +0 | wc -l; }
w(){ while [ $(n) -lt $N ]; do nice -n 14 node render.mjs $O 0-$((N-1)) 1080 "ep=$1" 2>&1 | grep "ERR\|кадров"; sleep $((5+RANDOM%6)); done; }
for q in $(seq ${2:-1}); do w $1 & sleep 1; done; wait; echo "готово $(n)"
