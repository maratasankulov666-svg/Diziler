# голос серии: python3 voice.py <серия 2…14> → videos/<папка>/voice.wav и engine25/src/words_gs<N+7>.js. Расстановка — videos/<папка>/place.txt:
#   имя +пауза|=секунда [x темп] [v громкость] [k дубль] [w чей рот];  последняя строка: END +сек
import sys,json,glob,subprocess,re,soundfile as sf,numpy as np
from lines import EP,WHO
from lines2 import NEW
e=int(sys.argv[1]);n8=e+7;SR=48000;D=glob.glob(f'../videos/s{n8:02}_*')[0];who={x[0]:WHO[x[1]] for x in EP[e]['S']+[tuple(y) for y in NEW.get(e,[])]}
ov={}
t=0;out=np.zeros(SR*110);LN={};ENV={};WL={};END=0
for l in open(D+'/place.txt'):
    q=l.split('#')[0].split()
    if not q:continue
    n,at=q[:2];o={a[0]:a[1:] for a in q[2:]};t0=t+float(at) if at[0]=='+' else float(at[1:])
    if n=='END':END=round(t0,2);break
    k=o.get('k');k=k if k else ('0')
    src=f'cut/{e:02}_{n}_{k}.wav'
    f=glob.glob(src) or glob.glob(f'vo_flac/{e:02}_{n}_{k}.flac')
    a=subprocess.run(['ffmpeg','-v','error','-i',f[0],'-af',f'aresample={SR},atempo={o.get("x","1")}','-ac','1','-f','f32le','-'],capture_output=True,check=True).stdout;a=np.frombuffer(a,'f4').astype(float)
    i=np.where(np.abs(a)>.02*np.abs(a).max())[0];a=a[max(0,i[0]-300):i[-1]+1500];v=a[np.abs(a)>.02];a=a*(.11/np.sqrt((v**2).mean()))*float(o.get('v',1));e_=t0+len(a)/SR
    if t0<t+.03:print('НАЕЗД',n,round(t0,2),round(t,2))
    i=int(t0*SR);out[i:i+len(a)]+=a;LN[n]=[round(t0,3),round(e_,3)];t=max(t,e_);c=o.get('w',who[n]);WL[n]=c
    q=ENV.setdefault(c,[0]*2750);m=max(np.sqrt((a[j:j+1920]**2).mean()) for j in range(0,max(1,len(a)-1920),960))
    for f_ in range(int(t0*25),int(e_*25)+1):
        j=int((f_/25-t0)*SR);z=a[max(0,j-960):max(0,j+960)];q[f_]=max(q[f_],min(9,int(9.9*np.sqrt((z**2).mean())/m)) if len(z) else 0)
out=np.tanh(out[:int(END*SR)]*1.1)/1.1;sf.write(D+'/voice.wav',out,SR)
open(f'../../survival/engine25/src/words_gs{n8}.js','w').write(f'// пишет gosha_shorts/season1/voice.py {e}\nexport const LN='+json.dumps(LN)+',WL='+json.dumps(WL)+',W=[],ENV='+json.dumps({c:''.join(map(str,q[:int(END*25)+3])) for c,q in ENV.items()})+f',END={END};\n')
print(' '.join(f'{k}:{a}-{b}' for k,(a,b) in LN.items()),'END',END)
