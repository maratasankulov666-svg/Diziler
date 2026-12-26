# распознать пачки full2/NN_k.wav (Whisper), сверить с текстом и нарезать по репликам → final/iii.wav + final/align.json. Лучший из дублей — по совпадению слов.
# повторный запуск доделывает только новые; printed: пачка, дубль, совпадение, расхождения
import json,re,os,sys,glob,subprocess,numpy as np
from difflib import SequenceMatcher
H=os.path.dirname(os.path.abspath(__file__));G=json.load(open(H+'/groups.json'));N=lambda s:re.sub(r"[^a-z0-9]",'',s.lower());SR=44100
L=[m[3] for r in open(H+'/script.txt') if (m:=re.match(r'([A-Z]): \[(.*?)\] (.*?) \| (.*)',r))]
NUM={}
W1='zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split();W10='x x twenty thirty forty fifty sixty seventy eighty ninety'.split()
def say(n):# число → слова, как в сценарии: 997 → nine ninety seven; 900 → nine hundred
    if n<20:return[W1[n]]
    if n<100:return[W10[n//10]]+([W1[n%10]] if n%10 else [])
    if n<1000:return[W1[n//100]]+(['hundred'] if n%100==0 else say(n%100))
    if n<1000000:return say(n//1000)+['thousand']+(say(n%1000) if n%1000 else [])
    return[str(n)]
def words(ws):# разворачивает цифры и дефисы
    o=[]
    for a,u,v,p in ws:
        t=a.replace(',','').strip('.!?$"\'- ');q=say(int(t)) if t.isdigit() and t!='000' else ['zero']*3 if t=='000' else [N(x) for x in a.split('-') if N(x)]
        o+=[[w,u+(v-u)*i/len(q),u+(v-u)*(i+1)/len(q),p] for i,w in enumerate(q)]
    return o
for f in glob.glob(H+'/full2/??_?.ogg'):# в git лежат ogg, рядом разворачиваем wav
    if not os.path.exists(f[:-4]+'.wav'):subprocess.run(['ffmpeg','-v','error','-y','-i',f,f[:-4]+'.wav'],check=True)
m=None;os.makedirs(H+'/final',exist_ok=True)
for f in sorted(glob.glob(H+'/full2/??_?.wav')[:] if len(sys.argv)<2 else [f for f in glob.glob(H+'/full2/??_?.wav') if int(os.path.basename(f)[:2])<=int(sys.argv[1])]):
    j=f[:-4]+'.json'
    if os.path.exists(j):continue
    if m is None:
        from faster_whisper import WhisperModel
        m=WhisperModel('small.en',device='cpu',compute_type='int8',cpu_threads=4)
    g=G[int(os.path.basename(f)[:2])];a16=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar','16000','-f','f32le','-'],capture_output=True,check=True).stdout,'f4');s,_=m.transcribe(a16,language='en',word_timestamps=True,beam_size=3,condition_on_previous_text=False)
    json.dump([[w.word.strip(),round(w.start,3),round(w.end,3),round(w.probability,2)] for q in s for w in q.words],open(j,'w'))
AL={};rep=[]
for gi,g in enumerate(G):
    best=None
    for f in sorted(glob.glob(f'{H}/full2/{gi:02d}_?.wav')):
        if not os.path.exists(f[:-4]+'.json'):continue
        ws=words([w for w in json.load(open(f[:-4]+'.json')) if N(w[0])]);B=[w[0] for w in ws];sc=[(N(y),i,k) for i in g['ids'] for k,w in enumerate(L[i].split()) for y in w.split('-') if N(y)];A=[a for a,_,_ in sc]
        ops=SequenceMatcher(None,A,B,autojunk=False).get_opcodes();ok=sum(p-o for t,o,p,_,_ in ops if t=='equal')/len(A);bad=[(' '.join(A[o:p]),' '.join(B[r:s])) for t,o,p,r,s in ops if t!='equal']
        if best is None or ok>best[0]+.001:best=(ok,f,ws,sc,ops,bad)
    if best is None:continue
    ok,f,ws,sc,ops,bad=best;rep.append((gi,f[-5],round(ok,2),bad))
    tm=[None]*len(sc)
    for t,o,p,r,s in ops:
        if t=='equal':
            for k in range(o,p):tm[k]=[ws[r+k-o][1],ws[r+k-o][2]]
        elif p>o and s>r:
            u,v=ws[r][1],ws[s-1][2];c=np.cumsum([0]+[len(x[0])+1 for x in sc[o:p]]);c=c/c[-1]
            for k in range(o,p):tm[k]=[u+(v-u)*c[k-o],u+(v-u)*c[k-o+1]]
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,'f4');D=len(x)/SR
    for k in range(len(tm)):
        if tm[k] is None:
            u=tm[k-1][1] if k else 0;q=next((y for y in range(k,len(tm)) if tm[y]),None);v=tm[q][0] if q else D-.05;c=(q or len(tm))-k;tm[k]=[u,u+max(.05,(v-u)/c)]
    h=int(.01*SR);e=np.sqrt(np.convolve(x*x,np.ones(h*3)/(h*3),'same'))[::h]
    cut=[0.]
    for a,b in zip(g['ids'],g['ids'][1:]):# граница реплик — самое тихое место между словами
        u=max(t[1] for t,q in zip(tm,sc) if q[1]==a);v=min(t[0] for t,q in zip(tm,sc) if q[1]==b);u,v=min(u,v)-.12,max(u,v)+.12;i0,i1=int(max(0,u)*100),int(min(D,v)*100);seg=e[i0:i1];r=np.convolve(seg,np.ones(7)/7,'same');cut.append((i0+int(np.argmin(r+1e-4*abs(np.arange(len(r))-len(r)/2))))/100)
    cut.append(D)
    for n,i in enumerate(g['ids']):
        y=x[int(cut[n]*SR):int(cut[n+1]*SR)].copy();k_=min(200,len(y)//4);y[:k_]*=np.linspace(0,1,k_);y[-k_:]*=np.linspace(1,0,k_)
        lo=np.where(np.abs(y)>.02)[0]
        if not len(lo):print('ПУСТО',gi,f[-5],i,L[i],cut[n],cut[n+1]);continue
        o=max(0,lo[0]-int(SR*.03))/SR
        rm=np.sqrt((y[np.abs(y)>.02]**2).mean());y=y*np.clip(.12/rm,.6,1.7) # ровнее громкость между репликами
        subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-',f'{H}/final/{i:03d}.wav'],input=np.clip(y,-1,1).astype('f4').tobytes(),check=True)
        d={}
        for t,q in zip(tm,sc):
            if q[1]==i:a=d.setdefault(q[2],[t[0],t[1]]);a[1]=t[1]
        z=0;AL[i]=[]
        for k in range(len(L[i].split())):
            a=d.get(k,[z,z+.05]);z=a[1];AL[i].append([round(max(0,a[0]-cut[n]-o),3),round(max(.05,a[1]-cut[n]-o),3)])
json.dump(AL,open(H+'/final/align.json','w'))
for r in rep:
    if r[2]<1:print(*r)
print('готово',len(rep),'из',len(G))
