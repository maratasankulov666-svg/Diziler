# перевод = те же реплики, куски между тегами через « / »; проверка числа кусков и длины относительно английского
import re,sys
def segs(l):
    out=[];tag=''
    for m in re.finditer(r'(\[[^\]]*\])|([^\[]+)',l):
        if m[1]:tag+=m[1]+' '
        elif m[2].strip():out.append((tag.strip(),m[2].strip()));tag=''
    return out,tag.strip()
EN=[l.strip() for l in open(__file__.replace('dub/check.py','voice_lines.txt')) if l.strip() and l[0]!='#']
def load(lang):
    T=[l.strip() for l in open(__file__.replace('check.py',lang+'.txt')) if l.strip()];r=[]
    for i,(e,x) in enumerate(zip(EN,T)):
        s,tail=segs(e);p=[q.strip() for q in x.split(' / ')]
        r.append((i,s,tail,p))
    return T,r
if __name__=='__main__':
    for lang in sys.argv[1:]:
        T,r=load(lang);print(lang,len(T),'из',len(EN))
        for i,s,_,p in r:
            if len(s)!=len(p):print('  !',i,len(s),len(p),'|',p[0][:50])
        a=sum(len(t) for _,s,_,_ in r for _,t in s);b=sum(len(q) for *_,p in r for q in p);print('  длина к английскому',round(b/a,2),'длинные:',[i for i,s,_,p in r if sum(map(len,p))>1.35*sum(len(t) for _,t in s)])
