# звук: python3 mix.py [выход.wav] — voice.wav + CC0-эффекты (engine25/audio/sfx) + ветер/кухня/телевизор + музыка MacLeod (CC BY). Времена берутся из words_gs5.js
import sys,re,json,subprocess as sp,numpy as np,os
H=os.path.dirname(os.path.abspath(__file__));E=H+'/../../../survival/engine25/';SR=48000;OUT=sys.argv[1] if len(sys.argv)>1 else H+'/mix.wav'
s=open(E+'src/words_gs5.js').read();LN=json.loads(re.search(r'LN=(\{.*?\}),WL=',s).group(1));W=json.loads(re.search(r',W=(\[.*?\]),(?:ENV|END)',s).group(1));D=float(re.search(r'END=([\d.]+)',s).group(1));N=int(D*SR);R=np.random.default_rng(5);t=np.arange(N)/SR
def dec(f):return np.frombuffer(sp.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,'f4').astype(float)
def band(x,a,b):F=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/SR);return np.fft.irfft(F/(1+(a/np.maximum(f,1e-3))**4)**.5/(1+(f/b)**4)**.5,len(x))
fx=np.zeros((2,N))
def put(x,at,g,pan=0):
    i=int(at*SR);x=x[:max(0,N-i)];fx[0,i:i+len(x)]+=x*g*np.cos((pan+1)*np.pi/4)*1.41;fx[1,i:i+len(x)]+=x*g*np.sin((pan+1)*np.pi/4)*1.41
def P(n,at,g,pan=0,rate=1,cut=None):
    x=dec(E+f'audio/sfx/{n}.ogg');e=np.abs(x);x=x[max(0,np.argmax(e>e.max()*.06)-60):]/e.max();x=np.interp(np.arange(0,len(x)-1,rate),np.arange(len(x)),x)
    if cut:x=x[:int(cut*SR)];k=min(len(x),2000);x[-k:]*=np.linspace(1,0,k)
    put(x,at,g,pan)
def whoosh(at,d=.35,g=.1,a=250,b=3500):n=int(d*SR);x=band(R.standard_normal(n),a,b)*np.sin(np.pi*np.arange(n)/n)**2;put(x/np.abs(x).max(),at,g)
def sub(at,g=.4,f=58,d=.5):x=np.arange(int(d*SR))/SR;put(np.sin(2*np.pi*(f*x-f*.3*x*x))*np.exp(-x*7)*np.minimum(1,x*200),at,g)
def env(a,b,fi=.05,fo=.08):return np.clip((t-a)/fi,0,1)*np.clip((b-t)/fo,0,1)
word=lambda n,i:[w for w in W if w[4]==n][i][0]
Lb=lambda n,e=0:LN[n][e]
wd=lambda n,r:[w for w in W if w[4]==n and re.search(r,w[2],re.I)][0][0]
# моменты, как в gs05.js
SK=lambda n:.3+4*(n-1)
B13=52.2;CK=13.62;KICK=SK(5)+.02;CRASH=SK(6)+.02;CATCH=Lb('g4')-.05;SEATT=25.45;GO=SK(8)+.05;BURN=SK(10)+.2;SLIP=38.45;POPR=39.55;HIT=42.25;DRK=43.55
_=np.arange(int(1.6*SR))/SR
def ding(at,f,g,pan=0,k=3.2):put(sum(a*np.sin(2*np.pi*f*m*_)*np.exp(-_*k*q) for m,a,q in((1,1,1),(2.0,.45,1.5),(3.01,.28,2.2),(5.4,.12,4)))*np.minimum(1,_*400),at,g,pan)
def ring(at,g=.15,pan=-.1):ding(at,988,g,pan);ding(at+.2,784,g,pan)   # звонок «динь-дон»
def candy(at,g=.16):P('paper_03',at,g,.3,1.7,.22);P('paper_01',at+.12,g*.7,.3,1.9,.18)
def door(at,g=.3,p=-.2):P('door_01',at,g,p,1.05,.6);whoosh(at,.35,g*.35,200,3000)
def shut(at,g=.3):P('door_close_01',at,g,-.2,1.05,.6);sub(at+.02,g*.6)
def run(a,b,st,g,p0,p1,rate):
    for i,k in enumerate(np.arange(a+.05,b,st)):P(f'sfx100v2_footstep_wood_0{i%4+1}',k,g,p0+(p1-p0)*(k-a)/(b-a),rate)
def pour(a,b,g):
    n=int((b-a)*SR);x=band(R.standard_normal(n),700,4500)*(.7+.3*np.sin(np.arange(n)/SR*70+3*np.sin(np.arange(n)/SR*9)));x*=np.minimum(1,np.arange(n)/SR/.08)*np.minimum(1,np.arange(n)[::-1]/SR/.12);put(x/np.abs(x).max(),a,g,-.3)
def clock(a,b,g=.06):
    for i,k in enumerate(np.arange(a,b,.5)):P('wood_04',k,g*(1 if i%2 else .75),0,2.4 if i%2 else 2.1,.06)
def chew(a,b,g=.08,st=.48,r=1.2):
    for k in np.arange(a,b,st):P(f'eat_0{int(k*7)%4+1}',k,g,0,r,.24)
def rumble(a,b,g,fi=.6,fo=.6,lo=30,hi=160):x=band(R.standard_normal(N),lo,hi);x/=np.abs(x).max();fx[:]+=x*(.75+.25*np.sin(t*23))*env(a,b,fi,fo)*g
def hum(a,b,g):fx[:]+=(np.sin(2*np.pi*100*t)+.4*np.sin(2*np.pi*200*t+1)+.15*np.sin(2*np.pi*300*t))*env(a,b,.1,.12)*g
def wind(a,b,g,fi=.6,fo=.6,lo=250,hi=2200):x=band(R.standard_normal(N),lo,hi);x/=np.abs(x).max();fx[:]+=np.stack([x,np.roll(x,900)])*(.65+.35*np.sin(t*1.7)*np.sin(t*.63+1))*env(a,b,fi,fo)*g

def loopf(n_,a,b,g,rate=1,fi=.8,fo=.4):
    x=dec(E+f'audio/sfx/{n_}.ogg');x=np.interp(np.arange(0,len(x)-1,rate),np.arange(len(x)),x);x/=np.abs(x).max();m=int(b*SR)-int(a*SR);x=np.tile(x,m//len(x)+1)[:m];y=np.zeros(N);y[int(a*SR):int(a*SR)+m]=x;fx[:]+=y*env(a,b,fi,fo)*g
# КУРАНТЫ: колокол с обертонами, отдельная дорожка, под голосом не пропадает
bl=np.zeros((2,N))
def bong(at,g=1,f=164.8,rev=0):
    n=int(3.6*SR);q=np.arange(n)/SR;x=sum(a*np.sin(2*np.pi*f*m*q+p)*np.exp(-q*k) for m,a,k,p in((.5,.55,.9,0),(1,1,1.1,.4),(1.19,.5,1.5,1),(1.5,.42,1.9,2),(2,.62,1.7,.2),(2.74,.3,3,1),(3.0,.2,3.4,.7),(4.1,.16,5,.3),(5.4,.1,8,.1)))
    x+=band(R.standard_normal(n),900,5000)*np.exp(-q*60)*2.2;x*=np.minimum(1,q*900)*np.minimum(1,(3.6-q)/.5);x/=np.abs(x).max()
    for d_,h in((0,1),(.13,.22),(.27,.13)):
        i=int((at+d_)*SR);z=x[:max(0,N-i)]
        for c_ in(0,1):j=i+(0 if c_==0 else 330);z=x[:max(0,N-j)];bl[c_,j:j+len(z)]+=z*g*h
for n_ in range(1,13):bong(SK(n_),.30 if 5<=n_<=11 else .36)
bong(B13,.44);bong(SK(12),.12,82.4)
# 1. комната: гул, бокалы, хлопушка
hum(0,.9,.008);whoosh(.75,1.3,.13,200,2500);P('dishes_02',1.9,.09,.2,1.3,.4);P('dishes_01',3.7,.07,-.2,1.6,.3)
whoosh(4.6,1.1,.09,180,1800)
for k in(4.55,5.29,5.91,6.99):P('wood_04',k,.05,-.3,1.8,.1)
whoosh(7.6,1.0,.1,180,2000)
def scrib(a,b,g):
    k=a
    while k<b:whoosh(k,.09,g,1800,6500);k+=.105+.03*np.sin(k*9)
scrib(7.95,8.6,.05);scrib(9.5,10.0,.045)
P('cute_05',8.62,.08,-.2,.8,.3);whoosh(10.28,.55,.15,500,5000);P('plop_02',10.9,.16,-.3,1.5);scrib(11.4,12.4,.075)
P('cute_02',12.55,.09,-.3,1.2,.5)
for i,k in enumerate((12.85,13.05,13.22,13.36)):P('wooden_01',k,.06+.02*i,.1,1.5+.15*i,.12)
# пробка
P('plop_01',CK-.15,.6,.1,.8);sub(CK-.15,.5,95,.25);P('paper_03',CK,.4,-.2,1.2,.3);whoosh(CK,.6,.24,500,6000)
_n=int(1.5*SR);put(band(R.standard_normal(_n),2500,9000)*np.exp(-np.arange(_n)/SR*2.6)*.35,CK-.12,.16,.1)
for i,k in enumerate(np.arange(14.88,15.6,.17)):P(f'sfx100v2_footstep_wood_0{i%4+1}',k,.14,-.1,1.25)
for i,k in enumerate(np.arange(14.45,15.7,.24)):P(f'sfx100v2_footstep_wood_0{i%4+1}',k,.08,-.3,1.0)
P('spring_03',15.68,.12,0,.8,.4)
def wind(a,b,g,fi=.6,fo=.6,lo=250,hi=2200):x=band(R.standard_normal(N),lo,hi);x/=np.abs(x).max();fx[:]+=np.stack([x,np.roll(x,900)])*(.65+.35*np.sin(t*1.7)*np.sin(t*.63+1))*env(a,b,fi,fo)*g
# 2. пинок и погоня
whoosh(KICK-.25,.3,.2);sub(KICK,.6,70,.35);P('hit_02',KICK,.4,-.1,.9,.3);P('spring_02',KICK+.03,.22,0,1.1,.5)
wind(14.5,GO,.05,1,.5);wind(KICK+.3,24.6,.11,.4,.5,500,5000);whoosh(KICK+.65,.8,.45,200,3000)
sub(17.83,.45);P('sfx100v2_stones_02',17.83,.25,0,.8,.4)
def slide(a,b,g):x=band(R.standard_normal(N),700,3800);x/=np.abs(x).max();fx[:]+=x*(.7+.3*np.sin(t*31)*np.sin(t*7.3))*env(a,b,.06,.08)*g
slide(17.83,23.1,.13)
P('cute_05',SK(6)-.38,.09,0,1.4,.3)
sub(CRASH,.75,60,.5);P('bfh1_glass_breaking_01',CRASH,.05,.1,.6,.3);P('sfx100v2_stones_02',CRASH,.5,0,.6,.6);P('stones_01',CRASH+.04,.4,.2,.7,.5);whoosh(CRASH,.6,.4,300,6000);P('spring_05',CRASH+.12,.14,.4,.8,.6)
for q in(.55,.72,.9):P('stones_02',CRASH+q,.12,q-.6,1.1,.2)
whoosh(22.7,.7,.3,200,3500);whoosh(23.1,1.6,.22,150,1800)
P('paper_01',CATCH,.4,.1,1.4,.25);ding(CATCH+.02,1319,.09,.1,3);ding(CATCH+.1,1976,.07,.1,3)
sub(SEATT,.55);P('sfx100v2_wood_hit_02',SEATT,.36,0,.8,.4);P('bfh1_metal_hit_02',SEATT+.02,.15,.1,.9,.4)
# фитиль
def fuse(a,b,g):x=band(R.standard_normal(N),2600,9500)*(1+1.4*(R.random(N)>.9985));x/=np.abs(x).max();fx[:]+=x*env(a,b,.3,.04)*g
fuse(24.2,26.3,.05);fuse(25.9,GO,.2)
rumble(27.4,GO+.1,.22,.7,.05)
# 3. старт
sub(GO,.95,44,1.0);P('sfx100v2_thunder_01',GO,.42,0,1.15,1.8);whoosh(GO-.05,1.3,.7,120,3500)
def jet(a,b,g,fi=.05,fo=.3):x=band(R.standard_normal(N),70,1500);x/=np.abs(x).max();fx[:]+=np.stack([x,np.roll(x,500)])*env(a,b,fi,fo)*(.8+.2*np.sin(t*40))*g
jet(GO,31.8,.5,.05,.9);jet(31.5,37.95,.085,.4,.1);wind(GO+.3,32.0,.17,.3,.9,400,5500)
f_=np.where((t>GO)&(t<31.4),380+520*np.clip((t-GO)/2.2,0,1)**.7,0);fx+=np.sin(2*np.pi*np.cumsum(f_)/SR)*env(GO+.05,31.3,.1,.7)*.045
# салют: хлопок с треском; дальность — фильтр
def boom(at,g,pan=0,cr=1):
    n=int(1.0*SR);q=np.arange(n)/SR;x=band(R.standard_normal(n),40,900)*np.exp(-q*7);x/=np.abs(x).max();put(x,at,g,pan);sub(at,g*.8,60,.45)
    if cr:
        m=int(.9*SR);z=band(R.standard_normal(m)*(R.random(m)>.997)*9,1500,8000)*np.hanning(m);put(z/np.abs(z).max(),at+.16,g*.35,-pan)
for i,q in enumerate((14.3,15.3,19,19.6,21.6,22,26.2,26.9,27.7,41)):boom(q+.1,.07,.6*(-1)**i,0)
for i,q in enumerate((28.95,29.35,29.8,30.2,30.7,31.2,31.6,32.9,33.6,34.5,35.5,36.0,36.9,37.9)):boom(q,.2 if q<32 else .11,.6*(-1)**i)
LK=Lb('g6')+.12;SB=Lb('g6')+1.75
whoosh(31.5,.8,.3,150,1200)   # вход в замедление
boom(LK,.34);boom(SB,.3)
for i,f in enumerate((1047,1319,1568,2093)):ding(LK+.07*i,f,.055,-.2+.1*i,3)
for i in range(4):ding(SB+.05+.11*i,1976 if i%2 else 1661,.06,.2,5)
# записка горит
fuse(BURN,BURN+.9,.12);whoosh(BURN,.6,.2,300,3000);P('cute_06',Lb('g7')+.55,.1,0,1.2,.5)
# ракета чихает, падение
for q in(37.95,38.12,38.27,38.4):P('burble_01',q,.25,.2,.8,.12);boom(q,.1,.2,0)
f_=np.where((t>SLIP+.1)&(t<HIT),1500-1150*np.clip((t-SLIP-.1)/(HIT-SLIP-.1),0,1),0);fx+=np.sin(2*np.pi*np.cumsum(f_)/SR+2*np.sin(t*38))*env(SLIP+.1,HIT-.03,.15,.05)*.05
boom(POPR,.6);boom(POPR+.18,.36,.4);boom(POPR+.3,.36,-.4)
wind(39,HIT,.26,1.0,.06,400,6500);whoosh(41.4,.95,.4,200,5000)
# 4. приземление
sub(HIT,.95,50,.7);P('sfx100v2_wood_hit_02',HIT,.5,0,.65,.4);P('bfh1_glass_breaking_01',HIT+.02,.4,.2,1.0,.9);P('dishes_03',HIT+.05,.4,.3,1,.7);P('dishes_04',HIT+.28,.3,-.1,1,.6);P('bfh1_metal_falling_01',HIT+.36,.3,.1,1.2,.7);P('slime_04',HIT+.1,.3,0,.8)
slide(HIT+.02,HIT+.55,.16)
for i,q in enumerate((.62,.8,.95,1.1,1.3)):P('plop_02',HIT+q,.1,.5*(-1)**i,1.3+.12*i)
P('sfx100v2_footstep_wood_02',HIT+.86,.24,-.3,.8)
for q in(43.12,43.24,43.36):P('sfx100v2_stones_02',q,.05,-.3,2,.08)
P('bubble_01',43.3,.16,-.3,1.4,.4)
for i,q in enumerate((43.75,43.93,44.11,44.27)):P('bubble_02',q,.2,-.3,1.0+.1*i,.16)
P('dishes_01',44.75,.18,-.3,1.3,.3)
P('slime_04',Lb('d1')-.38,.3,.2,.9);whoosh(Lb('d1')-.35,.35,.16)
for i,q in enumerate((.0,.15,.31)):P('dishes_02',Lb('d1',1)+q,.07,.3,1.2+.2*i,.2)
ding(Lb('m2')-.06,1568,.05,.2,4)
P('cute_05',B13+.35,.08,0,.7,.4);whoosh(53.4,1.3,.15,200,2500);hum(54.0,D,.008)
vo=dec(H+'/voice.wav')[:N];vo=np.pad(vo,(0,N-len(vo)))
def scr(k,at,g,pan,d,fo=.25,sp_=1):
    x=dec(H+f'/vo_flac/scream_{k}.flac' if os.path.exists(H+f'/vo_flac/scream_{k}.flac') else H+f'/vo/scream_{k}.wav');e=np.abs(x);x=x[max(0,np.argmax(e>e.max()*.12)-200):]/e.max();x=np.interp(np.arange(0,len(x)-1,sp_),np.arange(len(x)),x)[:int(d*SR)];n=min(len(x),int(fo*SR));x[-n:]*=np.linspace(1,0,n);put(x,at,g,pan)
scr('gosha',KICK+.12,.26,0,1.35,.3);scr('gosha',GO+.12,.24,0,2.1,.6,.95);scr('gosha',SLIP+.15,.26,0,2.0,.3);scr('gosha',40.75,.24,0,1.5,.08,1.06);scr('mama',HIT+.03,.2,.4,.8)
def mus(f,at,a,b,g,fi=.03,fo=.12):m=dec(E+'../../assets/music/'+f);m/=np.sqrt(np.mean(m**2));x=np.zeros(N);i=int(a*SR);q=m[int(at*SR):][:N-i];x[i:i+len(q)]=q;return x*env(a,b,fi,fo)*g
L_='Local_Forecast_-_Elevator.mp3';X_='Volatile_Reaction.mp3'
Q_='Sneaky_Snitch.mp3';H_='Heartwarming.mp3'
bed=mus(Q_,0,.7,CK-.16,.026,.3,.02)
bed+=mus(X_,26,KICK+.02,SEATT-.02,.034,.03,.06)+mus(Q_,8,SEATT+.5,GO-.05,.018,.2,.05)
bed+=mus(X_,40,GO+.02,31.7,.033,.05,.7)+mus(H_,2,31.4,37.95,.034,.7,.12)+mus(X_,30,39.2,HIT-.03,.033,.3,.04)
bed+=mus(L_,6,Lb('d1',1)+.05,B13-.03,.022,.2,.05)+mus(Q_,0,B13+.55,D-.1,.018,.3,.2)
box=lambda x,k:np.convolve(np.pad(x,(k//2,k-1-k//2),'edge'),np.ones(k)/k,'valid') if k<400 else (lambda c:(c[k:]-c[:-k])/k)(np.cumsum(np.pad(x,(k//2+1,k-k//2-1))))[:N]
en=np.clip(box(np.abs(vo),int(.15*SR))/.03,0,1);loud=1+.25*(env(Lb('g3')-.1,Lb('g3',1)+.05)+env(Lb('g4')-.1,Lb('g4',1)+.05)+env(Lb('g6')-.1,Lb('g6',1)+.05));out=bl*(1-.5*en)+fx*(1-.76*en)+vo*1.45*loud+np.stack([bed,np.roll(bed,240)])*(1.5-1.1*en)
out[:,-int(.04*SR):]*=np.linspace(1,0,int(.04*SR));out=np.tanh(out)
sp.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-af','loudnorm=I=-14:TP=-1.2:LRA=9','-ar',str(SR),OUT],input=out.T.astype('<f4').tobytes(),check=True);print('готово',D)
