# дубляж эп.13 под готовую картинку. python3 build.py asr <папка> ru  |  build.py join <папка> ru
# пачка → слова (Whisper) → куски-предложения (если в переводе их столько же, сколько в английской реплике, иначе реплика целиком) → на место английских
import sys,os,json,re,subprocess,glob,unicodedata,numpy as np
from difflib import SequenceMatcher
H=os.path.dirname(os.path.abspath(__file__));E=H+'/../../../engine25/';cmd,DIR,lang=sys.argv[1:4];SR=48000;sys.path.insert(0,H);from letters import say
G=json.load(open(H+'/groups.json'));EN=[re.sub(r'^\[.*?\] ','',l.rstrip('\n')) for l in open(H+'/voice_lines.txt')];TR=open(f'{H}/{lang}.txt').read().rstrip('\n').split('\n')
def sent(s):
    o=[];c=[]
    for w in s.split():
        if c and not re.search(r'\w',w):c[-1]+=' '+w
        else:c.append(w)
        if re.search(r'[.!?]["»)]*$',c[-1]) and re.search(r'\w',''.join(c)):o.append(' '.join(c));c=[]
    if c:o.append(' '.join(c))
    return o
PC=[]  # на реплику: [(слово-начало в английской, текст перевода)]
for e,t in zip(EN,TR):
    a,b=sent(e),sent(t)
    if len(a)==len(b):k=np.cumsum([0]+[len(x.split()) for x in a]);PC.append([(int(k[i]),x) for i,x in enumerate(b)])
    else:PC.append([(0,t)])
if lang=='tr':low_=lambda s:s.replace('İ','i').replace('I','ı').lower().translate(str.maketrans('âîû','aiu'))
else:low_=str.lower
AP='' if lang=='tr' else "'’" # турецкий: Tepe'de = tepede
norm=lambda s:re.sub(r'[^\w]','',unicodedata.normalize('NFKC',low_(s)).replace('ё','е'))
toks=lambda s:[norm(w) for w in re.split(r"[\s\-—"+AP+"]+",say(lang,s)) if norm(w)]
def dec(f,sr):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(sr),'-f','f32le','-'],capture_output=True,check=True).stdout,'f4').copy()
def digits(ws): # «997» → слова с поделённым временем (pip install --no-deps num2words)
    from num2words import num2words as n2w;o=[];num2words=lambda n,lang:re.sub('(yüz|bin|on(?!$)|yirmi|otuz|kırk|elli|altmış|yetmiş|seksen|doksan|bir|iki|üç|dört|beş|altı(?!mış)|yedi|sekiz|dokuz)',r'\1 ',n2w(n,lang=lang)).strip() if lang=='tr' else n2w(n,lang=lang)
    for u,v,t in ws:
        z=re.sub(r'[^\w]','',t);t=say(lang,z.upper()) if z.upper() in('SSS','F','S') or z in('A','B','C','D','E') and lang=='ru' else t
        q=re.sub(r'(?<=\d)[.,\s](?=\d{3})','',t);m=re.search(r'\d+',q)
        if not m:
            x=t.split() or [t];o+=[[u+(v-u)*i/len(x),u+(v-u)*(i+1)/len(x),y] for i,y in enumerate(x)];continue
        x=[y for y in re.split(r'[\s\-]+',(q[:m.start()]+' '+num2words(int(m[0]),lang='pt_BR' if lang=='pt' else lang)+' '+q[m.end():])) if norm(y)]
        o+=[[u+(v-u)*i/len(x),u+(v-u)*(i+1)/len(x),y] for i,y in enumerate(x)]
    return o
def align(ws,S):
    A=[(norm(x),w) for w in digits(ws) for x in re.split(r"[\s\-—"+AP+"]+",w[2]) if norm(x)];B=[(x,k) for k,s in enumerate(S) for x in toks(s)];M={};n=0;hit=np.zeros(len(S));cnt=np.zeros(len(S))
    for _,k in B:cnt[k]+=1
    for t,p,q,r,s in SequenceMatcher(None,[a for a,_ in A],[b for b,_ in B],autojunk=False).get_opcodes():
        if t=='equal':
            n+=s-r
            for j in range(r,s):hit[B[j][1]]+=1
        for j in range(r,s):
            if q>p:M[j]=A[min(q-1,p+(j-r)*(q-p)//max(1,s-r))][1]
    st=[];en=[]
    for k in range(len(S)):
        J=[j for j,(_,g) in enumerate(B) if g==k and j in M];st.append(M[J[0]][0] if J else None);en.append(M[J[-1]][1] if J else None)
    return st,en,n/max(1,len(B)),(hit/np.maximum(cnt,1)).round(2).tolist()
if cmd=='asr':
    m=None
    for gi,g in enumerate(G):
        S=[x for i in g['ids'] for _,x in PC[i]]
        for f in sorted(glob.glob(f'{DIR}/{lang}/{gi:02d}_[0-9].wav')):
            o=f[:-4]+'.json';d=json.load(open(o)) if os.path.exists(o) else None
            if d is None:
                if m is None:
                    from faster_whisper import WhisperModel
                    m=WhisperModel('small',device='cpu',compute_type='int8',cpu_threads=int(os.environ.get('TH','2')))
                a=dec(f,16000);best=None;pd=1. if len(a)<48000 else 0.;a=np.pad(a,int(pd*16000)) # короткое Whisper слышит только с тишиной вокруг
                for kw in(dict(beam_size=2),dict(beam_size=4,vad_filter=True)):
                    sg,_=m.transcribe(a,language=lang,word_timestamps=True,condition_on_previous_text=False,**kw);ws=[[round(w.start,2),round(w.end,2),w.word.strip()] for q in sg for w in q.words];sc=align(ws,S)[2]
                    if best is None or sc>best[1]:best=(ws,sc)
                    if sc>.9:break
                if best[1]<.7 and len(a)>16000*4.3: # распознаватель иногда бросает файл после первой фразы: разрезать в самой тихой точке около 2 с и пройти по частям
                    e=[np.abs(a[int(t*16000):int((t+.1)*16000)]).max() for t in np.arange(1.,4.,.05)];c=1.05+.05*int(np.argmin(e));ws=[]
                    for o_,x in((0,a[:int(c*16000)]),(c,a[int(c*16000):])):
                        sg,_=m.transcribe(x,language=lang,word_timestamps=True,condition_on_previous_text=False,beam_size=2);ws+=[[round(w.start+o_,2),round(w.end+o_,2),w.word.strip()] for q in sg for w in q.words]
                    sc=align(ws,S)[2]
                    if sc>best[1]:best=(ws,sc)
                d=dict(dur=len(a)/16000-2*pd,words=[[round(max(0,u-pd),2),round(max(.02,v-pd),2),t] for u,v,t in best[0]]);json.dump(d,open(o,'w'),ensure_ascii=False)
            st,en,sc,h=align(d['words'],S);low=[S[k][:40]+' ≈ '+' '.join(w[2] for w in d['words'] if st[k] is not None and st[k]-.01<=w[0]<en[k])[:44] for k in range(len(S)) if h[k]<.6]
            print(lang,gi,f[-5],round(sc,2),'|'.join(low),flush=True)
else:
    n=0;AN={};off=0;PT=[];FR=dict(x1=1077,x2=2654,x3=2875,x4=4697,x5=2442,x6=4701,x7=4150,x8=3634,x9=2431)
    for p in FR:
        t=open(E+f'src/words_{p}.js').read();W=json.JSONDecoder().raw_decode(t[t.index('['):])[0];k=0;PT.append((p,off,FR[p]/25))
        while k<len(W):
            c=len(EN[n].split());assert [w[2] for w in W[k:k+c]]==EN[n].split()
            for q,(w0,_) in enumerate(PC[n]):AN[n,q]=W[k+w0][0]+off
            k+=c;n+=1
        off+=FR[p]/25
    assert n==len(EN);LS=[AN[i,0] for i in range(n)]+[off-.3];out=np.zeros(int(off*SR),'f4');cur=0;late=[];fast=[];tot=0;PL=[]
    # конец части: голос не должен уходить в следующую
    for gi,g in enumerate(G):
        K=[(i,q) for i in g['ids'] for q in range(len(PC[i]))];S=[PC[i][q][1] for i,q in K];best=None
        for f in sorted(glob.glob(f'{DIR}/{lang}/{gi:02d}_[0-9].wav')):
            d=json.load(open(f[:-4]+'.json'));r=align(d['words'],S);v=r[2]-.5*sum(x is None for x in r[0])-.3*sum(x<.4 for x in r[3])-.004*d['dur']
            if best is None or v>best[0]:best=(v,f,d,r)
        _,f,d,(st,en,_,_)=best;x=dec(f,SR);D=len(x)/SR;c=np.cumsum([0]+[len(q) for q in S])/sum(map(len,S))
        for k in range(len(S)):
            if st[k] is None or k and st[k]<=st[k-1]:st[k]=max(c[k]*D,(st[k-1]+.15) if k else 0);en[k]=None
        h=SR//100;e=np.sqrt(np.convolve(x*x,np.ones(h*3)/(h*3),'same'))[::h];cut=[0.]
        for k in range(1,len(S)):# граница — самое тихое место между словами
            u=en[k-1] if en[k-1] and en[k-1]<=st[k]+.05 else st[k]-.25;u,v=min(u,st[k])-.1,max(u,st[k])+.08;i0,i1=int(max(cut[-1]+.05,u)*100),int(min(D,v)*100);s=e[i0:max(i1,i0+3)];cut.append((i0+int(np.argmin(np.convolve(s,np.ones(5)/5,'same')+1e-4*abs(np.arange(len(s))-len(s)/2))))/100)
        cut.append(D);Y=[]
        for k in range(len(S)):
            y=x[int(cut[k]*SR):int(cut[k+1]*SR)];lo=np.where(np.abs(y)>.015)[0]
            y=y[max(0,lo[0]-600):lo[-1]+1500].copy() if len(lo) else y[:480].copy();rm=np.sqrt((y[np.abs(y)>.02]**2).mean()) if (np.abs(y)>.02).any() else .1;y*=np.clip(.12/rm,.6,2.);Y.append(y)
        for k,(i,q) in enumerate(K):
            y=Y[k];at=max(AN[i,q],cur+.05);tot+=1;le=LS[i+1]-.05
            pe=next((o for _,o,dd in PT if o>AN[i,q]+.01),off);le=min(le,pe-.06)
            rest=sum(len(Y[z]) for z in range(k,len(K)) if K[z][0]==i)/SR+.05*sum(1 for z in range(k,len(K)) if K[z][0]==i);T1=rest/max(.3,le-at)
            nx=(AN[i,q+1]-.04 if q+1<len(PC[i]) else le);T2=len(y)/SR/max(.3,nx+(.4 if q+1<len(PC[i]) else 0)-at);tp=float(np.clip(max(T1,T2),1.06,1.36))
            y=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-af',f'atempo={tp:.3f}','-f','f32le','-'],input=y.tobytes(),capture_output=True).stdout,'f4').copy()
            w=min(240,len(y)//4);y[:w]*=np.linspace(0,1,w);y[-w:]*=np.linspace(1,0,w);j=int(at*SR);y=y[:len(out)-j];out[j:j+len(y)]+=y;cur=at+len(y)/SR;PL.append([i,q,round(at,3),round(cur,3),S[k]])
            if at-AN[i,q]>.6:late.append(f'{gi}:{i}.{q}+{at-AN[i,q]:.1f} {S[k][:24]}')
            if tp>1.27:fast.append(f'{gi}:{i}.{q}×{tp:.2f} {S[k][:24]}')
    json.dump(PL,open(f'{DIR}/{lang}_pieces.json','w'),ensure_ascii=False)
    print(lang,'опоздания >.6с:',late,'\nускорено >1.27:',len(fast),'из',tot,fast)
    for p,o,dd in PT:subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-',f'{DIR}/{lang}_{p}.wav'],input=out[int(round(o*SR)):int(round((o+dd)*SR))].tobytes(),check=True)
