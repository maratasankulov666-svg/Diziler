import numpy as np,cv2,os
from PIL import Image,ImageDraw,ImageFont
D='/home/user/Diziler/survival/videos/ep09_grandpa/';im=np.array(Image.open(D+'cover_final_src.png').convert('RGB'))
x0,y0,x1,y1=690,440,1050,680;c=im[y0:y1,x0:x1].astype(np.float32)
# область букв (координаты кропа)
poly=np.array([[60,92],[128,80],[170,66],[262,52],[284,60],[296,128],[262,148],[180,164],[82,182],[70,178]],np.int32)
A=np.zeros(c.shape[:2],np.uint8);cv2.fillPoly(A,[poly],255)
br=c[...,0]
dark=((br<200)&(A>0)).astype(np.uint8);M=cv2.dilate(dark,np.ones((9,9),np.uint8))&(A>0)
R=cv2.erode(A,np.ones((3,3)));yy,xx=np.mgrid[:240,:360]
ok=(A>0)&(M==0)
F=lambda x,y:np.stack([np.ones_like(x),x,y,x*y,x*x,y*y],-1).astype(np.float32)
X=F(xx/360.,yy/240.);w=c.copy()
for k in range(3):
    s=np.linalg.lstsq(X[ok],c[...,k][ok],rcond=None)[0];w[...,k]=np.clip(X@s,0,255)
m=cv2.GaussianBlur(M.astype(np.float32),(0,0),1.6)[...,None];m=np.clip(m*1.6,0,1)
base=im.copy();base[y0:y1,x0:x1]=(c*(1-m)+w*m).round()
os.makedirs(D+'covers',exist_ok=True);SS=4
W=dict(ru='СОБАКА',es='PERRO',de='HUND',it='CANE',fr='CHIEN',pt='CÃO')
for l,t in W.items():
    f=ImageFont.truetype('/usr/share/fonts/opentype/inter/Inter-Black.otf',400);b=f.getbbox(t)
    L=Image.new('L',(b[2]-b[0]+20,b[3]-b[1]+20));ImageDraw.Draw(L).text((10-b[0],10-b[1]),t,font=f,fill=255)
    capH=f.getbbox('H');cap=capH[3]-capH[1]
    TW=230 if l=='ru' else 222;h=dict(ru=76,pt=62).get(l,78)
    sc=h/cap;wd=L.width*sc
    sx=sc*min(1,TW/wd); 
    q=.6 if l=='ru' else .72
    if sx/sc<q: sc=sx/q
    L=L.resize((int(L.width*sx*SS),int(L.height*sc*SS)),Image.LANCZOS)
    P=Image.new('L',(360*SS,240*SS));cy=121-(4 if l=='pt' else 0)
    P.paste(L,(int(178*SS-L.width/2),int(cy*SS-L.height/2)));P=P.rotate(10,center=(178*SS,121*SS),resample=Image.BICUBIC)
    a=np.array(P);hl=cv2.dilate(a,np.ones((5,5)));dn=lambda q:cv2.resize(q,(360,240),interpolation=cv2.INTER_AREA).astype(np.float32)[...,None]/255
    o=base.copy();r=o[y0:y1,x0:x1].astype(np.float32);k=dn(hl)*.55;r=r*(1-k)+np.array([255,246,150])*k;k=dn(a);r=r*(1-k)+np.array([8,6,4])*k;o[y0:y1,x0:x1]=r.round()
    Image.fromarray(o).resize((1280,720),Image.LANCZOS).save(D+f'covers/cover_{l}.jpg',quality=93,subsampling=0)
