# звук: python3 mix.py [выход.wav] — voice.wav + CC0-эффекты (engine25/audio/sfx) + ветер/кухня/телевизор + музыка MacLeod (CC BY). Времена берутся из words_gs3.js
import sys,re,json,subprocess as sp,numpy as np,os
H=os.path.dirname(os.path.abspath(__file__));E=H+'/../../../survival/engine25/';SR=48000;OUT=sys.argv[1] if len(sys.argv)>1 else H+'/mix.wav'
s=open(E+'src/words_gs3.js').read();LN=json.loads(re.search(r'LN=(\{.*?\}),WL=',s).group(1));W=json.loads(re.search(r',W=(\[.*?\]),(?:ENV|END)',s).group(1));D=float(re.search(r'END=([\d.]+)',s).group(1));N=int(D*SR);R=np.random.default_rng(5);t=np.arange(N)/SR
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
# моменты, как в gs03.js
POP=8.0;T0=Lb('p2')+.28;LIDO=26.0;WK=Lb('g4',1)+.15;HD=Lb('m2')-1.25;UP=Lb('m2',1)-.05;PT=UP+2.95;FL=PT+.42;TURN=Lb('m4',1)+1.0;JMP=T0+9.3;LND=T0+11.0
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
# 1. хук: дверца, гул, тишина
door(0,.3,.3);ding(.05,2093,.03,.3,6);hum(.2,POP,.012);P('bfh1_glass_hit_01',.2,.1,.4,1.5,.3)
for i,k in enumerate((.27,.5)):P(f'sfx100v2_footstep_wood_0{i+1}',k,.14,-.2,1)
sub(Lb('m1',1)+.12,.34,48,.8);P('cute_05',Lb('m1',1)+.35,.05,0,.7,.4)
P('plop_02',Lb('m1')-.02,.12,-.4,1.3)
# лезет, застрял, хлопнуло
for k,g_,r in((5.9,.14,.8),(6.5,.2,.66),(6.95,.2,.6),(7.4,.24,.55)):P('wooden_01',k,g_,0,r,.3)
P('spring_01',7.0,.09,0,.7,.6)
P('plop_02',POP-.02,.55,0,.7);sub(POP,.5);P('spring_05',POP+.05,.16,0,.9,.5);whoosh(POP,.9,.3,200,5000)
sub(POP+1.05,.35);P('sfx100v2_wood_hit_02',POP+1.05,.18,0,.7,.3);P('plop_02',POP+.72,.25,.2,1.1);run(POP+.8,10.2,.15,.1,.4,0,1.4)
wind(9.0,PT,.07,1.2,.3);ding(10.5,1568,.05,-.3,2.2);ding(10.62,1976,.05,.1,2.2);ding(10.74,2349,.05,.4,2.2)
# 2. спуск и лавина
P('wooden_01',T0-.22,.24,0,.7,.4);whoosh(T0,.8,.24,200,3000)
wind(T0,LND+1.6,.17,1.2,1.4,500,6500);rumble(T0+1.2,JMP+.6,.34,.8,.8)
for i,k in enumerate(np.arange(T0+1.8,JMP,.27)):P('sfx100v2_footstep_wood_0%d'%(i%4+1),k,.07+.05*(i%3),.6*np.sin(i*2.1),.5+.1*(i%3));(sub(k,.1+.05*(i%2),50,.25))
for k in(T0+2.2,T0+4.1,T0+4.95,T0+6.2,T0+7.7):whoosh(k-.2,.5,.26,300,5000)
sub(JMP,.4);P('spring_02',JMP,.18,0,.8,.7);whoosh(JMP+.1,1.5,.26,200,2600);sub(LND,.6,52,.6);P('sfx100v2_wood_hit_02',LND,.3,0,.6,.4);whoosh(LND,.9,.3,500,7000)
P('wooden_01',25.2,.1,0,.9,.4)
# 3. пломбир
P('plop_02',LIDO+.12,.34,-.2,1.1);P('paper_02',LIDO+.2,.12,-.2,1.2,.2)
P('cute_05',Lb('g4')-.42,.07,0,.8,.4);P('spring_04',Lb('g4',1)+.05,.09,0,.8,.4)
for i,k in enumerate(np.arange(WK+.1,Lb('p4')-.15,.17)):P('sfx100v2_footstep_wood_0%d'%(i%4+1),k,.07,.2,.8,.1);whoosh(k,.09,.05,1500,6000)
# 4. костёр деда
fr=np.zeros(N)
for k in np.arange(WK+1,UP,.045):
    if R.random()<.5:i=int(k*SR);m=int(R.integers(60,380));fr[i:i+m]+=R.standard_normal(m)*np.exp(-np.arange(m)/(m/4))*R.random()
fx+=band(fr,900,7000)*env(WK+1,UP,1.2,.2)*.16
sub(Lb('p4')-.05,.22);P('cute_05',Lb('d1',1)+.12,.06,0,.75,.4)
# 5. рука, взлёт
rumble(HD-.25,UP+.6,.4,.7,.6);wind(HD,PT,.12,.6,.25,150,1200);whoosh(HD+.2,1.1,.42,90,900);sub(HD+1.2,.7,44,.7);P('bfh1_wood_falling_01',HD+1.2,.3,0,.6,.7)
P('plop_02',UP,.5,0,.55);whoosh(UP,1.3,.45,150,3500);wind(UP,PT+.1,.24,.5,.15,400,7000)
for k in(UP+1.1,UP+1.8,UP+2.4):whoosh(k,.45,.24,300,6000)
# вылетели на кухню
P('plop_02',PT,.6,0,.8);whoosh(PT-.1,.5,.3,300,6000)
for q,p in((FL,0),(FL+.1,.4),(FL+.18,.2)):sub(q,.42);P('sfx100v2_wood_hit_02',q,.26,p,.75,.3);P('sfx100v2_footstep_wood_01',q+.02,.22,p,.7)
P('spring_05',FL+.12,.1,0,.8,.4);ding(PT+.34,1319,.08,-.4,3)
hum(FL+.4,D,.008);clock(Lb('m3',1)+.3,Lb('m4')-.2,.09)
ding(Lb('m4',1)+.25,1175,.05,0,3);P('cute_05',Lb('m4',1)+.2,.06,0,.8,.4)
whoosh(TURN,1.1,.12,200,2600);P('wooden_01',TURN-.4,.1,0,.8,.3)
sub(Lb('p6',1)+.05,.3,50,.7);P('wooden_01',Lb('p6',1)+.3,.1,.3,1.1,.4);shut(D-.16,.34)
vo=dec(H+'/voice.wav')[:N];vo=np.pad(vo,(0,N-len(vo)))
def scr(k,at,g,pan,d,fo=.25,sp_=1):
    x=dec(H+f'/vo_flac/scream_{k}.flac' if os.path.exists(H+f'/vo_flac/scream_{k}.flac') else H+f'/vo/scream_{k}.wav');e=np.abs(x);x=x[max(0,np.argmax(e>e.max()*.12)-200):]/e.max();x=np.interp(np.arange(0,len(x)-1,sp_),np.arange(len(x)),x)[:int(d*SR)];n=min(len(x),int(fo*SR));x[-n:]*=np.linspace(1,0,n);put(x,at,g,pan)
scr('gosha',JMP+.15,.3,.3,1.5);scr('papa',JMP+.2,.26,-.3,1.4)
scr('papa',UP+.12,.24,-.4,3,.3,.85);scr('papa',UP+2.0,.2,-.2,1.5,.3,.95);scr('gosha',UP+.2,.2,.1,PT-UP+.3);scr('ded',UP+.3,.2,.5,3,.3,.8);scr('ded',UP+2.1,.18,.3,1.4,.3,.9)
def mus(f,at,a,b,g,fi=.03,fo=.12):m=dec(E+'../../assets/music/'+f);m/=np.sqrt(np.mean(m**2));x=np.zeros(N);i=int(a*SR);q=m[int(at*SR):][:N-i];x[i:i+len(q)]=q;return x*env(a,b,fi,fo)*g
L_='Local_Forecast_-_Elevator.mp3';X_='Volatile_Reaction.mp3'
bed=mus(L_,6,.05,Lb('m1',1)+.05,.015,.2,.04)+mus('Sneaky_Snitch.mp3',0,Lb('n1')-.1,POP-.02,.026,.04,.04)
bed+=mus(X_,26,POP+1.0,LIDO+.05,.032,.4,.12)+mus('Sneaky_Snitch.mp3',8,WK,Lb('p4')-.15,.02,.1,.05)+mus(X_,28,HD+.2,PT+.02,.034,.5,.05)
bed+=mus('Sneaky_Snitch.mp3',0,TURN-.2,D,.026,.05,.1)
box=lambda x,k:np.convolve(np.pad(x,(k//2,k-1-k//2),'edge'),np.ones(k)/k,'valid') if k<400 else (lambda c:(c[k:]-c[:-k])/k)(np.cumsum(np.pad(x,(k//2+1,k-k//2-1))))[:N]
en=np.clip(box(np.abs(vo),int(.15*SR))/.03,0,1);loud=1+.3*(env(Lb('g2')-.1,Lb('p3',1)+.1)+env(Lb('p2')-.1,Lb('p2',1)+.1)+env(Lb('m2')-.1,Lb('m2',1)+.05));out=fx*(1-.68*en)+vo*1.45*loud+np.stack([bed,np.roll(bed,240)])*(1.5-1.1*en)
out[:,-int(.04*SR):]*=np.linspace(1,0,int(.04*SR));out=np.tanh(out)
sp.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-af','loudnorm=I=-14:TP=-1.2:LRA=9','-ar',str(SR),OUT],input=out.T.astype('<f4').tobytes(),check=True);print('готово',D)
