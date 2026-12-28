# звук: python3 mix.py → mix.wav; голос voice.wav + CC0-эффекты (engine25/audio/sfx) + синтез (клавиши, взмахи, удары, писк ошибки). Музыки нет, как в образце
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
room(0,D,.012)
# печатает: старт, эссе, правки, паника, финал
typing(0,CUT[1],.06,.3)
typing(T(7.7),CUT[5],.085,.3)
typing(CUT[6]+.02,CUT[7],.08,.26)
typing(CUT[8]+.02,CUT[9],.07,.28)
typing(CUT[10]+.02,CUT[11],.045,.34)
typing(T(22.25),D,.06,.3)
# ор Гоши: удар на склейке, тряска телефона в руке, звон люстры
for i,g in((1,.5),(5,.25),(7,.3),(9,.45),(11,.5)):sub(CUT[i],g);whoosh(max(0,CUT[i]-.06),.24,.2,300,5000)
for i in(2,4,6,8,10,12):whoosh(CUT[i]-.05,.2,.12,250,3000)
for i in(1,11):
    for q in(1.55,1.72,1.9,2.08,2.25):whoosh(T(REF[i]+q)-.12,.26,.22,200,2800)
    for q in(.3,.75,1.2,1.7,2.15,2.55):P('chain_02',T(REF[i]+q),.05,R.uniform(-.5,.5),1.8,.22)
for i in(5,7,9):
    for q in(.2,.55,.85):whoosh(CUT[i]+q,.2,.1,200,2500)
# ChatGPT: радостный «динь», испуг, писк ошибки, снеговик выглядывает
ding(LN['c1'][0]-.18,1319,.14);ding(LN['c1'][0]-.08,1760,.14)
for i in(6,8,10):P('plop_01',CUT[i]+.03,.2,0,1.2,.25)
for a in(T(9.8),T(12.75),T(16.5)):P('spring_02',a,.07,-.5,1.7,.3)
P('spring_04',CUT[8]+.35,.14,0,1.4,.35)
for k in np.arange(CUT[10]+.15,CUT[11]-.15,.34):ding(k,466,.035,0,11)
# слёзы капают на клавиатуру
for a,b in((CUT[2],CUT[3]),(CUT[10],CUT[11]),(CUT[12],D-.3)):
    for i,k in enumerate(np.arange(a+.1,b,.23)):P(f'plop_0{i%2+1}',k,.05,(-1)**i*.4,2.2,.12)
# финал: заголовок плана набирается, тёмный удар
sub(T(22.45),.45,48,.8);ding(T(23.1),311,.09,0,3)
v,_r=sf.read(H+'/voice.wav');v=v[:N];ev=np.sqrt(np.convolve(v*v,np.ones(4800)/4800,'same'));duck=1-.45*np.clip(ev/.1,0,1)
m=np.stack([v,v])*1.0+fx*duck*.9;m=np.tanh(m*1.3);m[:,-240:]*=np.linspace(1,0,240)
q=sp.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-af','loudnorm=I=-14:TP=-1.2:LRA=9,aresample=48000',OUT],input=m.T.astype('f4').tobytes(),check=True);print('ok',D)
