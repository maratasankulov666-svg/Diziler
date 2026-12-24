import sys,json,re,urllib.parse,subprocess,concurrent.futures as C
Q=[l.strip() for l in open('q.txt') if l.strip()]
def walk(o):
    if isinstance(o,dict):
        if 'videoRenderer' in o:yield o['videoRenderer']
        for v in o.values():yield from walk(v)
    elif isinstance(o,list):
        for v in o:yield from walk(v)
def tx(x):return (x or {}).get('simpleText') or ''.join(r['text'] for r in (x or {}).get('runs',[]))
def one(q):
    s,sp=(q.split('|')+[''])[:2]
    u='https://www.youtube.com/results?hl=en&gl=US&search_query='+urllib.parse.quote(s)+('&sp='+sp if sp else '')
    h=subprocess.run(['curl','-sL','--max-time','25','-A','Mozilla/5.0 (X11; Linux x86_64) Chrome/130','-H','Accept-Language: en-US','-H','Cookie: SOCS=CAI',u],capture_output=True,text=True).stdout
    m=re.search(r'var ytInitialData = (\{.*?\});</script>',h,re.S)
    if not m:return q,len(h),[]
    r=[]
    for v in walk(json.loads(m[1])):
        n=re.sub(r'\D','',tx(v.get('viewCountText')))
        r.append(dict(id=v['videoId'],t=tx(v.get('title')),v=int(n or 0),d=tx(v.get('publishedTimeText')),l=tx(v.get('lengthText')),c=tx(v.get('ownerText'))))
    return q,len(h),r
A={}
with C.ThreadPoolExecutor(4) as p:
    for q,n,r in p.map(one,Q):
        print(q[:60],n,len(r),file=sys.stderr)
        for x in r:A.setdefault(x['id'],x)
json.dump(list(A.values()),open(sys.argv[1],'w'),ensure_ascii=False)
