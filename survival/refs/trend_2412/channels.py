import json,re,statistics as S,concurrent.futures as C
import subprocess; get=lambda u:subprocess.run(['curl','-sL','--max-time','25','-A','Mozilla/5.0 (X11; Linux x86_64) Chrome/130','-H','Accept-Language: en-US','-H','Cookie: SOCS=CAI',u],capture_output=True,text=True).stdout
W=json.load(open('week.json'))
K=re.compile(r"what if|et si|in this|dans cette|y si|was wäre|e se |you",re.I)
W=[x for x in W if K.search(x['t']) and x['s']>2500 and not re.search('roblox|minecraft|gta|creators react|Live Inter|rdr2|DOB',x['t'],re.I)]
one={}
for x in sorted(W,key=lambda x:-x['s']):one.setdefault(x['c'],x['id'])
W8=dict(thousand=1e3,million=1e6,billion=1e9)
def vw(s):
    m=re.match(r'([\d.,]+) ?(thousand|million|billion)?',s);return float(m[1].replace(',',''))*W8.get(m[2],1) if m else 0
H=dict(minute=1/60,hour=1,day=24,week=168,month=720,year=8760)
def go(a):
    n,i=a;h=get('https://www.youtube.com/watch?hl=en&v='+i);m=re.search(r'"canonicalBaseUrl":"(/[^"]+)"',h)
    if not m:return n,None,0,[]
    p=get('https://www.youtube.com'+m[1]+'/videos?hl=en');sub=re.search(r'"([\d.,]+ ?\w*) subscribers',p);V=[]
    for b in p.split('lockupMetadataViewModel":{')[1:]:
        t=re.match(r'"title":\{"content":"((?:[^"\\]|\\.)*)"',b);v=re.search(r'"accessibilityLabel":"([\d.,]+ ?\w*) views?"',b[:3000]);d=re.search(r'"accessibilityLabel":"(\d+) (minute|hour|day|week|month|year)s? ago"',b[:3000])
        if t and v and d:V.append((json.loads('"'+t[1]+'"'),vw(v[1]),int(d[1])*H[d[2]]))
    return n,m[1],sub and sub[1],V
with C.ThreadPoolExecutor(6) as p:R=list(p.map(go,one.items()))
json.dump(R,open('ch2.json','w'));print(len(R),sum(1 for r in R if r[3]))
o=[]
for n,u,s,V in R:
    if not V:continue
    for t,v,h in V:
        if h<=168:
            old=[b for a,b,c in V if a!=t];med=S.median(old) if len(old)>=4 else 0
            o.append((v/max(h,1),v,h,n,s,len(V),med,t))
json.dump(o,open('o.json','w'))
o.sort(reverse=True)
for r in o[:110]:print(f"{r[0]/1e3:.0f}k/ч {r[1]/1e6:.2f}M {r[2]:.0f}ч {('×%.1f'%(r[1]/r[6])) if r[6] else 'нов'} n{r[5]} {r[4]} {r[3][:14]} | {r[7][:95]}")
