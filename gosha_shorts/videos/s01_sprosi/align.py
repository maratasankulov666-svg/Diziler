# голос → voice.wav (48 кГц моно), времена → survival/engine25/src/words_gs1.js. python3 align.py [последняя реплика]
import sys,json,re,subprocess,librosa,soundfile as sf,numpy as np
from faster_whisper import WhisperModel
from script import S
SR=48000;TK={n:'A' for n in('p1','p2','p3','p4','p5')}|{'a1':'B'}                                  # выбранный дубль, иначе 0
P=[('n1',1.05,1.12),('g1',.42,1.05),('m1',.12,1.0),('g2',.72,1.08),('p1',.14,1.0),('g3',.2,1.0),('p2',.36,1.0),   # имя, пауза до (или '@сек' от начала прошлой реплики), темп
 ('m2',1.0,1.1),('p3','@1.06',1.12),('m3','@1.0',1.2),('p4','@.95',1.2),('n2',.95,1.1),('g4',.95,1.0),('m4',1.35,1.0),('p5',None,1.0),
 ('b1',.8,1.18),('g5',.12,1.08),('b2',.12,1.0),('b3',1.25,1.12),('d1',.5,1.25),('d2',.0,3.2),('d3',.45,1.0),('n3',1.0,1.05),('m5',.75,1.12),('s1',2.2,1.0),('a1',1.3,1.0)]
last=sys.argv[1] if len(sys.argv)>1 else P[-1][0]
who={x[0]:(x[1],x[2]) for x in S};asr=WhisperModel('small',device='cpu',compute_type='int8',cpu_threads=3)
t=0;out=np.zeros(SR*70);LN={};W=[];ENV={}
for n,gap,k in P:
    f=f'vo/{n}_{TK.get(n,0)}.wav';subprocess.run(['ffmpeg','-v','error','-y','-i',f,'-af',f'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,atempo={k}','-ar',str(SR),'-ac','1','/tmp/_a.wav'],check=True)
    a,_=sf.read('/tmp/_a.wav');v=a[np.abs(a)>.02];a=a*(.11/np.sqrt((v**2).mean()));t0=t+gap if isinstance(gap,float) else list(LN.values())[-1][0]+float(gap[1:]) if gap else LN['m4'][0]+.03
    i=int(t0*SR);out[i:i+len(a)]+=a;e=t0+len(a)/SR;LN[n]=[round(t0,3),round(e,3)];t=max(t,e)
    w=[x for s in asr.transcribe(librosa.resample(a,orig_sr=SR,target_sr=16000),language='ru',word_timestamps=True)[0] for x in s.words]
    for x in w:W.append([round(t0+x.start,2),round(min(e,t0+x.end),2),x.word.strip(),who[n][0][0].upper() if n[0]!='a' else 'A',n])
    c=who[n][0][0].upper() if n[0]!='a' else 'A';q=ENV.setdefault(c,[0]*2000);m=max(np.sqrt((a[k0:k0+1920]**2).mean()) for k0 in range(0,max(1,len(a)-1920),960))
    for f_ in range(int(t0*25),int(e*25)+1):
        k0=int((f_/25-t0)*SR);z=a[max(0,k0-960):max(0,k0+960)];q[f_]=max(q[f_],min(9,int(9.9*np.sqrt((z**2).mean())/m)) if len(z) else 0)
    if n==last:break
END=round(t+(1.15 if last=='p4' else .32 if last!='a1' else .95),2);out=out[:int(END*SR)];out=np.tanh(out*1.1)/1.1;sf.write('voice.wav',out,SR)
open('../../../survival/engine25/src/words_gs1.js','w').write('// пишет gosha_shorts/videos/s01_sprosi/align.py: реплики [начало, конец]; слова [от, до, слово, кто, реплика]\nexport const LN='+json.dumps(LN)+',W='+json.dumps(W,ensure_ascii=False)+',ENV='+json.dumps({c:''.join(map(str,q[:int(END*25)+3])) for c,q in ENV.items()})+f',END={END};\n')
print(LN,END);print([w[:3] for w in W if w[4] in('n1','p2')])
