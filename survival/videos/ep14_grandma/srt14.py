# субтитры из <язык>_pieces.json: python3 srt14.py вход.json выход.srt
import json,sys
t=lambda s:f'{int(s//3600):02d}:{int(s%3600//60):02d}:{int(s%60):02d},{int(s*1000%1000):03d}'
def split(s,m=42):
    o=[];c=''
    for w in s.split():
        if c and len(c)+len(w)+1>m:o.append(c);c=w
        else:c=(c+' '+w).strip()
    return o+[c]
ev=[]
for i,q,a,b,s in json.load(open(sys.argv[1])):
    L=split(s);C=['\n'.join(L[k:k+2]) for k in range(0,len(L),2)];n=sum(map(len,C));u=a;b=max(b,a+.3)
    for c in C:v=u+(b-a)*len(c)/n;ev.append((u,v,c));u=v
open(sys.argv[2],'w').write('\n'.join(f'{k+1}\n{t(a)} --> {t(b)}\n{c}\n' for k,(a,b,c) in enumerate(ev)))
