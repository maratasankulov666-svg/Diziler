# сборка голоса части: python w/join.py p2 6 24  → engine25/audio/p2_vo.wav + src/words_p2.js
import sys,json,re,numpy as np,subprocess
from difflib import SequenceMatcher
R='/home/user/Diziler/survival/';part,a,b=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);pick=json.load(open('w/pick.json'));TMAX=.28;SP=float(sys.argv[4]) if len(sys.argv)>4 else 1.0
L=[l.strip() for l in open(R+'videos/ep09_grandpa/voice_lines.txt') if l.strip() and l[0]!='#'];norm=lambda s:re.sub(r"[^a-z0-9]",'',s.lower())
# говорящий по словам сценария
SC=[]
for l in open(R+'videos/ep09_grandpa/script.txt'):
    m=re.match(r'^([A-Z]): (.*?)( \| |$)',l)
    if m:SC+=[(norm(w),m[1]) for w in m[2].split() if norm(w)]
# слова чанков в порядке сценария
CW=[];
for i,l in enumerate(L):CW+=[(norm(w),i) for w in re.sub(r'\[.*?\]','',l).split() if norm(w)]
sp=['N']*len(CW)
for t,p,q,r,s in SequenceMatcher(None,[w for w,_ in CW],[w for w,_ in SC],autojunk=False).get_opcodes():
    for k in range(p,q):
        if t=='equal':sp[k]=SC[r+k-p][1]
        elif r<s:sp[k]=SC[min(r+k-p,s-1)][1]
out=[];W=[];T=.25;info=[];sr=44100
out.append(np.zeros(int(.25*sr),np.float32))
for i in range(a,b+1):
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',pick[str(i)][:-4]+'.wav','-ac','1','-ar',str(sr),'-af',f'atempo={SP}','-f','f32le','-'],capture_output=True).stdout,np.float32)
    ws=json.load(open(pick[str(i)][:-4]+'.json'))['words'];cw=[(w,s) for (w,c),s in zip(CW,sp) if c==i]
    who=[None]*len(ws);A=[norm(w[0]) for w in ws];B=[w for w,_ in cw]
    for t,p,q,r,s in SequenceMatcher(None,A,B,autojunk=False).get_opcodes():
        for k in range(p,q):
            if s>r:who[k]=cw[min(r+(k-p),s-1)][1]
    for k in range(len(who)):who[k]=who[k] or (who[k-1] if k else 'N')
    h=441;e=np.array([np.sqrt((x[k:k+h*2]**2).mean()) for k in range(0,len(x)-h,h)]);loud=e>max(.006,.055*np.percentile(e,90))
    # паузы длиннее TMAX сжать до 0.3+0.35*остаток
    keep=np.ones(len(e),bool);k=0;n=len(e)
    while k<n:
        if not loud[k]:
            j=k
            while j<n and not loud[j]:j+=1
            d=(j-k)*.01;edge=k==0 or j>=n;lim=.05 if k==0 else .14 if j>=n else min(d,min(.72,TMAX+.4*max(0,d-TMAX)))
            cut=int(max(0,d-lim)*100)
            if cut:
                m=(k+j)//2 if not edge else (k+cut//2 if k==0 else j-cut//2-1);s=max(k,m-cut//2);keep[s:s+cut]=False
            k=j
        else:k+=1
    mapt=np.concatenate([[0],np.cumsum(keep)*.01]);seg=[];k=0
    while k<n:
        if keep[k]:
            j=k
            while j<n and keep[j]:j+=1
            s=x[k*h:j*h].copy();f=min(200,len(s)//4);s[:f]*=np.linspace(0,1,f);s[-f:]*=np.linspace(1,0,f);seg.append(s);k=j
        else:k+=1
    y=np.concatenate(seg);r=np.sqrt((y[np.abs(y)>.01]**2).mean());y*=min(1.6,.115/r);gap=.24 if i<b else .5
    f=lambda t:T+float(mapt[min(n,int(t/SP*100))])
    W+=[[round(f(w[1]),2),round(f(w[2]),2),w[0],s] for w,s in zip(ws,who)]
    info.append((i,round(T,2),round(T+len(y)/sr,2)));out+=[y,np.zeros(int(gap*sr),np.float32)];T+=len(y)/sr+int(gap*sr)/sr
v=np.clip(np.concatenate(out),-1,1);subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(sr),'-ac','1','-i','-',R+f'engine25/audio/{part}_vo.wav'],input=v.astype(np.float32).tobytes())
open(R+f'engine25/src/words_{part}.js','w').write('export const W='+json.dumps(W,ensure_ascii=False)+f';export const END={len(v)/sr:.2f};\n')
print(part,'длительность',round(len(v)/sr,1),'было',round(sum(json.load(open(pick[str(i)][:-4]+'.json'))['dur'] for i in range(a,b+1)),1))
for i,s,e in info:
    q=[w for w in W if s<=w[0]<e];line='';last=None;c=0
    for w in q:
        if w[3]!=last:line+=f' {w[3]}:';last=w[3]
        line+=(f'{w[0]:.1f}|' if c%4==0 else '')+w[2]+' ';c+=1
    print(f'#{i} {s}-{e}',line)
