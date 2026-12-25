# ЧЕРНОВОЙ голос и тайминг: локальный Kokoro (Fish занят другими сессиями). Потом заменяется настоящим голосом №3.
import json,subprocess,sys,numpy as np
from kokoro_onnx import Kokoro
from faster_whisper import WhisperModel
KD=sys.argv[1];E='/home/user/Diziler/survival/engine25/';SR=44100
k=Kokoro(KD+'/kokoro-v1.0.int8.onnx',KD+'/voices-v1.0.bin')
# [кто, текст, пауза после, скорость]
L=[('N','What if you fell...',.25,1.0),('N','Up?',.8,.85),('N','And your mom told you... everyone does?',1.85,1.0),('N',"You're one second old.",.5,.95),('N','The doctor drops you.',1.05,.95),('N','Up!',1.6,.85),
('N','Everyone screams!',1.0,1.05),('N',"Only two people aren't surprised.",.5,.95),('N','Your mom.',.95,.95),('N','And the man in the corner...',.35,.95),('N','in iron boots.',.95,.9),('M',"He's got his father's feet.",1.15,.95),
('N',"In fourteen years, you'll take your boots off, under the open sky.",.35,1.0),('N','On purpose.',.75,.95),('N',"And you'll ask your mom...",.45,.95),('N','to let go.',1.4,.85),('N','But right now, somebody needs a ladder!',1.1,1.05)]
import re;T=.15;out=[np.zeros(int(T*SR),'f4')];WS=[]
wm=WhisperModel('tiny.en',device='cpu',compute_type='int8',cpu_threads=4)if len(sys.argv)>2 else None
for w,t,p,s in L:
    x,sr=k.create(t,voice='am_puck' if w=='N' else 'af_sarah',speed=s,lang='en-us');loud=np.where(np.abs(x)>.02)[0];x=x[max(0,loud[0]-800):loud[-1]+1800]
    q=np.interp(np.arange(int(len(x)*SR/sr))/SR,np.arange(len(x))/sr,x).astype('f4');d=len(q)/SR;ws=t.split();tm=None
    # границы слов — по длине, с весом пауз; точную привязку даст настоящий голос
    n=np.cumsum([0]+[len(re.sub(r'\W','',a))+1.2+(2.5 if '...' in a or ',' in a else 0) for a in ws]);n=n/n[-1]*d
    WS+=[[round(T+n[i],2),round(T+n[i+1]-.03,2),a,w] for i,a in enumerate(ws)]
    out+=[q,np.zeros(int(p*SR),'f4')];T+=d+int(p*SR)/SR
v=np.concatenate(out);subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-',E+'audio/h1_vo.wav'],input=v.astype('f4').tobytes())
open(E+'src/words_h1.js','w').write('export const W='+json.dumps(WS)+f';export const END={T:.2f};\n');print(round(T,2),' '.join(f'{w[0]}|{w[2]}' for w in WS))
