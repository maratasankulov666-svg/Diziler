# звук: python3 mix.py → mix.wav; голос voice.wav + CC0-эффекты (engine25/audio/sfx) + синтез (клавиши, взмахи, удары, писк ошибки). Тихая тревожная нота как в образце
import sys,re,json,subprocess as sp,numpy as np,os,soundfile as sf
H=os.path.dirname(os.path.abspath(__file__));E=H+'/../../../survival/engine25/';SR=48000;OUT=sys.argv[1] if len(sys.argv)>1 else H+'/mix.wav'
s=open(E+'src/words_gs7.js').read();g_=lambda p:json.loads(re.search(p,s).group(1));LN=g_(r'LN=(\{.*?\}),WL=');CUT=g_(r'CUT=(\[.*?\])');REF=g_(r'REF=(\[.*?\])');D=CUT[-1];N=int(D*SR);R=np.random.default_rng(7);t=np.arange(N)/SR
T=lambda r:float(np.interp(r,REF,CUT))   # время образца → настоящее
def dec(f):return np.frombuffer(sp.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,'f4').astype(float)
def band(x,a,b):F=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/SR);return np.fft.irfft(F/(1+(a/np.maximum(f,1e-3))**4)**.5/(1+(f/b)**4)**.5,len(x))
fx=np.zeros((2,N))
def put(x,at,g,pan=0):
    i=int(at*SR);x=x[:max(0,N-i)];fx[0,i:i+len(x)]+=x*g*np.cos((pan+1)*np.pi/4)*1.41;fx[1,i:i+len(x)]+=x*g*np.sin((pan+1)*np.pi/4)*1.41
C={}
def P(n,at,g,pan=0,rate=1,cut=None):
    if n not in C:x=dec(E+f'audio/sfx/{n}.ogg');e=np.abs(x);C[n]=x[max(0,np.argmax(e>e.max()*.06)-60):]/e.max()
    x=C[n];x=np.interp(np.arange(0,len(x)-1,rate),np.arange(len(x)),x)
    if cut:x=x[:int(cut*SR)];k=min(len(x),2000);x[-k:]*=np.linspace(1,0,k)
    put(x,at,g,pan)
def whoosh(at,d=.35,g=.1,a=250,b=3500):n=int(d*SR);x=band(R.standard_normal(n),a,b)*np.sin(np.pi*np.arange(n)/n)**2;put(x/np.abs(x).max(),at,g)
def sub(at,g=.4,f=58,d=.5):x=np.arange(int(d*SR))/SR;put(np.sin(2*np.pi*(f*x-f*.3*x*x))*np.exp(-x*7)*np.minimum(1,x*200),at,g)
_=np.arange(int(1.2*SR))/SR
def ding(at,f,g,pan=0,k=5):put(sum(a*np.sin(2*np.pi*f*m*_)*np.exp(-_*k*q) for m,a,q in((1,1,1),(2.0,.45,1.5),(3.01,.28,2.2)))*np.minimum(1,_*400),at,g,pan)
def key(at,g,pan):n=1500;k=np.arange(n);x=band(R.standard_normal(n),900,5200)*np.exp(-k/160)+.5*np.sin(k*2*np.pi*R.uniform(170,260)/SR)*np.exp(-k/300);put(x/np.abs(x).max(),at,g,pan)
def typing(a,b,st,g):
    k=a
    while k<b-.03:key(k,g*R.uniform(.55,1),R.uniform(-.35,.35));k+=st*R.uniform(.6,1.4)
    
def room(a,b,g):n=int((b-a)*SR);x=band(R.standard_normal(n),60,700);put(x/np.abs(x).max()*np.minimum(1,np.minimum(np.arange(n),np.arange(n)[::-1])/900),a,g)
room(0,D,.012);c=dict(zip('defghijklm',CUT));e=dict(zip('defghijklm',CUT[1:]))
# печатает
typing(T(7.6),e['e'],.085,.3);typing(c['g']+.02,e['g']-.35,.08,.24);typing(c['i']+.02,e['i'],.07,.26);typing(c['k']+.02,e['k'],.045,.32);typing(T(22.25),D,.05,.32)
# ПОЩЁЧИНЫ: замах и звонкий шлепок; в f, h, j удар на склейке, в l посреди плана
def slap(at,g):   # подобран по tag.py: «Slap 0.61», как в образце
    n=int(.5*SR);x=np.arange(n)/SR;y=band(R.standard_normal(n)*(np.exp(-x/.025)+.2*np.exp(-x/.07))*np.minimum(1,x/.0004),900,4000);y/=np.abs(y).max();w=band(R.standard_normal(n)*np.exp(-x/.02),120,500);y+=.2*w/np.abs(w).max()
    k=np.arange(int(.18*SR))/SR;r=np.convolve(y,band(R.standard_normal(len(k))*np.exp(-k/.045),400,6000))[:n];y+=.2*r/np.abs(r).max();put(np.tanh(y/np.abs(y).max()*2.2),at,g)
HITS=[c['g'],c['i'],c['k'],c['l']+1.66]
for q in HITS:whoosh(q-.26,.24,.12,300,3000)
# удар на склейках ора, тряска телефона
for n,g in(('f',.25),('h',.3),('j',.45),('l',.5)):sub(c[n],g);whoosh(max(0,c[n]-.06),.24,.12,300,4000)
for n in'm':whoosh(c[n]-.05,.2,.12,250,3000)
for q in(1.75,2.0,2.2):whoosh(c['l']+q-.12,.26,.22,200,2800)
for n in'fhj':
    for q in(.2,.55,.85):whoosh(c[n]+q,.2,.1,200,2500)
# тревожная нота, как в образце: с «Сделай больше слов» до конца, тремоло струнных каждые 0,9 с (свой синтез)
k=np.arange(int(1.5*SR))/SR
def stab(at,g):
    x=0
    for f,a,tr in((196,.8,0),(233.1,.5,0),(466.2,.7,0),(784,.8,1),(1174.7,.6,0)):
        for d in(-.004,0,.0037):p=2*np.pi*f*(1+d)*k+3*d*1e3;x=x+a*(np.sin(p)+.35*np.sin(2*p)+.15*np.sin(3*p))*(.55+.45*np.sin(2*np.pi*14*k) if tr else 1)
    put(x/np.abs(x).max()*np.minimum(1,k/.02)*np.exp(-k*1.7)*np.clip((1.5-k)/.3,0,1),at,g)
for q in np.arange(c['f'],D-.2,.9):stab(q,.09);sub(q,.12,49,.6)
dry=fx.copy()*(1-.85*np.max([np.clip((t-q+.02)/.01,0,1)*np.clip((q+.22-t)/.1,0,1) for q in HITS],0));fx[:]=0
for i,q in enumerate(HITS):slap(q-.01,.85+.05*i)
sl=fx.copy();fx[:]=dry
v,_r=sf.read(H+'/voice.wav');v=v[:N];ev=np.sqrt(np.convolve(v*v,np.ones(4800)/4800,'same'));duck=1-.45*np.clip(ev/.1,0,1)
m=np.stack([v,v])*1.0+fx*duck*.9+sl;m=np.tanh(m*1.3);m[:,-240:]*=np.linspace(1,0,240)
q=sp.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-af','loudnorm=I=-14:TP=-1.2:LRA=9,aresample=48000',OUT],input=m.T.astype('f4').tobytes(),check=True);print('ok',D)
