import json,re,glob,collections,itertools,numpy as np
W=json.load(open('W4.json'));V=json.load(open('V.json'));O={}
for f in glob.glob('o?.json')+glob.glob('omid?.json'): O.update(json.load(open(f)))
B=lambda v:'h' if v>=1e5 else 'l' if v<5000 else 'm'
Nn=collections.Counter(B(x['v']) for x in W);X=[x for x in W if x['id'] in O];nn=collections.Counter(B(x['v']) for x in X)
cn=collections.Counter()
for x in X: x['w']=Nn[B(x['v'])]/nn[B(x['v'])];cn[x['c']]+=x['w']
for x in X:
    x['w0']=x['w'];x['w']*=min(1,8/cn[x['c']])   # один канал весит не больше 8 роликов
    b=O[x['id']];t=' '.join(z[0] for z in b).upper();c=re.sub(r'\W','',t);s=x['type']
    x['n']=len(c);x['текст']=len(c)>=3
    x['THEN/NOW']=bool(re.search('THEN|NOW|BEFORE|AFTER|ANTES|AHORA|AGORA|DEPOIS',c))
    y=set(re.findall(r'(?:19[3-9]|20[0-2])\d',t));x['годы']=len(y)>=2
    x['YEARS LATER']=bool(re.search(r'YEARS?LATER|LATER|YEARS',c))
    x['смерть']=s=='R' or bool(re.search(r'R\.?\s?I\.?\s?P\b|DIED|DEATH|DEAD\b|PASSED|MURDER',t))
    x['общая сцена']=s=='S';x['половины']=s=='P';x['сетка']=s=='G'
    x['больной/коляска']=x['ill'];x['жуткое лицо']=x['ugly'];x['купальник/тело']=x['sexy']
    x['провокация']=x['ill'] or x['ugly'] or x['sexy'];x['вопрос/загадка']='?' in t
    x['родство']=bool(re.search(r'FATHER|MOTHER|\bSON\b|DAUGHTER|HUSBAND|WIFE|SAME ?AGE',t))
    x['возраст числом']=len(re.findall(r'(?<!\d)[2-9]\d(?!\d)',t))>=2 and not x['годы']
    x['деньги']='$' in t or 'WORTH' in t or 'SALARY' in t
    x['4+ лица']=x['faces']>=4;x['до 30 букв']=3<=len(c)<=30;x['46+ букв']=len(c)>45
def med(P):
    P=sorted(P,key=lambda x:x['v']);c=np.cumsum([x['w'] for x in P]);return P[int(np.searchsorted(c,c[-1]/2))]['v']
hit=lambda P:sum(x['w'] for x in P if x['v']>=1e5)/sum(x['w'] for x in P)
def ci(P,Q,n=400):
    r=np.random.default_rng(0);C=sorted({x['c'] for x in P+Q});gp=collections.defaultdict(lambda:[0,0,0,0])
    for x in P: g=gp[x['c']];g[0]+=x['w']*(x['v']>=1e5);g[1]+=x['w']
    for x in Q: g=gp[x['c']];g[2]+=x['w']*(x['v']>=1e5);g[3]+=x['w']
    M=np.array([gp[c] for c in C]);z=[]
    for _ in range(n):
        s=M[r.integers(0,len(C),len(C))].sum(0)
        if s[1] and s[3] and s[2]: z.append(s[0]/s[1]/(s[2]/s[3])-1)
    return np.percentile(z,[5,95])
def row(k,P):
    a=[x for x in P if x[k]];b=[x for x in P if not x[k]]
    if len(a)<30 or len(b)<30: print(f'{k:18} мало данных {len(a)}');return
    l,h=ci(a,b);print(f"{k:18} ЕСТЬ хит {hit(a):5.1%} мед {med(a):6,} | НЕТ хит {hit(b):5.1%} мед {med(b):6,} | разница {hit(a)/hit(b)-1:+.0%} [{l:+.0%};{h:+.0%}] n={len(a)} кан={len({x['c'] for x in a})}")
K=['THEN/NOW','годы','YEARS LATER','текст','до 30 букв','46+ букв','смерть','провокация','больной/коляска','жуткое лицо','купальник/тело','родство','возраст числом','деньги','вопрос/загадка','4+ лица']
if __name__=='__main__':
    print(Nn,nn,'всего',len(X),'база',f"{hit(X):.1%}",med(X))
    print('\n== ВСЕ');[row(k,X) for k in ['общая сцена','половины','сетка']+K]
    P=[x for x in X if x['половины']];S=[x for x in X if x['общая сцена']]
    print('\n== ДВЕ ПОЛОВИНЫ',f"{hit(P):.1%}",med(P));[row(k,P) for k in K]
    print('\n== ОБЩАЯ СЦЕНА',f"{hit(S):.1%}",med(S));[row(k,S) for k in K]
    print('\n== КОМБИНАЦИИ (n>=40, каналов>=20)')
    F=['общая сцена','половины','сетка']+K;R=[]
    for r in (1,2,3):
        for c in itertools.combinations(F,r):
            G=[x for x in X if all(x[k] for k in c)];ch={x['c'] for x in G}
            if len(G)>=40 and len(ch)>=20: R.append((hit(G),med(G),len(G),len(ch),' + '.join(c)))
    R.sort(reverse=True)
    for r in R[:16]+R[-14:]: print(f"{r[0]:.1%} мед {r[1]:,} n={r[2]} кан={r[3]} {r[4]}")
    print('\n== общая сцена детально')
    def g(n,f):
        G=[x for x in S if f(x)];print(n,f"{hit(G):.1%} мед {med(G):,} n={len(G)} кан={len({x['c'] for x in G})}")
    g('без текста',lambda x:x['n']<3)
    g('название без THEN/NOW и YEARS',lambda x:x['n']>=3 and not x['THEN/NOW'] and not x['YEARS LATER']);g('YEARS LATER без THEN/NOW',lambda x:x['YEARS LATER'] and not x['THEN/NOW']);g('THEN/NOW',lambda x:x['THEN/NOW'])
    for a,b in [(1,1),(2,2),(3,3),(4,4),(5,6),(7,20)]: g(f'лиц {a}-{b}',lambda x:a<=x['faces']<=b)
    H=[x for x in X if re.search('harry potter',x['t'],re.I)];print('\n== ГАРРИ ПОТТЕР',len(H))
    for k in ['общая сцена','половины','THEN/NOW','провокация','купальник/тело']:
        a=[x['v'] for x in H if x[k]];b=[x['v'] for x in H if not x[k]];print(k,len(a),np.mean([v>=1e5 for v in a]) if a else None,'|',len(b),np.mean([v>=1e5 for v in b]))
