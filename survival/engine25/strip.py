import sys,glob,os
from PIL import Image
d,a,b,st,cols,out=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]),int(sys.argv[5]),sys.argv[6]
F=[f'{d}/{i:05d}.jpg' for i in range(a,b,st)];F=[f for f in F if os.path.exists(f)];w=2000//cols;h=w*9//16
s=Image.new('RGB',(w*cols,h*-(-len(F)//cols)))
for i,f in enumerate(F):
    m=Image.open(f);m.draft('RGB',(w*2,h*2));s.paste(m.resize((w,h)),(i%cols*w,i//cols*h))
s.save(out,quality=88)
