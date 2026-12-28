# крики без слов → vo/scream_<кто>.wav
import os,sys;sys.path.insert(0,'../../../tools')
from fish_tts import speak;from script import V
T={'scream_all':('mama','[испуганно кричит, долго] А-а-а-а-а-а-а!!!'),'scream_ded':('ded','[азартно кричит] Э-ге-ге-е-е-ей!!!'),'sob_papa':('papa','[громко всхлипывает и шмыгает носом, плачет от умиления] Ы-ы-ы… хнык…')}
for k,(v,x) in T.items():
    if not os.path.exists(f'vo/{k}.wav'):speak(x,V[v],f'vo/{k}.wav',temperature=.9);print(k,flush=True)
