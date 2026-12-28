from an import *; from concurrent.futures import ThreadPoolExecutor as P
import urllib.request,os
IN=re.compile(r'bollywood|tollywood|hindi|serial\b|[\u0900-\u0dff]|sahab|mahabharat|ramayan|movie star cast|tamil|telugu|punjabi|pakistan',re.I)
L=load();V={}
for d in L:
    for x in d['v']: V[x['id']]=dict(id=x['id'],t=x['t'],v=x['v'],d=x['d'],len=x['len'],c=d['name'],subs=d['subs'],country=d['country'])
for x in json.load(open('A.json')).values():
    if N.search(x['t']) and x['id'] not in V: V[x['id']]=dict(id=x['id'],t=x['t'],v=x['v'],d=days(x['age']) if days(x['age']) is not None else 9999,len=x['len'],c=x['c'],subs=None,country=None)
V=[x for x in V.values() if 5<=x['d']<=365 and x['len'] and not IN.search(x['t'])]
json.dump(V,open('V.json','w'),ensure_ascii=False)
def g(x):
    p=f"th/{x['id']}.jpg"
    if os.path.exists(p): return 1
    for k in range(2):
        try: b=urllib.request.urlopen(f"https://i.ytimg.com/vi/{x['id']}/mqdefault.jpg",timeout=10).read(); open(p,'wb').write(b); return 1
        except Exception: pass
    return 0
with P(16) as p: r=list(p.map(g,V))
print(len(V),sum(r),'hits',sum(x['v']>=1e5 for x in V),'flops<5k',sum(x['v']<5000 for x in V))
