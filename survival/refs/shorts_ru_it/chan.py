"""python3 chan.py ru|it id1,id2,…  → chan_<язык>.json: ролик → автор (oEmbed) → лента шортсов канала. До ~55 с за запуск, продолжает с места."""
import sys,json,os,time,urllib.request,urllib.parse,re,statistics as st
import yt
T0=time.time();n,ids=sys.argv[1],[i for i in sys.argv[2].split(',') if i];F=f'chan_{n}.json'
D=json.load(open(F)) if os.path.exists(F) else {'v':{},'c':{}}
def get(u):
    try:
        h=urllib.request.urlopen(urllib.request.Request(u,headers=yt.UA),timeout=15).read().decode('utf8','ignore');time.sleep(.8);return h
    except Exception as e: print('!',e,u[-50:]);time.sleep(5);return ''
for i in ids:
    if time.time()-T0>47: print('ВРЕМЯ, запусти ещё раз');break
    if i not in D['v']:
        h=get('https://www.youtube.com/oembed?format=json&url='+urllib.parse.quote('https://www.youtube.com/watch?v='+i))
        if not h: continue
        j=json.loads(h);D['v'][i]=dict(c=j['author_name'],u=j['author_url'],t=j['title'])
    u=D['v'][i]['u']
    if u not in D['c']:
        h=get(u+'/shorts?hl=en');r=yt.shorts(yt.data(h),[]) if h else []
        k=re.search(r'"externalId":"([\w-]+)"',h);s=re.search(r'"content":"([\d.,KM]+ subscribers)"',h)
        if r: D['c'][u]=dict(name=D['v'][i]['c'],id=k and k[1],subs=s and s[1],s=r)
        elif h: print('пусто',u,len(h))
    json.dump(D,open(F,'w'),ensure_ascii=False)
for u,x in sorted(D['c'].items(),key=lambda q:-st.median([s['v'] for s in q[1]['s']])):
    v=[s['v'] for s in x['s']]
    print(f"\n# {x['name']} {u.split('/')[-1]} {x['subs']} | n{len(v)} медиана {st.median(v)/1e3:.0f}k свежие10 {st.median(v[:10])/1e3:.0f}k")
    for s in sorted(x['s'],key=lambda s:-s['v'])[:5]: print('  ',s['v']//1000,'k',s['t'][:80])
