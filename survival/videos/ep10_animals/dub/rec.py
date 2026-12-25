# озвучка переводов: python3 rec.py <папка> ru es … ; один голос №3, теги эмоций английские (не произносятся)
import sys,os,time;from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))+'/../../../../tools')
from check import load;from fish_tts import speak
out=sys.argv[1];J=[]
only=set(map(int,os.environ['ONLY'].split(','))) if 'ONLY' in os.environ else None;K=os.environ.get('TAKE','0')
for lang in sys.argv[2:]:
    os.makedirs(f'{out}/{lang}',exist_ok=True)
    for i,s,tail,p in load(lang)[1]:
        if only is None or i in only:J.append((f'{out}/{lang}/{i:03d}_{K}.wav',' '.join(f'{t} {q}' for (t,_),q in zip(s,p))+(' '+tail if tail else '')))
def go(j):
    o,x=j
    if os.path.exists(o):return
    for k in range(4):
        try:speak(x,'2d3034bc66024ce3aaf6aac610aa3f7f',o[:-4]+'.tmp.wav',temperature=.9);os.rename(o[:-4]+'.tmp.wav',o);print(time.strftime('%T'),o,flush=True);return
        except Exception as e:print('ошибка',o,str(e)[:160],flush=True);time.sleep(5+10*k)
with ThreadPoolExecutor(4) as ex:list(ex.map(go,J))
print('готово',len(J))
