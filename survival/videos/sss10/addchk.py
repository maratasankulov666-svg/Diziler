# Сборка сценария v2: python3 addchk.py NN [go]. Черновик NN_*/.add: '= a-b' старые реплики (номера: num.py), '+ a-b' реплики из первого черновика, остальное новые 'КТО [тег] en | ru | it | es | de | fr | pt'
# go → add.txt (порядок всей серии + новые реплики); запись подхватит сама
import sys,os,re,glob
A=sys.argv[1];d=glob.glob(A+'_*')[0];n=w=ow=0;bad=0;S0='/tmp/claude-0/s/246957652647/scratchpad/s10/add_v1/'
old=[m[1].split(' | ')[0] for m in(re.match(r'[A-Z]: \[.*?\] (.*)',r) for r in open(d+'/script.txt')) if m]
dr=[r.rstrip('\n') for r in open(S0+A+'.txt') if re.match(r'[A-Z]:? \[',r)] if os.path.exists(S0+A+'.txt') else []
def sent(x):
    x=re.sub(r'\.\.\.','…',x);return len(re.findall(r'[.!?…:]+["»”’]*(?=\s|$)',re.sub(r'^…\s*','',x).replace(' ?','?').replace(' !','!').replace(' :',':')))
out=[];used=set()
def rng(s):
    o=[]
    for p in s.replace(',',' ').split():
        a,_,b=p.partition('-');o+=range(int(a),int(b or a)+1)
    return o
def new(r,i):
    global n,w,bad
    m=re.match(r'([A-Z]):? (\[.*?\]) (.*)',r)
    if not m:print(i,'НЕ РАЗОБРАНА',r[:80]);bad=1;return
    t=m[3].split(' | ')
    if len(t)!=7 or not all(x.strip() for x in t):print(i,'языков',len(t),r[:80]);bad=1;return
    n+=1;w+=len(t[0].split());c=[sent(x) for x in t]
    if max(c)-min(c)>1:print(i,c,t[0][:60])
    if not re.search('[а-яё]',t[1],re.I) or re.search('[а-яё]',' '.join([t[0]]+t[2:]),re.I):print(i,'язык перепутан',t[1][:60]);bad=1
    out.append(f'{m[1]}: {m[2]} '+' | '.join(x.strip() for x in t))
for i,r in enumerate(open(d+'/.add'),1):
    r=r.rstrip('\n')
    if not r:continue
    if r[0]=='#':out.append(r);continue
    if r[0]=='=':
        for k in rng(r[1:]):
            if k in used or k>=len(old):print(i,'повтор/нет',k);bad=1
            used.add(k);ow+=len(old[k].split())
        out.append('= '+r[1:].strip());continue
    if r[0]=='+':[new(dr[k],i) for k in rng(r[1:])];continue
    new(r,i)
print(d,'новых',n,'слов',w,'+ старых',ow,'=',w+ow,'| выпали:',[k for k in range(len(old)) if k not in used])
if not bad and 'go' in sys.argv and os.path.exists(d+'/add.txt'): # досыл: только в конец (номера записей не сдвигаются), место в серии пишется в заголовке '| после N'
    open(d+'/.t','w').write(open(d+'/add.txt').read()+'\n'.join(out)+'\n');os.rename(d+'/.t',d+'/add.txt');os.remove(d+'/.add');print('дописано');sys.exit()
if not bad and 'go' in sys.argv:open(d+'/.t','w').write('\n'.join(out)+'\n');os.rename(d+'/.t',d+'/add.txt');os.remove(d+'/.add');print('готово')
