# Порядок всей серии v2: python3 order.py NN → печать; order(d) → [(заголовок|None, номер реплики в script()+новые)]
# Дописанные позже сцены (## 7A …) стоят в add.txt в конце; куда они идут: INS[серия][код]=(номер главы, 'начало EN реплики, ПОСЛЕ которой' или None = в конец главы)
import re,sys,glob
INS={}
try:from order_ins import INS
except ImportError:pass
rx=re.compile(r'([A-Z]): (\[.*?\]) (.*)')
def order(d):
    old=[rx.match(r) for r in open(d+'/script.txt') if rx.match(r)];more=[r.rstrip('\n').split(' | ') for r in open(d+'/more.txt') if r.strip()]
    L=[(m[1],m[2],*m[3].split(' | '),*more[i]) for i,m in enumerate(old)];S=[]
    for r in open(d+'/add.txt'):
        r=r.rstrip('\n')
        if r.startswith('## '):
            m=re.match(r'## (\w+) (.*?)(?: \| .*)?$',r);S.append([m[1],m[2],[]])
        elif r.startswith('='):
            for p in r[1:].replace(',',' ').split():
                a,_,b=p.partition('-');S[-1][2]+=range(int(a),int(b or a)+1)
        elif rx.match(r):
            m=rx.match(r);S[-1][2].append(len(L));L.append((m[1],m[2],*m[3].split(' | ')))
    main=[s for s in S if s[0].isdigit()];ins=INS.get(d[:2],{})
    for c,_,x in S:
        if c.isdigit():continue
        ch,an=ins[c];s=next(q for q in main if q[0]==str(ch))[2]
        if an is None:s+=x
        else:
            k=[i for i,j in enumerate(s) if L[j][2].startswith(an)];assert len(k)==1,(d,c,an,len(k));s[k[0]+1:k[0]+1]=x
    return L,main
if __name__=='__main__':
    d=glob.glob(sys.argv[1]+'_*')[0]
    for c,t,x in order(d)[1]:
        print('##',c,t)
        for j in x:l=order(d)[0][j];print(j,l[0],l[2])
