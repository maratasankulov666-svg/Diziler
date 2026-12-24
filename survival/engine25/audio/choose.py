import json,glob,re
from difflib import SequenceMatcher
L=[l.strip() for l in open('/home/user/Diziler/survival/videos/ep09_grandpa/voice_lines.txt') if l.strip() and l[0]!='#'];N=lambda s:re.findall(r"[a-z0-9']+",re.sub(r'\[.*?\]','',s).lower())
D={}
for f in sorted(glob.glob('full/[0-9]*.json')):
    d=json.load(open(f));D.setdefault(d['i'],[]).append(d)
pick={}
for i,ds in sorted(D.items()):
    for d in ds:
        a,b=N(L[i]),N(' '.join(w[0] for w in d['words']));d['bad']=[(' '.join(a[p:q]),' '.join(b[r:s])) for t,p,q,r,s in SequenceMatcher(None,a,b).get_opcodes() if t!='equal']
        d['sc']=d['match']*20+min(d['extra'],2.2)*.8+d['tone']*.15+d['loud']*.05
    b=max(ds,key=lambda d:d['sc']);pick[i]=b['f'];print(i,b['f'][-5],b['dur'],b['match'],b['bad'] if b['match']<1 else '')
json.dump(pick,open('w/pick.json','w'))
