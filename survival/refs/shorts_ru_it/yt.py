"""Замер шортсов YouTube: python3 yt.py ru|it  (поиск за месяц и за всё время -> <язык>.json). Медленно, чтобы не ловить 429."""
import urllib.request,urllib.parse,re,json,sys,time,os
UA={'User-Agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/130 Safari/537.36','Accept-Language':'en','Cookie':'SOCS=CAI; CONSENT=YES+1'}
def get(u):
    for k in range(4):
        try:
            h=urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=30).read().decode('utf8','ignore'); time.sleep(2.5)
            return h
        except urllib.error.HTTPError as e:
            if e.code!=429: return ''
            print('429, жду',file=sys.stderr); time.sleep(60*(k+1))
        except Exception as e: time.sleep(5)
    return ''
def data(h):
    m=re.search(r'var ytInitialData = (\{.*?\});</script>',h,re.S)
    return json.loads(m[1]) if m else {}
def num(s):
    m=re.search(r'([\d.,]+)\s*(thousand|million|billion|K|M|B)?\s+views',s or '')
    return int(float(m[1].replace(',',''))*{'thousand':1e3,'K':1e3,'million':1e6,'M':1e6,'billion':1e9,'B':1e9}.get(m[2],1)) if m else 0
def shorts(o,out):
    if isinstance(o,dict):
        if 'shortsLockupViewModel' in o:
            m=o['shortsLockupViewModel'];a=m.get('accessibilityText','');i=re.search(r'"videoId": "([\w-]{11})"',json.dumps(m))
            if i: out.append(dict(id=i[1],v=num(a),t=re.sub(r', [\d.,]+ ?\w* views.*','',a)))
        if 'videoRenderer' in o:
            v=o['videoRenderer'];L=v.get('lengthText',{}).get('simpleText','')
            p=L.split(':')
            if len(p)==2 and int(p[0])*60+int(p[1])<=180:
                out.append(dict(id=v['videoId'],v=num(v.get('viewCountText',{}).get('simpleText','')),t=v['title']['runs'][0]['text'],len=L,d=v.get('publishedTimeText',{}).get('simpleText'),c=v.get('ownerText',{}).get('runs',[{}])[0].get('text')))
        for x in o.values(): shorts(x,out)
    elif isinstance(o,list):
        for x in o: shorts(x,out)
    return out
def search(q,gl,hl,sp=''):
    return shorts(data(get(f'https://www.youtube.com/results?search_query={urllib.parse.quote(q)}&hl=en&gl={gl}{"&sp="+sp if sp else ""}')),[])
def meta(i):
    h=get('https://www.youtube.com/watch?v='+i+'&hl=en')
    g=lambda r:(re.search(r,h) or [0,None])[1]
    return dict(date=(g(r'"publishDate":"([^"]+)"') or '')[:10],sec=g(r'"lengthSeconds":"(\d+)"'),c=g(r'"ownerChannelName":"([^"]+)"'),cid=g(r'"externalChannelId":"([^"]+)"'),likes=g(r'"likeCount":"?(\d+)'),views=g(r'"viewCount":"(\d+)"'),lang=g(r'"defaultAudioLanguage":"([^"]+)"'))
def channel(cid): return shorts(data(get(f'https://www.youtube.com/channel/{cid}/shorts?hl=en')),[])
MONTH='CAMSBAgEEAE%3D'
Q={'ru':['анимация','мультик юмор','что если','батя','мама и сын мультик','стикмен','школа анимация','выживание анимация','страшная история анимация','бабушка и внук','кот мультик','если бы','истории анимация','жиза анимация','новый год мультик','что делать если','ситуация анимация','3д анимация юмор'],
'it':['animazione italiano','cartone divertente italiano','e se','papà e figlio animazione','mamma italiana animazione','stickman italiano','scuola animazione italiano','sopravvivenza animazione italiano','storia horror animata italiano','nonna italiana','gatto cartone italiano','cosa succede se','storie animate italiano','cose che capitano animazione','natale cartone animato italiano','cosa fare se','brainrot italiano animazione','curiosità animazione italiano']}
if __name__=='__main__':
    L=sys.argv[1];gl=L.upper();A={}
    for q in Q[L]:
        for sp,s in (('',' shorts'),(MONTH,' shorts')):
            r=search(q+s,gl,L,sp)
            print(q,'месяц' if sp else 'всё',len(r),max([x['v'] for x in r] or [0]),flush=True)
            for x in r:
                y=A.setdefault(x['id'],{**x,'q':[]});y['q'].append(q+('|m' if sp else ''))
            json.dump(A,open(L+'.json','w'),ensure_ascii=False)
