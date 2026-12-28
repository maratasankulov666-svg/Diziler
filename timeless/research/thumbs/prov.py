import json,random,numpy as np,warnings;warnings.filterwarnings('ignore')
from sklearn.linear_model import LogisticRegression as LR
from sklearn.model_selection import cross_val_predict
E=np.concatenate([np.load(f'e{k}.npy') for k in range(4)]);E/=np.linalg.norm(E,axis=1,keepdims=True)
R=[r['id'] for k in range(4) for r in json.load(open(f'f{k}.json'))];ix={i:n for n,i in enumerate(R)}
A=json.load(open('prov.json'));s0,s1,s2=A[:96],A[96:192],A[192:288]
ill=set(s0)-{s0[i] for i in [11,14,17,35,48,51,62,64,67,70,78,82,87,89,93,94]}|{s1[35]}
ugly={s1[i] for i in [1,2,7,8,9,11,14,16,21,29,30,34,35,39,41,43,44,50,53,54,55,56,57,60,66,68,71,72,74,81,90,95]}|{s0[i] for i in (28,46,71,85,88,92)}
sexy=set(s2)-{s2[i] for i in [35,46,48,50,57,63,73,77,81,87,88,91,34,69,78]}|{s1[i] for i in (4,11,18,24,32,52,58,72,88,89)}
W=json.load(open('W3.json'));random.seed(4);bg=[x['id'] for x in random.sample(W,1500)]
allv=list(dict.fromkeys(A+bg));X=E[[ix[i] for i in allv]]
for n,P in dict(ill=ill,ugly=ugly,sexy=sexy).items():
    y=np.array([i in P for i in allv]);m=LR(C=20,max_iter=2000)
    p=cross_val_predict(m,X,y,cv=5,method='predict_proba')[:,1];pr=E@m.fit(X,y).coef_[0]+m.intercept_[0];pr=1/(1+np.exp(-pr))
    t=.4;print(n,'точность',round(y[p>t].mean(),2),'полнота',round((p[y]>t).mean(),2),'найдено',int((pr>t).sum()))
    for x in W: x[n]=bool(pr[ix[x['id']]]>t)
json.dump(W,open('W4.json','w'),ensure_ascii=False)
from sheet import sheet
o=[]
for n in('ill','ugly','sexy'): o+=[dict(x,c='') for x in random.sample([x for x in W if x[n] and x['id'] not in A],36)] if sum(x[n] and x['id'] not in A for x in W)>=36 else [dict(x,c='') for x in W if x[n] and x['id'] not in A][:36]+[dict(id='x',v=0,c='')]*max(0,36-sum(x[n] and x['id'] not in A for x in W))
sheet(o,'pv.png',12,130)
