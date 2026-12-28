from lib import *; from concurrent.futures import ThreadPoolExecutor as P
import lib
def vids(d):
    out=[]
    for l in f(d,'lockupViewModel'):
        m=l.get('metadata',{}).get('lockupMetadataViewModel',{}); s=json.dumps(m.get('metadata',{}))
        L=re.search(r'"text": "(\d[\d:]*:\d\d)"',json.dumps(l.get('contentImage',{})))
        v=re.search(r'"([\d.,]+(?: \w+)?) views?"',s); a=re.search(r'"(\d+ \w+) ago"',s.replace('Streamed ',''))
        aa=re.findall(r'"(\d+ (?:minute|hour|day|week|month|year)s? ago)"',s)
        out.append(dict(id=l.get('contentId'),t=m.get('title',{}).get('content',''),v=num(v and v[1]),age=(aa or [a and a[1]+' ago'])[0],len=L and L[1]))
    return out
def channel(cid):
    d=data(get(f'https://www.youtube.com/channel/{cid}/videos?hl=en&gl=US')); H=list(f(d,'pageHeaderViewModel')); h=json.dumps(H)
    g=lambda r:(re.search(r,h) or [0,''])[1]
    return dict(cid=cid,handle=g(r'"content": "(@[^"]+)"'),subs=num(g(r'"([\d.,]+(?: ?\w+)?) subscribers?[",]')),videos=vids(d),n=num(g(r'[" ]([\d.,]+(?: ?\w+)?) videos?"')))
R=re.compile(r"then|before|years later|cast|transform|passed away|died|we lost|still alive|look now|evolution|actors|actress|celebrit|hollywood|memoriam|real name|where are they",re.I)
if __name__=='__main__':
    A=json.load(open('A.json'));import collections
    C=collections.defaultdict(list)
    for x in A.values():
        if x['cid'] and R.search(x['t']): C[x['cid']].append(x)
    ids=sorted(C,key=lambda c:-max(x['v'] for x in C[c]));ids=[c for c in ids if max(x['v'] for x in C[c])>=15000]
    print(len(C),len(ids))
    def go(c):
        r=channel(c);r.update(about(c));r['name']=C[c][0]['c'];return r
    with P(8) as p: D=list(p.map(go,ids))
    json.dump(D,open('C.json','w'),ensure_ascii=False)
    print(len(D),len(ERR),ERR[:2],sum(1 for d in D if d['subs']),sum(1 for d in D if d['joined']))
    print({k:v for k,v in D[0].items() if k!='videos'},D[0]['videos'][:2])
