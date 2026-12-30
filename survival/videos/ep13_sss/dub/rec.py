# запись переводов пачками (как rec2.py): python3 rec.py <папка вне репозитория> ru es …; TAKE=1 ONLY=3,17 — ещё дубли пачек
import sys,os,time,json,re;from concurrent.futures import ThreadPoolExecutor
H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H+'/../../../../tools');from fish_tts import speak;sys.path.insert(0,H);from letters import say
G=json.load(open(H+'/groups.json'));TG=[re.match(r'\[.*?\]',l)[0] for l in open(H+'/voice_lines.txt')]
out=sys.argv[1];K=os.environ.get('TAKE','0');O=set(map(int,os.environ['ONLY'].split(','))) if 'ONLY' in os.environ else None;J=[]
for l in sys.argv[2:]:
    L=open(f'{H}/{l}.txt').read().rstrip('\n').split('\n');assert len(L)==len(TG),(l,len(L));os.makedirs(f'{out}/{l}',exist_ok=True)
    for j,g in enumerate(G):
        if O is None or j in O:J.append((f'{out}/{l}/{j:02d}_{K}.wav',' '.join(f'{TG[i]} {say(l,L[i])}' for i in g['ids'])))
def go(q):
    o,x=q
    if os.path.exists(o):return
    for k in range(4):
        try:speak(x,'2d3034bc66024ce3aaf6aac610aa3f7f',o[:-4]+'.tmp.wav',temperature=.9);os.rename(o[:-4]+'.tmp.wav',o);print(time.strftime('%T'),o,flush=True);return
        except Exception as e:print('ошибка',o,str(e)[:160],flush=True);time.sleep(5+10*k)
with ThreadPoolExecutor(3) as ex:list(ex.map(go,J))
print('готово',len(J))
