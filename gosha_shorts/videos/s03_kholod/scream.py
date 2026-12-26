# крики без слов: прыжок и полёт за бутылкой → vo/scream_<кто>.wav
import sys;sys.path.insert(0,'../../../tools')
from fish_tts import speak;from script import V
T={'papa':'[испуганно кричит, падая с высоты] А-а-а-а-а-а-а-а!!!','gosha':'[восторженно визжит, как на аттракционе] А-а-а-а-а-а-а! У-у-у-у-ху-у-у!','ded':'[кричит от ужаса] А-а-а-а-а-а-а-а!!!'}
for k,x in T.items():speak(x,V[k],f'vo/scream_{k}.wav',temperature=.9);print(k,flush=True)
