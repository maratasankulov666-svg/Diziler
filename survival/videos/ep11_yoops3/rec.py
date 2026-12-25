import sys,os,time;sys.path.insert(0,'/home/user/Diziler/tools')
from fish_tts import speak
from concurrent.futures import ThreadPoolExecutor
L=[l.strip() for l in open('/home/user/Diziler/survival/videos/ep11_yoops3/voice_lines.txt') if l.strip() and l[0]!='#']
def f(j):
    i,k=j;o=f'/home/user/Diziler/survival/videos/ep11_yoops3/full/{i:03d}_{k}.wav'
    if os.path.exists(o):return
    try:speak(L[i],'2d3034bc66024ce3aaf6aac610aa3f7f','/home/user/Diziler/survival/videos/ep11_yoops3/full/tmp_'+os.path.basename(o),temperature=(.8,1.0)[k]);os.rename('/home/user/Diziler/survival/videos/ep11_yoops3/full/tmp_'+os.path.basename(o),o);print(time.strftime('%T'),o,flush=True)
    except Exception as e:print('ERR',o,e,flush=True)
with ThreadPoolExecutor(1) as p:list(p.map(f,[(i,k) for k in (0,1) for i in range(len(L))]))
