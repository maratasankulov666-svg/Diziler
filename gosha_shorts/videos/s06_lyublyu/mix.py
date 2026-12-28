# звук: python3 mix.py [выход.wav] — voice.wav + CC0-эффекты (engine25/audio/sfx) + ветер/кухня/телевизор + музыка MacLeod (CC BY). Времена берутся из words_gs6.js
import sys,re,json,subprocess as sp,numpy as np,os
H=os.path.dirname(os.path.abspath(__file__));E=H+'/../../../survival/engine25/';SR=48000;OUT=sys.argv[1] if len(sys.argv)>1 else H+'/mix.wav'
s=open(E+'src/words_gs6.js').read();LN=json.loads(re.search(r'LN=(\{.*?\}),WL=',s).group(1));W=json.loads(re.search(r',W=(\[.*?\]),(?:ENV|END)',s).group(1));D=float(re.search(r'END=([\d.]+)',s).group(1));N=int(D*SR);R=np.random.default_rng(5);t=np.arange(N)/SR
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
# моменты, как в gs06.js
SEND=2.98;ARR=5.4;RPL=8.95;OFF=9.45;DROP=11.45;RUN1=11.7;TOSS=21.5;TL=22.25;GO=24.6;BRK=28.95;JMP=29.2;LND=30.7;UP=37.1;HUG=38.15;TURN=43.0;WINT=47.75;DING=48.3;THR=51.75;SPL=52.08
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

# 1. комната: печатает, сквозняк из разбитого окна
hum(0,3.2,.006);wind(0,3.3,.05,.05,.3,300,1800);clock(0,3,.03)
for i,k in enumerate(np.arange(.05,2.2,.13)):P('switch_01',k,.07+.02*(i%3),.1,1.9+.1*(i%4),.05)
ding(1.2,2093,.02,.5,9)
P('switch_02',SEND-.06,.2,0,1.3,.1);P('plop_02',SEND,.3,0,1.5,.3)
# сердце летит
whoosh(SEND,.6,.34,400,5000);whoosh(3.35,.9,.38,250,3800);whoosh(4.1,1.3,.3,200,3000)
for i,f in enumerate((784,988,1175,1319,1568,1760,2093,2349)):ding(3.05+.27*i,f,.045,.7*(-1)**i,5)
wind(3.4,29.6,.055,.6,.5)
# телефон мамы
ding(ARR,1319,.13,.1,4);ding(ARR+.12,1760,.13,.1,4);P('cute_02',ARR+.25,.08,0,1.3,.4)
sub(L_M2:=Lb('m2')-.08,.4,62,.5)
P('bell_01',L_M2,.1,0,.6,.5)
for k in np.arange(8.3,8.9,.09):P('switch_01',k,.07,0,2,.05)
P('plop_02',RPL,.26,.2,1.2,.3)
for q in(OFF,OFF+.17):ding(q,311,.12,0,7)
sub(OFF,.3,50,.5)
# пакет с апельсинами и бег
P('paper_03',DROP,.3,.1,.9,.35);sub(DROP+.3,.3,80,.2)
for i,q in enumerate((.42,.5,.6,.72,.85)):P('plop_02',DROP+q,.09,.3*(-1)**i,.9+.12*i,.15)
def snowrun(a,b,st,g,p0=0,p1=0):
    for i,k in enumerate(np.arange(a+.05,b,st)):P('sfx100v2_stones_02',k,g*(1 if i%2 else .8),p0+(p1-p0)*(k-a)/(b-a),1.5+.12*(i%3),.13)
snowrun(RUN1,14.2,.2,.15,.3,0);snowrun(14.5,16.95,.2,.13);snowrun(14.75,17.05,.23,.13,.4,.2);snowrun(19.6,21.4,.17,.15);snowrun(19.8,21.5,.21,.13,.3,.3)
def scrape(at,g):whoosh(at,.4,g,900,5200)
for q in(11.9,12.9,13.8):scrape(q,.07)
for q in(14.2,16.95):whoosh(q,.35,.2,500,4000)
P('cute_05',Lb('p1',1)+.02,.09,0,.8,.3)
for q in(15.4,16.0,16.5):scrape(q,.06)
P('wooden_01',18.7,.2,-.3,.9,.3)
# прыжок в кузов, мотор
for i,k in enumerate((0,.04,.1)):
    whoosh(TOSS+k,.6,.16,250,2500);sub(TL+k,.45,75,.3);P('sfx100v2_wood_hit_02',TL+k,.28,.2*(i-1),.8+.1*i,.4)
P('spring_03',TOSS,.14,0,1,.5)
def motor(a,b,f0,f1,g):
    f_=f0+(f1-f0)*np.clip((t-a)/(b-a),0,1);ph=2*np.pi*np.cumsum(f_)/SR;x=np.sin(ph)+.6*np.sin(2*ph+.4)+.45*np.sin(3*ph)+.3*np.sin(.5*ph);fx[:]+=np.tanh(x*(1+.35*np.sin(ph*.5)))*env(a,b,.12,.15)*g
for q in(21.0,21.35,21.7):motor(q,q+.25,34,30,.11)
P('sfx100v2_metal_hit_02',22.4,.16,-.2,.7,.4);motor(22.45,GO,38,42,.10);motor(GO-.05,BRK,58,118,.14);motor(BRK-.02,34.2,44,36,.055)
P('sfx100v2_thunder_01',GO,.16,0,1.7,.6);whoosh(GO,.9,.3,150,2500)
# сирена пожарной: приближается, стоит у дома, сдувается после «просто люблю»
def siren(a,b,g):
    f_=620+240*np.sin(2*np.pi*.95*(t-a));ph=2*np.pi*np.cumsum(f_)/SR;x=np.sin(ph)+.35*np.sin(2*ph)+.2*np.sin(3*ph);fx[:]+=np.stack([x*.85,np.roll(x,400)])*g*env(a,b,.2,.25)
G_=np.interp(t,[23.6,25.2,27.2,29.2,30.6,31.4,34.4,34.7],[0,.03,.075,.07,.045,.022,.018,.012]);siren(23.6,36.3,G_)
E0=36.3;e_=t-E0;f_=np.where((e_>0)&(e_<1.0),620*np.exp(-1.7*np.clip(e_,0,1))*(1+.05*np.sin(t*40)),0);x=np.sin(2*np.pi*np.cumsum(f_)/SR);fx+=x*env(E0,E0+1.0,.04,.3)*.055
# дорога и торможение
rumble(GO,BRK,.2,.4,.1)
for q in(25.5,26.3,27.05,27.8):P('bfh1_metal_hit_02',q,.07,.2,.8,.25);sub(q,.25,70,.2)
x=band(R.standard_normal(N),1200,5200);x/=np.abs(x).max();fx+=x*env(BRK-.35,JMP+.15,.05,.15)*.3
f_=np.where((t>BRK-.35)&(t<JMP+.2),1900-900*np.clip((t-BRK+.35)/.7,0,1),0);fx+=np.sin(2*np.pi*np.cumsum(f_)/SR+3*np.sin(t*90))*env(BRK-.35,JMP+.1,.04,.12)*.04
sub(BRK,.5,60,.4);whoosh(JMP,1.4,.4,200,3000);P('spring_05',JMP,.16,0,.7,.7)
# приземление
for i,(k,p_) in enumerate(((0,-.3),(.05,0),(.12,.2),(.19,.4))):sub(LND+k,.6-.08*i,58,.4);P('sfx100v2_wood_hit_02',LND+k,.42,p_,.7+.08*i,.4)
P('dishes_03',LND+.08,.2,.4,1,.6);whoosh(LND,.5,.2,600,4000)
# тишина: сверчок-часы, ответ
clock(33.9,37,.05);P('cute_05',34.15,.05,.2,1.2,.3)
ding(Lb('g3')+.72,1047,.05,0,2.5);ding(Lb('g3')+.86,1319,.05,0,2.5);ding(Lb('g3')+1.0,1568,.05,0,2.5)
run(UP+.1,HUG,.19,.12,-.3,.1,1.2);run(UP+.2,HUG+.1,.22,.11,.4,.1,1.0)
sub(HUG,.32,72,.3);P('slime_04',HUG,.08,0,1.6,.2)
for i,f in enumerate((784,988,1175,1568)):ding(HUG+.05+.09*i,f,.045,-.2+.1*i,2.5)
P('plop_02',Lb('g4'),.16,0,1.3,.3);P('plop_02',Lb('g4')+.25,.18,.1,1.6,.3);P('plop_02',Lb('g4')+1.15,.18,-.2,1.1,.3)
# «А окно кто разбил?»
wind(42.8,WINT,.13,.5,.3,300,2600);P('bfh1_glass_hit_01',42.95,.16,.5,1,.6);ding(43.0,233,.10,0,2);sub(43.0,.4,48,.8)
P('nose.ogg'[:-4],42.55,.1,.2,1,.4)
P('cute_06',Lb('g5',1)+.02,.09,0,.8,.4)
whoosh(46.3,1.5,.3,180,2600);wind(WINT-.3,D,.12,.4,.1,250,2400)
# снеговик
sub(48.0,.5,44,1.2);ding(48.0,196,.08,0,1.4);ding(48.0,207.6,.06,.2,1.4)
ding(DING,1319,.14,-.1,4);ding(DING+.12,1760,.14,-.1,4);P('plop_02',DING+.35,.2,0,1.2,.3)
for q in(49.9,50.25,50.55):P('sfx100v2_stones_02',q,.12,.1,1.1,.25)
rumble(48.4,THR,.14,2.4,.05)
whoosh(THR-.12,.45,.5,300,4500);sub(SPL,.95,58,.6);P('slime_04',SPL,.4,0,.9,.4);P('sfx100v2_stones_02',SPL,.6,0,.6,.45)
vo=dec(H+'/voice.wav')[:N];vo=np.pad(vo,(0,N-len(vo)))
def scr(k,at,g,pan,d,fo=.25,sp_=1):
    x=dec(H+f'/vo_flac/scream_{k}.flac' if os.path.exists(H+f'/vo_flac/scream_{k}.flac') else H+f'/vo/scream_{k}.wav');e=np.abs(x);x=x[max(0,np.argmax(e>e.max()*.12)-200):]/e.max();x=np.interp(np.arange(0,len(x)-1,sp_),np.arange(len(x)),x)[:int(d*SR)];n=min(len(x),int(fo*SR));x[-n:]*=np.linspace(1,0,n);put(x,at,g,pan)
scr('ded',GO+1.75,.22,-.2,1.5,.4);scr('all',JMP+.03,.26,0,1.45,.2,1.02);scr('all',JMP+.1,.15,.4,1.35,.2,.72)
x=dec(H+'/vo_flac/sob_papa.flac');x=x[np.argmax(np.abs(x)>.05*np.abs(x).max()):][:int(1.5*SR)]/np.abs(x).max();x[-4000:]*=np.linspace(1,0,min(4000,len(x)));put(x,Lb('p3',1)+.08,.13,.25)
def mus(f,at,a,b,g,fi=.03,fo=.12):m=dec(E+'../../assets/music/'+f);m/=np.sqrt(np.mean(m**2));x=np.zeros(N);i=int(a*SR);q=m[int(at*SR):][:N-i];x[i:i+len(q)]=q;return x*env(a,b,fi,fo)*g
Q_='Sneaky_Snitch.mp3';H_='Heartwarming.mp3';X_='Volatile_Reaction.mp3'
bed=mus(H_,2,.05,L_M2-.02,.03,.1,.04)+mus(Q_,0,L_M2+.5,DROP,.018,.2,.05)
bed+=mus(X_,26,DROP+.05,LND-.02,.031,.05,.06)
bed+=mus(H_,2,Lb('g3')+.7,42.75,.034,.5,.12)+mus(Q_,0,43.3,47.4,.022,.2,.4)
box=lambda x,k:np.convolve(np.pad(x,(k//2,k-1-k//2),'edge'),np.ones(k)/k,'valid') if k<400 else (lambda c:(c[k:]-c[:-k])/k)(np.cumsum(np.pad(x,(k//2+1,k-k//2-1))))[:N]
en=np.clip(box(np.abs(vo),int(.15*SR))/.03,0,1);loud=1+.2*(env(Lb('g3')-.1,Lb('g3',1)+.05)+env(Lb('g4')-.1,Lb('g4',1)+.05)+env(Lb('d1')-.1,Lb('d1',1)+.05));out=fx*(1-.76*en)+vo*1.45*loud+np.stack([bed,np.roll(bed,240)])*(1.5-1.1*en)
out[:,-int(.04*SR):]*=np.linspace(1,0,int(.04*SR));out=np.tanh(out)
sp.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-af','loudnorm=I=-14:TP=-1.2:LRA=9','-ar',str(SR),OUT],input=out.T.astype('<f4').tobytes(),check=True);print('готово',D)
