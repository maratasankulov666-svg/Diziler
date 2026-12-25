# звук тизера эп.10: python3 mix_short10.py en ru … → $S/short10/<lang>.wav; куски голоса и эффектов по SEG, своя музыка, призыв cta/<lang>_N.wav
import sys,os,glob,subprocess as sp,numpy as np
SR=48000;S='/tmp/claude-0/s/196603641695/scratchpad/';H=os.path.dirname(os.path.abspath(__file__));MUS=H+'/../../../assets/music/'
SEG=[('q1',0,4.52),('q2',30.6,34.96),('q2',53.12,56.12),('q2',87.96,91),('q2',103.08,109.24),('q2',112.72,114.92),('q1',90.44,91.84),('q1',98.52,100.72),('q1',102.92,103.88),('q1',109.84,114.24),('q4',91.08,95.96),('q4',109.8,114.64),('q1',37.92,42.76)];CTA=4.21
T=sum(b-a for _,a,b in SEG);D=T+CTA;N=int(D*SR);t=np.arange(N)/SR
def dec(f,sil=0):return np.frombuffer(sp.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(SR)]+(['-af',sil] if sil else [])+['-f','f32le','-'],capture_output=True,check=True).stdout,'f4').copy()
FX={p:np.load(S+f'fx_{p}.npy',mmap_mode='r') for p in('q1','q2','q4')}
fx=np.zeros((2,N+SR));o=0
def fade(x,i,j):
    x=np.array(x,dtype=float);n=x.shape[-1];i=min(i,n);j=min(j,n);x[...,:i]*=np.linspace(0,1,i);x[...,n-j:]*=np.linspace(1,0,j);return x
starts=[];OV={};OE={('es',109.84):114.76,('pt',109.84):114.71} # ручные начала и концы кусков
for p,a,b in SEG:
    x=fade(FX[p][:,int(a*SR):int((b+.12)*SR)],int(.02*SR),int(.14*SR));i=int(o*SR);fx[:,i:i+x.shape[1]]+=x;starts.append(o);o+=b-a
# звон и отскоки стрелки в финале, глухие удары перед обрывом
def sub(at,g,f,d=.6):
    x=np.arange(int(d*SR))/SR;y=np.sin(2*np.pi*(f*x-f*.3*x*x))*np.exp(-x*7)*np.minimum(1,x*200)*g;i=int(at*SR);y=y[:fx.shape[1]-i];fx[:,i:i+len(y)]+=y
def ding(at,g=.05,f=1046.):x=np.arange(int(1.1*SR))/SR;y=(np.sin(2*np.pi*f*x)+.4*np.sin(2*np.pi*2.01*f*x))*np.exp(-x*5)*np.minimum(1,x*400)*g;i=int(at*SR);y=y[:fx.shape[1]-i];fx[:,i:i+len(y)]+=y
sub(T-.02,.5,46,.7);ding(T+.45);ding(T+.57,.04,1318.5)
fx=fx[:,:N]
def mus(f,at,a,b,g,fi=.05,fo=.25):
    m=dec(MUS+f);m/=np.sqrt(np.mean(m**2));i=int(a*SR);q=m[int(at*SR):][:int((b-a)*SR)];q=fade(q,int(fi*SR),int(fo*SR))*g;x=np.zeros(N);q=q[:N-i];x[i:i+len(q)]=q;return x
G=.021;s=starts
bed=mus('Fluffing_a_Duck.mp3',0,0,s[4],G,.02,.1)+mus('Sneaky_Snitch.mp3',0,s[4],s[6],G,.02,.1)+mus('Heartwarming.mp3',0,s[6],s[10],G*.9,.05,.1)+mus('Volatile_Reaction.mp3',0,s[10],s[12]+.1,G*1.15,.03,.15)+mus('Heartwarming.mp3',0,s[12],T+.05,G,.05,.1)+mus('Fluffing_a_Duck.mp3',0,T+.1,D,G,.05,.35)
def band(x,a,b):
    M=2**22;F=np.fft.rfft(x,M);f=np.fft.rfftfreq(M,1/SR);return np.fft.irfft(F/(1+(a/np.maximum(f,1e-3))**4)**.5/(1+(f/b)**4)**.5,M)[:len(x)]
md=np.stack([band(q,280,5000) for q in fx]);box=lambda x,k:(lambda c:(c[k:]-c[:-k])/k)(np.cumsum(np.pad(x,(k//2+1,k-k//2-1))))
os.makedirs(S+'short10',exist_ok=True)
for l in sys.argv[1:]:
    V={p:dec(H+f'/{p}_vo.wav' if l=='en' else S+f'dub10/{l}_{p}.flac') for p in('q1','q2','q4')}
    vo=np.zeros(N+SR)
    for (p,a,b),o in zip(SEG,starts):
        # края: договорить слово до паузы (хвост до .4 с) и не срезать его начало (до .25 с)
        v=V[p];q=lambda u:np.abs(v[int(u*SR):int((u+.03)*SR)]).max(initial=0)<.012
        e=next((b+k*.02 for k in range(-6,41) if q(b+k*.02)),b+.05) if l!='en' else b+.05;h=a if l=='en' else next((a-k*.02 for k in range(13) if a-k*.02>0 and q(a-k*.02)),a)
        dl=-(a-h)
        if (l,a) in OV:h,dl=OV[l,a]
        e=OE.get((l,a),e)
        i=int((o+dl)*SR);x=v[int(h*SR):int((e+.02)*SR)]
        if l!='en' and e-b>.14: # фраза длиннее отрезка: чуть быстрее, а не обрезать
            tp=min(1.18,(e+.02-h)/(b+.12-h));x=np.frombuffer(sp.run(['ffmpeg','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-af',f'atempo={tp:.3f}','-f','f32le','-'],input=x.astype('f4').tobytes(),capture_output=True).stdout,'f4')
        x=fade(x,int(.01*SR),int(.05*SR));q_=lambda z:np.sqrt(np.mean(z[np.abs(z)>.02]**2)) if (np.abs(z)>.02).any() else .1;x*=np.clip((.17/q_(x))**.85,.8,2.6);vo[i:i+len(x)]+=x
        if e-b>.06 or a-h>.01:print(l,p,a,f'начало -{a-h:.2f} конец +{e-b:.2f}')
    # призыв: самый короткий дубль, без тишины по краям, при нужде чуть быстрее
    B=[]
    for f in sorted(glob.glob(S+f'cta10/{l}_?.wav')):
        x=dec(f);w=np.where(np.abs(x)>.015)[0];B.append(x[max(0,w[0]-400):w[-1]+2400])
    x=min(B,key=len);tp=max(1.04,len(x)/SR/(CTA-.12))
    x=np.frombuffer(sp.run(['ffmpeg','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-af',f'atempo={tp:.3f}','-f','f32le','-'],input=x.astype('f4').tobytes(),capture_output=True).stdout,'f4').astype(float)
    r=lambda q:np.sqrt(np.mean(q[np.abs(q)>.02]**2));x*=r(vo)/r(x);k=int(1.0*SR/tp);x[:k]*=np.linspace(1.9,1.5,k);x=fade(x,200,600);i=int((T+.08)*SR);vo[i:i+len(x)]+=x[:len(vo)-i];vo=vo[:N];vo*=.17/r(vo)
    k=int(.22*SR);e=np.sqrt(np.maximum(box(box(vo**2,k),k)[:N],1e-12));vo*=box(np.where(e>.0025,np.clip((.14/np.maximum(e,1e-4))**.8,1,9),1),int(.1*SR))[:N];vo=np.tanh(vo*1.6)/1.6;vo*=.17/r(vo) # шёпот и тихие слова поднять
    w=int(.12*SR);en=box(box(np.abs(vo),w),w*2)[:N];f_=fx-md*(.62*np.clip(en/.04,0,1));fe=box(box(np.abs(f_).mean(0),w),w*2)[:N];lim=box(np.where(en>.02,np.minimum(1,en*.75/np.maximum(fe,1e-4)),1),w)[:N]
    out=f_*lim*(1-.22*np.clip(en/.05,0,1))*.92+vo+np.stack([bed,np.roll(bed,260)])*(1.75-.95*np.clip(en/.05,0,1));out=np.tanh(out*1.07)*.98
    sp.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-af','loudnorm=I=-14:TP=-1.2:LRA=9','-ar',str(SR),S+f'short10/{l}.wav'],input=out.T.astype('<f4').tobytes(),check=True)
    print(l,'длина',round(D,2),'призыв',round(len(x)/SR,2),f'темп {tp:.2f}',flush=True)
