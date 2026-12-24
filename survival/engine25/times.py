# середины планов части: times.py p2 [доля]
import re,sys
n=sys.argv[1];f=[float(x) for x in (sys.argv[2] if len(sys.argv)>2 else '.6').split(',')];s=open(f'/home/user/Diziler/survival/engine25/src/ep09_{n}.js').read()
b=[float(x) for x in re.findall(r'^(?:s|RW|rp)\(([\d.]+),',s,re.M)];D=float(re.search(r'DUR=([\d.]+)',s)[1]);b.append(D);a=0;o=[]
for i,e in enumerate(b):
    for q in f:o.append((i+1,round(a+(e-a)*q,2)))
    a=e
r=sys.argv[3].split('-') if len(sys.argv)>3 else (1,999)
print(','.join(str(t) for i,t in o if int(r[0])<=i<=int(r[1])))
