# голос → voice.wav, времена склеек и реплик → engine25/src/words_gs7.js. Анимация написана в «времени образца» REF, склейки растянуты до DUR под реальную длину реплик.
import json,subprocess,soundfile as sf,numpy as np
from script import S,WHO
SR=48000;REF=[4.16,5.76,8.5,9.62,11.16,12.46,15.16,16.34,18.02,20.72,23.17]
DUR=[1.6,2.74,1.24,1.54,1.48,2.7,1.32,1.68,3.1,2.45];CUT=[0.] # планы d…m, как в образце
for d in DUR:CUT.append(round(CUT[-1]+d,3))
# g6: «джипиТИ» с ударением на последний слог (дубль nC_1), пощёчина на 1,66 с, потом «Блин, пиши!» (хвост g6_0)
TK={'g6':('nC',1),'g7':('blin',0),'y1':('gasp',1),'y2':('gasp',0),'fr':('fear',1),'k1':('cry3',1),'k2':('cry3',1)};SP={'g3':1.16,'g4':1.1,'g5':1.1,'g6':1.15}
AT={'g2':(0,.2),'c1':(1,.6),'g3':(2,.03),'y1':(3,.85),'g4':(4,.03),'y2':(5,.6),'fr':(5,1.25),'g5':(6,.03),'k1':(7,.05),'g6':(8,.04),'g7':(8,1.85),'k2':(9,.03)}
MAXL={'fr':1.4,'k1':1.6,'k2':2.35};who={x[0]:x[1] for x in S};N=int(CUT[-1]*SR);out=np.zeros(N+SR*4);LN={};WL={};ENV={}
for n,(sh,o) in AT.items():
    sil='silenceremove=start_periods=1:start_threshold=-38dB,areverse,silenceremove=start_periods=1:start_threshold=-38dB,areverse'
    a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','vo/%s_%d.wav'%TK.get(n,(n,0)),'-af',f'{sil},aresample={SR},atempo={SP.get(n,1.0)}','-ac','1','-f','f32le','-'],capture_output=True,check=True).stdout,'f4').astype(float)
    if n=='k1':a=a[int(1.95*SR):] # вторая половина плача, начало идёт в k2
    if n in MAXL and len(a)>MAXL[n]*SR:a=a[:int(MAXL[n]*SR)];k=int(.12*SR);a[-k:]*=np.linspace(1,0,k)
    v=a[np.abs(a)>.02];g={'g2':.12,'c1':.1,'y1':.12,'y2':.12,'fr':.08,'k1':.11,'k2':.13}.get(n,.16);a=np.tanh(a*(g/np.sqrt((v**2).mean()))*1.2)/1.2
    t0=CUT[sh]+o;e=t0+len(a)/SR;end=CUT[sh+1]
    print(n,round(t0,2),round(e,2),'склейка',end,'ВЫЛЕЗ' if e>end+.02 and n!='c1' else '');i=int(t0*SR);out[i:i+len(a)]+=a;c='G' if n=='g7' else WHO[who[TK.get(n,(n,))[0]]];LN[n]=[round(t0,3),round(e,3)];WL[n]=c
    q=ENV.setdefault(c,[0]*(int(CUT[-1]*25)+30));m=max(np.sqrt((a[k0:k0+1920]**2).mean()) for k0 in range(0,max(1,len(a)-1920),960))
    for f_ in range(int(t0*25),int(e*25)+1):
        k0=int((f_/25-t0)*SR);z=a[max(0,k0-960):max(0,k0+960)];q[f_]=max(q[f_],min(9,int(9.9*np.sqrt((z**2).mean())/m)) if len(z) else 0)
sf.write('voice.wav',out[:N],SR)
open('../../../survival/engine25/src/words_gs7.js','w').write('// пишет gosha_shorts/videos/s07_chatgpt/align.py: реплики, громкость 25/с, склейки (CUT настоящие, REF времена образца)\nexport const LN='+json.dumps(LN)+',WL='+json.dumps(WL)+',W=[],ENV='+json.dumps({c:''.join(map(str,q)) for c,q in ENV.items()})+f',CUT={CUT},REF={REF},END={CUT[-1]};\n');print(CUT)
