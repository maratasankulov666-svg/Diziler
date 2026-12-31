# Голос серии в порядке v2: python3 cut.py <папка вывода> [языки] [серии] → <папка>/<язык>/<NN_имя>_<ЯЗ>.mp3 + NN_*/voice/<язык>/v2.json = [[номер реплики, начало, конец], …] во времени готового mp3
# Реплики режутся из пачек по словам распознавания (words.json), точка реза = самое тихое место между репликами. Соседние реплики одной пачки не разрезаются
import sys,os,re,json,glob,subprocess,difflib,unicodedata,wave,io
import numpy as np;import time
from concurrent.futures import ThreadPoolExecutor
import order
from num2words import num2words
A=sys.argv[1];LG=(sys.argv[2] if len(sys.argv)>2 else 'en,it,ru,es,de,fr,pt').split(',');ONLY=sys.argv[3].split(',') if len(sys.argv)>3 else None
CI=dict(en=2,ru=3,it=4,es=5,de=6,fr=7,pt=8);SR=44100
nm=lambda x:re.sub(r'[^a-zа-я0-9]','',''.join(c for c in unicodedata.normalize('NFD',x.lower().replace('ё','е').replace('й','и')) if not unicodedata.combining(c)))
def pcm(f):
    r=subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(SR),'-f','s16le','-'],capture_output=True,check=True).stdout
    return np.frombuffer(r,np.int16).astype(np.float32)
def dig(w,l):
    w=re.sub(r'(?<=\d)[.,\s](?=\d{3})','',w) # 11,025 → словами, иначе граница рядом с числом съезжает
    return re.sub(r'\d+',lambda m:' '+num2words(int(m[0]),lang='pt_BR' if l=='pt' else l)+' ',w)
def bounds(T,W,x,l): # T тексты реплик пачки, W слова, x звук → границы реплик в секундах
    dur=len(x)/SR;s=[];st=[]
    for t in T:st.append(len(s));s+=[q for q in map(nm,re.split(r"[\s'’\-]+",dig(t,l))) if q]
    a=[];wi=[]
    for k,(b,e,w) in enumerate(W):
        q=[z for z in map(nm,re.split(r"[\s'’\-]+",dig(w,l))) if z];a+=q;wi+=[k]*len(q)
    M=[(i+k,j+k) for i,j,n in difflib.SequenceMatcher(None,s,a,autojunk=False).get_matching_blocks() for k in range(n)]
    B=[0.];bad=0
    for c in st[1:]:
        L=[m for m in M if m[0]<c][-1:] or[(0,0)];R=[m for m in M if m[0]>=c][:1] or[(len(s),len(a)-1)]
        (i0,j0),(i1,j1)=L[0],R[0];bad=max(bad,i1-i0);k0=wi[min(j0,len(wi)-1)];k1=wi[min(j1,len(wi)-1)]
        # кандидаты: промежутки между словами от k0 до k1; берём самую длинную паузу
        G=[(W[k+1][0]-W[k][1],W[k][1],W[k+1][0]) for k in range(k0,max(k1,k0+1)) if k+1<len(W)] or[(0,W[k0][1],W[k0][1])]
        g=max(G);lo=max(B[-1]+.1,g[1]-.12);hi=min(dur,g[2]+.12)
        if hi-lo<.06:hi=lo+.06
        y=np.abs(x[int(lo*SR):int(hi*SR)]);w=int(.03*SR)
        if len(y)<=w:B.append(lo);continue
        q=np.convolve(y,np.ones(w)/w,'valid')[::110];z=np.where(q<=q.min()*1.5+8)[0];B.append(lo+(z[len(z)//2]*110+w/2)/SR)
    return B+[dur],bad
def go(d,l):
    G=json.load(open(d+'/packs.json'));L,S=order.order(d);V=f'{d}/voice/{l}';W=json.load(open(V+'/words.json'));P={};at={}
    for j,g in enumerate(G):
        if str(j) not in W:return f'{d} {l}: нет пачки {j}'
        P[j]=pcm(f'{V}/{j:02d}.opus');B,bad=bounds([L[i][CI[l]] for i in g],W[str(j)]['words'],P[j],l)
        for k,i in enumerate(g):at[i]=(j,B[k],B[k+1])
        if bad>6:print(' ? граница',d[:2],l,j,bad)
    out=[];t=0;R=[];prev=None
    def add(y):
        nonlocal t;out.append(y);t+=len(y)/SR
    for n,(c,_,X) in enumerate(S):
        for q,i in enumerate(X):
            j,a,b=at[i];y=P[j][int(a*SR):int(b*SR)].copy();join=prev and prev[0]==j and abs(prev[1]-a)<1e-6
            if not join:
                # убрать лишнюю тишину по краям и поставить ровную паузу
                f=min(len(y)//2,400);y[:f]*=np.linspace(0,1,f)
                if out:
                    z=out[-1];e=np.where(np.abs(z)>250)[0];cut=min(len(z),(e[-1] if len(e) else len(z))+int(.12*SR));t-=(len(z)-cut)/SR;z=z[:cut].copy();f=min(400,cut);z[-f:]*=np.linspace(1,0,f);out[-1]=z;R[-1][2]=round(t,3)
                    add(np.zeros(int((.9 if q==0 else .4)*SR),np.float32))
                e=np.where(np.abs(y)>250)[0];y=y[max(0,(e[0] if len(e) else 0)-int(.06*SR)):]
            s=t;add(y);R.append([i,round(s,3),round(t,3)]);prev=(j,b)
    y=np.concatenate(out);o=f'{A}/{l}/{d}_{l.upper()}.mp3';os.makedirs(f'{A}/{l}',exist_ok=True)
    subprocess.run(['ffmpeg','-v','error','-y','-f','s16le','-ar',str(SR),'-ac','1','-i','-','-b:a','96k',o],input=y.clip(-32767,32767).astype(np.int16).tobytes(),check=True)
    json.dump(R,open(V+'/v2.json','w'),separators=(',',':'));return f'{d} {l}: {t/60:.1f} мин'
J=[(d,l) for d in sorted(glob.glob('[01][0-9]_*')) for l in LG if not ONLY or d[:2] in ONLY]
with ThreadPoolExecutor(2) as p:
    for r in p.map(lambda a:go(*a),J):print(r,flush=True)
