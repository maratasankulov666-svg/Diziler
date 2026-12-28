from lib import *; from concurrent.futures import ThreadPoolExecutor as P
Q='''actors then and now
cast then and now 2026
then and now celebrities
movie cast then and now
tv show cast then and now
classic tv stars then and now
80s actors then and now
90s actors then and now
actors who died then and now
old hollywood actresses then and now
famous actors before and after aging
child stars then and now
what happened to the cast of
cast real name and age then and now
western actors then and now
hollywood stars how they look now
celebrities who aged badly
movie stars in their 80s and 90s still alive
actors who passed away 2026
forgotten actors of the 70s
celebrity couples then and now
bollywood actors then and now
sitcom cast where are they now
actors real life partners then and now
action stars then and now
harry potter home alone cast then and now
70s tv stars today
horror movie cast then and now
celebrities evolution young to old AI
actors hugging younger self'''.split('\n')
S={'rel':'','week':'CAMSBAgDEAE%3D','month':'CAMSBAgEEAE%3D','year':'CAMSBAgFEAE%3D','all':'CAMSAhAB'}
def go(a): return a,search(a[0],S[a[1]])
A={}
with P(8) as p:
    for (q,s),r in p.map(go,[(q,s) for q in Q for s in S]):
        for x in r: A.setdefault(x['id'],{**x,'src':[]})['src'].append(q+'|'+s)
json.dump(A,open('A.json','w'),ensure_ascii=False)
print(len(A),len(ERR),ERR[:2]); import collections
print(collections.Counter(s.split('|')[1] for x in A.values() for s in x['src']))
for s in ('month','year'):
    print('##',s)
    for x in sorted([x for x in A.values() if any(z.endswith(s) for z in x['src'])],key=lambda x:-x['v'])[:45]: print(x['v'],x['age'],x['len'],x['c'],'|',x['t'][:90])
