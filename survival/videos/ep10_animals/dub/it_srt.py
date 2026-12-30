# субтитры IT и главы: python3 it_srt.py <папка с it_q1..q5.flac> <куда>; Whisper даёт время, текст берётся из it.txt
import sys,os,re,subprocess,numpy as np
from concurrent.futures import ThreadPoolExecutor
H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H);from check import load
src=open(H+'/build.py').read();g={'re':re,'unicodedata':__import__('unicodedata'),'SequenceMatcher':__import__('difflib').SequenceMatcher}
exec(src[src.index('norm='):src.index('def dec')]+src[src.index('def align'):src.index("if cmd=='asr'")],g)
from faster_whisper import WhisperModel
D,O=sys.argv[1:3];OFF=dict(q1=0,q2=163.4,q3=374.2,q4=599.0,q5=761.2);m=WhisperModel('base',device='cpu',compute_type='int8',cpu_threads=2,num_workers=2)
def run(p):
    a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'{D}/it_{p}.flac','-ac','1','-ar','16000','-f','f32le','-'],capture_output=True,check=True).stdout,'f4')
    s,_=m.transcribe(a,language='it',beam_size=1,word_timestamps=True,condition_on_previous_text=False)
    return [[w.start+OFF[p],w.end+OFF[p],w.word.strip()] for x in s for w in x.words]
with ThreadPoolExecutor(2) as ex:W=sum(ex.map(run,OFF),[])
P=[(i,q) for i,_,_,p in load('it')[1] for q in p];st,en,sc=g['align'](W,[q for _,q in P]);print('совпадение с текстом',round(sc,3),'без времени:',sum(x is None for x in st),'из',len(P))
for k in range(len(P)):
    if st[k] is None:st[k]=(en[k-1] if k and en[k-1] else st[k-1] if k else 0)+.05
    if k:st[k]=max(st[k],st[k-1]+.1)
t=lambda s:f'{int(s//3600):02d}:{int(s%3600//60):02d}:{int(s%60):02d},{int(s*1000%1000):03d}'
def split(s,n=42):
    o=[];c=''
    for w in s.split():
        if c and len(c)+len(w)+1>n:o.append(c);c=w
        else:c=(c+' '+w).strip()
    return o+[c]
ev=[]
for k,(i,q) in enumerate(P):
    lim=st[k+1]-.02 if k+1<len(P) else 1015.5;e=min(lim,max(en[k] or 0,st[k]+len(q)/16));L=split(q);C=['\n'.join(L[j:j+2]) for j in range(0,len(L),2)];n=sum(map(len,C));u=st[k]
    for c in C:v=u+(e-st[k])*len(c)/n;(v-u>.3 and ev.append((u,v,c)));u=v
open(O+'/5_SOTTOTITOLI_IT.srt','w').write('\n'.join(f'{k+1}\n{t(a)} --> {t(b)}\n{c}\n' for k,(a,b,c) in enumerate(ev)))
first={};[first.setdefault(i,s) for (i,_),s in zip(P,st)];i=0
for l in open(H+'/../voice_lines.txt'):
    if l[0]=='#':s=max(0,first[i]-.2) if i else 0;print(f'{int(s//60)}:{int(s%60):02d}',l.strip(),'|',next(q for j,q in P if j==i)[:60])
    elif l.strip():i+=1
