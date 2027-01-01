# Дубляж любой серии sss10: python3 dubs.py <папка> <язык> <02_bully> <буква частей b> <../ep15_bully> [частей=10]
# пачки sss10 режутся сразу на предложения (cut.bounds), каждое встаёт на время английского предложения; темп 1.0–1.36
import sys,os,re,json,subprocess,numpy as np
X=os.path.dirname(os.path.abspath(__file__));E=X+'/../../engine25';OUT,l,D,PX,H=sys.argv[1:6];NP=int(sys.argv[6]) if len(sys.argv)>6 else 10;H=os.path.abspath(H);OUT=os.path.abspath(OUT);os.makedirs(OUT,exist_ok=True);sys.argv=['x','/tmp',l,'zz'];sys.path.insert(0,X);os.chdir(X)
import order,cut
SR=44100;L,C=order.order(D);V=f'{D}/voice/{l}';W=json.load(open(V+'/words.json'));G=json.load(open(D+'/packs.json'));CI=cut.CI[l]
wd=lambda t:len(re.sub(r"[^a-z0-9']",'',t.lower()))>0
def sent(s):
    o=[];c=[]
    for w in s.split():
        if c and not re.search(r'\w',w):c[-1]+=' '+w
        else:c.append(w)
        if re.search(r'[.!?…]["»”)]*$',c[-1]) and re.search(r'\w',''.join(c)):o.append(' '.join(c));c=[]
    if c:o.append(' '.join(c))
    return o
def pieces(i): # [(номер слова англ., перевод)]
    a,b=sent(L[i][2]),sent(L[i][CI])
    if len(a)==len(b):k=np.cumsum([0]+[sum(map(wd,x.split())) for x in a]);return[(int(k[n]),x) for n,x in enumerate(b)]
    return[(0,L[i][CI])]
PC={i:pieces(i) for g in G for i in g};SND={}
for j,g in enumerate(G):
    x=cut.pcm(f'{V}/{j:02d}.opus');T=[(i,q) for i in g for q in range(len(PC[i]))];B,_=cut.bounds([PC[i][q][1] for i,q in T],W[str(j)]['words'],x,l)
    for k,(i,q) in enumerate(T):
        y=x[int(B[k]*SR):int(B[k+1]*SR)]/32768;z=np.where(np.abs(y)>.012)[0]
        if len(z):y=y[max(0,z[0]-int(.03*SR)):z[-1]+int(.09*SR)]
        h=int(SR*.01);n=len(y)//h;en=np.sqrt((y[:n*h].reshape(n,h)**2).mean(1)) if n else np.zeros(0);keep=np.ones(n,bool);a=0 # паузы внутри > .3 с поджать
        while a<n:
            b=a
            while b<n and en[b]<.009:b+=1
            c=b-a-24-int(.25*max(0,b-a-24))
            if c>0 and a>0 and b<n:m=(a+b)//2;keep[m-c//2:m-c//2+c]=False
            a=max(b,a+1)
        SND[i,q]=y[:n*h].reshape(n,h)[keep].reshape(-1).astype('f4')
PL=[];off=0;late=[];fast=[];tot=0
for n in range(1,NP+1):
    p=f'{PX}{n}';t=open(E+f'/src/words_{p}.js').read();k0=t.index('[');WS,_=json.JSONDecoder().raw_decode(t[k0:]);END=float(re.search(r'END=([\d.]+)',t)[1]);LT=json.load(open(f'{H}/lines_{p}.json'));out=np.zeros(int(END*SR)+1,'f4');cur=0;k=0;Q=[]
    for z,(i,a,b) in enumerate(LT):
        c=sum(map(wd,L[i][2].split()))
        for q,(w0,s) in enumerate(PC[i]):Q.append([i,q,WS[k+w0][0],s])
        k+=c
    assert k==len(WS),(p,k,len(WS))
    for z,(i,q,at0,s) in enumerate(Q):
        y=SND[i,q];nx=Q[z+1][2]-.06 if z+1<len(Q) else END-.1;same=z+1<len(Q) and Q[z+1][0]==i;at=max(at0,cur+.05);d=len(y)/SR
        tp=float(np.clip(d/max(.3,nx+(.25 if same else 0)-at),1.0,1.36));tot+=1
        y=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-af',f'atempo={tp:.3f}','-f','f32le','-'],input=y.tobytes(),capture_output=True).stdout,'f4').copy()
        w=min(240,len(y)//4)
        if w:y[:w]*=np.linspace(0,1,w);y[-w:]*=np.linspace(1,0,w)
        j=int(at*SR);y=y[:len(out)-j];out[j:j+len(y)]+=y;cur=at+len(y)/SR;PL.append([i,q,round(off+at,3),round(off+cur,3),s])
        if at-at0>.6:late.append(f'{p}:{i}.{q}+{at-at0:.1f} {s[:24]}')
        if tp>1.27:fast.append(f'{p}:{i}.{q}×{tp:.2f}')
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-',f'{OUT}/{l}_{p}.wav'],input=out.tobytes(),check=True);off+=round(END*25)/25
json.dump(PL,open(f'{OUT}/{l}_pieces.json','w'),ensure_ascii=False);print(l,'кусков',tot,'опоздания >.6с:',len(late),late,'\nускорено >1.27:',len(fast),fast,'\nцеликом:',[i for i in PC if len(PC[i])==1 and len(sent(L[i][2]))>1])
