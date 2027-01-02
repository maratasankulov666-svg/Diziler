# tzi.py <папка dub> <буква> часть:от-до … — фразы дубляжа со временем внутри части и границы планов (для выбора отрезков тизера)
import json,sys,re,subprocess as sp
D,x=sys.argv[1:3];P=json.load(open(D+'/it_pieces.json'));E={};o=0
for n in range(1,15):
    try:e=float(re.search(r'END=([\d.]+)',open(f'src/words_{x}{n}.js').read())[1])
    except FileNotFoundError:break
    E[n]=(o,round(e*25)/25);o+=E[n][1]
ep=__import__('glob').glob(f'src/ep*_{x}1.js')[0][6:-4]
for a in sys.argv[3:]:
    n,r=a.split(':');n=int(n);u,v=map(float,r.split('-'));print(f'== {x}{n} начало {E[n][0]:.2f}')
    for p in P:
        t=p[2]-E[n][0]
        if u<=t<v and t<E[n][1]:print(f'{t:.2f}–{p[3]-E[n][0]:.2f} {p[4][:90]}')
    c=sp.run(['node','-e',f"import('./src/ep{ep}{n}.js').then(m=>console.log(m.SHOTS.map(s=>s.a.toFixed(2)).filter(t=>t>={u}&&t<{v}).join(' ')))"],capture_output=True,text=True);print('планы',c.stdout.strip() or c.stderr[-300:])
