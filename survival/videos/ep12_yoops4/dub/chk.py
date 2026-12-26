# python3 chk.py ru es … — строки, число фраз как в английском, длина
import re,sys
def sent(s):
    o=[];c=[]
    for w in s.split():
        if c and not re.search(r'\w',w):c[-1]+=' '+w
        else:c.append(w)
        if re.search(r'[.!?]["»)]*$',c[-1]) and re.search(r'\w',''.join(c)):o.append(' '.join(c));c=[]
    if c:o.append(' '.join(c))
    return o
EN=[re.sub(r'^\[.*?\] ','',l.rstrip('\n')) for l in open('../voice_lines.txt')]
for l in sys.argv[1:]:
    T=open(l+'.txt').read().rstrip('\n').split('\n');print(l,len(T),'длина/EN',round(sum(map(len,T))/sum(map(len,EN)),2))
    for i,(e,t) in enumerate(zip(EN,T)):
        a,b=len(sent(e)),len(sent(t))
        if a!=b or len(t)>1.35*len(e)+8:print(i,f'{a}/{b}',f'{len(t)/len(e):.2f}',t)
