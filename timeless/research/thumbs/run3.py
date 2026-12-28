import json,re,numpy as np,collections
from run2 import W,new,line,within,N
Z=json.load(open('zs.json'));rank={}
CUT=dict(бикини=400,крылья=250,могила=400,больница=100,стрелка=60,селфи=350,полнота=250,красная_дорожка=450,рождество=100)
for k,n in CUT.items():
    o=sorted(Z,key=lambda i:-Z[i][k])[:n];s=set(o)
    for x in W: x[k]=x['id'] in s
json.dump(W,open('W3.json','w'),ensure_ascii=False)
if __name__=='__main__':
    for k in CUT: line(k,[x for x in W if x[k]]);within(k,lambda x:x[k],W)
    print('\nМАЛЕНЬКИЕ КАНАЛЫ (<5 тыс. подп.)')
    sm=[x for x in W if x['subs'] is not None and x['subs']<5000 and x['d']<=180]
    for t in 'SPGRO':
        X=[x for x in sm if x['type']==t];line(N[t],X)
        C=collections.defaultdict(list);[C[x['c']].append(x['v']>=1e5) for x in X];print('      по каналам, ср. доля',f"{np.mean([np.mean(v) for v in C.values()]):.1%}",len(C))
    # тема: одинаковая франшиза, обложка S vs P
    FR='harry potter;home alone;walking dead;titanic;little house;game of thrones;prison break;vikings;breaking bad;supernatural;vampire diaries;twilight;full house;married.{0,6}with children;baywatch;charmed;smallville;big bang;two and a half;grease;top gun;terminator;star wars;lord of the rings;pirates of;matilda;goonies;back to the future;forrest gump;waltons;dallas;a-team;90210;walker,? texas;xena;hannah montana;sons of anarchy;the mummy;gladiator;braveheart;troy\\b;scarface;godfather;karate kid;police academy;matrix;happy days;brady;star trek;malcolm in;nanny;csi;love actually;christmas vacation;charlie.s angels;golden girls;criminal minds;henry danger;friends;home improvement;fresh prince;seinfeld;bewitched;gilligan;family matters;buffy'.split(';')
    a=[];tot={'S':[], 'P':[], 'R':[]}
    for k in FR:
        g={t:[x['v']>=1e5 for x in W if x['d']<=180 and x['type']==t and re.search(k,x['t'],re.I)] for t in 'SPR'}
        if len(g['S'])>=5 and len(g['P'])>=5: a.append((k,np.mean(g['S']),len(g['S']),np.mean(g['P']),len(g['P'])))
    d=np.array([x[1]-x[3] for x in a]);print('\nТЕМА ОДНА: тем',len(a),'общая сцена',f"{np.mean([x[1] for x in a]):.1%}",'половины',f"{np.mean([x[3] for x in a]):.1%}",'сцена лучше в',np.mean(d>0),'хуже',np.mean(d<0),'±',1.96*d.std()/len(d)**.5)
    for x in a: print('  ',x[0],f"S {x[1]:.0%}/{x[2]}  P {x[3]:.0%}/{x[4]}",end=';')
    # свежесть формата по времени
    print('\n\nПО ВОЗРАСТУ видео: доля 100к')
    for lo,hi in [(7,30),(31,60),(61,120),(121,240),(241,365)]:
        print(lo,hi,{N[t]:(len(X),f"{np.mean([x['v']>=1e5 for x in X]):.0%}") for t in 'SPR' if (X:=[x for x in W if x['type']==t and lo<=x['d']<=hi])})
