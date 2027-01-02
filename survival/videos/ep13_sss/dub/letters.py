# буквы рангов → как их произносить (в тексте и субтитрах остаются F, S, SSS)
import re
M=dict(ru=dict(SSS='Трипл Эс',F='Эф',S='Эс',A='Эй',B='Би',C='Си',D='Ди',E='И'),it=dict(SSS='Tripla Esse',F='Effe',S='Esse'),es=dict(SSS='Triple Ese',F='Efe',S='Ese'),pt=dict(SSS='Triplo Esse',F='Éfe',S='Esse'),de=dict(SSS='Triple S'),fr=dict(SSS='Triple S'),tr=dict(SSS='Üçlü Es',F='Ef',S='Es'),pl=dict(SSS='Potrójne Es',F='Ef',S='Es'),id=dict(SSS='Tripel Es',F='Ef',S='Es'))
def say(l,t):return re.sub(r"(?<![\w'’])(SSS|[A-FS])(?![\w'’])" if l!='tr' else r"(?<![\w'’])(SSS|[A-FS])(?!\w)",lambda m:M[l].get(m[1],m[1]),t)
