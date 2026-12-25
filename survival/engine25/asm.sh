#!/bin/bash
# asm.sh p2 5670 → e/p2.mp4 (кадры f_, поверх пересъёмка r_)
S=/tmp/claude-0/s/196603641695/scratchpad; p=$1; X=$S/e/x_$p; mkdir -p $X
python3 - $S/e/f_$p $S/e/r_$p $X $2 <<'P'
import sys,os
f,r,x,n=sys.argv[1:];m=[]
for i in range(int(n)):
    a=next((q for q in(f'{d}/{i:05d}.jpg' for d in(r.replace('/r_','/r3_'),r.replace('/r_','/r2_'),r,f)) if os.path.exists(q) and os.path.getsize(q)>1000),'нет')
    if not os.path.exists(a):m.append(i);continue
    l=f'{x}/{i:05d}.jpg'
    if os.path.islink(l):
        if os.readlink(l)==a:continue
        os.unlink(l)
    os.symlink(a,l)
print('нет кадров:',m)
P
nice -n 8 ffmpeg -v error -y -framerate 25 -i $X/%05d.jpg -c:v libx264 -preset medium -crf 17 -vf scale=in_range=pc:out_range=tv,format=yuv420p -color_range tv $S/e/$p.v.mp4 && ls -la $S/e/$p.v.mp4
