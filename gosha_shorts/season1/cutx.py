# новые реплики vo/x_<кто>_<n>_<k>.wav → cut/<серия>_<имя>_<k>.wav (тот же способ, что cut.py)
import json,sys,os,types
src=open('cut.py').read().split('for e in eps:')[0].replace("eps=[int(x) for x in sys.argv[2:]] or list(EP)","eps=[]")
exec(src)
for who,i,L0 in json.load(open('vo/x_index.json')):
    f=f'vo/x_{who}_{i}_{k}.wav'
    if not os.path.exists(f):print('нет',f);continue
    if all(os.path.exists(f'cut/{e:02}_{n}_{k}.wav') for e,n,*_ in L0):continue
    L=[(f'{e:02}_{n}',q,x,t) for e,n,q,x,t in L0]
    body=open('cut.py').read().split("L=[x for x in EP[e]['S'] if x[1]==who];")[1]
    body=body.replace("cut/{e:02}_{name}_{k}.wav","cut/{name}_{k}.wav");e=0
    lines=body.split('\n');out=[lines[0]]+[l[8:] for l in lines[1:]]
    exec('\n'.join(out))
