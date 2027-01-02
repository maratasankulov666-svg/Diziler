# tzt.py NN — времена превью тизера (65% каждого плана)
import re,subprocess as sp,sys,glob
n=sys.argv[1];t=open(f'src/ep{n}_short.js').read();g=re.search(r'short\(\{[^}]*\},(\[\[.*?\]\]),\{',t)[1];g=eval(re.sub(r',\.',',0.',g));o=0;r=[]
for s in g:
    c=sp.run(['node','-e',f"import('{glob.glob(f'./src/ep{n}_{s[0]}.js')[0]}').then(m=>console.log(m.SHOTS.map(s=>s.a).join(' ')))"],capture_output=True,text=True).stdout.split();k=s[3] if len(s)>3 else 1
    b=[s[1]]+[float(x) for x in c if s[1]+.15<float(x)<s[2]-.15]+[s[2]]
    for a,e in zip(b,b[1:]):r.append(o+(a*.35+e*.65-s[1])/k)
    o+=(s[2]-s[1])/k
print(','.join(f'{x:.2f}' for x in r))
