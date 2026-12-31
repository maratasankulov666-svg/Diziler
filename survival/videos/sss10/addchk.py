# Проверка черновика: python3 addchk.py NN → если всё сходится, NN_*/.add становится add.txt (запись подхватит сама)
import sys,os,re,glob
A=sys.argv[1];d=glob.glob(A+'_*')[0];n=w=0;bad=0
def sent(x):
    x=re.sub(r'\.\.\.','…',x);return len(re.findall(r'[.!?…:]+["»”’]*(?=\s|$)',re.sub(r'^…\s*','',x).replace(' ?','?').replace(' !','!').replace(' :',':')))
for i,r in enumerate(open(d+'/.add'),1):
    r=r.rstrip('\n')
    if not r or r[0]=='#':continue
    m=re.match(r'([A-Z]):? (\[.*?\]) (.*)',r)
    if not m:print(i,'НЕ РАЗОБРАНА',r[:80]);bad=1;continue
    t=m[3].split(' | ')
    if len(t)!=7 or not all(x.strip() for x in t):print(i,'языков',len(t),r[:80]);bad=1;continue
    n+=1;w+=len(t[0].split());c=[sent(x) for x in t]
    if len(set(c))>1:print(i,c,t[0][:60])
    if not re.search('[а-яё]',t[1]):print(i,'RU?',t[1]);bad=1
print(d,'реплик',n,'слов EN',w)
if not bad and 'go' in sys.argv:
    s=re.sub(r'^([A-Z]) \[',r'\1: [',open(d+'/.add').read(),flags=re.M);open(d+'/.t','w').write(s);os.rename(d+'/.t',d+'/add.txt');os.remove(d+'/.add');print('готово: add.txt')
