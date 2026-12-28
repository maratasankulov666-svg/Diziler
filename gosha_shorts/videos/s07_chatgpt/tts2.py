# каждая реплика отдельным запросом: vo/<имя>_<дубль>.wav ; python3 tts2.py <дубль> [имена…]
import os,sys
sys.path.insert(0,'../../../tools');from fish_tts import speak
from script import S,V
k=sys.argv[1];only=sys.argv[2:]
for n,w,x,t in S:
    f=f'vo/{n}_{k}.wav'
    if (only and n not in only) or os.path.exists(f):continue
    speak(f'{t} {x}',V[w],f,temperature=.9);print(n,flush=True)
