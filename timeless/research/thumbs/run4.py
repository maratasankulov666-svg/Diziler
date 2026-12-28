import json,re,numpy as np,collections,glob
from run3 import W
from run2 import line,within
O={}
for f in glob.glob('o?.json'): O.update(json.load(open(f)))
X=[x for x in W if x['id'] in O]
print('с текстом-анализом',len(X),'хиты',sum(x['v']>=1e5 for x in X))
for x in X:
    b=O[x['id']];t=' '.join(z[0] for z in b).upper();c=re.sub(r'\W','',t);x['T']=t
    x['nchar']=len(c);x['hmax']=max([z[3]-z[2] for z in b],default=0)/360;x['ymean']=np.mean([(z[2]+z[3])/2 for z in b])/360 if b else None
    x['yl']=bool(re.search(r'YEARS?L|LATER|YEARS\b',c)) ;x['then']='THEN' in c and 'NOW' in c
    x['yr']=len(re.findall(r'(?:19|20)\d\d',t))>=2;x['rip']=bool(re.search(r'R\.?I\.?P|DIED|DEATH|DEAD|PASSED',t))
    w=[z for z in re.findall(r'[A-Z]{4,}',x['t'].upper()) if z not in('CAST','THEN','YEARS','LATER','WITH','AFTER','THEY','WHAT','REUNION','ACTORS','STARS','FULL','TRANSFORMATION')]
    x['logo']=any(z in c for z in w) and not x['then'];x['q']='?' in t;x['none']=len(c)<3
    x['rel']=bool(re.search(r'FATHER|MOTHER|SON\b|DAUGHTER|HUSBAND|WIFE|SAME ?AGE',t));x['money']='$' in t or 'WORTH' in t or 'SALARY' in t
    x['ages']=len(re.findall(r'(?<!\d)\d\d(?!\d)',t))>=2 and not x['yr']
def cmpf(n,f,P):
    a=[x['v']>=1e5 for x in P if f(x)];b=[x['v']>=1e5 for x in P if not f(x)]
    h=[f(x) for x in P if x['v']>=1e5];l=[f(x) for x in P if x['v']<5000]
    print(f"{n:28} среди хитов {np.mean(h):5.1%}  среди провалов {np.mean(l):5.1%}  отношение {np.mean(h)/max(np.mean(l),1e-3):4.1f}  (n={sum(map(bool,h))+sum(map(bool,l))})")
import random;random.seed(1);random.shuffle(X);cc=collections.Counter();Y=[]
for x in X:
    k=(x['c'],x['v']>=1e5)
    if cc[k]<4: cc[k]+=1;Y.append(x)
X=Y;print('после лимита 4 на канал',len(X))
for nm,P in [('ВСЕ',X),('ОБЩАЯ СЦЕНА',[x for x in X if x['type']=='S']),('ПОЛОВИНЫ',[x for x in X if x['type']=='P'])]:
    print('\n#',nm,len(P))
    for k in ['none','logo','yl','then','yr','ages','rip','q','rel','money']: cmpf(k,lambda x:x[k],P)
    for t in 'SPGR': cmpf('тип '+t,lambda x:x['type']==t,P)
    for z in ['бикини','крылья','селфи','красная_дорожка','полнота','больница']: cmpf(z,lambda x:x[z],P)
    cmpf('4+ лиц',lambda x:x['faces']>=4,P);cmpf('тёмная',lambda x:x['bri']<96,P);cmpf('яркая',lambda x:x['bri']>129,P);cmpf('высокий контраст',lambda x:x['con']>72,P);cmpf('крупное лицо',lambda x:x['big']>.08,P)
    for a,b in [(1,10),(11,20),(21,30),(31,45),(46,999)]: cmpf(f'букв {a}-{b}',lambda x:a<=x['nchar']<=b,P)
    for a,b in [(.01,.09),(.09,.14),(.14,.2),(.2,.6)]: cmpf(f'высота текста {a}-{b}',lambda x:a<x['hmax']<=b,P)
    cmpf('текст в нижней половине',lambda x:bool(x['ymean'] and x['ymean']>.6),P)
