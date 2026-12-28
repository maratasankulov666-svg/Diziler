import urllib.request,urllib.parse,re,json,time,sys
UA={'User-Agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/130 Safari/537.36','Accept-Language':'en-US,en','Cookie':'SOCS=CAI; CONSENT=YES+1'}
ERR=[]
def get(u):
    for k in range(3):
        try: return urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=20).read().decode('utf8','ignore')
        except Exception as e:
            ERR.append((str(e),u)); time.sleep(4*(k+1))
    return ''
def data(h):
    m=re.search(r'ytInitialData = (\{.*?\});</script>',h,re.S)
    return json.loads(m[1]) if m else {}
def f(o,k):
    if isinstance(o,dict):
        for a,b in o.items():
            if a==k: yield b
            else: yield from f(b,k)
    elif isinstance(o,list):
        for x in o: yield from f(x,k)
def num(s):
    m=re.search(r'([\d.,]+)\s*(thousand|million|billion|K|M|B)?',s or '')
    try: return int(float(m[1].replace(',',''))*{'thousand':1e3,'K':1e3,'million':1e6,'M':1e6,'billion':1e9,'B':1e9}.get(m[2],1))
    except Exception: return 0
def days(s):
    m=re.search(r'(\d+)\s*(second|minute|hour|day|week|month|year|h|d|w|mo|y)',s or '')
    if not m: return None
    return int(m[1])*{'second':0,'minute':0,'hour':0,'h':0,'day':1,'d':1,'week':7,'w':7,'month':30,'mo':30,'year':365,'y':365}[m[2]]
def search(q,sp):
    out=[]
    for v in f(data(get('https://www.youtube.com/results?hl=en&gl=US&search_query='+urllib.parse.quote(q)+('&sp='+sp if sp else ''))),'videoRenderer'):
        r=(v.get('ownerText',{}).get('runs') or [{}])[0]
        out.append(dict(id=v['videoId'],t=v['title']['runs'][0]['text'],v=num(v.get('viewCountText',{}).get('simpleText')),len=v.get('lengthText',{}).get('simpleText'),age=v.get('publishedTimeText',{}).get('simpleText'),c=r.get('text'),cid=r.get('navigationEndpoint',{}).get('browseEndpoint',{}).get('browseId')))
    return out
def texts(o): return [x['content'] for x in f(o,'text') if isinstance(x,dict) and 'content' in x]
def vids(d):
    out=[]
    for l in f(d,'lockupViewModel'):
        s=json.dumps(l.get('metadata',{})); T=re.findall(r'"content": "((?:[^"\\]|\\.)*)"',s)
        L=re.search(r'"text": "(\d[\d:]*:\d\d)"',json.dumps(l.get('contentImage',{})))
        out.append(dict(id=l.get('contentId'),t=json.loads('"'+T[0]+'"') if T else '',v=num(next((x for x in T[1:] if 'view' in x),'')),age=next((x for x in T[1:] if 'ago' in x),None),len=L and L[1]))
    return out
def channel(cid):
    d=data(get(f'https://www.youtube.com/channel/{cid}/videos?hl=en&gl=US')); h=json.dumps(list(f(d,'pageHeaderViewModel')))
    g=lambda r:(re.search(r,h) or [0,''])[1]
    return dict(cid=cid,handle=g(r'"content": "(@[^"]+)"'),subs=num(g(r'"([\d.,KMB]+) subscribers?"')),n=g(r'"([\d.,KMB]+) videos?"'),videos=vids(d))
def about(cid):
    a=next(f(data(get(f'https://www.youtube.com/channel/{cid}/about?hl=en&gl=US')),'aboutChannelViewModel'),{})
    return dict(joined=(a.get('joinedDateText')or{}).get('content'),total=num(a.get('viewCountText')),country=a.get('country'),desc=a.get('description','')[:300])
