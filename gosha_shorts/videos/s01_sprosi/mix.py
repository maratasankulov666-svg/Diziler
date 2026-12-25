# звук: python3 mix.py [выход.wav] — voice.wav + CC0-эффекты (engine25/audio/sfx) + ветер/кухня/телевизор + музыка MacLeod (CC BY). Времена берутся из words_gs1.js
import sys,re,json,subprocess as sp,numpy as np,os
H=os.path.dirname(os.path.abspath(__file__));E=H+'/../../../survival/engine25/';SR=48000;OUT=sys.argv[1] if len(sys.argv)>1 else H+'/mix.wav'
s=open(E+'src/words_gs1.js').read();LN=json.loads(re.search(r'LN=(\{.*?\}),W=',s).group(1));W=json.loads(re.search(r',W=(\[.*?\]),(?:ENV|END)',s).group(1));D=float(re.search(r'END=([\d.]+)',s).group(1));N=int(D*SR);R=np.random.default_rng(5);t=np.arange(N)/SR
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
a2=LN['n1'][1]+.22;go=word('n1',7);y=word('n1',11);OP=.42;Lb=lambda n,e=0:LN[n][e]
S1=a2+1.45;A1=Lb('m1',1)-.12;B1=A1+1.12;B2,B3,B4,B5=[Lb(n)+.2 for n in('m2','p3','m3','p4')];A2=B2-1.02;A3=B2+.16;A4=B3+.15;A5=B4+.14   # как в gs01.js
T3,T4,T5,T6=Lb('n2')-.12,Lb('b1')-.3,Lb('n3')-.42,Lb('s1')-1.95   # начала планов 3–6
# фон мест: за дверью метель, на кухне борщ, в зале телевизор
w=band(R.standard_normal(N),180,900);w/=np.abs(w).max();g=.6+.4*np.sin(t*2.1)*np.sin(t*.9+1);fx+=w*g*env(-.1,a2,.05,.12)*(.12+.22*np.exp(-np.abs(t-OP)*1.8))
inK=sum(env(a,b,.4,.4) for a,b in((a2,A1+.5),(A2+.5,A3+.4),(A4+.4,A5+.3)));b=dec(E+'audio/sfx/burble_01.ogg');b=np.tile(b/np.abs(b).max(),80)[:N];fx+=band(b,150,2500)*inK*.06
tv=band(R.standard_normal(N),500,2200)*(.5+.5*np.sign(np.sin(t*23+3*np.sin(t*5))))*(.5+.5*np.sin(t*3.1));tv=band(tv,500,2200);fx+=tv/np.abs(tv).max()*env(a2,T3+.6,.3,.8)*np.clip(1-inK,.12,1)*.022
# хук: толчки в дверь, рывок, пауза, голос
P('wooden_01',.05,.2,.1,.8,.3);P('wooden_01',.23,.26,.1,.75,.3);P('door_01',OP,.34,-.3,1.0,.7);sub(OP+.02,.22);whoosh(OP,.7,.26,200,3000);P('bfh1_wood_falling_01',OP+.22,.13,-.6,1.1,.4)
for k in(.12,.32,.5):P('sfx100v2_footstep_wood_01',OP+k,.1,0,.8)
for k in(.12,.38,.64):P('sfx100v2_footstep_wet_01',go+k,.11,0,.85)
P('sfx100v2_wood_hit_02',go+.78,.3,.4,.9);P('metal_03',go+.79,.1,.4,1.1,.4);sub(go+.78,.3)
P('plop_01',y,.3,.1,1.35);whoosh(y,.3,.12,600,5000);P('spring_02',y+.02,.12,0,1.2,.6);P('metal_08',y+.72,.08,.3,1.7,.3)
whoosh(a2-.12,.42,.2,300,6000)
# бег: шаги по отрезкам, на разворотах скрип подошвы
c=1
for a,b,st,p0,p1 in((a2+.12,S1,.16,.1,-.3),(A1,B1,.13,-.4,.4),(A2,B2,.11,.4,-.4),(A3,B3,.1,-.4,.4),(A4,B4,.095,.4,-.4),(A5,B5,.09,-.4,.4)):
    for q in np.arange(a+.06,b,st):P(f'sfx100v2_footstep_wood_0{c%4+1}',q,.13,p0+(p1-p0)*(q-a)/(b-a),1.25);c+=1
    if a>a2+1:whoosh(a+.05,b-a,.13,250,3500)
def skid(at,pan):
    n=int(.2*SR);x=np.arange(n)/SR;f=900+500*x/.2;v=np.sin(2*np.pi*np.cumsum(f)/SR+2*np.sin(2*np.pi*90*x))*np.sin(np.pi*x/.2)**.7;put(band(v,600,4000),at,.05,pan)
for q,pn in((B2,-.35),(B3,.35),(B4,-.35),(B5,.35)):skid(q-.13,pn);P('spring_04',q+.12,.06,pn,1.3,.3)
for k in np.arange(a2+.9,A1+.3,.65):P('metal_02',k,.035,-.5,1.3,.25)
P('cute_05',Lb('g3',1)+.05,.05,0,.9,.4)
P('paper_01',Lb('p2')+.02,.26,.1);P('paper_02',Lb('p2',1)-.02,.28,.1,1.1);P('paper_01',Lb('p4')-.05,.24,.3,1.2)
for k in np.arange(B5+.4,T3-.15,.42):P('breath',k,.12,0,1.5,.35)
# 3. кресло едет: скрип и толчки, стоп, тишина с кипящим борщом
E3=Lb('g4')-.42
for i,k in enumerate(np.arange(T3+.05,E3-.05,.24)):P('wooden_01',k,.12,.3-.6*i/9,.7+.05*(i%3),.24);P('sfx100v2_footstep_wood_02',k+.1,.1,.3-.6*i/9,1.2)
sb=band(R.standard_normal(N),120,700)*(.6+.4*np.sign(np.sin(t*31)));fx+=sb/np.abs(sb).max()*env(T3,E3,.15,.06)*.12
P('sfx100v2_wood_hit_02',E3,.26,0,.8);sub(E3,.22);b2_=dec(E+'audio/sfx/burble_01.ogg');b2_=np.tile(b2_/np.abs(b2_).max(),80)[:N];fx+=band(b2_,150,2500)*env(E3-.4,T4,.4,.05)*.08
P('cute_05',Lb('g4',1)+.3,.05,0,.8,.4)
# 4. стол: тарелки ложатся, шапка надевается, годы бегут, шапка улетает деду
for i in range(6):P(f'dishes_0{i%4+1}',T4+.1+.33*i+.18,.13,-.4,1.1+.05*i,.28)
for k in np.arange(T4+.2,Lb('b1',1),.42):P(f'eat_0{int(k*7)%4+1}',k,.06,.1,1.2,.25)
HT=Lb('b3')-.12;P('plop_02',Lb('b2')-.05,.14,-.4,1.3);whoosh(HT-.34,.4,.16,300,4000);P('plop_02',HT,.32,0,.8);P('spring_02',HT+.05,.1,0,1.0,.6);sub(HT,.2);P('sfx100v2_footstep_wood_01',HT+.22,.16,-.4,.8)
Y0,Y1=Lb('d2'),Lb('d2',1);n=int((Y1-Y0)*SR);x=np.arange(n)/SR;tick=np.zeros(n);q=0.
while q<Y1-Y0-.05:
    j=int(q*SR);m=min(900,n-j);tick[j:j+m]+=np.sin(2*np.pi*2100*x[:m])*np.exp(-x[:m]*260);q+=.17-.09*q/(Y1-Y0)
put(tick,Y0,.07);w4=band(R.standard_normal(n),200,2500)*(.5-.5*np.cos(2*np.pi*4*x/(Y1-Y0)))*np.sin(np.pi*x/x[-1]);put(w4/np.abs(w4).max(),Y0,.12)
P('bell_01',Y1+.02,.1,0,1.0,.8);FL=Lb('d3',1)+.12;LD=FL+.52
P('spring_01',FL-.18,.2,-.2,1.1,.7);whoosh(FL,.5,.16,400,5000);P('plop_01',LD,.3,.4,.9);sub(LD,.2)
# 5. взрослый бежит, бьётся о лампу
E5=Lb('m5')-.12;HI=T5+(E5-T5)*.5
for i,k in enumerate(np.arange(T5+.06,E5,.17)):
    if abs(k-HI)>.2:P(f'sfx100v2_footstep_wood_0{i%4+1}',k,.19,.4-.8*(k-T5)/(E5-T5),.8)
whoosh(T5,E5-T5,.15,220,3000);P('bfh1_metal_hit_03',HI,.3,0,1.0,.9);sub(HI,.3);P('sfx100v2_footstep_wood_01',HI+.27,.26,-.1,.65)
for k in(.5,1.0,1.5,2.0):P('metal_02',HI+k,.05*np.exp(-k*.5),.1,.8,.3)
fx+=band(b2_,150,2500)*env(E5-.5,T6,.5,.05)*.06
# 6. крыльцо: дверь, метель, рывок за руку, дверь закрылась
CL=Lb('a1',1)+.34;fx+=w*g*env(T6,D+1,.05)*(.13+.16*np.exp(-np.abs(t-T6-.2)*1.8));P('door_01',T6+.12,.32,-.3,1.0,.7);whoosh(T6+.12,.7,.22,200,3000)
for k in(.3,.52):P('sfx100v2_footstep_wood_01',T6+k,.16,0,.75)
P('breath',T6+.75,.22,0,.8,.8)
for k in(-.5,-.32,-.14):P('sfx100v2_footstep_wood_03',Lb('s1')+k,.13,-.4,1.35)
P('cute_05',Lb('s1',1)+.35,.06,0,.75,.4);P('door_close_01',CL+.1,.4,-.1,1.0,.8);sub(CL+.12,.32)
vo=dec(H+'/voice.wav')[:N];vo=np.pad(vo,(0,N-len(vo)))
def mus(f,at,a,b,g,fi=.03,fo=.12):m=dec(E+'../../assets/music/'+f);m/=np.sqrt(np.mean(m**2));x=np.zeros(N);i=int(a*SR);q=m[int(at*SR):][:N-i];x[i:i+len(q)]=q;return x*env(a,b,fi,fo)*g
bed=mus('Sneaky_Snitch.mp3',0,OP+.1,a2-.04,.02,.3)+mus('Fluffing_a_Duck.mp3',0,a2,B5+.05,.021)
bed+=mus('Sneaky_Snitch.mp3',8,T3,E3+.02,.026,.05,.05)+mus('Fluffing_a_Duck.mp3',15.5,T4,HT-.02,.019,.1,.05)+mus('Fluffing_a_Duck.mp3',24,HT+.55,FL-.2,.019,.2,.05)+mus('Fluffing_a_Duck.mp3',0,T5,Lb('m5',1)+.05,.021,.03,.25)+mus('Sneaky_Snitch.mp3',0,Lb('a1',1)+.05,D,.028,.02,.1)
box=lambda x,k:np.convolve(np.pad(x,(k//2,k-1-k//2),'edge'),np.ones(k)/k,'valid') if k<400 else (lambda c:(c[k:]-c[:-k])/k)(np.cumsum(np.pad(x,(k//2+1,k-k//2-1))))[:N]
en=np.clip(box(np.abs(vo),int(.15*SR))/.03,0,1);out=fx*(1-.4*en)+vo*1.45+np.stack([bed,np.roll(bed,240)])*(1.5-.8*en)
out[:,-int(.04*SR):]*=np.linspace(1,0,int(.04*SR));out=np.tanh(out)
sp.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-af','loudnorm=I=-14:TP=-1.2:LRA=9','-ar',str(SR),OUT],input=out.T.astype('<f4').tobytes(),check=True);print('готово',D)
