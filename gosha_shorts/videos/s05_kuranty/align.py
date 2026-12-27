# голос → voice.wav (48 кГц моно), времена → survival/engine25/src/words_gs5.js. python3 align.py. Начала реплик заданы от ударов курантов: S(n)=.3+4*(n-1)
import json,subprocess,soundfile as sf,numpy as np
from faster_whisper import WhisperModel
import librosa
from script import S,WHO
SR=48000;TK={'g7':1}                     # выбранный дубль, иначе 0
P=[('p1',.9,1.12),('b1',4.55,1.1),('g1',8.75,1.05),('m1',10.15,1.05),('g2',12.6,1.05),('g3',14.45,1.0),('g4',24.75,1.05),('g5',27.15,1.0),('g6',31.95,1.12),('g7',36.85,1.05),('d1',45.75,1.05),('m2',47.15,1.08),('g8',49.2,1.05),('p2',52.95,1.05)]
who={x[0]:x[1] for x in S};asr=WhisperModel('small',device='cpu',compute_type='int8',cpu_threads=3)
t=0;out=np.zeros(SR*70);LN={};W=[];ENV={};WL={}
for n,t0,k in P:
    f=f'vo/{n}_{TK.get(n,0)}.wav'
    sil='silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse'
    subprocess.run(['ffmpeg','-v','error','-y','-i',f,'-af',f'{sil},aresample={SR},atempo={k:.4f}','-ar',str(SR),'-ac','1','/tmp/_b.wav'],check=True)
    a,_=sf.read('/tmp/_b.wav');v=a[np.abs(a)>.02];a=a*(.11/np.sqrt((v**2).mean()))
    if t0<t+.05:print('НАЕЗД',n,t0,t)
    i=int(t0*SR);out[i:i+len(a)]+=a;e=t0+len(a)/SR;LN[n]=[round(t0,3),round(e,3)];t=e;c=WHO[who[n]];WL[n]=c
    for s in asr.transcribe(librosa.resample(a,orig_sr=SR,target_sr=16000),language='ru',word_timestamps=True)[0]:
        for x in s.words:W.append([round(t0+x.start,2),round(min(e,t0+x.end),2),x.word.strip(),c,n])
    q=ENV.setdefault(c,[0]*2000);m=max(np.sqrt((a[k0:k0+1920]**2).mean()) for k0 in range(0,max(1,len(a)-1920),960))
    for f_ in range(int(t0*25),int(e*25)+1):
        k0=int((f_/25-t0)*SR);z=a[max(0,k0-960):max(0,k0+960)];q[f_]=max(q[f_],min(9,int(9.9*np.sqrt((z**2).mean())/m)) if len(z) else 0)
END=54.88;out=out[:int(END*SR)];out=np.tanh(out*1.1)/1.1;sf.write('voice.wav',out,SR)
open('../../../survival/engine25/src/words_gs5.js','w').write('// пишет gosha_shorts/videos/s05_kuranty/align.py: реплики [начало, конец]; WL — чья реплика; слова; ENV громкость 25/с\nexport const LN='+json.dumps(LN)+',WL='+json.dumps(WL)+',W='+json.dumps(W,ensure_ascii=False)+',ENV='+json.dumps({c:''.join(map(str,q[:int(END*25)+3])) for c,q in ENV.items()})+f',END={END};\n')
print(LN,END);print([w[:3] for w in W])
