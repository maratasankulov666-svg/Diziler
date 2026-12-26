# голос → voice.wav (48 кГц моно), времена → survival/engine25/src/words_gs2.js. python3 align.py
import json,subprocess,soundfile as sf,numpy as np
from faster_whisper import WhisperModel
import librosa
from script import S,WHO
SR=48000;TK={}                           # выбранный дубль, иначе 0
# имя, пауза до | '=имя' одновременно с репликой, темп, сдвиг тона в полутонах («бас» ряженых)
P=[('n1',1.05,1.15,0),('m0',.35,1.0,0),('m1',1.0,1.1,0),('g1',.22,1.0,0),('m2',.25,1.0,0),
 ('m3',3.3,1.0,0),('g2',.4,1.35,-5),('m4',.5,1.12,0),('n2',.75,1.12,0),('n3',.35,1.0,0),('n4',.4,1.08,0),('p1',.35,1.0,0),
 ('m5',1.9,1.15,0),('z1',2.35,1.05,-5),('b1',1.05,1.05,-3),('d1',1.05,1.1,0),('p2',2.45,1.0,0),
 ('m6',4.2,1.0,-4),('p3',.95,1.05,0),('t1',1.75,1.1,0),('g3',.5,1.05,0),('m7','=g3',1.0,0),('p4','=g3',1.12,0),('b2','=g3',1.2,0),
 ('m8',1.05,1.1,0),('p5','=m8',1.15,0),('b3','=m8',1.3,0)]
who={x[0]:x[1] for x in S};asr=WhisperModel('small',device='cpu',compute_type='int8',cpu_threads=3)
t=0;out=np.zeros(SR*70);LN={};W=[];ENV={};WL={}
for n,gap,k,st in P:
    r=2**(st/12);f=f'vo/{n}_{TK.get(n,0)}.wav'
    sil='silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse'
    subprocess.run(['ffmpeg','-v','error','-y','-i',f,'-af',f'{sil},aresample={SR},asetrate={int(SR*r)},aresample={SR},atempo={k/r:.4f}','-ar',str(SR),'-ac','1','/tmp/_b.wav'],check=True)
    a,_=sf.read('/tmp/_b.wav');v=a[np.abs(a)>.02];ch=isinstance(gap,str);a=a*((.07 if ch else .11)/np.sqrt((v**2).mean()))
    t0=LN[gap[1:]][0]+.02*(1+len(LN)%3) if ch else t+gap;i=int(t0*SR);out[i:i+len(a)]+=a;e=t0+len(a)/SR;LN[n]=[round(t0,3),round(e,3)];t=max(t,e);c=WHO[who[n]];WL[n]=c
    if n in('n1','m1','n4','m5'):
        for s in asr.transcribe(librosa.resample(a,orig_sr=SR,target_sr=16000),language='ru',word_timestamps=True)[0]:
            for x in s.words:W.append([round(t0+x.start,2),round(min(e,t0+x.end),2),x.word.strip(),c,n])
    q=ENV.setdefault(c,[0]*2000);m=max(np.sqrt((a[k0:k0+1920]**2).mean()) for k0 in range(0,max(1,len(a)-1920),960))
    for f_ in range(int(t0*25),int(e*25)+1):
        k0=int((f_/25-t0)*SR);z=a[max(0,k0-960):max(0,k0+960)];q[f_]=max(q[f_],min(9,int(9.9*np.sqrt((z**2).mean())/m)) if len(z) else 0)
END=round(t+.5,2);out=out[:int(END*SR)];out=np.tanh(out*1.1)/1.1;sf.write('voice.wav',out,SR)
open('../../../survival/engine25/src/words_gs2.js','w').write('// пишет gosha_shorts/videos/s02_gosti/align.py: реплики [начало, конец]; WL — чья реплика; слова; ENV громкость 25/с\nexport const LN='+json.dumps(LN)+',WL='+json.dumps(WL)+',W='+json.dumps(W,ensure_ascii=False)+',ENV='+json.dumps({c:''.join(map(str,q[:int(END*25)+3])) for c,q in ENV.items()})+f',END={END};\n')
print(LN,END);print([w[:3] for w in W])
