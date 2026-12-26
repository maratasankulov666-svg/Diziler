# voice12.py draft <папка kokoro>  — черновой голос и слова для всех частей u1…u5 из script.txt (Kokoro, локально).
# После настоящей записи (Fish) слова и паузы берёт тот же код: voice12.py final <папка wav 000.wav…> (по строке на файл).
import re,sys,json,subprocess,os,numpy as np
H=os.path.dirname(os.path.abspath(__file__));E=H+'/../../engine25/';SR=44100;mode,KD=sys.argv[1:3];V=dict(N='am_puck',Y='am_echo',M='af_sarah',D='am_michael',A='af_sky',C='am_adam',P='am_onyx',I='bm_george',B='am_fenrir')
# паузы после строки (сек) там, где сцена играет без слов; остальные .45, после последней строки сцены 1.0
PA=json.load(open(H+'/pauses.json'));PARTS=dict(w1=(1,2),w2=(3,5),w3=(6,8),w4=(9,11),w5=(12,14),w6=(15,17),w7=(18,20),w8=(21,23),w9=(24,25),wa=(26,27),wb=(28,29));ONLY=sys.argv[3:]
L=[];part=None
for r in open(H+'/script.txt'):
    m=re.match(r'## (\d+) ',r)
    if m:
        if L:L[-1]['end']=1
        part=next(k for k,(a,b) in PARTS.items() if a<=int(m[1])<=b)
    m=re.match(r'([A-Z]): \[(.*?)\] (.*?) \| (.*)',r)
    if m:L.append(dict(w=m[1],tag=m[2],t=m[3],ru=m[4].strip(),p=part,end=0))
L[-1]['end']=1
def pause(l):
    for k,v in sorted(PA.items(),key=lambda q:-len(q[0])):
        if l['t'].startswith(k):return v
    return 1.0 if l['end'] else .8 if l['t'].rstrip().endswith('...') else .42
def split(t):# «Blink. Blink.» — отдельные удары
    return [t]
if mode=='draft':
    from kokoro_onnx import Kokoro
    k=Kokoro(KD+'/kokoro-v1.0.int8.onnx',KD+'/voices-v1.0.bin')
AL=json.load(open(KD+'/align.json')) if mode=='final' and os.path.exists(KD+'/align.json') else {}
TP=1.1 # темп финального голоса; паузы внутри реплики длиннее .28 с сжимаются
def squeeze(i,x,sr):
    h=int(sr*.01);n=len(x)//h;e=np.sqrt((x[:n*h].reshape(n,h)**2).mean(1));q=e<.012;keep=np.ones(n,bool);k=0
    while k<n:
        if q[k]:
            j=k
            while j<n and q[j]:j+=1
            g=j-k;w=28+int(.3*max(0,g-28));c=g-w
            if c>0 and k>0 and j<n:m=(k+j)//2;keep[m-c//2:m-c//2+c]=False
            k=j
        else:k+=1
    mp=np.concatenate([[0],np.cumsum(keep)])*.01;y=x[:n*h].reshape(n,h)[keep].reshape(-1)
    if str(i) in AL:AL[str(i)]=[[float(mp[min(n,int(v*100))])/TP for v in w] for w in AL[str(i)]]
    return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar',str(sr),'-ac','1','-i','-','-af',f'atempo={TP}','-f','f32le','-'],input=y.astype('f4').tobytes(),capture_output=True,check=True).stdout,'f4')
def get(i,l):
    if mode=='draft':
        t=l['t'];t=re.sub(r'\b([A-Z]{3,})\b',lambda m:m[1].capitalize() if m[1] not in('UP',) else 'Up',t).replace('_','')
        x,sr=k.create(t,voice=V[l['w']],speed=.92 if 'slow' in l['tag'] else 1.06 if 'fast' in l['tag'] or 'energetic' in l['tag'] else .98,lang='en-us')
    else:
        x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'{KD}/{i:03d}.wav','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,'f4');sr=SR
    loud=np.where(np.abs(x)>.02)[0];o=max(0,loud[0]-int(sr*.03));x=x[o:loud[-1]+int(sr*.07)]
    if mode=='final':x=squeeze(i,x,sr)
    return np.interp(np.arange(int(len(x)*SR/sr))/SR,np.arange(len(x))/sr,x).astype('f4')
from concurrent.futures import ThreadPoolExecutor
A=[get(i,l) if not ONLY or l['p'] in ONLY else None for i,l in enumerate(L)]
P={}
for i,(l,x) in enumerate(zip(L,A)):
    if x is None:continue
    q=P.setdefault(l['p'],dict(T=.15,out=[np.zeros(int(.15*SR),'f4')],W=[]));d=len(x)/SR;ws=l['t'].split();n=np.cumsum([0]+[len(re.sub(r'\W','',a))+1.2+(3 if '...' in a else 2.5 if a[-1] in '.!?' else 1.2 if ',' in a else 0) for a in ws]);n=n/n[-1]*d
    al=AL.get(str(i));T=q['T'];q['W']+=[[round(T+(al[j][0] if al else n[j]),2),round(T+(al[j][1] if al else n[j+1]-.03),2),a,l['w']] for j,a in enumerate(ws)]
    p=pause(l);q['out']+=[x,np.zeros(int(p*SR),'f4')];q['T']+=d+int(p*SR)/SR
tot=0
for p,q in P.items():
    v=np.concatenate(q['out']);subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-',f'{E}audio/{p}_vo.wav'],input=v.tobytes(),check=True)
    open(f'{E}src/words_{p}.js','w').write('export const W='+json.dumps(q['W'])+f';export const END={q["T"]:.2f};\n');tot+=q['T'];print(p,round(q['T'],1),len(q['W']))
print('всего',round(tot/60,2),'мин')

