# ЗВУК СЕРИИ: python3 mix.py в папке ролика → from mixkit import *; setup(номер gs, папка); свои эффекты; finish([музыка])
# шаги, прыжки, посадки ставятся сами по сцене (engine25/cues.mjs). Эффекты CC0, музыка MacLeod (CC BY)
import sys,re,json,subprocess as sp,numpy as np,os
K=os.path.dirname(os.path.abspath(__file__));E=K+'/../../survival/engine25/';SR=48000;n8=int(os.environ['GS']);H=os.getcwd()
s=open(E+f'src/words_gs{n8}.js').read();LN=json.loads(re.search(r'LN=(\{.*?\}),WL=',s).group(1));W=[];D=float(re.search(r'END=([\d.]+)',s).group(1));N=int(D*SR);R=np.random.default_rng(5);t=np.arange(N)/SR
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

def heart(at,g):sub(at,g,46,.28);sub(at+.2,g*.7,42,.25)
def step1(at,g,pan=0,rate=1.1):P(f'sfx100v2_footstep_wood_0{int(at*37)%4+1}',at,g,pan,rate)
def steps(L,g,p0=0,p1=0,rate=1.1):
    for i,k in enumerate(L):step1(k,g*(1 if i%2 else .85),p0+(p1-p0)*i/max(1,len(L)-1),rate+.05*(i%3))
def drone(a,b,g,f=62):fx[:]+=(np.sin(2*np.pi*f*t)+.5*np.sin(2*np.pi*f*1.498*t+1)+.25*np.sin(2*np.pi*f*2.01*t))*(.8+.2*np.sin(t*.9))*env(a,b,.5,.05)*g
def snap(at,g=1):P('switch_02',at-.03,.6*g,0,1.0,.12);P('switch_01',at+.01,.4*g,0,.8,.08);sub(at,.5*g,45,.6)   # ЩЁЛК пульта
def pop(at,g=.2,r=1.3,p=0):P('plop_02',at,g,p,r,.16)
def chord(at,F,g=.05,d=.09):
    for i,f in enumerate(F):ding(at+i*d,f,g,-.2+.1*i,2.4)
VOL=dict(papa=(1.35,.72),ded=(1.1,.95),mama=(1,1.1),aunt=(1,1.1),baba=(.9,1.0),g=(.85,1.3),sis=(.6,1.5))
def auto(g=.2,wood=1):
    for at,k,w,p,v in json.loads(sp.run(['node','cues.mjs',f'gs{n8}'],cwd=E,capture_output=True,text=True,check=True).stdout):
        a,r=VOL.get(w,(1,1.1));q=g*v*a
        if k=='step':P(f'sfx100v2_footstep_wood_0{int(at*37)%4+1}' if wood else f'sfx100v2_footstep_0{int(at*37)%2+1}',at,q,p,r+.04*(int(at*50)%3))
        elif k=='jump':whoosh(at,.35,.6*q,300,2600)
        elif k=='land':sub(at,1.6*q,70,.3);P('sfx100v2_footstep_wood_01',at,1.4*q,p,r*.8)
        elif k=='sit':P('spring_05',at,.9*q,p,.95,.6);sub(at,1.6*q,64,.35)
        elif k=='up':P('spring_03',at,.4*q,p,.9,.4)
Q_='Fluffing_a_Duck.mp3';H_='Heartwarming.mp3';S_='Sneaky_Snitch.mp3'
def mus(f,at,a,b,g,fi=.3,fo=.4):m=dec(E+'../../assets/music/'+f);m/=np.sqrt(np.mean(m**2));x=np.zeros(N);i=int(a*SR);q=m[int(at*SR):][:N-i];x[i:i+len(q)]=q;return x*env(a,b,fi,fo)*g
def finish(beds,OUT='mix.wav',loud=1):
    vo=dec(H+'/voice.wav')[:N];vo=np.pad(vo,(0,N-len(vo)));bed=sum(beds) if beds else np.zeros(N)
    box=lambda x,k:np.convolve(np.pad(x,(k//2,k-1-k//2),'edge'),np.ones(k)/k,'valid') if k<400 else (lambda c:(c[k:]-c[:-k])/k)(np.cumsum(np.pad(x,(k//2+1,k-k//2-1))))[:N]
    en=np.clip(box(np.abs(vo),int(.15*SR))/.03,0,1);out=fx*(1-.76*en)+vo*1.45*loud+np.stack([bed,np.roll(bed,240)])*(1.5-1.1*en);out[:,-int(.03*SR):]*=np.linspace(1,0,int(.03*SR));out=np.tanh(out)
    sp.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-af','loudnorm=I=-14:TP=-1.2:LRA=9','-ar',str(SR),OUT],input=out.T.astype('<f4').tobytes(),check=True);print('звук готов',D)
