"""python3 rss.py ru|it канал1,канал2 — даты и просмотры последних 15 роликов из RSS"""
import sys,json,re,urllib.request,time,datetime as dt
import yt
D=json.load(open(f'chan_{sys.argv[1]}.json'))
for u,x in D['c'].items():
    if sys.argv[2]!='all' and not any(k in u for k in sys.argv[2].split(',')): continue
    if not x.get('id'): print(x['name'],'нет id');continue
    try: h=urllib.request.urlopen(urllib.request.Request('https://www.youtube.com/feeds/videos.xml?channel_id='+x['id'],headers=yt.UA),timeout=10).read().decode()
    except Exception as e: print(x['name'],e);continue
    e=re.findall(r'<entry>.*?</entry>',h,re.S);born=re.search(r'<published>([^<]+)',h)[1][:10]
    r=[(re.search(r'<published>(.{10})',i)[1],int(re.search(r'views="(\d+)"',i)[1]),re.search(r'<title>([^<]+)',i)[1]) for i in e]
    print(f"\n# {x['name']} создан {born}, последние {len(r)}: {r[-1][0] if r else ''}…{r[0][0] if r else ''}")
    for a in r[:8]: print('  ',a[0][5:],a[1]//1000,'k',a[2][:70])
    time.sleep(.5)
