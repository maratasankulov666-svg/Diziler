# вырезает позы героя из листа refs/hero/sheet_boy.jpg (белый фон → прозрачный)
from PIL import Image,ImageFilter
import numpy as np
from scipy import ndimage as N
im=Image.open('../../../refs/hero/sheet_boy.jpg').convert('RGB')
B=dict(run=(100,840,625,1410),rock=(680,770,1165,1410),stand=(425,100,680,745),fire=(1320,950,1770,1400))
for k,b in B.items():
    a=np.asarray(im.crop(b)).astype(int);l,n=N.label(a.min(2)>236)
    e=(set(l[0])|set(l[-1])|set(l[:,0])|set(l[:,-1]))-{0};m=~np.isin(l,list(e))
    l2,n2=N.label(m);s=N.sum(m,l2,range(1,n2+1));m=np.isin(l2,[i+1 for i,v in enumerate(s) if v>(60 if k=='fire' else 3000)])
    al=Image.fromarray((m*255).astype('u1')).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(.8))
    o=im.crop(b).convert('RGBA');o.putalpha(al);o.crop(al.getbbox()).save(k+'.png')
# просветы между ногами и под локтем
from PIL import ImageDraw
for k,P in dict(rock=[(247,270),(387,345)],stand=[(119,580)],fire=[(180,370)]).items():
    o=Image.open(k+'.png');r=o.convert('RGB');a=np.asarray(r).astype(int);l,n=N.label(a.min(2)>225);al=np.asarray(o.split()[3]).copy()
    for x,y in P:
        w=l[y-14:y+15,x-14:x+15];v=np.bincount(w[w>0]) if (w>0).any() else None
        if v is None: print('нет просвета',k,x,y);continue
        q=l==v.argmax();print(k,(x,y),q.sum())
        if q.sum()<9000: al[N.binary_dilation(q,iterations=1)]=0
    o.putalpha(Image.fromarray(al));o.save(k+'.png')
