# Запись голоса на 10 роликов: python3 rec.py <папка записей вне git>. Работает в фоне: подхватывает новые NN_*/script.txt, пишет <папка>/<NN>/<язык>/<пачка>_<дубль>.ogg
# Строка сценария: КТО: [тег] английский | русский | итальянский (| es | de | fr | pt из файлов NN/<язык>.txt, если есть)
# Порядок: EN всех роликов → IT → RU → остальные → слабые заново → второй дубль всех языков. Два бесплатных входа Fish S3 Pro сразу. СТОРОЖ: раз в 2 минуты проверяет цену, при цене ≠ 0 запись останавливается
import sys,os,re,json,glob,time,threading,subprocess,urllib.request
H=os.path.dirname(os.path.abspath(__file__));sys.path[:0]=[H+'/../../../tools',H+'/../ep13_sss/dub'];from fish_tts import speak;from letters import say
OUT=sys.argv[1];VO='2d3034bc66024ce3aaf6aac610aa3f7f';LG=['en','it','ru','es','de','fr','pt'];ok=dict.fromkeys(('fish-audio/s3-pro','fish-audio/s3-pro-free'),False);lock=threading.Lock();busy=set();bad={}
def script(f):
    L=[];sc=0
    for r in open(f):
        if r.startswith('##'):sc+=1
        m=re.match(r'([A-Z]): (\[.*?\]) (.*)',r)
        if m:
            t=[x.strip() for x in m[3].split(' | ')];assert len(t)==3,(f,r);L.append((sc,m[1],m[2],dict(en=t[0],ru=t[1],it=t[2])))
    d=os.path.dirname(f)
    if os.path.exists(d+'/more.txt'): # по строкам сценария: es | de | fr | pt
        T=[x.split(' | ') for x in open(d+'/more.txt').read().rstrip('\n').split('\n')]
        if len(T)==len(L) and all(len(x)==4 for x in T):[q[3].update(zip(LG[3:],map(str.strip,x))) for q,x in zip(L,T)]
        else:print('more.txt не сходится',d[-12:],len(T),len(L),[i for i,x in enumerate(T) if len(x)!=4][:9]) if 'chk' in globals() else 0
    if os.path.exists(d+'/add.txt'): # дополнение до 20 мин: КТО: [тег] en | ru | it | es | de | fr | pt; '## … | после N' = куда вставить; пачки идут в конец packs.json
        for i,r in enumerate(open(d+'/add.txt')):
            if r.startswith('##'):sc+=1
            m=re.match(r'([A-Z]): (\[.*?\]) (.*)',r)
            if m:
                t=[x.strip() for x in m[3].split(' | ')];assert len(t)==7 and all(t),(d[-9:],i+1,len(t));L.append((sc,m[1],m[2],dict(zip(['en','ru','it','es','de','fr','pt'],t))))
            else:assert r[0] in '#=\n',(d[-9:],i+1,r[:60])
    return L
def packs(f): # разбивка закрепляется в packs.json: номера записей = номера пачек
    p=os.path.dirname(f)+'/packs.json';L=script(f)
    if os.path.exists(p):
        G=json.load(open(p))
        if sum(map(len,G))==len(L):return L,G
        if sum(map(len,G))>len(L):raise ValueError(p+': пачек больше строк')
    else:G=[]
    c=[];n=0;b=sum(map(len,G))
    for i,q in enumerate(L):
        if i<b:continue
        if c and (n+len(q[3]['en'])>430 or len(c)>=9 or q[0]!=L[c[-1]][0] and n>260):G.append(c);c=[];n=0
        c.append(i);n+=len(q[3]['en'])
    G.append(c);json.dump(G,open(p,'w'));return L,G
def price():
    while 1:
        try:
            M={m['id']:m.get('pricing') or {'?':1} for m in json.load(urllib.request.urlopen('https://ai-gateway.vercel.sh/v1/models',timeout=60))['data']}
            for m in ok:
                z=m in M and all(float(v)==0 for v in M[m].values() if isinstance(v,(str,int,float)))
                if z!=ok[m]:print(time.strftime('%T'),m,'цена 0' if z else f'НЕ бесплатно: {M.get(m)}',flush=True)
                ok[m]=z
        except Exception as e:print('цена: нет ответа, жду',str(e)[:80],flush=True);[ok.__setitem__(m,False) for m in ok]
        time.sleep(120)
def weak(f): # нет проверки → ещё не слабая
    if not os.path.exists(f):return False
    try:q=json.load(open(f));return min(q['lines'])<.6 or q['score']<.85 or q['ratio']>1.2
    except Exception:return False
def nxt():
    with lock:
        S=[]
        for f in sorted(glob.glob(H+'/[0-9][0-9]_*/script.txt')):
            try:S.append((os.path.basename(os.path.dirname(f))[:2],*packs(f)))
            except Exception as e:
                if bad.get(f)!=str(e):bad[f]=str(e);print('сценарий с ошибкой:',str(e)[:200],flush=True)
        for k,l in [(0,x) for x in LG]+[('w',x) for x in LG]+[(1,x) for x in LG]: # w = переписать слабые по проверке asr.py (до 3 дублей)
            k0=k
            for n,L,G in S:
                if l not in L[0][3]:continue
                for j,g in enumerate(G):
                    if k0=='w':
                        T=glob.glob(f'{OUT}/{n}/{l}/{j:02d}_[0-9].ogg');k=len(T)
                        if not 0<k<3 or any(not weak(f[:-4]+'.json') for f in T):continue
                    o=f'{OUT}/{n}/{l}/{j:02d}_{k}.ogg'
                    if o in busy or os.path.exists(o):continue
                    busy.add(o);return o,' '.join(f'{L[i][2]} {say(l,L[i][3][l]) if l!="en" else L[i][3][l]}' for i in g),k
def work(m):
    while 1:
        if not ok[m]:time.sleep(5);continue
        q=nxt()
        if not q:time.sleep(8);continue
        o,x,k=q;os.makedirs(os.path.dirname(o),exist_ok=True);w=o[:-4]+'.tmp.wav'
        try:
            speak(x,VO,w,model=m,temperature=(.8,1.,.9)[k]);subprocess.run(['ffmpeg','-v','error','-y','-i',w,'-c:a','libvorbis','-q:a','7',o[:-4]+'.tmp.ogg'],check=True);os.rename(o[:-4]+'.tmp.ogg',o);os.remove(w);print(time.strftime('%T'),m[-4:],o[len(OUT):],flush=True)
        except Exception as e:print('ошибка',o,str(e)[:160],flush=True);time.sleep(10)
        busy.discard(o)
threading.Thread(target=price,daemon=True).start();T=[threading.Thread(target=work,args=(m,)) for m,n in(('fish-audio/s3-pro',3),('fish-audio/s3-pro-free',4)) for _ in range(n)];[t.start() for t in T];[t.join() for t in T]
