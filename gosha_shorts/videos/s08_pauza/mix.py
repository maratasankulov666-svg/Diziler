# звук: python3 mix.py [выход.wav] — voice.wav + CC0-эффекты (engine25/audio/sfx) + ветер/кухня/телевизор + музыка MacLeod (CC BY). Времена берутся из words_gs8.js
import sys,re,json,subprocess as sp,numpy as np,os
H=os.path.dirname(os.path.abspath(__file__));E=H+'/../../../survival/engine25/';SR=48000;OUT=sys.argv[1] if len(sys.argv)>1 else H+'/mix.wav'
s=open(E+'src/words_gs8.js').read();LN=json.loads(re.search(r'LN=(\{.*?\}),WL=',s).group(1));W=json.loads(re.search(r',W=(\[.*?\]),(?:ENV|END)',s).group(1));D=float(re.search(r'END=([\d.]+)',s).group(1));N=int(D*SR);R=np.random.default_rng(5);t=np.arange(N)/SR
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
# моменты, как в gs08.js
HITC=1.32;SIT=1.68;POP=1.72;CAT=2.12;PRS=2.9;THR=1.5;FL1=7.95;BOW1=10.3;SPIN=11.62;JC=12.76;JCL=13.18;TRY=15.7;STAND=18.3;WAVE=20.55;PALM=23.55;TICK=27.75;U=28.6;HUG=30.5;HUGL=30.82;DOWN=33.75;DED=34.95;HOP=40.35;LAST=46.35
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

W0=1.86
def heart(at,g):sub(at,g,46,.28);sub(at+.2,g*.7,42,.25)
def step1(at,g,pan=0,rate=1.1):P(f'sfx100v2_footstep_wood_0{int(at*37)%4+1}',at,g,pan,rate)
def steps(L,g,p0=0,p1=0,rate=1.1):
    for i,k in enumerate(L):step1(k,g*(1 if i%2 else .85),p0+(p1-p0)*i/max(1,len(L)-1),rate+.05*(i%3))
# 1. шлёп подошвой в объектив, сползает; погоня
P('slime_04',0,.5,0,1.1,.35);sub(0,.6,70,.3);whoosh(.12,.45,.2,200,1600)
steps(np.arange(.1,1.3,.16),.2,.3,-.1,1.3);steps(np.arange(.06,1.4,.2),.17,.5,.3,.9)
for i,k in enumerate((.35,.6,.8,1.05,1.3)):P('plop_02',k,.05,.3,1.5+.15*i,.1)
P('nose',1.18,.12,0,1.2,.35);sub(HITC,.35,90,.18);whoosh(HITC,.4,.22,300,2600)
P('spring_05',SIT,.22,-.1,.85,.7);sub(SIT,.5,64,.35);P('sfx100v2_wood_hit_02',SIT+.02,.22,-.1,.7,.3)
P('plop_02',POP,.22,0,1.1,.2);whoosh(POP,.4,.12,600,4000);P('wood_04',CAT,.25,0,1.3,.1)
# тапок летит: свист тормозит вместе с миром
n=int(1.42*SR);q=np.arange(n)/SR;w_=np.where(q<.4,1,np.clip(1-(q-.4)*2.2,.13,1));f_=26*w_;ph=2*np.pi*np.cumsum(f_)/SR
x=band(R.standard_normal(n),350,2600)*(.35+.65*np.abs(np.sin(ph/2))**3)*(.35+.65*q/1.42);x*=np.minimum(1,q/.1);put(x/np.abs(x).max(),THR,.26,.3)
dr=np.sin(2*np.pi*np.cumsum(np.interp(q,[0,.4,1.42],[95,95,38]))/SR)*np.clip(q/.5,0,1)*.13;put(dr,THR,1)
heart(2.25,.35);heart(2.62,.42)
# ЩЁЛК и тишина
P('switch_02',PRS-.03,.6,0,1.0,.12);P('switch_01',PRS+.01,.4,0,.8,.08);sub(PRS,.6,40,.9)
def drone(a,b,g,f=62):fx[:]+=(np.sin(2*np.pi*f*t)+.5*np.sin(2*np.pi*f*1.498*t+1)+.25*np.sin(2*np.pi*f*2.01*t))*(.8+.2*np.sin(t*.9))*env(a,b,.5,.05)*g
def air(a,b,g):x=band(R.standard_normal(N),1800,7000);x/=np.abs(x).max();fx[:]+=x*env(a,b,.4,.03)*g
drone(PRS+.1,U,.012);air(PRS+.1,U,.014)
P('plop_02',3.5,.08,0,2.0,.1);ding(3.95,1568,.07,.1,3);ding(4.05,1175,.03,.1,3)
# пульт — на подлокотник
P('wood_04',5.7,.16,-.1,.9,.12)
# облёт: хрустальный звон, проходим мимо каждого
for k,p_,f in((5.3,.4,1319),(5.9,.3,1568),(6.75,.5,1760),(7.5,.3,1175)):ding(k,f,.028,p_,2);whoosh(k-.15,.6,.05,500,3500)
P('spring_03',5.8,.06,-.2,1.2,.3);steps(np.arange(6.25,7.7,.19),.13,-.2,.3,1.2)
P('plop_02',FL1+.6,.22,.2,1.4,.2);ding(FL1+.65,1760,.06,.2,4)
steps(np.arange(9.15,10.25,.17),.13,.3,-.1,1.25)
for i in range(4):P('paper_03',BOW1+.2+.13*i,.07,0,1.6+.2*i,.1)
P('plop_02',BOW1+.76,.24,0,1.2,.2);ding(BOW1+.8,1568,.06,0,4)
steps((11.25,11.42,11.56),.13)
# взял тапок рукой, развернул к папе, отпустил
P('plop_02',SPIN+.03,.16,.1,.9,.12);whoosh(SPIN+.12,.4,.12,400,3000);P('plop_02',SPIN+.52,.12,.1,1.5,.1);ding(SPIN+.55,1568,.05,.1,4);steps((12.2,12.36,12.52),.13)
whoosh(JC,.4,.2,300,2600);P('spring_05',JCL,.2,-.1,.95,.6);sub(JCL,.4,66,.3)
for k in(13.55,14.4):candy(k,.1);P('plop_02',k+.36,.1,0,1.4,.12);P('eat_01',k+.42,.15,0,1.2,.25);P('eat_02',k+.66,.1,0,1.2,.22)
P('wood_04',TRY-.48,.12,-.1,1.2,.1)
# «не работает»: пустые щелчки в тишине
for i,k in enumerate(np.arange(TRY+.03,17.15,.331)):P('switch_01',k,.34-.02*i,0,1.15,.07);P('switch_02',k+.05,.12,0,1.5,.05)
P('switch_02',17.22,.3,0,.7,.1);sub(17.2,.35,40,1.0)
rumble(17.2,U-.05,.035,2,.02,28,80);wind(17.8,U,.03,1.5,.03,200,900)
P('sfx100v2_wood_hit_02',17.8,.1,-.2,1.2,.2)
for k in np.arange(17.9,PALM,1.05):heart(k,.13)
steps((19.15,19.5,19.85,20.2),.16,-.2,0,.95)
for i in range(5):whoosh(WAVE+.18+.15*i,.14,.05,500,2500)
for i,k in enumerate(np.arange(PALM,TICK-.9,.95)):heart(k,.13+.02*i)
P('nose',24.75,.07,0,1.3,.3);P('nose',26.2+1.3,.05,0,1.1,.3)
# ТИК… и всё срывается
for i,k in enumerate((TICK,TICK+.42)):P('wood_04',k,.5,0,2.2-.3*i,.07);P('switch_01',k,.2,0,1.2,.05)
x=np.arange(int(.45*SR))/SR;put(band(R.standard_normal(len(x)),200,3000)*(x/.45)**3*.5,U-.45,.5)
sub(U,.9,60,.6);whoosh(U,.5,.4,300,5000);P('sfx100v2_thunder_01',U,.14,0,1.8,.5)
P('slime_04',U+.24,.55,-.4,1.3,.25);P('bfh1_metal_hit_02',U+.24,.12,-.4,1.4,.4);sub(U+.24,.5,85,.25)
step1(U+.45,.26,.3,.8);step1(U+.35,.12,.5,1.3)
step1(U+.5,.3,-.4,.75);step1(U+.82,.24,-.4,.8);P('sfx100v2_wood_hit_02',U+1.0,.22,-.2,1.2,.25)
for i in range(6):P('plop_02',U+.45+.07*i,.12,-.3,.9+.17*(i%4),.12)
x=band(R.standard_normal(int(.3*SR)),900,6000);x*=np.exp(-np.arange(len(x))/SR*14);put(x/np.abs(x).max(),U+.02,.35,.7);ding(U+1.12,1568,.07,.3,4)
for i in range(5):ding(U+.95+.22*i,2093+180*(i%2),.018,-.4,5)
# прыжок к маме
whoosh(HUG,.35,.15,300,2500);sub(HUGL,.35,72,.3);P('slime_04',HUGL,.07,0,1.6,.2)
for i,f in enumerate((784,988,1175,1568)):ding(HUGL+.95+.1*i,f,.04,-.2+.1*i,2.2)
# дед
steps(np.arange(34.12,34.9,.14),.24,.6,.2,.95);P('slime_04',DED-.02,.3,.1,1.4,.15);sub(DED,.4,62,.3)
ding(Lb('g5')+2.2,1319,.05,0,4);ding(Lb('g5')+2.32,1760,.05,0,4)
P('paper_03',37.1,.06,-.3,1.2,.2)
# на одной ножке
for st,Pp,n_,g,p0,p1,r in((40.49,.406,8,.2,0,-.7,1.25),(40.30,.413,10,.2,-.1,-.7,.95),(40.91,.384,11,.24,-.1,-.7,.7),(41.08,.392,12,.17,.2,-.6,1.0),(41.70,.391,12,.12,.4,-.5,1.5)):
    steps([st+Pp*i for i in range(1,n_+1) if st+Pp*i<44.6],g*1.5,p0,p1,r)
for i in range(8):P('spring_03',40.7+.41*i,.045,-.1*i,1.2+.1*(i%2),.2)
# дед один
drone(43.6,LAST+.1,.016,55);wind(43.4,LAST,.035,.8,.2,250,1500);P('wooden_01',45.2,.09,.1,1.2,.3);P('paper_01',45.2,.07,.1,.8,.4)
for k in(43.8,44.9,46.0):heart(k,.12)
whoosh(LAST-.05,.7,.55,250,4200)
vo=dec(H+'/voice.wav')[:N];vo=np.pad(vo,(0,N-len(vo)))
def mus(f,at,a,b,g,fi=.03,fo=.12):m=dec(E+'../../assets/music/'+f);m/=np.sqrt(np.mean(m**2));x=np.zeros(N);i=int(a*SR);q=m[int(at*SR):][:N-i];x[i:i+len(q)]=q;return x*env(a,b,fi,fo)*g
Q_='Fluffing_a_Duck.mp3';H_='Heartwarming.mp3';S_='Sneaky_Snitch.mp3'
bed=mus(Q_,0,0,W0,.03,.02,.02)+mus(S_,0,7.3,14.9,.024,.8,.9)
# музыка вязнет вместе с миром
m=mus(Q_,0,0,PRS,.03,.02,.02);i0=int(W0*SR);k_=int((PRS-W0)*SR);u_=np.cumsum(np.interp(np.arange(k_),[0,k_],[1,.18]));bed[i0:i0+k_]+=np.interp(i0+u_,np.arange(N),m)*np.linspace(1,.5,k_)
bed+=mus(H_,2,HUGL+.2,34.0,.036,.4,.15)+mus(Q_,0,36.6,40.3,.028,.1,.05)+mus(Q_,3.7,40.3,43.8,.05,.05,.6)
box=lambda x,k:np.convolve(np.pad(x,(k//2,k-1-k//2),'edge'),np.ones(k)/k,'valid') if k<400 else (lambda c:(c[k:]-c[:-k])/k)(np.cumsum(np.pad(x,(k//2+1,k-k//2-1))))[:N]
en=np.clip(box(np.abs(vo),int(.15*SR))/.03,0,1);loud=1;out=fx*(1-.76*en)+vo*1.45*loud+np.stack([bed,np.roll(bed,240)])*(1.5-1.1*en)
out[:,-int(.04*SR):]*=np.linspace(1,0,int(.04*SR));out=np.tanh(out)
sp.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-af','loudnorm=I=-14:TP=-1.2:LRA=9','-ar',str(SR),OUT],input=out.T.astype('<f4').tobytes(),check=True);print('готово',D)
