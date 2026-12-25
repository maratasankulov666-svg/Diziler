# реплики одного голоса одним запросом → нарезка по словам Whisper → vo/<имя>_<дубль>.wav ; python3 tts2.py [дубль] [голоса…]
import os,re,sys,json,difflib,librosa,soundfile as sf,numpy as np
sys.path.insert(0,'../../../tools');from fish_tts import speak
from faster_whisper import WhisperModel
from script import S,V
k=sys.argv[1] if len(sys.argv)>1 else '0';only=sys.argv[2:]
asr=WhisperModel('small',device='cpu',compute_type='int8',cpu_threads=2)
N=lambda s:''.join(re.findall('[а-я]+',s.lower().replace('ё','е')))
NUM={'25':'двадцать пять','35':'тридцать пять','62':'шестьдесят второй','62-й':'шестьдесят второй'}
def cut(who):
    L=[x for x in S if x[1]==who];f=f'vo/raw/all_{who}_{k}.wav'
    if not os.path.exists(f):speak('\n\n'.join(f'{t} {x} [пауза]' for _,_,x,t in L),V[who],f,temperature=.8)
    a,sr=librosa.load(f,sr=None);b=librosa.resample(a,orig_sr=sr,target_sr=16000)
    W=[w for s in asr.transcribe(b,language='ru',word_timestamps=True)[0] for w in s.words]
    T=[];                                  # буквы распознанного с временем
    for w in W:
        q=N(NUM.get(re.sub(r'[^\d-]','',w.word),w.word))
        T+=[(c,w.start+(w.end-w.start)*i/len(q),w.start+(w.end-w.start)*(i+1)/len(q)) for i,c in enumerate(q)]
    full=''.join(N(x[2]) for x in L);M={}
    for i,j,n in difflib.SequenceMatcher(None,full,''.join(c for c,_,_ in T),autojunk=False).get_matching_blocks():
        for d in range(n):M[i+d]=T[j+d]
    p=0;env=librosa.feature.rms(y=a,frame_length=1024,hop_length=256)[0];th=env.max()*.02
    for name,_,x,_ in L:
        q=N(x);I=[M[i] for i in range(p,p+len(q)) if i in M];r=len(I)/len(q);p+=len(q)
        if not I:print(name,'НЕТ');continue
        s,e=I[0][1],I[-1][2]                # края: расширить до тишины
        i=int(s*sr/256);j=min(len(env)-1,int(e*sr/256))
        g=0
        while i>0 and g<4 and i>int((s-.35)*sr/256):g=g+1 if env[i]<th else 0;i-=1
        g=0
        while j<len(env)-1 and g<8 and j<int((e+.5)*sr/256):g=g+1 if env[j]<th else 0;j+=1
        y=a[max(0,i*256):j*256].copy();m=int(.008*sr);y[:m]*=np.linspace(0,1,m);y[-m*3:]*=np.linspace(1,0,m*3)
        sf.write(f'vo/{name}_{k}.wav',y,sr);print(name,k,round(r,2),round(len(y)/sr,2),flush=True)
for w in dict.fromkeys(x[1] for x in S):
    if not only or w in only:cut(w)
