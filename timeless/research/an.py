import json,re,statistics as S,datetime as D
from lib import days
N=re.compile(r"then\s*(and|&|vs\.?|/|,|-|to|n)\s*now|then now|before (and|&|vs) (after|now)|years later|transformation|cast\b.*(19|20)\d\d|passed away|still alive|young (vs|and|to|&)|real (age|name|life)|look now|we('ve)? lost|antes (y|e)|avant|damals|have died|then.{0,30}now",re.I)
T=D.date(2026,12,28); M={m:i+1 for i,m in enumerate('Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split())}
def load():
    out=[]
    for d in json.load(open('C.json')):
        v=[x for x in d['videos'] if x['t']]
        if not v: continue
        d['share']=sum(bool(N.search(x['t'])) for x in v)/len(v)
        m=re.search(r'(\w{3}) (\d+), (\d{4})',d['joined'] or '')
        d['jd']=D.date(int(m[3]),M[m[1]],int(m[2])) if m else None
        d['aged']=(T-d['jd']).days if d['jd'] else 9999
        d['v']=v
        for x in v: x['d']=days(x['age']) if days(x['age']) is not None else 9999
        d['oldest']=max(x['d'] for x in v)
        r=[x['v'] for x in v if 3<=x['d']<=90]; d['med']=int(S.median(r)) if r else 0; d['r90']=len([x for x in v if x['d']<=90]); d['s90']=sum(x['v'] for x in v if x['d']<=90)
        d['max']=max(v,key=lambda x:x['v'])
        out.append(d)
    return [d for d in out if d['share']>=.5]
def row(d): return f"{d['name'][:28]:28} {d['handle'][:26]:26} subs {d['subs']:>8,} vids {d['n']:>4} total {d['total']:>12,} join {d['jd']} | 90d: {d['r90']}v med {d['med']:>8,} sum {d['s90']:>11,} | {d['country']} | MAX {d['max']['v']:,} {d['max']['age']} {d['max']['len']} {d['max']['t'][:75]}"
if __name__=='__main__':
    L=load();print(len(L))
    print('\n## GIANTS total');[print(row(d)) for d in sorted(L,key=lambda d:-d['total'])[:28]]
    print('\n## STABLE med 90d (>=5 vids)');[print(row(d)) for d in sorted([d for d in L if d['r90']>=6],key=lambda d:-d['med'])[:35]]
    print('\n## NEW joined <=75d');[print(row(d)) for d in sorted([d for d in L if d['aged']<=75],key=lambda d:-d['max']['v'])[:40]]
    print('\n## NEW-ish: first upload recent, <=20 vids, old account');[print(row(d)) for d in sorted([d for d in L if d['aged']>75 and d['n']<=20 and d['oldest']<=90],key=lambda d:-d['max']['v'])[:30]]
