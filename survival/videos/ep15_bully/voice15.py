# Голос серии 15 («хулиган»): python3 voice15.py [b1 b2 …] — реплики из sss10/02_bully/voice/en в порядке v2 → engine25/src/words_bN.js + audio/bN_vo.wav
# Слова распознавания сопоставляются со словами сценария; паузы внутри реплики > .3 с поджимаются; темп TP; пауза после реплики i — pauses.json
import sys,os,re,json,subprocess,difflib,numpy as np
H=os.path.dirname(os.path.abspath(__file__));X=H+'/../sss10';E=H+'/../../engine25';sys.argv,ONLY=['x','/tmp','en','zz'],sys.argv[1:];sys.path.insert(0,X);os.chdir(X)
import order,cut
SR=44100;TP=1.0;D='02_bully';L,C=order.order(D);PA=json.load(open(H+'/pauses.json'));V=D+'/voice/en';W=json.load(open(V+'/words.json'));G=json.load(open(D+'/packs.json'))
PARTS=dict(b1=(1,2),b2=(3,4),b3=(5,6),b4=(7,7),b5=(8,9),b6=(10,12),b7=(13,13),b8=(14,15),b9=(16,17),b10=(18,19));at={}
for j,g in enumerate(G):
    x=cut.pcm(f'{V}/{j:02d}.opus');B,_=cut.bounds([L[i][2] for i in g],W[str(j)]['words'],x,'en')
    for k,i in enumerate(g):at[i]=(x,B[k],B[k+1],[w for w in W[str(j)]['words'] if B[k]-.08<=(w[0]+w[1])/2<=B[k+1]+.08])
FIX={144:(24,13.86,14.58)} # распознавание не слышит «Phoo»
for i,(j,a,b) in FIX.items():x=cut.pcm(f'{V}/{j:02d}.opus');at[i]=(x,a,b,[]);at[i-1]=(x,at[i-1][1],a-.01,at[i-1][3]);at[i+1]=(x,b,*at[i+1][2:])
nm=lambda s:re.sub(r"[^a-z0-9']",'',s.lower());tot=0
def line(i):
    x,a,b,ws=at[i];y=x[int(a*SR):int(b*SR)]/32768;TH=.012
    while not (np.abs(y)>TH).any():TH/=2;print('тихо',i,L[i][2],round(b-a,2),TH,ws,float(np.abs(y).max(initial=0)))
    lo=np.where(np.abs(y)>TH)[0];o=max(0,lo[0]-int(.03*SR));y=y[o:lo[-1]+int(.09*SR)];a+=o/SR;d=len(y)/SR
    T=[t for t in L[i][2].split()];M=[];pre=''
    for t in T:
        if not nm(t):pre+=t;continue
        M.append(pre+t);pre=''
    S=[nm(t) for t in M];A=[nm(w[2]) for w in ws];tm=[None]*len(M)
    for p,q,n in difflib.SequenceMatcher(None,S,A,autojunk=False).get_matching_blocks():
        for k in range(n):tm[p+k]=[ws[q+k][0]-a,ws[q+k][1]-a]
    k=0
    while k<len(M):# несовпавшие — поровну между соседями
        if tm[k]:k+=1;continue
        e=k
        while e<len(M) and not tm[e]:e+=1
        s0=tm[k-1][1] if k else 0;s1=tm[e][0] if e<len(M) else d;st=(s1-s0)/(e-k)
        for z in range(k,e):tm[z]=[s0+(z-k)*st,s0+(z-k+1)*st-.01]
        k=e
    h=int(SR*.01);n=len(y)//h;en=np.sqrt((y[:n*h].reshape(n,h)**2).mean(1));q=en<.009;keep=np.ones(n,bool);k=0
    while k<n:
        if q[k]:
            j=k
            while j<n and q[j]:j+=1
            g=j-k;w=30+int(.4*max(0,g-30));c=g-w
            if c>0 and k>0 and j<n:m=(k+j)//2;keep[m-c//2:m-c//2+c]=False
            k=j
        else:k+=1
    mp=np.concatenate([[0],np.cumsum(keep)])*.01;z=y[:n*h].reshape(n,h)[keep].reshape(-1);f=lambda v:float(mp[min(n,max(0,int(v*100)))])/TP
    z=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-af',f'atempo={TP}','-f','f32le','-'],input=z.astype('f4').tobytes(),capture_output=True,check=True).stdout,'f4').copy();r=min(400,len(z));z[-r:]*=np.linspace(1,0,r)
    return z,[[f(u),f(v)] for u,v in tm],M
for p,(c0,c1) in PARTS.items():
    if ONLY and p not in ONLY:continue
    T=.15;out=[np.zeros(int(.15*SR),'f4')];R=[];LT=[]
    for n,_,ix in C:
        if not c0<=int(n)<=c1:continue
        for i in ix:
            z,tm,M=line(i);d=len(z)/SR;R+=[[round(T+u,2),round(T+max(v,u+.05),2),w,L[i][0]] for (u,v),w in zip(tm,M)];LT.append([i,round(T,3),round(T+d,3)])
            q=int(PA.get(str(i),1.0 if i==ix[-1] else .42)*SR);out+=[z,np.zeros(q,'f4')];T+=d+q/SR
    for k in range(1,len(R)):R[k][0]=max(R[k][0],R[k-1][0]+.02)
    v=np.concatenate(out);subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-',f'{E}/audio/{p}_vo.wav'],input=v.tobytes(),check=True)
    open(f'{E}/src/words_{p}.js','w').write('export const W='+json.dumps(R)+f';export const END={T:.2f};\n');json.dump(LT,open(f'{H}/lines_{p}.json','w'));tot+=T;print(p,round(T,1),len(R))
print('всего',round(tot/60,2),'мин')
