# новые реплики: python3 tts2.py <дубль>. Кусок = один голос, до 8 реплик подряд из разных серий → vo/x_<кто>_<n>_<дубль>.wav
import os,sys,json;sys.path.insert(0,'../../tools');from fish_tts import speak;from lines import V;from lines2 import NEW
k=sys.argv[1];C=[]
for w in V:
    L=[(e,)+x for e in NEW for x in NEW[e] if x[1]==w]
    for i in range(0,len(L),8):C.append((w,i//8,L[i:i+8]))
json.dump([[w,i,[[e,n,q,x,t] for e,n,q,x,t in L]] for w,i,L in C],open('vo/x_index.json','w'),ensure_ascii=False)
for w,i,L in C:
    f=f'vo/x_{w}_{i}_{k}.wav'
    if os.path.exists(f):continue
    for z in range(4):
        try:speak('\n\n'.join(f'{t} {x} [пауза]' for _,_,_,x,t in L),V[w],f,temperature=.8);print(f,flush=True);break
        except Exception as x:print('ОШИБКА',f,x,flush=True)
