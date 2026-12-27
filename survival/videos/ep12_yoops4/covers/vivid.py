from PIL import Image
import numpy as np,cv2
q=cv2.imread('cov_b0.png').astype(np.float32)/255
h=cv2.cvtColor(q,cv2.COLOR_BGR2HSV);H,S,V=cv2.split(h)
def go(sat,con,lv,name):
    s=1-(1-S)**sat                     # насыщенность: белое остаётся белым
    s=np.where(S<.12,S,s*np.clip((S-.12)/.12,0,1)+S*(1-np.clip((S-.12)/.12,0,1)))
    v=V+con*(V-.5)*4*V*(1-V)            # S-кривая
    v=np.clip((v-lv)/(1-lv),0,1)
    hh=H.copy()
    road=((S<.30)&(V>.25)&(V<.72)).astype(np.float32);road[:int(H.shape[0]*.52)]=0
    road=cv2.erode(road,np.ones((3,3)));road=cv2.GaussianBlur(road,(0,0),4)
    s=s*(1-road)+road*np.maximum(s,.46);hh=hh*(1-road)+road*252
    sky=((H>180)&(H<215)&(S>.15)).astype(np.float32);sky=cv2.GaussianBlur(sky,(0,0),3)
    yy=np.linspace(1,0,H.shape[0])[:,None]
    hh=hh+sky*10*yy; s=np.clip(s+sky*.12*yy,0,1); v=v*(1-sky*.10*yy)
    o=cv2.cvtColor(cv2.merge([hh.astype(np.float32),s.astype(np.float32),np.clip(v,0,1).astype(np.float32)]),cv2.COLOR_HSV2BGR)
    b=cv2.GaussianBlur(o,(0,0),25);o=np.clip(o+.22*(o-b),0,1) # локальный контраст
    cv2.imwrite(name,(o*255).astype('uint8'),[cv2.IMWRITE_JPEG_QUALITY,94])
go(1.7,.35,.07,'v1.jpg');go(2.0,.45,.13,'v2.jpg')
t=Image.new('RGB',(1290,730),'white')
L=['cover0.jpg','v1.jpg','v2.jpg']
Image.open('cov_a.png').convert('RGB').save('cover0.jpg')
for i,f in enumerate(L):t.paste(Image.open(f).resize((425,239)),(i*430,0))
t.paste(Image.open('v2.jpg').resize((425,239)),(0,490));t.paste(Image.open('v2.jpg').crop((0,400,960,940)).resize((425,239)),(430,490));t.paste(Image.open('v2.jpg').crop((960,400,1920,940)).resize((425,239)),(860,490))
for i,v in enumerate(['7U3wxfaVtow','9qDB0i3SFwk','Rl4Epr6kbdY']):
    im=Image.open(f'c_{v}.jpg').convert('RGB');w,hh=im.size;m=int((hh-w*9/16)/2);t.paste(im.crop((0,m,w,hh-m)).resize((425,239)),(i*430,245))
t.save('cmp.png')
for f in L+[f'c_{v}.jpg' for v in ['7U3wxfaVtow','9qDB0i3SFwk','Rl4Epr6kbdY']]:
    x=cv2.cvtColor(cv2.resize(cv2.imread(f),(320,180)),cv2.COLOR_BGR2HSV);print(f,'насыщ',int(x[...,1].mean()),'контраст',int(x[...,2].std()))
