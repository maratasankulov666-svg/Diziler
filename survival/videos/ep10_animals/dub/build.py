# дубляж под готовую картинку. python3 build.py asr <папка> ru   |   python3 build.py join <папка> ru
# asr: тайминги слов дубля (Whisper small); join: каждый кусок между тегами ставится на место английского, при нехватке места чуть ускоряется
import sys,os,json,re,subprocess,glob,unicodedata,numpy as np
from difflib import SequenceMatcher
H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H);from check import load,EN,segs
E25=H+'/../../../engine25/';cmd,DIR,lang=sys.argv[1:4];SR=48000
norm=lambda s:re.sub(r'[^\w]','',unicodedata.normalize('NFKC',s.lower()).replace('ё','е'))
toks=lambda s:[norm(w) for w in re.split(r"[\s\-—'’]+",s) if norm(w)]
def dec(f,sr):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(sr),'-f','f32le','-'],capture_output=True,check=True).stdout,'f4').copy()
def align(ws,S):
    # начало каждого куска S[k] по распознанным словам ws=[[a,b,w]]; возвращает (старты, доля совпавших слов)
    A=[(norm(x),w) for w in ws for x in re.split(r"[\s\-—'’]+",w[2]) if norm(x)];B=[(x,k) for k,s in enumerate(S) for x in toks(s)]
    M={};n=0
    for t,p,q,r,s in SequenceMatcher(None,[a for a,_ in A],[b for b,_ in B],autojunk=False).get_opcodes():
        if t=='equal':n+=s-r
        for j in range(r,s):
            if q>p:M[j]=A[min(q-1,p+(j-r)*(q-p)//max(1,s-r))][1]
    st=[];e_=[]
    for k in range(len(S)):
        J=[j for j,(_,g) in enumerate(B) if g==k and j in M];st.append(M[J[0]][0] if J else None);e_.append(M[J[-1]][1] if J else None)
    return st,e_,n/max(1,len(B))
if cmd=='asr':
    from faster_whisper import WhisperModel
    m=WhisperModel('small',device='cpu',compute_type='int8',cpu_threads=int(os.environ.get('TH','1')));T=load(lang)[1]
    for i,s,_,p in T:
        for f in sorted(glob.glob(f'{DIR}/{lang}/{i:03d}_[0-9].wav')):
            o=f[:-4]+'.json'
            if os.path.exists(o) and (d_:=json.load(open(o)))['sc']>=.8 and None not in d_['st']:continue
            a=dec(f,16000);sg,_i=m.transcribe(a,language=lang,beam_size=2,word_timestamps=True,condition_on_previous_text=False,initial_prompt=' '.join(p)[:200])
            ws=[[round(w.start,2),round(w.end,2),w.word.strip()] for q in sg for w in q.words];st,en,sc=align(ws,p)
            if sc<.85 or None in st:   # подсказка иногда глушит распознавание: второй проход без неё, с фильтром тишины
                sg,_i=m.transcribe(a,language=lang,beam_size=4,word_timestamps=True,condition_on_previous_text=False,vad_filter=True)
                w2=[[round(w.start,2),round(w.end,2),w.word.strip()] for q in sg for w in q.words];r=align(w2,p)
                if r[2]>sc:ws,(st,en,sc)=w2,r
            json.dump({'dur':len(a)/16000,'st':st,'en':en,'sc':round(sc,2),'words':ws},open(o,'w'),ensure_ascii=False)
            if sc<.8 or None in st:print(lang,i,f[-5],round(sc,2),[k for k,x in enumerate(st) if x is None],flush=True)
    print(lang,'asr готов')
else:
    PT=[('q1',0,163.4),('q2',163.4,210.8),('q3',374.2,224.8),('q4',599.0,162.2),('q5',761.2,254.4)];END=1015.6;WE=[]
    for p,o,d in PT:
        t=open(E25+f'src/words_{p}.js').read();t=t[t.index('['):];W=json.JSONDecoder().raw_decode(t)[0]
        WE+=[[w[0]+o,w[1]+o,w[2]] for w in W if w[0]<d]
    G=[(i,k,x) for i,l in enumerate(EN) for k,(_,x) in enumerate(segs(l)[0])];st,en,sc=align(WE,[x for *_,x in G]);print('англ. привязка',round(sc,3))
    for q in range(len(st)):
        if st[q] is None:st[q]=(en[q-1] or st[q-1] or 0)+.1
    AN={(i,k):st[q] for q,(i,k,_) in enumerate(G)};nxt={(i,k):(st[q+1] if q+1<len(st) else END-1.7) for q,(i,k,_) in enumerate(G)}
    out=np.zeros(int(END*SR),'f4');cur=0;late=[];fast=[];cache={}
    for i,s,_,p in load(lang)[1]:
        J=[(json.load(open(f[:-4]+'.json')),f) for f in glob.glob(f'{DIR}/{lang}/{i:03d}_[0-9].wav')];d,f=max(J,key=lambda j:j[0]['sc']-2*sum(x is None for x in j[0]['st'])-.01*j[0]['dur'])
        x=dec(f,SR);S_=[a for a in d['st']];
        # недостающие старты: пропорционально тексту
        c=np.cumsum([0]+[len(q) for q in p])/sum(map(len,p))
        for k in range(len(p)):
            if S_[k] is None or k and S_[k]<=S_[k-1]:S_[k]=max(c[k]*d['dur'],(S_[k-1]+.2) if k else 0)
        S_[0]=min(S_[0],.35);r=np.sqrt((x[np.abs(x)>.01]**2).mean());x*=min(3,.115/r)
        for k in range(len(p)):
            a=max(0,S_[k]-.05);b=S_[k+1]-.05 if k+1<len(p) else len(x)/SR;y=x[int(a*SR):int(b*SR)]
            h=480;e=np.array([np.abs(y[j:j+h]).max() for j in range(0,len(y),h)]);L=np.where(e>.012)[0]
            if not len(L):continue
            y=y[L[0]*h:(L[-1]+3)*h];sp=(d['en'][k] or b)-a-L[0]*.01+.12  # конец речи без смеха
            at=max(AN[i,k],cur+.05);room=nxt[i,k]-at-.04;D=len(y)/SR
            if D>room:   # сначала укоротить смех/хвост, потом ускорить
                D2=max(min(D,sp),room) if sp<D else D;y=y[:int(D2*SR)];f_=min(len(y),1200);y[-f_:]*=np.linspace(1,0,f_);D=len(y)/SR
            tp=min(1.32,max(1.0,D/max(.3,room)))
            tp=max(tp,1.06)
            y=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-af',f'atempo={tp:.3f}','-f','f32le','-'],input=y.astype('f4').tobytes(),capture_output=True).stdout,'f4').copy()
            q=min(240,len(y)//4);y[:q]*=np.linspace(0,1,q);y[-q:]*=np.linspace(1,0,q);j=int(at*SR);y=y[:len(out)-j];out[j:j+len(y)]+=y;cur=at+len(y)/SR
            if at-AN[i,k]>.8:late.append(f'{i}.{k}:+{at-AN[i,k]:.1f}')
            if tp>1.25:fast.append(f'{i}.{k}:{tp:.2f}')
    print(lang,'опоздания >0.8с:',late,'| ускорено >1.25:',len(fast),'из',len(G),fast)
    for p,o,d in PT:
        subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-',f'{DIR}/{lang}_{p}.wav'],input=out[int(o*SR):int((o+d)*SR)].tobytes(),check=True)
