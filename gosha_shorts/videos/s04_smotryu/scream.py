# крики и храп без слов → vo/scream_<кто>.wav, vo/snore_<n>.wav
import sys;sys.path.insert(0,'../../../tools')
from fish_tts import speak;from script import V
T={'scream_gosha':('gosha','[испуганно кричит, падая] А-а-а-а-а-а!!!'),'snore_0':('papa','[громко храпит во сне] Хр-р-р-р-р-р... [snoring] Хр-р-р-р-р... пф-ф-ф-ф... [храпит] Хр-р-р-р-р-р...'),'scream_ded':('ded','[кричит от ужаса] А-а-а-а-а-а-а-а!!!'),'snore_g':('gosha','[храпит во сне] Хр-р-р-р-р... пф-ф-ф... [snoring] Хр-р-р-р-р...')}
import os
for k,(v,x) in T.items():
    if not os.path.exists(f'vo/{k}.wav'):speak(x,V[v],f'vo/{k}.wav',temperature=.9);print(k,flush=True)
