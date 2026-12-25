import sys,os;sys.path.insert(0,'/home/user/Diziler/tools')
from fish_tts import speak
from concurrent.futures import ThreadPoolExecutor
D=os.path.dirname(os.path.abspath(__file__));L=[l.strip() for l in open(D+'/hook_lines.txt') if l.strip()]
def f(j):
    i,k=j;o=f'{D}/hook/{i}_{k}.mp3'
    if os.path.exists(o):return
    try:speak(L[i],'2d3034bc66024ce3aaf6aac610aa3f7f',o,temperature=(.8,1.0,.9)[k]);print(o,flush=True)
    except Exception as e:print('ERR',o,e,flush=True)
with ThreadPoolExecutor(3) as p:list(p.map(f,[(i,k) for k in (0,1,2) for i in range(len(L))]))
