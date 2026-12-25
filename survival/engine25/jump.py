# скачки внутри плана: python jump.py q1 — кадры, где разница с соседями резко больше обычной (не на склейке)
import sys,json,subprocess,numpy as np
p=sys.argv[1];S='/tmp/claude-0/s/196603641695/scratchpad/e/';d=f'{S}f_{p}'
x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-framerate','25','-i',d+'/%05d.jpg','-vf','scale=160:90,format=gray','-f','rawvideo','-'],capture_output=True).stdout,np.uint8).reshape(-1,90,160).astype(np.float32)
D=np.abs(x[1:]-x[:-1]).mean((1,2));ev=json.load(open(f'/home/user/Diziler/survival/engine25/audio/ev_{p}.json'));out=[]
for e in ev:
    a,b=int(np.ceil(e['a']*25))+1,int(np.ceil(e['b']*25))-2
    s=D[a:b]
    if len(s)<6:continue
    for i in range(1,len(s)-1):
        n=np.median(s[max(0,i-5):i+6]);nb=max(s[i-1],s[i+1])
        if s[i]>4 and s[i]>3.2*n and s[i]>2*min(s[i-1],s[i+1]):out.append((a+i+1,round(float(s[i]),1),e['i'],e['ph']))
print(p,len(x),'кадров');[print(*o) for o in out]
