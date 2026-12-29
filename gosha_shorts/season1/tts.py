# озвучка сезона: одна реплика голоса на запрос дорога по лимиту, поэтому все реплики голоса в серии одним куском. python3 tts.py <дубль> [серии…] → vo/e<серия>_<кто>_<дубль>.wav (повторный запуск пропускает готовое)
import os,sys;sys.path.insert(0,'../../tools');from fish_tts import speak;from lines import EP,V
k=sys.argv[1];eps=[int(x) for x in sys.argv[2:]] or list(EP)
for e in eps:
    for w in dict.fromkeys(x[1] for x in EP[e]['S']):
        f=f'vo/e{e:02}_{w}_{k}.wav'
        if os.path.exists(f) or os.path.exists(f[:-3]+'flac'):continue
        try:speak('\n\n'.join(f'{t} {x} [пауза]' for _,q,x,t in EP[e]['S'] if q==w),V[w],f,temperature=.8);print(f,flush=True)
        except Exception as x:print('ОШИБКА',f,x,flush=True)
