#!/usr/bin/env bash
# QA: по кадру на план (доля F длительности) -> листы 6x5. bash videos/ep08_moon/qa.sh <outdir> <lang> <&fake=1|""> <F>   (из survival/)
O=$1; LG=$2; FK=$3; F=${4:-.65}; rm -rf $O; mkdir -p $O; PG="engine2/page.html?scene=videos/ep08_moon/scene.js$FK&lang=$LG"
node engine2/render.js "$PG&dbg=1" --frames 1 $O/x | grep "SHOT " | sed 's/.*SHOT //' > $O/shots.txt
python3 - $O $F <<'P'
import sys
o,f=sys.argv[1],float(sys.argv[2]); r=[l.split() for l in open(o+'/shots.txt')]; r=[(float(a),b) for a,b in r]
T=[]
for i,(a,b) in enumerate(r):
    e=min(r[i+1][0] if i+1<len(r) else a+3,a+7); T.append(a+(e-a)*f)
n=-(-len(T)//4)
for k in range(4): open(f'{o}/t{k}','w').write(','.join('%.2f'%x for x in T[k*n:(k+1)*n]))
P
for k in 0 1 2 3; do node engine2/render.js "$PG" --frames $(cat $O/t$k) $O/f > $O/log$k 2>&1 & done; wait
grep -hv "^frames" $O/log? | sort | uniq -c | head; ffmpeg -v error -y -pattern_type glob -i "$O/f/*.jpg" -vf "scale=400:-1,tile=6x5" $O/sheet%02d.png; ls $O/f | wc -l
