import numpy as np,cv2,random,math
from PIL import Image,ImageDraw,ImageFilter
W,H=1080,1920;src=Image.open('/home/user/Diziler/survival/videos/ep09_grandpa/cover_final_src.png').convert('RGB')
def clean(m,poly_keep=(),poly_cut=(),fill=1):
    a=np.asarray(m).astype('f4')/255;a=np.clip((a-.35)/.45,0,1)
    for p in poly_cut:t=np.zeros(a.shape,np.uint8);cv2.fillPoly(t,[np.array(p)],1);a[t>0]=0
    for p in poly_keep:t=np.zeros(a.shape,np.uint8);cv2.fillPoly(t,[np.array(p)],1);a[t>0]=1
    b=(a>.3).astype(np.uint8);n,l,s,_=cv2.connectedComponentsWithStats(b);k=1+s[1:,4].argmax();a[l!=k]=0
    return a
# --- медведь
bc=np.asarray(src.crop((500,0,1360,941))).copy();ba=np.maximum(np.asarray(Image.open('bear_1.png')).astype('f4'),0)
ba=clean(Image.fromarray(ba.astype('u1')),poly_keep=[[(190,470),(760,390),(700,700),(300,690),(140,640)]],poly_cut=[[(728,345),(775,345),(775,386),(740,386)],[(790,0),(860,0),(860,560),(800,520),(790,420),(740,330)],[(0,480),(42,480),(42,590),(0,590)],[(0,560),(38,560),(60,700),(75,800),(55,860),(0,941)]])
# пыль и камни между лапами мягко оставить
g=np.asarray(Image.open('bear_0.png')).astype('f4')/255;X,Y=np.meshgrid(np.arange(860),np.arange(941));z=(X>250)&(X<520)&(Y>690)&(Y<900);ba[z]=np.maximum(ba[z],g[z]*1.)
# убрать старый поводок: шерсть снизу
y0,y1,x0,x1=498,582,36,204;sh=92;patch=bc[y0+sh:y1+sh,x0:x1].astype('f4');m=np.zeros((y1-y0,x1-x0),'f4');m[14:-14,0:-12]=1;m=cv2.GaussianBlur(m,(0,0),5)[...,None]
# бирка не трогается
tag=np.zeros((941,860),np.uint8);cv2.fillPoly(tag,[np.array([(196,500),(300,470),(300,690),(215,660),(196,600),(212,565),(190,530)])],1);m*=1-cv2.GaussianBlur(tag.astype('f4'),(0,0),1.5)[y0:y1,x0:x1,None]
bc[y0:y1,x0:x1]=(bc[y0:y1,x0:x1]*(1-m)+patch*m).astype('u1')
yb=np.interp(X,[300,460],[900,938]);wd=np.interp(X,[300,460],[80,34]);ba*=np.clip((yb-Y)/wd,0,1);bear=Image.fromarray(np.dstack([bc,(ba*255).astype('u1')]),'RGBA')
# --- герой
oc=np.asarray(src.crop((0,40,560,900))).copy();oa=clean(Image.open('boy_1.png'),poly_keep=[[(int(327+146*math.cos(q/30*math.pi)),int(170+131*math.sin(q/30*math.pi))) for q in range(60)]],
 poly_cut=[[(0,0),(170,0),(170,185),(186,250),(186,300),(150,330),(0,330)],[(474,205),(560,190),(560,356),(528,352),(514,338),(502,322),(486,303),(472,288),(468,270),(470,235)],[(0,100),(175,180),(188,250),(186,300),(150,330),(0,300)],[(466,215),(560,270),(560,345),(548,350),(520,320),(470,275),(462,240)],[(542,470),(560,470),(560,520),(546,508),(540,490)],[(330,720),(380,720),(385,790),(330,790)]])
xx_,yy_=np.meshgrid(np.arange(560),np.arange(860));E_=((xx_-327)/153)**2+((yy_-170)/138)**2;oa[(E_>1)&((yy_<215)|((yy_<258)&(xx_>440)))]=0;oa=cv2.GaussianBlur(oa,(0,0),.7)
t=np.zeros(oa.shape,np.uint8);cv2.fillPoly(t,[np.array([(452,490),(486,500),(484,560),(478,618),(456,618),(442,590),(446,530)])],1);lum=oc.astype('f4');red=(lum[...,0]>120)&(lum[...,1]<90);dark=lum.sum(2)<150;oa=np.maximum(oa,cv2.GaussianBlur(((t>0)&(red|dark)).astype('f4'),(0,0),.8))
boy=Image.fromarray(np.dstack([oc,(oa*255).astype('u1')]),'RGBA')
# --- фон: лучи, облака, мостовая
S=2;bg=Image.new('RGB',(W*S,H*S));yy,xx=np.mgrid[0:H*S:4,0:W*S:4].astype('f4');cx,cy=560*S,640*S;r=np.hypot(xx-cx,yy-cy)/(1500*S);an=np.arctan2(yy-cy,xx-cx);ray=(np.sin(an*15)>0).astype('f4')
c0=np.array([255,250,190.]);c1=np.array([46,176,255.]);c2=np.array([10,72,214.]);k=np.clip(r*2.1,0,1)[...,None];q=np.clip((r-.42)*1.9,0,1)[...,None];im=c0*(1-k)+c1*k;im=im*(1-q)+c2*q;im=im*(1+.10*(ray[...,None]*2-1)*np.clip(r*3,0,1)[...,None]);bg=Image.fromarray(np.clip(im,0,255).astype('u1')).resize((W*S,H*S),3).filter(ImageFilter.GaussianBlur(2))
d=ImageDraw.Draw(bg);INK=(27,14,44)
def cloud(x,y,s):
    B=[(0,0,60),(62,-28,72),(136,-8,62),(190,14,44),(-52,18,42)]
    for w,c in((9,INK),(0,(255,255,255))):
        for a,b,rr in B:d.ellipse([(x+(a-rr)*s-w)*S,(y+(b-rr)*s-w)*S,(x+(a+rr)*s+w)*S,(y+(b+rr)*s+w)*S],fill=c)
        d.rounded_rectangle([(x-80*s-w)*S,(y+10*s-w)*S,(x+230*s+w)*S,(y+62*s+w)*S],30*S,fill=c)
    for a,b,rr in B:d.ellipse([(x+(a-rr*.8)*s)*S,(y+(b-rr*.62)*s+22*s)*S,(x+(a+rr*.8)*s)*S,(y+(b+rr*.62)*s+22*s)*S],fill=(214,236,255))
cloud(70,150,1.0);cloud(930,250,1.1);cloud(20,760,.9)
hz=1330;d.rectangle([0,hz*S,W*S,H*S],fill=(122,96,128));random.seed(4);rows=[hz]
hgt=26
while rows[-1]<H:rows.append(rows[-1]+hgt);hgt*=1.23
vx=560
for j,(a,b) in enumerate(zip(rows,rows[1:])):
    sa,sb=(a-hz+130)/300,(b-hz+130)/300
    for i in range(-14,15):
        o=.5*(j%2);w=170;p=[(vx+(i+o)*w*sa,a),(vx+(i+1+o)*w*sa,a),(vx+(i+1+o)*w*sb,b),(vx+(i+o)*w*sb,b)]
        if p[1][0]<-60 and p[2][0]<-60 or p[0][0]>W+60 and p[3][0]>W+60:continue
        mx=sum(x for x,_ in p)/4;my=(a+b)/2;p=[((mx+(x-mx)*.95),(my+(y-my)*.86)) for x,y in p];f=random.uniform(-14,14);col=tuple(int(v+f) for v in(196,168,176))
        d.polygon([(x*S,y*S) for x,y in p],fill=col);d.line([(x*S,y*S) for x,y in p+[p[0]]],fill=(64,44,84),width=int(5*S*min(1.3,sb)),joint='curve')
d.line([0,hz*S,W*S,hz*S],fill=INK,width=7*S);bg=bg.resize((W,H),1)
out=bg.convert('RGBA')
def up(im,s):
    a=np.asarray(im).astype('f4');A=a[...,3:]/255;pm=np.dstack([a[...,:3]*A,a[...,3]]);h,w=a.shape[:2];z=cv2.resize(pm,(int(w*s),int(h*s)),interpolation=cv2.INTER_CUBIC);al=np.clip(z[...,3],0,255);c=np.where(al[...,None]>1,z[...,:3]/np.maximum(al[...,None]/255,1e-3),0);c=np.clip(c,0,255);bl=cv2.GaussianBlur(c,(0,0),1.6);c=np.clip(c+.55*(c-bl),0,255);al=np.clip((al/255-.5)*1.5+.5,0,1)*255;return Image.fromarray(np.dstack([c,al]).astype('u1'),'RGBA')
def shadow(x,y,rx,ry,a=150):
    l=Image.new('RGBA',(W,H));ImageDraw.Draw(l).ellipse([x-rx,y-ry,x+rx,y+ry],fill=(30,12,50,a));out.alpha_composite(l.filter(ImageFilter.GaussianBlur(20)))
def put(im,x,y,edge=0,col=(255,255,255)):
    l=Image.new('RGBA',(W,H));l.paste(im,(x,y),im)
    if edge:
        a=np.asarray(l)[...,3];k=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(edge*2+1,)*2);e=cv2.GaussianBlur(cv2.dilate(a,k),(0,0),1.2);e=(e*np.clip((1440 if im.size[0]>900 else 9999)-np.arange(H),0,60)[:,None]/60).astype('u1');out.alpha_composite(Image.fromarray(np.dstack([np.full_like(a,c) for c in col]+[e]),'RGBA'))
    out.alpha_composite(l)
BS,BX,BY=1.5,-52,118;B=up(bear,BS);shadow(230,BY+int(900*BS),260,46,190);shadow(860,BY+int(915*BS),330,60,190);b_=np.asarray(B).copy();h_,w_=b_.shape[:2];q_=4;zz=np.zeros((80*q_,w_*q_),np.uint8);C_=(637*q_,40*q_);cv2.ellipse(zz,C_,(84*q_,40*q_),0,180,360,255,-1);zz[40*q_:]=255
st=np.zeros_like(zz);cv2.ellipse(st,C_,(80*q_,36*q_),0,228,312,255,8*q_);zz=cv2.resize(zz,(w_,80),interpolation=cv2.INTER_AREA);st=cv2.resize(st,(w_,80),interpolation=cv2.INTER_AREA)/255.
R_=slice(540,735);k_=np.minimum(b_[:80,R_,3],zz[:,R_]);sa=st[:,R_,None];b_[:80,R_,:3]=(b_[:80,R_,:3]*(1-sa)+np.array(INK)*sa).astype('u1');b_[:80,R_,3]=np.maximum(k_,(st[:,R_]*255*(zz[:,R_]>0)).astype('u1'));B=Image.fromarray(b_,'RGBA')
put(B,BX,BY,9)
fx=Image.new('RGBA',(W*2,H*2));fd=ImageDraw.Draw(fx)
def puff(L):
    for w,c in((6,INK),(0,(240,222,200)),(-1,(255,248,236))):
        for x,y,q in L:
            if w==-1:fd.ellipse([(x-q*.97)*2,(y-q*.97)*2,(x+q*.9)*2,(y+q*.45)*2],fill=c+(255,))
            else:fd.ellipse([(x-q-w)*2,(y-q-w)*2,(x+q+w)*2,(y+q+w)*2],fill=c+(255,))
def rock(x,y,q,a):
    p=[(x+q*k*math.cos(a+i*1.05),y+q*k*math.sin(a+i*1.05)) for i,k in enumerate((1,.8,1.05,.85,1,.75))];fd.polygon([(u*2,v*2) for u,v in p],fill=(92,84,112,255));fd.line([(u*2,v*2) for u,v in p+p[:2]],fill=INK+(255,),width=11,joint='curve');fd.polygon([(u*2,v*2) for u,v in(p[3],p[4],(x,y))],fill=(150,142,172,255))
puff([(1094,1520,80),(1010,1572,50),(950,1588,30),(905,1594,17)])
puff([(640,1580,20),(600,1566,34),(552,1556,46),(505,1572,26)])
puff([(-6,1500,52),(48,1530,34),(92,1540,20)])
for q in((560,1420,24,.3),(1030,1450,0,0),(480,1610,17,1.),(660,1620,22,2.),(905,1625,26,.6),(1010,1640,16,1.5),(70,1420,20,.9),(28,1360,14,2.2)):rock(*q) if q[2] else 0
out.alpha_composite(fx.resize((W,H),1))
# поводок: из-под бирки в руку героя
OS,OX,OY=.93,-6,1068;hand=(OX+500*OS,OY+487*OS);A0=(BX+365*BS,BY+640*BS)
l=Image.new('RGBA',(W*2,H*2));dl=ImageDraw.Draw(l);P=[((1-t)**2*A0[0]+2*t*(1-t)*(A0[0]+34)+t*t*hand[0],(1-t)**2*A0[1]+2*t*(1-t)*(A0[1]+hand[1])/2+t*t*hand[1]) for t in np.linspace(0,1,700)]
for w,c in((44,INK),(30,(214,20,34)),(8,(255,110,104))):[dl.ellipse([(x-(6 if w==8 else 0))*2-w,y*2-w,(x-(6 if w==8 else 0))*2+w,y*2+w],fill=c+(255,)) for x,y in P]
out.alpha_composite(l.resize((W,H),1))
# бирка поверх поводка
tm=np.zeros((941,860),np.uint8);cv2.fillPoly(tm,[np.array([(188,520),(215,488),(262,500),(300,512),(420,480),(440,455),(500,452),(520,500),(500,528),(540,600),(520,632),(470,640),(330,662),(290,680),(240,674),(212,640),(214,570)])],255)
t2=np.asarray(bear).copy();t2[...,3]=np.minimum(t2[...,3],cv2.GaussianBlur(tm,(0,0),1));T=up(Image.fromarray(t2,'RGBA'),BS);l=Image.new('RGBA',(W,H));l.paste(T,(BX,BY),T);out.alpha_composite(l)
O=up(boy,OS);shadow(int(OX+140*OS),int(OY+835*OS),190,30,170);shadow(int(OX+470*OS),int(OY+815*OS),110,24,150);put(O,OX,OY,9)
# свечение глаз
gl=np.zeros((H,W,3),'f4')
for x,y in((196,157),(346,126)):cv2.circle(gl,(int(BX+x*BS),int(BY+y*BS)),34,(1.,.16,.05),-1)
gl=cv2.GaussianBlur(gl,(0,0),34)*.8;f=np.asarray(out.convert('RGB')).astype('f4')/255;f=1-(1-f)*(1-np.clip(gl,0,1))
f=np.clip((f-.5)*1.05+.5,0,1);v=f.mean(2,keepdims=True);f=np.clip(v+(f-v)*1.08,0,1);Image.fromarray((f*255).astype('u1')).save('cover_short.png')
