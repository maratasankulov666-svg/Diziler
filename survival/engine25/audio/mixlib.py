import re
# звук части: python3 mixlib.py p3 [голос.wav] [выход.wav] — голос + CC0-эффекты + фон по местам + тихая музыка (MacLeod, CC BY)
# события берутся из ev_pN.json (node events.mjs) и cues_pN.py; другой голос (дубляж) = та же дорожка эффектов
import numpy as np,subprocess,wave,os,glob,sys,json
SR=48000;H=os.path.dirname(os.path.abspath(__file__));LIB=H+'/sfx/';SRC=os.environ.get('SFX','');MUS=H+'/../../../assets/music/'
part=sys.argv[1];VO=sys.argv[2] if len(sys.argv)>2 else f'{H}/{part}_vo.wav';OUT=sys.argv[3] if len(sys.argv)>3 else f'{H}/mix_{part}.wav'
EV=json.load(open(f'{H}/ev_{part}.json'));D=EV[-1]['b'];_w=re.search(r'END=([\d.]+)',open(f'{H}/../src/words_{part}.js').read()) if os.path.exists(f'{H}/../src/words_{part}.js') else None;D=max(D,round(float(_w[1])*25)/25 if _w else 0);N=int(SR*D);R=np.random.default_rng(7);t=(np.arange(N)/SR)
def dec(f):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,'f4').copy()
C={}
def Z(n,rate=1.):
    k=(n,rate)
    if k in C:return C[k]
    f=LIB+n+'.ogg'
    if not os.path.exists(f):
        g=[x for x in glob.glob(SRC+'/**/'+n+'.*',recursive=True) if x.endswith(('.ogg','.wav'))];assert g,n
        subprocess.run(['ffmpeg','-v','error','-y','-i',g[0],'-ac','1','-t','32','-c:a','libvorbis','-q:a','4',f+f'.{os.getpid()}.ogg'],check=True);os.replace(f+f'.{os.getpid()}.ogg',f)
    x=dec(f);e=np.abs(x);x=x[max(0,np.argmax(e>e.max()*.06)-60):]/e.max()
    if rate!=1:x=np.interp(np.arange(0,len(x)-1,rate),np.arange(len(x)),x)
    C[k]=x;return x
F4=np.float32;L=np.zeros(N,F4);Q=np.zeros(N,F4);send=np.zeros(N,F4)
def put(x,at,g=1,pan=0,rev=0):
    i=int(at*SR)
    if i<0 or i>=N:return
    x=x[:N-i];L[i:i+len(x)]+=x*g*np.cos((pan+1)*np.pi/4)*1.41;Q[i:i+len(x)]+=x*g*np.sin((pan+1)*np.pi/4)*1.41;send[i:i+len(x)]+=x*g*rev
def P(n,at,g,pan=0,rate=1.,rev=.12,cut=None):
    x=Z(n,round(rate,2))
    if cut:x=x[:int(cut*SR)].copy();f=min(len(x),int(.04*SR));x[-f:]*=np.linspace(1,0,f)
    put(x,at,g,pan,rev)
def band(x,a,b):
    n=len(x);M=int(2**np.ceil(np.log2(n+1)));F=np.fft.rfft(x,M);f=np.fft.rfftfreq(M,1/SR);return np.fft.irfft(F/(1+(max(a,1)/np.maximum(f,1e-3))**4)**.5/(1+(f/b)**4)**.5,M)[:n]
def whoosh(at,d=.35,g=.12,a=250,b=3500,p0=-.6,p1=.6):
    n=int(d*SR);i=int(at*SR);x=band(R.standard_normal(n+4000),a,b)[:n]*np.sin(np.pi*np.arange(n)/n)**2;x/=np.abs(x).max();p=np.linspace(p0,p1,n);n=min(n,N-i)
    if n>0:L[i:i+n]+=(x*(1-p)*.7*g)[:n];Q[i:i+n]+=(x*(1+p)*.7*g)[:n]
def sub(at,g=.5,f=58,d=.6):x=np.arange(int(d*SR))/SR;put(np.sin(2*np.pi*(f*x-f*.3*x*x))*np.exp(-x*7)*np.minimum(1,x*200),at,g)
# --- составные звуки
def roar(at,g=1,r=.75,far=0):P('creature_roar_03',at,.36*g,0,r,.2+far);P('bear_02',at,.62*g,0,r-.08,.2+far);P('creature_roar_01',at+.05,.28*g,.1,r-.1,.2+far);sub(at+.03,.5*g,50,.8)
def huff(at,g=1,r=1.):P('bear_01',at,.2*g,.1,1.2*r,.1,.8)
def land(at,g=1,hay=1):P('bfh1_falling_05',at-.02,.3*g,.35,.8);P('paper_02',at,.36*g if hay else 0,.35,.8);sub(at,.5*g,65,.35);P('hit_03',at,.26*g,.35,.7)
def fly(at,d=.8,g=1):whoosh(at,.45,.34*g,250,5000,-.8,.2);P('spring_01',at,.13*g,-.4,1.2,.1,.5);n=int(d*SR);x=np.arange(n)/SR;put(np.sin(2*np.pi*(1350*x-520*x*x+6*np.sin(x*40)/6.28))*np.sin(np.pi*x/d)**.7,at+.1,.032*g,.2,.2)
def boom(at,g=1):sub(at,.42*g,44,.5);P('hit_04',at,.3*g,.2,.55,.2)
def pop(at,g=1,r=1.):P('plop_01',at,.2*g,0,r)
def crack(at,g=1):P('bfh1_wood_breaking_01',at,.5*g,-.1,.9,.2);P('eat_04',at,.28*g);sub(at,.3*g,75,.3)
def bigcrash(at,g=1):P('bfh1_wood_breaking_04',at,.6*g,-.1,.7,.25);P('bfh1_wood_breaking_02',at+.12,.45*g,.2,.8,.25);P('slam_03',at,.3*g,0,.7);sub(at,.6*g,52,.7);P('bfh1_wood_falling_01',at+.2,.16*g,.2)
def thunder(at,g=1):P('sfx100v2_thunder_01',at,.7*g,0,1,.3)
def rustle(at,g=1,n=3):[P('paper_03',at+i*.13,.05*g,.2*(-1)**i,1.6,.1,.12) for i in range(n)]
def chain(at,g=1,n=3):[P('chain_0%d'%(1+i%3),at+i*.2,.13*g,.1,.95+.06*i) for i in range(n)]
def paw(at,g=1):whoosh(at-.18,.25,.14*g,200,2500);P('hit_03',at,.24*g,0,.8);sub(at,.22*g,70,.25)
def steps(at,n,dt=.4,g=1,wood=0,wet=0,pan=0):[P(('sfx100v2_footstep_wood_0%d'%(1+i%4)) if wood else ('sfx100v2_footstep_wet_0%d'%(1+i%3)) if wet else 'sfx100v2_footstep_0%d'%(1+i%2),at+i*dt,.09*g,pan) for i in range(n)]
def bell(at,g=1,r=1.):P('bell_01',at,.1*g,0,r,.3)
def ding(at,g=1,f=1046.):x=np.arange(int(1.4*SR))/SR;put((np.sin(2*np.pi*f*x)+.4*np.sin(2*np.pi*f*2.01*x))*np.exp(-x*4)*np.minimum(1,x*400),at,.05*g,0,.4)
def toll(at,g=1):x=np.arange(int(3*SR))/SR;put(sum(a*np.sin(2*np.pi*f*x)*np.exp(-x*k) for f,a,k in((196,.6,1.1),(392,.5,1.6),(470,.35,2),(588,.3,2.4),(784,.2,3)))*np.minimum(1,x*300),at,.13*g,0,.6)
def ring(at,g=1):
    for k in range(2):x=np.arange(int(.4*SR))/SR;put(np.sin(2*np.pi*950*x)*(np.sin(2*np.pi*22*x)>0)*np.minimum(1,(.4-x)*30),at+k*.55,.05*g,.2,.1)
def splash(at,g=1):P('splash_03',at,.3*g,.1,.85,.15);P('splash_01',at+.03,.25*g,-.1,.8,.15);sub(at,.25*g,70,.3)
def howl(at,g=1,r=1.):P('howl',at,.16*g,.1,r,.3)
def cute(at,k=1,g=1,r=1.3):P('cute_0%d'%k,at,.1*g,0,r)
def scratch(at,g=1,n=4):[P('paper_03',at+i*.16,.06*g,.3,2.3,.05,.09) for i in range(n)]
def creak(at,g=1,r=.7):P('door_02',at,.2*g,-.2,r,.3);P('wood_04',at,.14*g,.1,.6,.3)
def door(at,g=1):P('sfx100v2_lock_open_01',at,.16*g);P('door_01',at+.06,.24*g,-.1,1.)
def slam(at,g=1):P('door_close_01',at,.34*g,0,.95,.2);sub(at,.2*g,80,.2)
def pen(at,g=1,n=6):[P('paper_03',at+i*.13,.05*g,.2,2.6,.03,.07) for i in range(n)]
def rip(at,g=1):P('paper_04',at,.2*g,0,.9)
def applause(at,d,g=1):
    n=int(d*SR);x=np.zeros(n+4000)
    c=band(R.standard_normal(2400),700,3800)[:1200]*np.exp(-np.arange(1200)/170);c/=np.abs(c).max()
    for i in R.integers(0,n,int(d*150)):x[i:i+1200]+=c*(.4+.6*R.random())
    put(x[:n]*np.interp(np.arange(n),[0,n*.12,n*.7,n],[0,1,1,0]),at,.035*g,0,.3)
def crowd(at,d,g=1,up=0):
    n=int(d*SR);x=np.zeros(n);k=np.arange(n)/SR
    for i in range(16):
        f=(170+R.random()*210)*(1+up*.18*np.sin(np.pi*k/d));ph=2*np.pi*np.cumsum(f*(1+.012*np.sin(k*(4+R.random()*3)+i)))/SR;x+=sum(np.sin(ph*m+i)*a for m,a in((1,.3),(2,.6),(3,.7),(4,.5),(5,.3),(6,.2)))
    x+=band(R.standard_normal(n),500,2200)*18;x/=np.abs(x).max();put(x*np.sin(np.pi*np.minimum(1,np.arange(n)/n))**.6,at,.075*g,0,.35)
# --- фон по местам
seg=lambda f,d=.08:np.interp(t,*zip(*[p for e in EV for p in((e['a']+d/2,f(e)),(e['b']-d/2,f(e)))]))
s_,m_=lambda e:e['set'],lambda e:e.get('mood') or 'day'
IN=('cls13','ltr13','whl13','stn13','ward','home','room','kitchen','shed','bakery','gym','bed','show','cant','klass','corr','office','cine','gor','tun','loft','hall','sport');wet=lambda e:m_(e) in('storm','storm11') or e.get('rain',0)>0
def amb(x,g):
    x=np.resize(x,N+4000);L[:]+=x[:N]*g;Q[:]+=np.roll(x,2100)[:N]*g
def nl(a,b):x=band(R.standard_normal(min(N,SR*20)),a,b);x/=x.std();return x
bird=Z('birds-isaiah658_0');amb(bird,.07*seg(lambda e:0 if wet(e) or m_(e) in('night','fog','mem','lamp','nightout','high11','cloud11') else .4 if s_(e) in IN else .7 if s_(e)=='town' else 1))
amb(Z('loop_rain'),.13*seg(lambda e:0 if not wet(e) else .35 if s_(e) in IN else 1));amb(nl(250,1100),.012*seg(lambda e:1 if wet(e) else .9 if m_(e)=='mem' or e.get('snow') else .6 if m_(e)=='fog' else .12)*(.7+.3*np.sin(t*1.9)))
amb(nl(90,600),.004*seg(lambda e:1.));amb(Z('sfx100v2_loop_water_01'),.03*seg(lambda e:1 if s_(e)=='pond' else 0));amb(Z('loop_water_02'),.1*seg(lambda e:1 if s_(e)=='bridge' and wet(e) else .25 if s_(e)=='bridge' else 0))
k=np.arange(int(1.1*SR))/SR;cr=np.sin(2*np.pi*4300*k)*np.clip(np.sin(2*np.pi*17*k),0,1)*(k<.42);amb(cr,.0055*seg(lambda e:1 if m_(e)=='night' and s_(e) not in IN and not e.get('snow') else .8 if m_(e)=='nightout' else 0));amb(nl(200,900),.011*seg(lambda e:1 if s_(e) in('air','stat') else 0)*(.7+.3*np.sin(t*1.3)));amb(nl(300,1500),.006*seg(lambda e:1 if s_(e) in('show','rugby') else 0)*(.8+.2*np.sin(t*3.1)))
for e in EV:
    for k_,(a,big,pan) in enumerate(e['steps']):
        st=s_(e) in IN
        if big:sub(a,.16,48,.3);P('hit_04',a,.12,pan,.62,.15)
        else:steps(a,1,g=.65,wood=st,wet=wet(e) and not st,pan=pan)
MU=[]
def mus(f,at,a,b,g=1,fi=.3,fo=.6):MU.append((f,at,a,min(b,D),g,fi,fo))
exec(open(f'{H}/cues_{part}.py').read())
fx=np.stack([L,Q]);del L,Q;n=int(.6*SR);ir=R.standard_normal((2,n))*np.exp(-np.arange(n)/SR*9);ir[:,:int(.012*SR)]=0;M=int(2**np.ceil(np.log2(N+n)));F=np.fft.rfft(send,M);
for c_ in(0,1):fx[c_]+=(band(np.fft.irfft(F*np.fft.rfft(ir[c_],M),M)[:N],180,4500)*.045).astype(F4)
del F,send
if os.environ.get('STEM'):np.save(os.environ['STEM'],fx.astype('f4'));sys.exit() # только эффекты (для шортсов)
bed=np.zeros(N,F4)
for f,at,a,b,g,fi,fo in MU:
    if f not in C:C[f]=dec(MUS+f+'.mp3');C[f]/=np.sqrt(np.mean(C[f]**2))
    i,j=int(a*SR),int(b*SR);q=C[f][int(at*SR):][:j-i];x=np.arange(len(q))/SR;bed[i:i+len(q)]+=q*np.interp(x,[0,fi,max(fi,len(q)/SR-fo),len(q)/SR],[0,1,1,0])*g*.0205
def rd(f):
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,'f4').astype(float)[:N];return np.pad(x,(0,N-len(x)))
vo=rd(VO);vo*=.17/np.sqrt(np.mean(vo[np.abs(vo)>.02]**2))
box=lambda x,k:(lambda c:(c[k:]-c[:-k])/k)(np.cumsum(np.pad(x,(k//2+1,k-k//2-1))));w_=int(.12*SR);en=box(box(np.abs(vo),w_),w_*2)[:N];dk=1.75-.95*np.clip(en/.05,0,1);fxd=1-.22*np.clip(en/.05,0,1)

for c_ in(0,1):fx[c_]-=(band(fx[c_],280,5000)*(.62*np.clip(en/.04,0,1))).astype(F4)

fe=box(box(np.abs(fx).mean(0),w_),w_*2)[:N];lim=np.where(en>.02,np.minimum(1,en*.75/np.maximum(fe,1e-4)),1);lim=box(lim,w_)[:N].astype(F4);fx*=lim;del fe,lim
# удары громче голоса прижимаем точнее: заметно ниже голоса, пока звучит слово
import scipy.ndimage as nd
v2=np.sqrt(box(vo**2,int(.2*SR))[:N]);v2=nd.maximum_filter1d(v2,int(.3*SR));f2=np.sqrt(box(fx.mean(0).astype(float)**2,int(.1*SR))[:N]);l2=np.where(v2>.035,np.minimum(1,v2*.36/np.maximum(f2,1e-4)),1);k_=int(.03*SR)
l2=box(nd.minimum_filter1d(l2,k_*2),k_)[:N].astype(F4);fx*=l2;del v2,f2,l2
out=fx*fxd*.92+vo+np.stack([bed*dk,np.roll(bed,260)*dk]);out=np.tanh(out*1.05/.98)*.98
p=subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-af','loudnorm=I=-14:TP=-1.2:LRA=9','-ar',str(SR),OUT],input=out.T.astype('<f4').tobytes(),check=True)
rm=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9);sp=en>.03;W_=int(.25*SR);bad=[];fm=(fx*fxd).mean(0)*.92
for i in range(0,N-W_,W_):
    s=slice(i,i+W_);a_,b_=rm(vo[s]),rm(fm[s])
    if a_>-26 and b_>a_-7:bad.append(f'{i/SR:.1f}:{b_-a_:+.0f}')
print(part,'голос',round(rm(vo[sp]),1),'музыка',round(rm((bed*dk)[sp&(np.abs(bed)>1e-5)]),1),'эффекты',round(rm((fx*fxd)[0][sp]),1),'| громко под голосом:',*bad)
