import json,re,random,numpy as np,statistics as S,collections
from sklearn.linear_model import LogisticRegression as LR
V=json.load(open('V.json'));by={x['id']:x for x in V}
E=np.concatenate([np.load(f'e{k}.npy') for k in range(4)]);R=[r for k in range(4) for r in json.load(open(f'f{k}.json'))]
E/=np.linalg.norm(E,axis=1,keepdims=True);ix={r['id']:i for i,r in enumerate(R)}
for r in R: by[r['id']].update(r)
L=json.load(open('labels.json'));val=json.load(open('val.json'))
VL='SSPPRSPSPS PPPPPPGSSP GPPSPSSPSO SSPSSSSPPR OPSPRSPPSO OOSSPSPPOS SSSPOSOPSP PSPSSPSPSP SSSPRSPSPS PSPPPOSSPP SSRORRSSGP RSPOOSPOPP'.replace(' ','')
assert len(VL)==120
tr=[(ix[i],l) for i,l in L.items() if i in ix];va=[(ix[x['id']],l) for x,l in zip(val,VL) if x['id'] in ix]
def fit(d): return LR(C=30,max_iter=3000,class_weight='balanced').fit(E[[i for i,_ in d]],[l for _,l in d])
m=fit(tr);p=m.predict(E[[i for i,_ in va]]);print('точность на свежих',np.mean([a==b for a,(_,b) in zip(p,va)]),collections.Counter((b,a) for a,(_,b) in zip(p,va) if a!=b))
m=fit(tr+va);T=m.predict(E)
for r,t in zip(R,T): by[r['id']]['type']=t
for i,l in tr+va: by[R[i]['id']]['type']=l
json.dump([x for x in by.values() if 'type' in x],open('W.json','w'),ensure_ascii=False)
