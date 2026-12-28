import json,random
T='SGPSSSOS SRPSOPGS SSSSSSSS SSSSSSSS SSSPSSRO SSSPSSSS GOSSRPOG PSSOSSGP PSGOPPPS SSSSSSSO SPSPPSPP'.replace(' ','')
F='PPGSPPPR GOPSPPSO PSSSOSPP PPOSPPPS POPOPPSG SSPPSSGP PPPGPPPG PPSSGSOP SPRSPGPR OPPPPPPS SRPPGPSS'.replace(' ','')
V=json.load(open('V.json'));R=[x for x in V if x['d']<=120]
def cap(xs,n,k):
    c={};o=[]
    for x in xs:
        if c.get(x['c'],0)<k: c[x['c']]=c.get(x['c'],0)+1;o.append(x)
    return o[:n]
top=cap(sorted(R,key=lambda x:-x['v']),88,3)
random.seed(3);f=[x for x in R if x['v']<1500];random.shuffle(f);f=cap(f,88,2)
assert len(T)==len(F)==88
L={x['id']:l for x,l in zip(top+f,T+F)};json.dump(L,open('labels.json','w'))
rest=[x for x in R if x['id'] not in L];random.seed(9)
from sheet import sheet
b=random.sample([x for x in rest if x['v']>=1e5],60)+random.sample([x for x in rest if x['v']<5000],60);random.shuffle(b)
json.dump(b,open('val.json','w'));sheet([dict(x,v=i*1000,c='') for i,x in enumerate(b)],'val.png',10,160)
