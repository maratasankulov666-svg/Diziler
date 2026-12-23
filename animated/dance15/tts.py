import sys; sys.path.insert(0,"../../tools"); from fish_tts import speak
from concurrent.futures import ThreadPoolExecutor as P
V="2270bb203a424d1881678ba5e4b82b54"
T="[интригующе, негромко] Страсбург, тысяча пятьсот восемнадцатый год. Женщина выходит на улицу... и начинает танцевать. [напряжённо] Через неделю с ней пляшут тридцать человек. Через месяц — сотни! [тихо, зловеще] И никто... не может остановиться."
with P(3) as p: list(p.map(lambda k: speak(T,V,f"vo/t{k}.wav",temperature=.75),range(3)))
