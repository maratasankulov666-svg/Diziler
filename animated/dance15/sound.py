# Звук 15-сек ролика: голос t2.wav (+0.35 c), своя плясовая (нарастает: дудка -> табор -> весь оркестр), шаги, толпа, колокол, финал.
import sys,json,subprocess,numpy as np
sys.path.insert(0,"../audio");import instruments as I
from dsp import SR,rng,lp,hp,bp,write_wav,make_ir,convolve_st
D=15.0;N=int(D*SR);mus=np.zeros((2,N));fx=np.zeros((2,N));R=rng(5);Q=1/1.7
def put(b,t,x,db=0.,p=0.):
    x=np.asarray(x,float)*10**(db/20)
    if x.ndim==1:a=(p+1)*np.pi/4;x=np.stack([x*np.cos(a),x*np.sin(a)])*1.2
    i=int(t*SR)
    if i<0:x=x[:,-i:];i=0
    m=min(x.shape[1],N-i)
    if m>0:b[:,i:i+m]+=x[:,:m]
no=lambda d:R.standard_normal(int(d*SR))
def env(d,a,r):
    n=int(d*SR);e=np.ones(n);A,B=max(1,int(a*SR)),max(1,int(r*SR));e[:A]=np.linspace(0,1,A);e[-B:]*=np.linspace(1,0,B);return e
T=[(0,.5,74),(.5,.5,76),(1,.5,77),(1.5,.5,79),(2,1,81),(3,1,81),(4,.5,79),(4.5,.5,81),(5,.5,79),(5.5,.5,77),(6,1,76),(7,1,74),(8,.5,72),(8.5,.5,74),(9,.5,76),(9.5,.5,77),(10,1,79),(11,1,79),(12,.5,77),(12.5,.5,79),(13,.5,77),(13.5,.5,76),(14,1,74),(15,1,72)]
G=lambda x:20*np.log10(max(x,1e-3))
t0=8*Q                                             # 4.71 c — первый шаг танца
for k,(b,l,m) in enumerate(T):                      # мелодия: одинокая дудка, потом хор
    t=t0+b*Q
    if t>14.1:break
    big=np.clip((t-6.8)/4,0,1);put(mus,t,I.fife(I.m2f(m),l*Q*.92,.7,R),-7,.1)
    if t>6.9:put(mus,t,I.fife(I.m2f(m-12),l*Q*.9,.55,R),-15+7*big,-.35);put(mus,t,I.pluck(I.m2f(m-12),.5,R,.7),-13+5*big,.4)
    if t>9.2:put(mus,t,I.brass(I.m2f(m-24),l*Q*.85,.5,R),-19+5*big,-.1)
for i in range(16):                                 # бас, бурдон и барабан
    t=t0+i*Q
    if t>14.1:break
    big=np.clip((t-6.8)/4,0,1)
    if t>6.6:
        put(mus,t,I.snare(.85 if i%2==0 else .6,R,.3,.5,.15),-14+8*big);put(mus,t+Q/2,I.snare(.4,R,.3,.6,.15),-17+8*big,.2)
        if i%2==0:put(mus,t,I.timpani(I.m2f([38,36,36,38][(i//4)%4]),.7,R,1.0),-15+9*big)
    r=[50,48,48,50][(i//4)%4]
    if t>5.8:
        for e in(0,.5):put(mus,t+e*Q,I.pluck(I.m2f(r+(7 if e else 0)),.55,R,.6),-13,.25)
put(mus,0,I.pad([I.m2f(m) for m in(50,57,62,65)],5.4,.45,R,att=.3,rel=1.2),-9);put(mus,6.4,I.pad([I.m2f(m) for m in(38,45,50)],7.6,.45,R,att=1.5,rel=.6),-12)
for k,m in enumerate((69,74,77)):put(mus,.15+k*.35,I.glock(I.m2f(m),.6,R,2.4),-17,.3)
put(fx,.05,I.glock(I.m2f(50),.8,R,3.5)+.6*I.glock(I.m2f(62),.6,R,3.5),-9);put(fx,11.55,I.glock(I.m2f(50),.8,R,3)+.5*I.glock(I.m2f(57),.6,R,3),-9)
def tap():return (bp(no(.07),300,3500)+.8*lp(no(.07),220))*env(.07,.001,.06)
for i in range(6):put(fx,2.3+i*Q*.75,tap(),-19,-.4+.08*i)
t=t0
while t<14.4:
    put(fx,t,tap(),-15);c=int(np.clip((t-7)*5,0,16))
    for k in range(c):put(fx,t+R.normal(0,.02),tap(),-24,R.uniform(-.9,.9))
    t+=Q
def crowd(a,b,db,s):
    d=b-a;x=np.stack([bp(no(d),280+s*60,2100)*(.3+7*np.abs(lp(no(d),4))) for _ in 'LR']);put(fx,a,x*env(d,min(2.5,d/2),.7),db)
crowd(0,4.5,-31,0);crowd(6.6,14.6,-22,1);crowd(8.6,14.6,-19,2)
for t in(7.9,8.6,9.6,10.3,10.9,12.3):                # возгласы «хей!»
    d=.28;n=int(d*SR);tt=np.arange(n)/SR;v=0
    for k in range(5):
        f=R.uniform(170,330)*(1+.12*np.sin(np.pi*tt/d));v=v+bp(np.sign(np.sin(2*np.pi*np.cumsum(f)/SR)),500,2300)
    put(fx,t0+round((t-t0)/Q)*Q,v*env(d,.02,.18),-29,R.uniform(-.6,.6))
def wh(t,d,db):
    x=bp(no(d),250,2600)*np.sin(np.pi*np.linspace(0,1,int(d*SR)))**2;put(fx,t-d/2,x,db)
wh(2.2,3,-31);wh(6.5,.9,-22);wh(8.85,.9,-24);wh(9.4,2,-28);wh(12.2,1.8,-23)
for t in(13.05,13.3,13.95,14.2):put(fx,t,lp(np.sin(2*np.pi*52*np.arange(int(.2*SR))/SR)*env(.2,.005,.18),180),-7)  # сердце
wet=convolve_st(mus+.5*fx,make_ir(1.5,3))[:,:N];m=mus+.28*wet+fx
g=np.ones(N);a=int(14.35*SR);g[a:]=np.linspace(1,0,N-a)**1.5;m*=g
m=m/np.abs(m).max()*.9;write_wav("vo/bed.wav",m,16)
f="[0:a]aresample=48000,highpass=f=70,adelay=350|350,apad=whole_dur=15,loudnorm=I=-13.5:TP=-1.5:LRA=7,aresample=48000,aformat=channel_layouts=stereo,asplit[v][k];[1:a]volume=0.75[b];[b][k]sidechaincompress=threshold=0.03:ratio=3.5:attack=15:release=260[d];[v][d]amix=inputs=2:normalize=0,alimiter=limit=0.84:level=false,volume=1.11,atrim=0:15[o]"
subprocess.run(["ffmpeg","-v","error","-y","-i","vo/t2.wav","-i","vo/bed.wav","-filter_complex",f,"-map","[o]","-ar","48000","-ac","2","mix.wav"],check=True)
print(subprocess.run("ffmpeg -hide_banner -i mix.wav -af ebur128=peak=true -f null - 2>&1 | grep -E '^ +(I|LRA|Peak):' ; ffmpeg -hide_banner -i vo/bed.wav -af ebur128 -f null - 2>&1 | grep -E '^ +I:'|tail -1",shell=True,capture_output=True,text=True).stdout)
