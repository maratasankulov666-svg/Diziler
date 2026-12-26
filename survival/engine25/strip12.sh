#!/bin/bash
# strip12.sh <часть> <имя> "<кадры через запятую>" [колонок 8] — лента кадров 480 px, 3 процесса
O=$EE/st_$2; rm -rf $O; mkdir -p $O; cd "$(dirname "$0")"; for q in ${NP:-1}; do node render.mjs $O $3 480 "ep=$1&ws=.5" 2>&1 | grep -v "useProgram\|кадров" | head -4 & done; wait
python3 - $O ${4:-8} <<'P'
import sys,os;from PIL import Image,ImageDraw
D=sys.argv[1];n=int(sys.argv[2]);F=sorted(f for f in os.listdir(D) if f.endswith('.jpg'));W=2000//n;H=W*9//16;im=Image.new('RGB',(n*W,-(-len(F)//n)*H))
for i,f in enumerate(F):
    a=Image.open(D+'/'+f).resize((W-3,H-3));ImageDraw.Draw(a).text((3,3),f[1:5],fill='red');im.paste(a,(i%n*W,i//n*H))
im.save(D+'.jpg',quality=82)
P
