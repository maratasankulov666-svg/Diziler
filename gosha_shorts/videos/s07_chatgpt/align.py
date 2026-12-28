# голос → voice.wav, времена склеек и реплик → engine25/src/words_gs7.js. Анимация написана в «времени образца» REF, склейки растянуты до DUR под реальную длину реплик.
import json,subprocess,soundfile as sf,numpy as np
from script import S,WHO
SR=48000;REF=[0,.2,2.92,4.16,5.76,8.5,9.62,11.16,12.46,15.16,16.34,18.02,20.72,23.6]
DUR=[.2,3.2,1.75,1.8,2.6,1.42,1.45,1.55,2.5,1.45,1.6,3.5,3.2];CUT=[0.]
for d in DUR:CUT.append(round(CUT[-1]+d,3))
TK={'g1':1,'g6':0};SP={'g1':1.1,'g6':1.1};AT={'g1':(1,.04),'w1':(2,.03),'g2':(3,.1),'c1':(4,.6),'g3':(5,.04),'g4':(7,.03),'g5':(9,.04),'g6':(11,.04),'w2':(12,.03)}
MAXL={'w1':1.7,'w2':1.75};who={x[0]:x[1] for x in S};N=int(CUT[-1]*SR);out=np.zeros(N+SR*4);LN={};WL={};ENV={}
for n,(sh,o) in AT.items():
    sil='silenceremove=start_periods=1:start_threshold=-38dB,areverse,silenceremove=start_periods=1:start_threshold=-38dB,areverse'
    a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'vo/{n}_{TK.get(n,0)}.wav','-af',f'{sil},aresample={SR},atempo={SP.get(n,1.0)}','-ac','1','-f','f32le','-'],capture_output=True,check=True).stdout,'f4').astype(float)
    if n in MAXL and len(a)>MAXL[n]*SR:a=a[:int(MAXL[n]*SR)];k=int(.12*SR);a[-k:]*=np.linspace(1,0,k)
    v=a[np.abs(a)>.02];g={'g2':.1,'c1':.1,'w1':.12,'w2':.13}.get(n,.16);a=np.tanh(a*(g/np.sqrt((v**2).mean()))*1.2)/1.2
    t0=CUT[sh]+o;e=t0+len(a)/SR;end=CUT[sh+1]
    print(n,round(t0,2),round(e,2),'склейка',end,'ВЫЛЕЗ' if e>end+.02 and n!='c1' else '');i=int(t0*SR);out[i:i+len(a)]+=a;c=WHO[who[n]];LN[n]=[round(t0,3),round(e,3)];WL[n]=c
    q=ENV.setdefault(c,[0]*(int(CUT[-1]*25)+30));m=max(np.sqrt((a[k0:k0+1920]**2).mean()) for k0 in range(0,max(1,len(a)-1920),960))
    for f_ in range(int(t0*25),int(e*25)+1):
        k0=int((f_/25-t0)*SR);z=a[max(0,k0-960):max(0,k0+960)];q[f_]=max(q[f_],min(9,int(9.9*np.sqrt((z**2).mean())/m)) if len(z) else 0)
sf.write('voice.wav',out[:N],SR)
open('../../../survival/engine25/src/words_gs7.js','w').write('// пишет gosha_shorts/videos/s07_chatgpt/align.py: реплики, громкость 25/с, склейки (CUT настоящие, REF времена образца)\nexport const LN='+json.dumps(LN)+',WL='+json.dumps(WL)+',W=[],ENV='+json.dumps({c:''.join(map(str,q)) for c,q in ENV.items()})+f',CUT={CUT},REF={REF},END={CUT[-1]};\n');print(CUT)
