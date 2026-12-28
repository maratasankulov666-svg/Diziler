import json,numpy as np
import re;src=open('zs.py').read().split("Q=dict(")[0];exec(src)
Q=dict(болезнь=['a sick old person lying in a hospital bed','a very frail bald ill person','a person in a wheelchair'],уродство=['an ugly disfigured wrinkled face after bad plastic surgery','a before and after photo, beautiful then, ugly and old now','a very obese person'],секси=['a woman in a bikini','a woman with deep cleavage in lingerie','a shirtless muscular man posing'])
E=np.concatenate([np.load(f'e{k}.npy') for k in range(4)]);E/=np.linalg.norm(E,axis=1,keepdims=True)
R=[r['id'] for k in range(4) for r in json.load(open(f'f{k}.json'))];W={x['id']:x for x in json.load(open('W3.json'))}
from sheet import sheet
out={}
for k,v in Q.items():
    sc=np.max([E@(T(p)-base) for p in v],0);o=[R[i] for i in np.argsort(-sc) if R[i] in W][:2000]
    seen={};pick=[]
    for i in o:
        c=W[i]['c'];seen[c]=seen.get(c,0)+1
        if seen[c]<=2: pick.append(i)
        if len(pick)==96: break
    out[k]=pick
allp=[i for k in out for i in out[k]];json.dump(allp,open('prov.json','w'))
for n,k in enumerate(out): sheet([dict(W[i],c='',v=j*1000) for j,i in enumerate(out[k])],f'prov{n}.png',12,130)
