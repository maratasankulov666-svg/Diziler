# звук: python3 mix.py [выход.wav] — voice.wav + CC0-эффекты (engine25/audio/sfx) + ветер/кухня/телевизор + музыка MacLeod (CC BY). Времена берутся из words_gs4.js
import sys,re,json,subprocess as sp,numpy as np,os
H=os.path.dirname(os.path.abspath(__file__));E=H+'/../../../survival/engine25/';SR=48000;OUT=sys.argv[1] if len(sys.argv)>1 else H+'/mix.wav'
s=open(E+'src/words_gs4.js').read();LN=json.loads(re.search(r'LN=(\{.*?\}),WL=',s).group(1));W=json.loads(re.search(r',W=(\[.*?\]),(?:ENV|END)',s).group(1));D=float(re.search(r'END=([\d.]+)',s).group(1));N=int(D*SR);R=np.random.default_rng(5);t=np.arange(N)/SR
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
# моменты, как в gs04.js
P1=Lb('p1');P1E=Lb('p1',1);DSC=Lb('b1',1)+.05;SWP=Lb('p2')-.55;FALL=Lb('p2',1)-.2;FLR=FALL+.42;CLK=Lb('m1')-.35;LIFT=Lb('b2',1)+.1;RUN=LIFT+.4;TOSS=LIFT+4.0;TL=TOSS+.75;TS=TL+.25;BRK=Lb('b3',1)+.45;JF=BRK+.5;SL=JF+1.15;TVS=Lb('p4',1)-.1;TVX=TVS+1.0;LA=Lb('g3')-.6;HL=LA+2.55;TVH=HL+.45;SIT=Lb('g4',1)+.05;RCH=Lb('g5')-1.35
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
# храп по той же фазе, что рот папы (snP в gs04.js): вдох .55 цикла, выдох дальше
def snOn(t):return not(P1-.45<t<P1E+.35 or Lb('p2')-.5<t<Lb('p2',1)+.4 or CLK-.05<t<Lb('m2')+.6 or Lb('p4')-.45<t<Lb('p4',1)+.3 or Lb('p5')-.4<t<Lb('p5',1)+.3 or HL-.1<t<HL+.9 or t>RCH-.2)
_sn={}
def seg(f,a,b):   # вдох или выдох из записи храпа (vo_flac/snore*.flac)
    if f not in _sn:_sn[f]=dec(H+f'/vo_flac/{f}.flac')
    x=_sn[f][int(a*SR):int(b*SR)].copy();m=int(.05*SR);x[:m]*=np.linspace(0,1,m);x[-m*2:]*=np.linspace(1,0,m*2);return x/np.abs(x).max()
_sk=[0]
def snore(at,g,f=62,d=1.15,ex=1,pan=0):
    _sk[0]+=1;kid=f>90;I_=[(0,1.95)] if kid else [(0,1.15),(2.05,3.05),(5.35,6.45)]
    if kid:put(seg('snore_g',.0,1.25),at,g*1.5,pan)
    else:
        x=seg('snore',*I_[_sk[0]%3]);x=np.interp(np.linspace(0,len(x)-1,int(d*SR)),np.arange(len(x)),x);put(x,at,g*1.7,pan)
        if ex:put(seg('snore',3.85,4.65),at+d+.05,g*.55,pan)
    synth(at,g*.5,f,d,0,pan)
def synth(at,g,f=62,d=1.15,ex=1,pan=0):
    n=int(d*SR);q=np.arange(n)/SR;u=q/d;fr=f*(1+.22*np.sin(np.pi*u))*(1+.05*np.sin(q*37));ph=np.cumsum(fr)/SR;pul=(np.mod(ph,1)<.34)*np.exp(-np.mod(ph,1)*7)
    x=band(R.standard_normal(n)*pul+.35*pul,110,1900)+.5*band(pul*1.0,60,420);x/=np.abs(x).max();x*=np.sin(np.pi*np.minimum(1,u*1.02))**.7;put(x,at,g,pan)
    if ex:
        m=int(.62*SR);w=np.arange(m)/m;y=band(R.standard_normal(m),500,3200)*np.sin(np.pi*w)**1.3*(1+.7*np.sin(np.arange(m)/SR*2*np.pi*21));put(y/np.abs(y).max(),at+d+.03,g*.3,pan)
k=0
while k*2.1-.75<D:
    a=k*2.1-.75;k+=1
    if a<-.6:snore(0,.34,58,.4);continue
    if snOn(a+.15) and snOn(a+.9):
        out=RUN+1<a<HL;snore(a,.17 if out else .25);
        if a<RUN and not out:
            for q in range(5):P('dishes_01',a+.15+q*.17,.035,.4,1.5+.05*q,.08)
    elif snOn(a+.15):snore(a,.2,60,.5,0)
for a in np.arange(SIT+.8,Lb('g5')-1.2,1.7):snore(a,.2,104,.9)
# телевизор: стадион
def crowd(a,b,g):x=band(R.standard_normal(N),300,2400);x/=np.abs(x).max();fx[:]+=x*(.7+.3*np.sin(t*2.1)*np.sin(t*.9))*env(a,b,.05,.03)*g
crowd(0,CLK,.05);crowd(TVH+.45,D,.05);ding(P1E+2.2,2350,.018,.4,4)
# 1. хук: отпрянул, крадётся
P('cute_05',P1-.02,.09,-.3,1.2,.3);whoosh(P1,.3,.12)
run(P1E+.45,P1E+1.35,.24,.09,-.3,-.4,1.2)
P('metal_03',Lb('b1')-.12,.07,-.2,1.4,.3)
# 2. верёвка, огурец, падение
for i,q in enumerate(np.arange(DSC+.35,SWP-.5,.23)):P('wooden_01',q,.07,-.2,1.5+.1*(i%2),.12)
whoosh(DSC+.5,1.3,.08,200,1500);P('plop_02',SWP,.16,0,1.5);P('plop_01',SWP+.35,.14,.1,1.2);sub(Lb('p2')-.02,.25);P('sfx100v2_footstep_01',Lb('p2')+.02,.2,0,1.3,.2);whoosh(Lb('p2')+.25,.5,.12)
P('bfh1_falling_01',FALL,.05,0,1.4,.4);sub(FLR,.55);P('sfx100v2_wood_hit_02',FLR,.34,-.1,.75,.35);P('spring_05',FLR+.06,.12,-.1,.9,.5)
# 3. вилка из розетки: щелчок, тишина
run(Lb('p2',1)+.1,CLK-.45,.27,.09,.6,.4,1.1)
P('switch_01',CLK,.5,.4,1,.3);P('plop_02',CLK+.02,.2,.4,1.7);
_z=np.arange(int(.5*SR))/SR;put(np.sin(2*np.pi*(2600*_z*np.exp(-_z*3)))*np.exp(-_z*8),CLK+.02,.07,.4)
sub(Lb('p3')-.04,.3,48,.7);P('cute_05',Lb('p3',1)+.02,.05,0,.7,.4)
run(Lb('b2'),LIFT,.2,.08,-.4,.4,1.1)
clock(CLK+.2,Lb('p3')-.05,.12)
# 4. несут кресло
P('wooden_01',LIFT,.22,0,.6,.4);sub(LIFT,.2);P('grunt_01',LIFT+.02,.1,-.4,1.2,.4)
for w_,(o,p) in enumerate(((0,-.5),(.07,.5),(.13,-.2),(.19,.4))):
    for i,q in enumerate(np.arange(RUN+o,TOSS,.24)):
        sn_=q>RUN+1.75;P('stones_01' if sn_ and i%2 else ('stones_02' if sn_ else f'sfx100v2_footstep_wood_0{(i+w_)%4+1}'),q,.05 if sn_ else .11,p,1.5 if sn_ else 1.1,.12)
for i,q in enumerate(np.arange(RUN,TOSS,.33)):P('wooden_01',q,.07,0,.9+.1*(i%2),.15)
wind(RUN+1.2,JF+.6,.045,1.2,.5)
whoosh(TOSS,.75,.34,250,3500);sub(TL,.6);P('sfx100v2_wood_hit_02',TL,.36,0,.6,.4);P('bfh1_metal_hit_02',TL+.02,.16,.2,.7,.4)
for q in(.06,.13,.2):P('sfx100v2_footstep_wood_02',TL+q,.16,q*2-.3,.8)
P('sfx100v2_door_02',TL+.12,.16,.6,1,.4)
# 5. грузовик: мотор с оборотами, клаксон, тормоза
eg=np.clip((t-TS)/1.3,0,1)*np.clip((BRK+.35-t)/.3,.15,1);fr=34+38*eg+5*np.sin(t*3.1);ph=np.cumsum(fr)/SR;x=np.mod(ph,1)*2-1;x=band(x+.5*(np.mod(ph*.5,1)*2-1)+.25*R.standard_normal(N),40,520);fx+=x/np.abs(x).max()*env(TL+.1,JF+.9,.15,.7)*.1
P('sfx100v2_loop_machine_01',TL+.12,.05,0,1,.4)
for q in(TS+.15,TS+.42):put(band(np.sign(np.sin(2*np.pi*370*_[:int(.18*SR)]))+np.sign(np.sin(2*np.pi*466*_[:int(.18*SR)])),200,2600)*np.minimum(1,np.arange(int(.18*SR))[::-1]/900),q,.05,.5)
n=int(.62*SR);u=np.arange(n)/SR;put(band(np.sin(2*np.pi*(1250*u-330*u*u)+3*np.sin(2*np.pi*47*u))+.5*R.standard_normal(n),700,4200)*np.sin(np.pi*np.arange(n)/n)**.6,BRK+.02,.13,.2)
whoosh(JF,1.2,.36,250,3500);P('spring_02',JF,.16,0,.8,.6)
# 6. корабль и шторм
sub(SL,.65,52,.6);P('sfx100v2_wood_hit_02',SL,.34,0,.6,.4);P('splash_01',SL+.03,.34,.1,.8);
for q in(.07,.13,.2):P('sfx100v2_footstep_wood_03',SL+q,.18,q*3-.4,.8)
def loopf(n_,a,b,g,rate=1,fi=.8,fo=.4):
    x=dec(E+f'audio/sfx/{n_}.ogg');x=np.interp(np.arange(0,len(x)-1,rate),np.arange(len(x)),x);x/=np.abs(x).max();m=int(b*SR)-int(a*SR);x=np.tile(x,m//len(x)+1)[:m];y=np.zeros(N);y[int(a*SR):int(a*SR)+m]=x;fx[:]+=y*env(a,b,fi,fo)*g
loopf('loop_water_01',SL,LA+.5,.16,.8);loopf('loop_rain',SL+1.8,LA+.3,.12);wind(SL+1.2,LA+.4,.1,1.5,.3,200,1500)
for i,q in enumerate(np.arange(SL+1,LA,1.45)):P('wooden_01',q,.13,.4*(-1)**i,.5+.06*(i%3),.6);whoosh(q+.4,1.1,.12,90,700)
for q in(Lb('g1')-.75,TVS+.45,Lb('p5',1)+.45):P('sfx100v2_thunder_01',q,.42,0,1,2.2);sub(q+.05,.3,42,.8)
whoosh(TVS,.7,.14,150,900);P('wooden_01',TVS+.05,.2,.3,.7,.6);P('splash_03',TVX,.5,.3,.9);P('bubble_02',TVX+.3,.2,.3,.8);P('bubble_01',TVX+.7,.12,.3,.7)
rumble(Lb('p5'),LA+.3,.36,1.2,.4,28,140);whoosh(LA-.9,1.7,.45,120,1600)
# 7. волна, полёт, дом
sub(LA,.7,46,.7);P('splash_06',LA,.55,-.1,.75);P('splash_01',LA+.1,.4,.3,.7);wind(LA,HL,.2,.3,.1,400,6500)
P('plop_02',LA+.33,.45,-.1,1.3);ding(LA+.36,1319,.07,-.2,3);ding(LA+.44,1976,.06,-.2,3)
for q in(LA+.8,LA+1.35,LA+1.9):whoosh(q-.2,.55,.24,300,5000)
whoosh(HL-.35,.5,.34,300,6000);sub(HL,.65);P('sfx100v2_wood_hit_02',HL,.36,0,.6,.4);P('splash_01',HL+.02,.3,0,1.1)
for q in(.08,.14,.22):P('sfx100v2_footstep_wood_01',HL+q,.22,.3+q,.7);sub(HL+q,.25)
P('spring_05',HL+.3,.1,-.2,.8,.4)
P('bfh1_wood_falling_01',TVH,.2,.5,.8,.4);sub(TVH,.3);P('switch_02',TVH+.45,.24,.5,1,.2)
for q in(TVH+.3,TVH+.62,TVH+1.1,TVH+1.7):P('slime_04',q,.05,.5,1.7,.12)
P('spring_04',SIT+.02,.12,0,.8,.5);P('cute_05',SIT+.62,.06,0,.75,.4)
# 8. папа крадётся
for i,q in enumerate(np.arange(RCH-.5,RCH+.2,.24)):P(f'sfx100v2_footstep_wood_0{i+1}',q,.09,-.4,.8,.15)
P('wooden_01',RCH+.15,.07,-.3,1.3,.4);sub(Lb('g5')-.03,.36,48,.8);P('cute_05',Lb('g5',1)+.05,.06,-.2,.7,.4)
vo=dec(H+'/voice.wav')[:N];vo=np.pad(vo,(0,N-len(vo)))
def scr(k,at,g,pan,d,fo=.25,sp_=1):
    x=dec(H+f'/vo_flac/scream_{k}.flac' if os.path.exists(H+f'/vo_flac/scream_{k}.flac') else H+f'/vo/scream_{k}.wav');e=np.abs(x);x=x[max(0,np.argmax(e>e.max()*.12)-200):]/e.max();x=np.interp(np.arange(0,len(x)-1,sp_),np.arange(len(x)),x)[:int(d*SR)];n=min(len(x),int(fo*SR));x[-n:]*=np.linspace(1,0,n);put(x,at,g,pan)
scr('gosha',FALL-.02,.3,-.2,.5,.12,.9);scr('gosha',JF+.08,.2,-.2,1.05);scr('ded',JF+.12,.17,.4,1.0,.25,.9)
scr('ded',LA+.05,.17,.4,2.3,.4,.9)
def mus(f,at,a,b,g,fi=.03,fo=.12):m=dec(E+'../../assets/music/'+f);m/=np.sqrt(np.mean(m**2));x=np.zeros(N);i=int(a*SR);q=m[int(at*SR):][:N-i];x[i:i+len(q)]=q;return x*env(a,b,fi,fo)*g
L_='Local_Forecast_-_Elevator.mp3';X_='Volatile_Reaction.mp3'
Q_='Sneaky_Snitch.mp3'
bed=mus(Q_,0,Lb('n1')-.05,CLK-.02,.024,.05,.02)
bed+=mus(X_,26,LIFT+.1,Lb('d1')-.15,.03,.25,.35)+mus(Q_,8,Lb('d1')-.2,BRK,.016,.2,.1)
bed+=mus(X_,28,SL+.8,HL-.02,.028,.8,.04)+mus(L_,6,HL+.5,SIT+.62,.017,.1,.06)+mus(Q_,0,RCH-.55,Lb('g5')-.05,.022,.05,.03)
box=lambda x,k:np.convolve(np.pad(x,(k//2,k-1-k//2),'edge'),np.ones(k)/k,'valid') if k<400 else (lambda c:(c[k:]-c[:-k])/k)(np.cumsum(np.pad(x,(k//2+1,k-k//2-1))))[:N]
en=np.clip(box(np.abs(vo),int(.15*SR))/.03,0,1);loud=1+.25*(env(Lb('d1')-.1,Lb('b3',1)+.05)+env(Lb('g1')-.1,Lb('p5',1)+.05)+env(Lb('g3')-.1,Lb('g3',1)+.05));out=fx*(1-.74*en)+vo*1.45*loud+np.stack([bed,np.roll(bed,240)])*(1.5-1.1*en)
out[:,-int(.04*SR):]*=np.linspace(1,0,int(.04*SR));out=np.tanh(out)
sp.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-af','loudnorm=I=-14:TP=-1.2:LRA=9','-ar',str(SR),OUT],input=out.T.astype('<f4').tobytes(),check=True);print('готово',D)
