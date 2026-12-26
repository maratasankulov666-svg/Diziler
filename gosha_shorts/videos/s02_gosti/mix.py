# звук: python3 mix.py [выход.wav] — voice.wav + CC0-эффекты (engine25/audio/sfx) + ветер/кухня/телевизор + музыка MacLeod (CC BY). Времена берутся из words_gs2.js
import sys,re,json,subprocess as sp,numpy as np,os
H=os.path.dirname(os.path.abspath(__file__));E=H+'/../../../survival/engine25/';SR=48000;OUT=sys.argv[1] if len(sys.argv)>1 else H+'/mix.wav'
s=open(E+'src/words_gs2.js').read();LN=json.loads(re.search(r'LN=(\{.*?\}),WL=',s).group(1));W=json.loads(re.search(r',W=(\[.*?\]),(?:ENV|END)',s).group(1));D=float(re.search(r'END=([\d.]+)',s).group(1));N=int(D*SR);R=np.random.default_rng(5);t=np.arange(N)/SR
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
# начала планов, как в gs02.js
T2=Lb('m1')-.75;T3=Lb('m3')-1.5;T4=Lb('n2')-.45;T5=Lb('p1',1)+.3;T6=Lb('z1')-.62;T7=Lb('p2',1)+.62;T8=Lb('t1')-.5;T8b=Lb('t1',1)+.14;T9=Lb('g3',1)+.42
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
# 1. ХУК: ваза на стол, чай, усы отклеились
whoosh(0,.55,.16,300,4000);candy(.12);P('bfh1_glass_hit_01',.62,.3,.3,1.25,.5);P('sfx100v2_wood_hit_02',.62,.12,.3,1.2,.3);sub(.62,.18)
pour(.45,Lb('n1')+2.3,.035);VY=wd('n1','вы');P('paper_02',VY-.22,.34,0,.75,.3);P('spring_02',VY+.02,.17,0,1.15,.7);P('plop_02',VY+.6,.34,0,1.2);pour(Lb('m0')+.25,T2,.04)
# 2. рука к вазе — окрик, щётка
candy(T2+.45,.2);J=Lb('m1');P('spring_04',J+.02,.16,.2,1.1,.4);sub(J+.02,.2);WH=Lb('m2',1)+.5;P('cute_05',WH-.12,.07,0,1.1,.4);whoosh(WH-.05,.55,.36,300,6000);ding(WH+.44,1568,.07,0,5);ding(WH+.52,2093,.06,.2,5)
P('sfx100v2_wood_01',WH+1.15,.26,-.2,1.2,.3);whoosh(T3-.2,.3,.16,300,5000)
# 3. порог: усы, звонок, дверь
g=.6+.4*np.sin(t*2.1)*np.sin(t*.9+1);w=band(R.standard_normal(N),180,900);w/=np.abs(w).max();fx+=w*g*(env(T3,T4,.04,.08)*.13+env(T8b,T9,.04,.06)*.12)
P('plop_02',T3+.42,.4,0,.95);sub(T3+.42,.2);ring(Lb('m3')-.72,.2,.3);OP=Lb('m4')-.32;door(OP,.36,.2)
# 4. приём: тапки, хрусталь, кресло
P('plop_01',T4+.05,.22,-.1,1.1);P('sfx100v2_footstep_wood_01',T4+.35,.22,0,1.1)
run(Lb('n2',1)-.4,Lb('n3')+.1,.14,.13,-.4,.1,1.3)
for i,k in enumerate((.05,.17,.29,.41)):ding(Lb('n3')+k,(1568,1976,2349,3136)[i],.05,-.3+.2*i,3.5)
run(Lb('n3',1)-.12,Lb('n3',1)+.75,.14,.13,0,.5,1.3)
UP=wd('n4','встал')
for k,g_,r in((Lb('n4')+.4,.16,.75),(UP-.05,.24,.62),(UP+.28,.24,.55),(UP+.52,.2,.7)):P('wooden_01',k,g_,.1,r,.34)
P('bfh1_wood_falling_01',UP+.84,.34,.1,.75,.7);sub(UP+.86,.42);P('spring_05',UP+.62,.12,0,.8,.4);ding(Lb('n4',1)-.05,1175,.07,0,3)
# 5. стол: жуёт, тишина с часами, усы сползают, звонок
candy(T5+.1,.2);GO=wd('m5','Гош');chew(T5+.85,GO,.09);clock(GO+.45,T6-.45,.08);P('paper_02',GO+.55,.3,0,.6,.5);P('spring_01',GO+.95,.1,0,.8,.5);ring(T6-.42,.2,-.3)
# 6. гости один за другим
PG=Lb('d1',1)+.42
for i,(n,st,r,gg) in enumerate((('z1',.1,1.5,.13),('b1',.13,1.1,.17),('d1',.15,.85,.2))):
    if i:ring(Lb(n)-.62,.15,-.1)
    door(Lb(n)-.28,.26);run(Lb(n,1)+.02,Lb(n,1)+.58,st,gg,-.1,.6,r);whoosh(Lb(n,1)+.12,.42,.18,250,4000);shut(Lb(n,1)+.55,.24)
run(Lb('d1',1)+.32,PG+.85,.19,.2,.5,-.1,.7);shut(PG+1.0,.32);clock(PG+1.15,Lb('p2')-.7,.07);ring(Lb('p2')-.62,.18,-.1);door(Lb('p2')-.28,.3);sub(Lb('p2')-.2,.24);P('cute_05',Lb('p2',1)+.2,.07,.3,.8,.4)
# 7. мама среди усатых: жуют, тишина, шаги, звонок, вернулась
for q,r in((0,1.2),(.13,1.0),(.27,1.5)):chew(T7+q*.8,T7+.85,.08,.4,r)
clock(T7+.9,Lb('m6')-1.3,.08);run(T7+1.55,T7+2.2,.17,.13,-.3,-.8,1.15);ring(Lb('m6')-1.25,.17,-.6);run(Lb('m6')-.75,Lb('m6')-.1,.15,.14,-.8,-.3,1.15);P('plop_02',Lb('m6')-.12,.2,-.4,1.1)
whoosh(Lb('p3')-.1,.35,.12,300,4000);P('cute_05',Lb('p3',1)+.3,.08,0,.7,.4);clock(Lb('p3',1)+.55,T8-.45,.08);ring(T8-.42,.22,-.4)
# 8. настоящие гости и толпа усатых
door(T8+.08,.32);whoosh(T8b-.1,.3,.24,300,5000);P('plop_02',T8b+.06,.26,0,.8);P('sfx100v2_footstep_wood_02',T8b+.1,.24,0,.8);P('spring_02',T8b+.12,.12,0,.9,.4)
# 9. последняя конфета
whoosh(T9-.08,.25,.14,300,5000);candy(T9+.3,.2);J=Lb('m8');sub(J+.02,.3);P('spring_04',J+.03,.16,.2,1.0,.4);P('bfh1_glass_hit_01',J+.1,.12,.3,1.5,.3)
vo=dec(H+'/voice.wav')[:N];vo=np.pad(vo,(0,N-len(vo)))
def mus(f,at,a,b,g,fi=.03,fo=.12):m=dec(E+'../../assets/music/'+f);m/=np.sqrt(np.mean(m**2));x=np.zeros(N);i=int(a*SR);q=m[int(at*SR):][:N-i];x[i:i+len(q)]=q;return x*env(a,b,fi,fo)*g
L_='Local_Forecast_-_Elevator.mp3';bed=mus(L_,6,.05,VY-.15,.017,.2,.05)+mus(L_,30,VY+.62,T2+.02,.016,.05,.1)
bed+=mus('Sneaky_Snitch.mp3',0,Lb('m2',1)+.35,OP,.027,.03,.05)+mus(L_,6,OP+.25,UP-.1,.018,.1,.1)+mus(L_,25,UP+1.0,GO+.02,.017,.05,.03)
bed+=mus('Fluffing_a_Duck.mp3',0,T6,PG+.4,.02,.03,.15)+mus('Sneaky_Snitch.mp3',8,T7,T7+.85,.022,.05,.05)+mus('Sneaky_Snitch.mp3',0,Lb('m6')-.7,Lb('p3',1)+.15,.026,.03,.05)
bed+=mus(L_,6,T8+.1,Lb('t1',1)+.02,.015,.05,.05)+mus('Fluffing_a_Duck.mp3',0,T9-.35,D,.022,.03,.1)
box=lambda x,k:np.convolve(np.pad(x,(k//2,k-1-k//2),'edge'),np.ones(k)/k,'valid') if k<400 else (lambda c:(c[k:]-c[:-k])/k)(np.cumsum(np.pad(x,(k//2+1,k-k//2-1))))[:N]
en=np.clip(box(np.abs(vo),int(.15*SR))/.03,0,1);out=fx*(1-.4*en)+vo*1.45+np.stack([bed,np.roll(bed,240)])*(1.5-.8*en)
out[:,-int(.04*SR):]*=np.linspace(1,0,int(.04*SR));out=np.tanh(out)
sp.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-af','loudnorm=I=-14:TP=-1.2:LRA=9','-ar',str(SR),OUT],input=out.T.astype('<f4').tobytes(),check=True);print('готово',D)
