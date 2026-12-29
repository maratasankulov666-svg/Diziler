# нарезка кусков по распознанным словам → cut/<серия>_<имя>_<дубль>.wav, печать совпадения (1.0 = все буквы слышны). python3 cut.py <дубль> [серии…]
import os,re,sys,glob,difflib,librosa,soundfile as sf,numpy as np
from faster_whisper import WhisperModel
from lines import EP
k=sys.argv[1];eps=[int(x) for x in sys.argv[2:]] or list(EP);os.makedirs('cut',exist_ok=True)
asr=WhisperModel('small',device='cpu',compute_type='int8',cpu_threads=3);N=lambda s:''.join(re.findall('[а-я]+',s.lower().replace('ё','е')));NUM={'87':'восемьдесятседьмого','95':'девяностопятого','200':'двести','100':'сто','1':'один','6':'шесть','5':'пять'}
for e in eps:
    for who in dict.fromkeys(x[1] for x in EP[e]['S']):
        f=f'vo/e{e:02}_{who}_{k}.wav'
        if not os.path.exists(f):f=f[:-3]+'flac'
        if not os.path.exists(f):print(e,who,'нет файла');continue
        L=[x for x in EP[e]['S'] if x[1]==who];a,sr=librosa.load(f,sr=None);b=librosa.resample(a,orig_sr=sr,target_sr=16000);T=[];M={}
        W=[w for s in asr.transcribe(b,language='ru',word_timestamps=True)[0] for w in s.words]
        for w in W:
            q=N(NUM.get(re.sub(r'\D','',w.word),w.word));T+=[(c,w.start+(w.end-w.start)*i/len(q),w.start+(w.end-w.start)*(i+1)/len(q)) for i,c in enumerate(q)]
        for i,j,n in difflib.SequenceMatcher(None,''.join(N(x[2]) for x in L),''.join(c for c,_,_ in T),autojunk=False).get_matching_blocks():
            for d in range(n):M[i+d]=T[j+d]
        p=0;env=librosa.feature.rms(y=a,frame_length=1024,hop_length=256)[0];th=env.max()*.02
        for name,_,x,_ in L:
            q=N(x);I=[M[i] for i in range(p,p+len(q)) if i in M];p+=len(q)
            if not I:print(e,name,k,'НЕ СЛЫШНО',x);continue
            s,z=I[0][1],I[-1][2];i=int(s*sr/256);j=min(len(env)-1,int(z*sr/256));g=0
            while i>0 and g<4 and i>int((s-.35)*sr/256):g=g+1 if env[i]<th else 0;i-=1
            g=0
            while j<len(env)-1 and g<8 and j<int((z+.6)*sr/256):g=g+1 if env[j]<th else 0;j+=1
            y=a[max(0,i*256):j*256].copy();m=int(.008*sr);y[:m]*=np.linspace(0,1,m);y[-m*3:]*=np.linspace(1,0,m*3);sf.write(f'cut/{e:02}_{name}_{k}.wav',y,sr)
            r=len(I)/len(q);print(e,name,k,round(r,2),round(len(y)/sr,2),'' if r>.8 else '← '+x+' | '+' '.join(w.word for w in W),flush=True)
