import json,re,numpy as np,statistics as S,collections
W=json.load(open('W.json'));W=[x for x in W if x['d']>=7]
new=[x for x in W if x['d']<=120]
def line(n,X):
    v=[x['v'] for x in X]
    if len(v)<15: return
    print(f"{n:38} n={len(v):5} мед={S.median(v):8,.0f} >=100k={np.mean([z>=1e5 for z in v]):5.1%} >=1M={np.mean([z>=1e6 for z in v]):5.1%} каналов={len({x['c'] for x in X})}")
N=dict(S='общая сцена',P='две половины',G='сетка/ряд',R='могила RIP',O='прочее')
print('ВСЕ 7-120д');[line(N[t],[x for x in new if x['type']==t]) for t in 'SPGRO']
print('121-365д');[line(N[t],[x for x in W if x['d']>120 and x['type']==t]) for t in 'SPGRO']
# channel-weighted: each channel counted by its own share
print('по каналам: ср. доля хитов');
for t in 'SPGRO':
    C=collections.defaultdict(list)
    for x in new:
        if x['type']==t: C[x['c']].append(x['v']>=1e5)
    print(N[t],len(C),f"{np.mean([np.mean(v) for v in C.values()]):.1%}")
def within(name,key,pool=new,mn=8):
    """внутри канала: средняя перцентиль просмотров роликов с признаком vs без"""
    C=collections.defaultdict(list);[C[x['c']].append(x) for x in pool]
    D=[]
    for c,X in C.items():
        if len(X)<mn: continue
        v=np.array([x['v'] for x in X],float);rk=v.argsort().argsort()/(len(v)-1)
        k=np.array([bool(key(x)) for x in X])
        if k.sum()>=2 and (~k).sum()>=2: D.append(rk[k].mean()-rk[~k].mean())
    if len(D)>=5:
        D=np.array(D);se=D.std(ddof=1)/len(D)**.5;print(f"  {name:38} каналов {len(D):4} сдвиг {D.mean()*100:+5.1f} п. (±{1.96*se*100:.1f}) лучше в {np.mean(D>0):.0%}")
if __name__=='__main__':
    print('ВНУТРИ КАНАЛА')
    for t in 'SPGR': within(N[t],lambda x:x['type']==t)
    for a in ['faces','big','fsum','fy','bri','con','sat','colorful','warm','red','yellow','white','dark']:
        z=[x[a] for x in new if x[a] is not None];q=np.quantile(z,[.25,.5,.75])
        print('--',a,[round(float(i),3) for i in q])
        for n,f in [('q1',lambda x:x[a] is not None and x[a]<=q[0]),('q2',lambda x:x[a] is not None and q[0]<x[a]<=q[1]),('q3',lambda x:x[a] is not None and q[1]<x[a]<=q[2]),('q4',lambda x:x[a] is not None and x[a]>q[2])]: line(n,[x for x in new if f(x)])
        within(a+' выше медианы',lambda x:x[a] is not None and x[a]>q[1])
    print('число лиц (общая сцена)')
    for n in range(0,13): line(str(n),[x for x in new if x['type']=='S' and x['faces']==n])
    print('число лиц (половины)')
    for n in range(0,6): line(str(n),[x for x in new if x['type']=='P' and x['faces']==n])
