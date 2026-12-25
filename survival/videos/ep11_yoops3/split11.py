# распознать пачки full2/NN_k.wav (Whisper), сверить с текстом и нарезать по репликам → final/iii.wav + final/align.json. Лучший из дублей — по совпадению слов.
# повторный запуск доделывает только новые; printed: пачка, дубль, совпадение, расхождения
import json,re,os,sys,glob,subprocess,numpy as np
from difflib import SequenceMatcher
H=os.path.dirname(os.path.abspath(__file__));G=json.load(open(H+'/groups.json'));N=lambda s:re.sub(r"[^a-z0-9]",'',s.lower());SR=44100
L=[re.sub(r'^\[.*?\] ','',l.rstrip('\n')) for l in open(H+'/voice_lines.txt')]
NUM=dict(zip('0 1 2 3 4 5 6 7 8 9 10 14 30 100 1000 900 2000'.split(),'zero one two three four five six seven eight nine ten fourteen thirty hundred thousand ninehundred twothousand'.split()))
m=None;os.makedirs(H+'/final',exist_ok=True)
for f in sorted(glob.glob(H+'/full2/??_?.wav')):
    j=f[:-4]+'.json'
    if os.path.exists(j):continue
    if m is None:
        from faster_whisper import WhisperModel
        m=WhisperModel('small.en',device='cpu',compute_type='int8',cpu_threads=2)
    g=G[int(os.path.basename(f)[:2])];a16=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar','16000','-f','f32le','-'],capture_output=True,check=True).stdout,'f4');s,_=m.transcribe(a16,language='en',word_timestamps=True,beam_size=3,condition_on_previous_text=False)
    json.dump([[w.word.strip(),round(w.start,3),round(w.end,3),round(w.probability,2)] for q in s for w in q.words],open(j,'w'))
AL={};rep=[]
for gi,g in enumerate(G):
    best=None
    for f in sorted(glob.glob(f'{H}/full2/{gi:02d}_?.wav')):
        ws=[w for w in json.load(open(f[:-4]+'.json')) if N(w[0])];B=[NUM.get(N(w[0]),N(w[0])) for w in ws];sc=[(N(w),i,k) for i in g['ids'] for k,w in enumerate(L[i].split())];A=[a for a,_,_ in sc]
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
        AL[i]=[[round(max(0,t[0]-cut[n]-o),3),round(max(.05,t[1]-cut[n]-o),3)] for t,q in zip(tm,sc) if q[1]==i]
json.dump(AL,open(H+'/final/align.json','w'))
for r in rep:
    if r[2]<1:print(*r)
print('готово',len(rep),'из',len(G))
