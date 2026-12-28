from an import *; import collections,html
L=load();names={d['name'] for d in L}
V={}
A=json.load(open('A.json'))
for x in A.values():
    if N.search(x['t']): V[x['id']]=dict(id=x['id'],t=x['t'],v=x['v'],d=days(x['age']) if days(x['age']) is not None else 9999,len=x['len'],c=x['c'])
for d in L:
    for x in d['v']: V.setdefault(x['id'],dict(id=x['id'],t=x['t'],v=x['v'],d=x['d'],len=x['len'],c=d['name']))
V=[x for x in V.values() if 3<=x['d']<=120 and x['len']]
def sec(s):
    r=0
    for p in s.split(':'): r=r*60+int(p)
    return r
print('videos 3-120d',len(V))
FR='''harry potter;home alone;walking dead;friends;titanic;little house;game of thrones;prison break;vikings;breaking bad;grey's anatomy;supernatural;vampire diaries;twilight;stranger things;full house;married.{0,6}with children;baywatch;charmed;buffy;smallville;big bang;two and a half;how i met;the office;desperate housewives;dirty dancing;grease;top gun;terminator;rambo;star wars;lord of the rings;pirates of;matilda;goonies;back to the future;jurassic;forrest gump;m\\*?a\\*?s\\*?h\\b;bonanza;gunsmoke;waltons;dallas;dynasty;magnum;knight rider;a-team;miami vice;90210;melrose;walker,? texas;xena;hannah montana;drake (and|&) josh;high school musical;spartacus;sons of anarchy;peaky;the mummy;gladiator;braveheart;troy\\b;apocalypto;pretty woman;scarface;godfather;karate kid;enter the dragon;mortal kombat;police academy;addams;matrix;sopranos;happy days;gilligan;bewitched;brady;star trek;x-files;seinfeld;fresh prince;family matters;malcolm in;nanny;yellowstone;outlander;csi;lucifer;love actually;grinch;christmas vacation;die hard;charlie's angels;golden girls;cheers;spartacus;icarly;ertugrul;total recall;commando;predator;rocky;narnia;hunger games;marimar;good,? the bad;criminal minds;dr\\.? quinn;who's the boss'''.split(';')
rows=[]
for k in dict.fromkeys(FR):
    X=[x for x in V if re.search(k,x['t'],re.I)]
    if len(X)>=4:
        v=sorted((x['v'] for x in X),reverse=True);rows.append((sum(z>=1e5 for z in v)/len(v),len(v),S.median(v),sum(v),v[0],k,len({x['c'] for x in X if x['v']>=1e5})))
print('hit100k% n median sum max key channels_with_hit')
for r in sorted(rows,key=lambda r:-r[3])[:48]: print(f"{r[0]:.0%} n{r[1]} med{r[2]:,.0f} sum{r[3]:,} max{r[4]:,} {r[5]} ch{r[6]}")
IN=re.compile(r'bollywood|tollywood|hindi|serial|[\u0900-\u0dff]|india|sahab|mahabharat|ramayan|movie star cast',re.I)
F=[('умерли/память',r'passed away|died|we lost|memoriam|death|tribute|goodbye|who r\.?i\.?p'),('семья: дети/сыновья/супруги/матери',r'\bsons?\b|daughters?|mothers?|children of|wives|husband|sibling|couples|partners|wife'),('красивейшие/топ-список',r'most (beautiful|handsome)|beaut|handsome|\b\d{2,3}\+? .*(actors|actresses|stars|icons|legends)|oldest'),('каст фильма/сериала',r'cast|years later|\((19|20)\d\d'),]
C=collections.defaultdict(list)
for x in V:
    if IN.search(x['t']): C['Индия (все форматы)'].append(x);continue
    for n,r in F:
        if re.search(r,x['t'],re.I): C[n].append(x);break
    else: C['прочее'].append(x)
print()
for k,X in C.items():
    v=[x['v'] for x in X];print(k,len(v),'med',int(S.median(v)),'>=100k',f"{sum(z>=1e5 for z in v)/len(v):.0%}",'>=1M',f"{sum(z>=1e6 for z in v)/len(v):.1%}")
print('\nдлина (без Индии)')
W=[x for x in V if not IN.search(x['t'])]
for a,b in [(0,120),(120,240),(240,360),(360,480),(480,600),(600,900),(900,1500),(1500,9999)]:
    v=[x['v'] for x in W if a<=sec(x['len'])<b]
    if v: print(a//60,'-',b//60,len(v),'med',int(S.median(v)),'>=100k',f"{sum(z>=1e5 for z in v)/len(v):.0%}")
for key in ['EraEvolutionTV','encoretransformations','VerdantReels','StarTap-1-u7g','FrameFlashback168','ReunionReel','HollywoodBios','insidehollywood007','TimelessCastTV','NostalgicFramesTV','TheFamousCelebrity-p8q','HollywoodEvolution13']:
    d=next(d for d in L if key in d['handle']);print('\n==',d['name'],d['subs'],d['jd'])
    for x in sorted(d['v'],key=lambda x:x['d'])[:30]: print(' ',f"{x['v']:,}",x['age'],x['len'],x['t'][:95])
