# запись голоса пачками: подряд идущие реплики сцены одним запросом (лимит шлюза — в запросах). full2/NN_k.wav + groups.json
import sys,os,time,json,re;H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H+'/../../../tools')
from fish_tts import speak
S=[];part=None
for r in open(H+'/script.txt'):
    m=re.match(r'([A-Z]): \[(.*?)\] (.*?) \| (.*)',r)
    if m:S.append((m[1],m[2],m[3]))
    elif not r.strip() or r[0]=='#':
        if S and S[-1]:S.append(None)
G=[];cur=[];n=0
for q in S+[None]:
    if q is None or len(cur)>=6 or sum(len(x[1][2]) for x in cur)>260:
        if q is None and len(cur)<3 and False:pass
        elif cur:G.append(cur);cur=[]
    if q:cur.append((n,q));n+=1
if cur:G.append(cur)
F_=H+'/groups.json' # разбивка закреплена: номера пачек = номера записей
G=json.load(open(F_)) if os.path.exists(F_) else [dict(ids=[i for i,_ in g],text=' '.join(f'[{q[1]}] {q[2]}' for _,q in g)) for g in G];os.makedirs(H+'/full2',exist_ok=True);json.dump(G,open(H+'/groups.json','w'),ensure_ascii=False,indent=0);print(len(G),'пачек',n,'реплик',flush=True)
if len(sys.argv)>1:sys.exit()
for k,t in ((0,.8),(1,1.0)):
    for j,g in enumerate(G):
        o=f'{H}/full2/{j:02d}_{k}.wav'
        if os.path.exists(o) or os.path.exists(o[:-4]+'.ogg'):continue
        try:speak(g['text'],'2d3034bc66024ce3aaf6aac610aa3f7f',o+'.tmp.wav',temperature=t);os.rename(o+'.tmp.wav',o);print(time.strftime('%T'),j,k,flush=True)
        except Exception as e:print('ERR',j,k,e,flush=True)
