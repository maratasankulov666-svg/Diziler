# голос → voice.wav, времена → survival/engine25/src/words_gs8.js. python3 align.py. Дубли лежат в vo_flac/<имя>_<дубль>.flac
import json,re,subprocess,soundfile as sf,numpy as np
SR=48000;TK={}
P=[('m1',.3,1.0),('g1',4.35,1.0),('g2',21.75,1.0),('g3',25.35,1.0),('m2',28.72,1.0),('g4',30.95,1.03),('d1',35.0,1.0),('g5',36.75,1.06),('m3',40.05,1.0),('d2',44.55,1.0)]
WHO={'m':'M','g':'G','d':'D'};END=47.0
t=0;out=np.zeros(SR*70);LN={};ENV={};WL={}
for n,t0,k in P:
    a=subprocess.run(['ffmpeg','-v','error','-i',f'vo_flac/{n}_{TK.get(n,0)}.flac','-af',f'aresample={SR},atempo={k}','-ac','1','-f','f32le','-'],capture_output=True,check=True).stdout;a=np.frombuffer(a,'f4').astype(float)
    q=np.where(np.abs(a)>.02*np.abs(a).max())[0];a=a[max(0,q[0]-300):q[-1]+1500];v=a[np.abs(a)>.02];a=a*(.11/np.sqrt((v**2).mean()))*{'g1':.6,'g2':.75,'g3':.72,'m2':1.25,'d2':.85}.get(n,1);e=t0+len(a)/SR
    if t0<t+.05:print('НАЕЗД',n,t0,t)
    i=int(t0*SR);out[i:i+len(a)]+=a;LN[n]=[round(t0,3),round(e,3)];t=e;c=WHO[n[0]];WL[n]=c
    q=ENV.setdefault(c,[0]*1500);m=max(np.sqrt((a[k0:k0+1920]**2).mean()) for k0 in range(0,max(1,len(a)-1920),960))
    for f_ in range(int(t0*25),int(e*25)+1):
        k0=int((f_/25-t0)*SR);z=a[max(0,k0-960):max(0,k0+960)];q[f_]=max(q[f_],min(9,int(9.9*np.sqrt((z**2).mean())/m)) if len(z) else 0)
out=np.tanh(out[:int(END*SR)]*1.1)/1.1;sf.write('voice.wav',out,SR)
open('../../../survival/engine25/src/words_gs8.js','w').write('// пишет gosha_shorts/videos/s08_pauza/align.py: реплики [начало, конец]; WL — чья; ENV громкость 25/с\nexport const LN='+json.dumps(LN)+',WL='+json.dumps(WL)+',W=[],ENV='+json.dumps({c:''.join(map(str,q[:int(END*25)+3])) for c,q in ENV.items()})+f',END={END};\n')
print(LN)
