# крики без слов → vo/scream_<кто>.wav
import os,sys;sys.path.insert(0,'../../../tools')
from fish_tts import speak;from script import V
T={'scream_gosha':('gosha','[восторженно и испуганно кричит, взлетая] А-а-а-а-а-а-а-а!!!'),'scream_mama':('mama','[испуганно вскрикивает] А-а-ай!!!')}
for k,(v,x) in T.items():
    if not os.path.exists(f'vo/{k}.wav'):speak(x,V[v],f'vo/{k}.wav',temperature=.9);print(k,flush=True)
