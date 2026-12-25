# звук первой минуты эп. 9, версия 2: голос + настоящие записи CC0 (audio/sfx) + тихая музыка Kevin MacLeod (CC BY) под голосом
import numpy as np,subprocess,wave,os,shutil,glob,sys
SR=48000;D=61.6;N=int(SR*D);R=np.random.default_rng(7);H=os.path.dirname(os.path.abspath(__file__));LIB=H+'/sfx/';SRC=os.environ.get('SFX');MUS=H+'/../../../assets/music/'
def dec(f,ch=1):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac',str(ch),'-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,'f4').astype(float).reshape(-1,ch)
C={}
def S(n,rate=1.):
    k=(n,rate)
    if k in C:return C[k]
    f=glob.glob(LIB+n+'.*')
    if not f:
        os.makedirs(LIB,exist_ok=True);g=[x for x in glob.glob(SRC+'/**/'+n+'.*',recursive=True) if x.endswith(('.ogg','.wav'))];assert g,n
        f=[LIB+n+'.ogg'];subprocess.run(['ffmpeg','-v','error','-y','-i',g[0],'-ac','1','-t','32','-c:a','libvorbis','-q:a','4',f[0]],check=True)
    x=dec(f[0])[:,0];e=np.abs(x);i=np.argmax(e>e.max()*.06);x=x[max(0,i-60):]/e.max()
    if rate!=1:x=np.interp(np.arange(0,len(x)-1,rate),np.arange(len(x)),x)
    C[k]=x;return x
L=np.zeros(N);Q=np.zeros(N);t=np.arange(N)/SR;send=np.zeros(N)
def put(x,at,g=1,pan=0,rev=0):
    i=int(at*SR);x=x[:max(0,N-i)];L[i:i+len(x)]+=x*g*np.cos((pan+1)*np.pi/4)*1.41;Q[i:i+len(x)]+=x*g*np.sin((pan+1)*np.pi/4)*1.41;send[i:i+len(x)]+=x*g*rev
def P(n,at,g,pan=0,rate=1.,rev=.12,cut=None):
    x=S(n,rate)
    if cut:x=x[:int(cut*SR)].copy();f=int(.04*SR);x[-f:]*=np.linspace(1,0,f)
    put(x,at,g,pan,rev)
def band(x,a,b):F=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/SR);return np.fft.irfft(F/(1+(max(a,1)/np.maximum(f,1e-3))**4)**.5/(1+(f/b)**4)**.5,len(x))
env=lambda *k:np.interp(t,[a for a,_ in k],[b for _,b in k])
def loop(n,g,rate=1.,pan=0):
    x=S(n,rate);f=int(.4*SR);w=x.copy();w[:f]*=np.linspace(0,1,f);w[-f:]*=np.linspace(1,0,f);y=np.zeros(N+len(w));i=0
    while i<N:y[i:i+len(w)]+=w;i+=len(w)-f
    y=y[:N]*g;L[:]+=y*(1-pan*.5);Q[:]+=y*(1+pan*.5)
def whoosh(at,d=.35,g=.12,a=250,b=3500,p0=-.6,p1=.6):
    n=int(d*SR);x=band(R.standard_normal(n+4000),a,b)[:n]*np.sin(np.pi*np.arange(n)/n)**2;x/=np.abs(x).max();p=np.linspace(p0,p1,n);i=int(at*SR);n=min(n,N-i);L[i:i+n]+=(x*(1-p)*.7*g)[:n];Q[i:i+n]+=(x*(1+p)*.7*g)[:n]
def sub(at,g=.5,f=58,d=.6):x=np.arange(int(d*SR))/SR;put(np.sin(2*np.pi*(f*x-f*.3*x*x))*np.exp(-x*7)*np.minimum(1,x*200),at,g)
w=wave.open(os.environ.get('VO',H+'/m1_vo.wav'));v=np.frombuffer(w.readframes(10**9),'<i2').astype(float)/32768;vo=np.zeros(N);v=v[:N];vo[:len(v)]=v;vo*=.17/np.sqrt(np.mean(vo[np.abs(vo)>.02]**2))
# места: двор (птицы), комната (птицы за стеной + воздух), гроза, снег
yard=env((0,1),(6.88,1),(6.92,0),(46.33,0),(46.37,1),(51.7,1),(51.74,0),(52.93,0),(52.97,1));storm=env((37.55,0),(37.7,1),(42.58,1),(42.62,0),(44.03,0),(44.07,1),(46.33,1),(46.37,0),(51.71,0),(51.75,.8),(52.32,.8),(52.36,0));snow=env((52.33,0),(52.37,1),(52.93,1),(52.97,0));room=np.clip(1-yard-storm-snow,0,1);hole=env((25.9,0),(27.0,1))
b=S('birds-isaiah658_0');b=np.concatenate([b,b,b])[:N];bl=band(b,60,900);bg=.075*yard+.035*room*hole;L+=b*bg+bl*.05*room;Q+=np.roll(b,2100)*bg+bl*.05*room
air=band(R.standard_normal(N),90,600);air/=air.std();ar=band(R.standard_normal(N),90,600);ar/=ar.std();L+=air*(.004*yard+.0035*room);Q+=ar*(.004*yard+.0035*room)
r=S('loop_rain');k=np.concatenate([r]*12);L+=k[:N]*.13*storm;Q+=k[30000:30000+N]*.13*storm
wd=band(R.standard_normal(N),250,1100);wd/=wd.std();L+=wd*(.012*storm+.045*snow)*(.7+.3*np.sin(t*2.1));Q+=wd*(.012*storm+.045*snow)*(.7+.3*np.sin(t*1.7+1))
# 1 двор: шаги медведя и подростка, перевод фокуса
whoosh(1.5,.75,.09,200,2600)
for i in range(3):P('hit_04',1.75+i*.62,.34,.4,.62);sub(1.75+i*.62,.3,48,.35);P('chain_02',1.8+i*.62,.045,.2)
for i in range(4):P('sfx100v2_footstep_0%d'%(1+i%2),1.6+i*.5,.06,.1)
P('bell_02',3.05,.10,0,1.2);whoosh(3.38,.3,.24,300,5000,-.1,.1)
P('creature_roar_03',3.55,.34,0,.8,.2,.85);P('bear_02',3.55,.65,0,.72,.2,.85);P('creature_roar_01',3.6,.3,.1,.7,.2,.78);sub(3.58,.55,52,.8)
# 3 медведь смеётся, хлопок по спине
for i in range(4):P('monster_06' if i%2 else 'grunt_02',5.35+i*.27,.10,.3,1.05-.05*i,.15,.26)
whoosh(5.9,.14,.16,300,2500,.4,-.1);P('hit_03',6.02,.4,0,.85);P('spring_05',6.06,.14,-.2,1.1)
# 4 свеча
whoosh(7.18,.42,.16,700,6000,-.4,.3);P('sfx100v2_air_03',7.5,.05,.2,1,.1);P('bell_01',7.62,.06,.2,1.3)
# 5 отъезд, шаги деда по доскам, капли
whoosh(8.02,1.2,.10,180,1800,.2,-.2)
for i in range(5):P('sfx100v2_footstep_wood_0%d'%(1+i%4),8.15+i*.31,.17,-.5+.08*i,.95)
for i in range(8):P('bubble_0%d'%(1+i%3),8.7+i*.36,.035,-.1+R.random()*.3,1.5+R.random()*.5)
P('cute_02',9.1,.05,-.2,1.3)
# 6 на руки: тяжесть, встряхнулся
P('slime_04',10.42,.24,.1,.9);sub(10.45,.4,75,.3);P('grunt_02',10.5,.12,.1,1.7);P('sfx100v2_wood_01',10.5,.06,.1,.7)
for i in range(9):P('paper_03',11.06+i*.052,.11*(1-i*.06),.3*(-1)**i,1.3,.1,.09)
P('splash_03',11.1,.13,.3,1.2);P('splash_06',11.3,.08,-.4,1.3)
# 7 хлопушка, 8 чих
P('plop_02',11.72,.34,-.3,1.2,.2);P('plop_01',11.78,.28,.3,1.35,.2);P('paper_04',11.85,.12,.1,1.3);P('spring_03',13.13,.05,-.2,1.4)
P('cute_07',13.9,.10,0,1.5);P('nose',14.12,.24,0,1.7,.1);P('spit_03',14.17,.10,.1,1.5)
# 9 ботинок толкает ящик
whoosh(15.6,.6,.08,180,1500,.1,-.3)
for i,p in enumerate((16.35,17.0,17.65)):P('sfx100v2_wood_hit_02',p-.06,.32,-.3,.9);P('door_01',p-.03,.42,-.35,1.7-.12*i,.12,.26);P('item_wood_03',p+.18,.10,-.4,.8)
# 10 картинка; ботинок закрывает
whoosh(18.42,.8,.09,200,2200,-.3,.1);sub(19.25,.45,55,.7);P('monster_04',19.2,.16,0,.9,.4);whoosh(19.95,.2,.12,400,3000,.6,0);P('sfx100v2_footstep_wood_03',20.18,.42,.1,.8);P('sfx100v2_wood_01',20.2,.12,0,.8)
# 11 деда слышно сзади, щенок бодается
for i in range(4):P('door_02',20.8+i*.55,.13,-.7,1.6+.1*(i%2),.2,.24)
P('cute_06',21.65,.08,.2,1.35);P('sfx100v2_footstep_wood_04',22.4,.08,-.7)
P('cute_08',23.35,.09,.2,1.2);P('sfx100v2_air_02',23.6,.05,0,.8)
# 13 рывок к двери
for i in range(7):P('wooden_01',24.32+i*.075,.13,.2-.06*i,1.7+.1*(i%2),.1,.08)
whoosh(24.25,.65,.24,200,4000,.3,-.2);sub(24.85,.25,60,.4)
# 14 ДВЕРЬ
for i in range(6):P('wooden_01',25.16+i*.072,.17,-.1,1.7+.1*(i%2),.1,.08)
for i,a in enumerate((25.75,25.93,26.09)):P('bfh1_wood_breaking_0%d'%(1+i),a-.04,.55,-.15,.9,.2);P('eat_04',a,.34,-.1,.9);P('sfx100v2_wood_0%d'%(1+i),a,.34,-.15,.75,.2);sub(a,.3,80,.2);P('bfh1_wood_falling_02',a+.08,.10,-.3+.2*i,1.1)
P('door_01',26.35,.32,-.15,.75,.25,.5);whoosh(26.6,.25,.12,200,1800,0,-.2);P('bfh1_wood_breaking_04',26.83,.65,-.15,.75,.25);P('eat_02',26.86,.45,-.1,.8);sub(26.86,.5,62,.45);P('slam_03',26.87,.25,-.1,.8);P('bfh1_wood_falling_01',26.95,.14,-.2)
P('burble_01',27.06,.12,-.1,1.2,.1,.3);P('burp_02',27.32,.34,-.4,.95,.35)
# 16 ковыряет щепку, 17 часы, бабочка, 18 «Бурой!»
for i in range(5):P('eat_03',28.3+i*.42,.05,.35,1.4)
for i in range(7):P('switch_01',31.2+i*.45,.11,.5,1.5 if i%2 else 1.25,.3,.1)
for i in range(9):P('paper_03',31.35+i*.14,.022,-.5+.06*i,2.2,.1,.07)
P('bubble_02',32.6,.10,.2,1.4);P('spring_04',34.86,.13,0,1.25);whoosh(34.78,.2,.12,400,4000,0,0)
# 19 ошейник
for i in range(3):P('chain_01',36.0+i*.28,.07,.1,1.1)
P('lock_02',36.88,.34,0,1.15);P('key_open_02',36.9,.12,0,1.2);P('bell_01',36.95,.10,0,1.5,.3);P('cute_04',37.15,.12,0,1.35)
# 20-21 гроза
P('sfx100v2_thunder_01',37.35,.75,0,1,.3);whoosh(37.7,1.9,.10,120,900,.3,-.3);P('sfx100v2_thunder_01',40.3,.38,.4,1.25,.3)
P('sfx100v2_lock_open_01',40.4,.30,-.2,.9,.25);P('door_close_01',40.42,.26,-.2,.8,.25)
for i in range(4):sub(41.0+i*.42,.3,42,.4);P('hit_04',41.0+i*.42,.3,.5-.35*i,.5,.4);P('bfh1_glass_hit_01',41.05+i*.42,.035,.1,.8)
P('bear_01',41.6,.22,-.2,.6,.4)
P('cute_03',43.15,.10,0,1.3)
# 23 рёв
P('sfx100v2_thunder_01',43.25,1.0,0,1.15,.3);sub(44.05,.8,46,.9);P('bear_02',44.2,.75,0,.6,.45);P('creature_roar_03',44.25,.42,0,.62,.45);P('creature_roar_02',44.55,.30,0,.6,.4);P('monster_07',44.3,.25,0,.8,.4)
# 24 ручка
P('metal_05',47.86,.10,0,1.2);P('sfx100v2_metal_hit_02',48.05,.26,.0,1,.1);P('wooden_01',48.05,.16);P('sfx100v2_metal_hit_02',48.33,.17,.1,1.1,.1);P('wooden_01',48.33,.1);P('sfx100v2_metal_hit_02',48.53,.10,.2,1.2,.1);P('sfx100v2_metal_hit_02',48.65,.05,.25,1.25,.1)
# 25-26 утро
whoosh(49.0,1.1,.08,150,1500,.3,-.2)
for i in range(4):P('sfx100v2_footstep_0%d'%(1+i%2),49.4+i*.45,.08,-.1)
for i in range(7):P('sfx100v2_footstep_01',49.5+i*.24,.05,.5*np.sin(i),1.5)
P('grunt_01',50.3,.10,0,1.7,.1);P('cute_05',50.0,.07,.3,1.35)
for i in range(3):whoosh(51.05+i*.61,.16,.14,500,5000,.5,-.5);P('cute_01' if i%2 else 'cute_07',51.3+i*.61,.07,.3,1.4)
# 27-30 канат
P('wood_04',53.2,.12,0,.6);P('paper_01',54.62,.20,-.2,.75);P('hit_01',54.8,.10,-.2,.8);P('paper_01',55.3,.22,.1,.7);P('hit_01',55.38,.12,.1,.75)
P('eat_01',56.08,.26,.1,1.1,.1,.2);P('hit_02',56.1,.14,.1,.7);P('bear_01',56.3,.20,.2,1.35,.05,.6)
P('door_02',57.0,.14,0,1.1,.1,.7);P('stones_01',57.5,.16,-.3)
# 31 полёт, 32 стог
whoosh(57.76,.4,.38,250,5000,-.8,.2);P('spring_01',57.8,.16,-.4,1.2,.1,.5)
n=int(.85*SR);x=np.arange(n)/SR;put(np.sin(2*np.pi*(1350*x-520*x*x+6*np.sin(x*40)/6.28))*np.sin(np.pi*x/.85)**.7,57.92,.035,.2,.2)
P('bfh1_falling_05',58.76,.34,.35,.8);P('paper_02',58.78,.40,.35,.8);sub(58.78,.55,65,.35);P('hit_03',58.78,.28,.35,.7)
for i in range(4):P('paper_01',59.1+i*.24,.08,.35,1.1)
P('plop_01',60.2,.22,.35,1.1);P('paper_02',60.22,.18,.35,1.2)
for i in range(6):P('sfx100v2_footstep_01',60.15+i*.11,.06,-.4+.05*i,1.5)
P('cute_09',61.0,.12,-.1,1.3)
fx=np.stack([L,Q]);
# короткий отклик помещения
n=int(.55*SR);ir=R.standard_normal((2,n))*np.exp(-np.arange(n)/SR*9);ir[:,:int(.012*SR)]=0;M=2**22;F=np.fft.rfft(send,M);wetf=np.stack([np.fft.irfft(F*np.fft.rfft(i,M),M)[:N] for i in ir]);wetf=np.stack([band(q,180,4500) for q in wetf]);fx+=wetf*.045
if os.environ.get('STEM'):np.save(os.environ['STEM'],fx.astype('f4'));raise SystemExit
# музыка: играет сцену, замолкает перед дверью и в грозу
def mus(f,at,a,b,g,fi=.05,fo=.25):
    m=dec(MUS+f)[:,0] if f not in C else C[f];C[f]=m;x=np.zeros(N);i,j=int(a*SR),int(b*SR);s=m[int(at*SR):int(at*SR)+j-i];x[i:i+len(s)]=s/.15;e=np.interp(t,[a,a+fi,b-fo,b],[0,1,1,0]);return x*e*g
D_='Fluffing_a_Duck.mp3';K_='Sneaky_Snitch.mp3';G=.020
bed=mus(D_,0,0,14.85,G)+mus(K_,0,14.8,25.2,G*1.15,.05,.06)+mus(K_,20,30.4,34.85,G*.9,.3,.05)+mus(D_,16,35.9,37.6,G,.05,.1)+mus(D_,24,46.4,57.85,G,.05,.05)+mus(D_,60.2,60.35,61.6,G,.1,.3)
dr=sum(np.sin(2*np.pi*f*t+p)*(.8+.2*np.sin(t*2+p)) for f,p in((55,0),(82.4,1),(110,2),(130.8,.5)));bed+=dr*.011*env((37.6,0),(38.4,1),(42.4,1),(42.6,0),(44.05,0),(44.1,1.3),(46.0,1),(46.35,0));bx=sum(np.sin(2*np.pi*f*np.maximum(0,t-a))*np.exp(-np.maximum(0,t-a)*4)*(t>a) for f,a in((1046.5,42.7),(1318.5,42.95),(1568,43.2),(2093,43.45),(1568,43.7)));bed+=bx*.018*env((43.95,1),(44.03,0))
a=np.abs(vo);w_=int(.12*SR);box=lambda x,k:(lambda c:(c[k:]-c[:-k])/k)(np.cumsum(np.pad(x,(k//2+1,k-k//2-1))));en=box(box(a,w_),w_*2)[:N];dk=1.75-.95*np.clip(en/.05,0,1);fxd=1-.22*np.clip(en/.05,0,1)
md=np.stack([band(q,280,5000) for q in fx]);fx=fx-md*(.62*np.clip(en/.04,0,1));out=fx*fxd*.92+vo+np.stack([bed*dk,np.roll(bed,260)*dk])
out=np.tanh(out*1.05/.98)*.98;m='/tmp/claude-0/s/196603641695/scratchpad/mm.wav' if os.path.isdir('/tmp/claude-0/s/196603641695/scratchpad') else H+'/mm.wav'
o=wave.open(m,'wb');o.setnchannels(2);o.setsampwidth(2);o.setframerate(SR);o.writeframes((np.clip(out,-1,1).T*32767).astype('<i2').tobytes());o.close()
subprocess.run(['ffmpeg','-v','error','-y','-i',m,'-af','loudnorm=I=-14:TP=-1.2:LRA=9','-ar',str(SR),os.environ.get('OUT',H+'/mix_m2.wav')],check=True)
rm=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9);sp=en>.03;print('голос',round(rm(vo[sp]),1),'музыка под голосом',round(rm((bed*dk)[sp&(np.abs(bed)>1e-5)]),1),'эффекты',round(rm((fx*fxd)[0][sp]),1))
W_=int(.25*SR);bad=[]
for i in range(0,N-W_,W_):
    s=slice(i,i+W_);a_,b_=rm(vo[s]),rm((fx*fxd).mean(0)[s]*.92)
    if a_>-26 and b_>a_-7:bad.append(f'{i/SR:.2f}:{b_-a_:+.0f}')
print('эффекты громче порога под голосом:',*bad)
