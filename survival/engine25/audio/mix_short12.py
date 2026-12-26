# звук тизера эп.12: D12=<папка дубля> python3 mix_short12.py en ru … → $D12/short/<lang>.wav; эффекты fx_wN.npy (STEM=… mixlib.py wN), голос <lang>_wN.wav, призыв cta/<lang>_0.wav
import sys,os,glob,json,subprocess as sp,numpy as np
SR=48000;S=os.environ['D12']+'/';H=os.path.dirname(os.path.abspath(__file__));MUS=H+'/../../../assets/music/'
SEG=[('w1',0,2.8),('w1',11.6,15.4),('w1',58.16,63.8),('w1',65.28,69.0),('w2',82.04,94.4),('w4',86.84,94.2),('w8',27.36,31.4),('w1',15.84,26.84)];CTA=4.24
# реплики каждого отрезка: номер строки voice_lines → предложения (None = все)
LQ=[{0:(0,)},{2:None},{12:(4,),13:None,14:None},{15:None},{39:None,40:None,41:None,42:None},{111:None,112:None,113:None},{227:None,228:(0,1)},{3:None,4:None,5:None}]
T=sum(b-a for _,a,b in SEG);D=T+CTA;N=int(round(D*SR));PS=('w1','w2','w4','w8')
def dec(f):return np.frombuffer(sp.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,'f4').copy()
FX={p:np.load(S+f'fx_{p}.npy',mmap_mode='r') for p in PS};fx=np.zeros((2,N+SR));o=0;starts=[]
def fade(x,i,j):
    x=np.array(x,dtype=float);n=x.shape[-1];i=min(i,n);j=min(j,n);x[...,:i]*=np.linspace(0,1,i);x[...,n-j:]*=np.linspace(1,0,j);return x
for p,a,b in SEG:
    x=fade(FX[p][:,int(a*SR):int((b+.12)*SR)],int(.02*SR),int(.14*SR));i=int(o*SR);fx[:,i:i+x.shape[1]]+=x;starts.append(o);o+=b-a
def add(at,y):i=int(at*SR);y=y[:fx.shape[1]-i];fx[:,i:i+len(y)]+=y
def sub(at,g,f,d=.6):x=np.arange(int(d*SR))/SR;add(at,np.sin(2*np.pi*(f*x-f*.3*x*x))*np.exp(-x*7)*np.minimum(1,x*200)*g)
def ding(at,g=.05,f=1046.):x=np.arange(int(1.1*SR))/SR;add(at,(np.sin(2*np.pi*f*x)+.4*np.sin(2*np.pi*2.01*f*x))*np.exp(-x*5)*np.minimum(1,x*400)*g)
sub(T-.02,.4,46,.7);ding(T+.45);ding(T+.57,.04,1318.5);fx=fx[:,:N]
def mus(f,at,a,b,g,fi=.05,fo=.25):
    m=dec(MUS+f);m/=np.sqrt(np.mean(m**2));i=int(a*SR);q=m[int(at*SR):][:int((b-a)*SR)];q=fade(q,int(fi*SR),int(fo*SR))*g;x=np.zeros(N);q=q[:N-i];x[i:i+len(q)]=q;return x
G=.021;s=starts
bed=mus('Fluffing_a_Duck.mp3',0,0,s[2],G,.02,.15)+mus('Sneaky_Snitch.mp3',0,s[3],s[7],G,.1,.15)+mus('Volatile_Reaction.mp3',0,s[7],T,G*1.2,.03,.2)+mus('Fluffing_a_Duck.mp3',0,T,D,G*1.05,.05,.35)
def band(x,a,b):
    M=2**22;F=np.fft.rfft(x,M);f=np.fft.rfftfreq(M,1/SR);return np.fft.irfft(F/(1+(a/np.maximum(f,1e-3))**4)**.5/(1+(f/b)**4)**.5,M)[:len(x)]
md=np.stack([band(q,280,5000) for q in fx]);box=lambda x,k:(lambda c:(c[k:]-c[:-k])/k)(np.cumsum(np.pad(x,(k//2+1,k-k//2-1))));os.makedirs(S+'short',exist_ok=True)
for l in sys.argv[1:]:
    V={p:dec(H+f'/{p}_vo.wav' if l=='en' else S+f'{l}_{p}.wav') for p in PS};vo=np.zeros(N+SR);end=0
    OF=dict(w1=0,w2=96.8,w4=357.2,w8=885.72);PCS=json.load(open(S+f'{l}_pieces.json')) if l!='en' else None
    def voice(x,at,room,name):
        global vo
        tp=float(np.clip(len(x)/SR/max(.3,room),1,1.25))
        if tp>1.001:x=np.frombuffer(sp.run(['ffmpeg','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-af',f'atempo={tp:.3f}','-f','f32le','-'],input=x.astype('f4').tobytes(),capture_output=True).stdout,'f4')
        x=fade(x,int(.01*SR),int(.04*SR));r=np.sqrt(np.mean(x[np.abs(x)>.02]**2)) if (np.abs(x)>.02).any() else .1;x*=np.clip((.17/r)**.85,.8,2.6);i=int(at*SR);x=x[:len(vo)-i];vo[i:i+len(x)]+=x
        if tp>1.15:print(l,name,f'темп {tp:.2f}')
        return at+len(x)/SR
    if PCS: # дубляж: целые фразы по точным границам из build.py join
        W=[]
        for (p,a,b),o,Lq in zip(SEG,starts,LQ):
            for i,q,t0,t1,tx in PCS:
                if i in Lq and (Lq[i] is None or q in Lq[i]):W.append((o+max(-.1,t0-OF[p]-a),V[p][int((t0-OF[p])*SR):int((t1-OF[p])*SR)],tx))
        for k,(at,x,tx) in enumerate(W):
            at=max(at,end+.05);nx=W[k+1][0] if k+1<len(W) else T+.1;nx2=(W[k+2][0]-.05-len(W[k+1][1])/SR if k+2<len(W) else nx);room=max(nx,min(nx2,nx+.35))-at-.05;end=voice(x,at,room,tx[:30])
    else:
     for (p,a,b),o in zip(SEG,starts):
        v=V[p];q=lambda u:np.abs(v[int(max(0,u)*SR):int((u+.03)*SR)]).max(initial=0)<.012
        # договорить слово до паузы (до +.6 с) и не срезать начало; если отрезок начинается с хвоста прошлой фразы — выбросить хвост
        h=a if q(a) else next((a-k*.02 for k in range(1,22) if q(a-k*.02)),None) or next((a+k*.02 for k in range(1,18) if q(a+k*.02)),a);e=next((b+k*.02 for k in range(-10,31) if q(b+k*.02)),b+.05)
        x=v[int(h*SR):int((e+.02)*SR)];L=np.where(np.abs(x)>.012)[0]
        if not len(L):print(l,p,a,'ПУСТО');continue
        h0=h+max(0,L[0]-600)/SR;x=x[max(0,L[0]-600):L[-1]+900];at=max(o+h0-a,end+.05);room=o+(b-a)+.1-at;tp=float(np.clip(len(x)/SR/max(.3,room),1,1.22))
        if tp>1.001:x=np.frombuffer(sp.run(['ffmpeg','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-af',f'atempo={tp:.3f}','-f','f32le','-'],input=x.astype('f4').tobytes(),capture_output=True).stdout,'f4')
        x=fade(x,int(.01*SR),int(.04*SR));r=np.sqrt(np.mean(x[np.abs(x)>.02]**2)) if (np.abs(x)>.02).any() else .1;x*=np.clip((.17/r)**.85,.8,2.6);i=int(at*SR);x=x[:len(vo)-i];vo[i:i+len(x)]+=x;end=at+len(x)/SR
        if tp>1.12 or end>o+b-a+.25:print(l,p,a,f'темп {tp:.2f} хвост {end-(o+b-a):+.2f}')
    x=dec(S+f'cta/{l}_0.wav');w=np.where(np.abs(x)>.015)[0];x=x[max(0,w[0]-400):w[-1]+2400];t_=max(T+.08,end+.06);tp=max(1.04,len(x)/SR/(D-.05-t_))
    x=np.frombuffer(sp.run(['ffmpeg','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-af',f'atempo={tp:.3f}','-f','f32le','-'],input=x.astype('f4').tobytes(),capture_output=True).stdout,'f4').astype(float)
    r=lambda q:np.sqrt(np.mean(q[np.abs(q)>.02]**2));x*=r(vo)/r(x);x=fade(x,200,600);i=int(t_*SR);vo[i:i+len(x)]+=x[:len(vo)-i];vo=vo[:N];vo*=.17/r(vo)
    k=int(.22*SR);e=np.sqrt(np.maximum(box(box(vo**2,k),k)[:N],1e-12));vo*=box(np.where(e>.0025,np.clip((.14/np.maximum(e,1e-4))**.8,1,9),1),int(.1*SR))[:N];vo=np.tanh(vo*1.6)/1.6;vo*=.17/r(vo)
    w=int(.12*SR);en=box(box(np.abs(vo),w),w*2)[:N];f_=fx-md*(.62*np.clip(en/.04,0,1));fe=box(box(np.abs(f_).mean(0),w),w*2)[:N];lim=box(np.where(en>.02,np.minimum(1,en*.75/np.maximum(fe,1e-4)),1),w)[:N]
    out=f_*lim*(1-.22*np.clip(en/.05,0,1))*.92+vo+np.stack([bed,np.roll(bed,260)])*(1.75-.95*np.clip(en/.05,0,1));out=np.tanh(out*1.07)*.98
    sp.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-af','loudnorm=I=-14:TP=-1.2:LRA=9','-ar',str(SR),S+f'short/{l}.wav'],input=out.T.astype('<f4').tobytes(),check=True)
    print(l,'длина',round(D,2),'призыв',round(len(x)/SR,2),f'темп {tp:.2f}',flush=True)
