import json,numpy as np,onnxruntime as ort,re
from tokenizers import Tokenizer
t=Tokenizer.from_file('m/tok.json');s=ort.InferenceSession('m/clipt.onnx',providers=['CPUExecutionProvider'])
def T(p):
    ids=t.encode(p).ids; 
    if ids[0]!=49406: ids=[49406]+ids+[49407]
    f={'input_ids':np.array([ids],'i8')}
    if len(s.get_inputs())>1: f['attention_mask']=np.ones((1,len(ids)),'i8')
    e=s.run(None,f)[0][0];return e/np.linalg.norm(e)
base=np.mean([T(p) for p in ['a photo of people','a photo of an actor','a youtube thumbnail','two people side by side']],0)
Q=dict(бикини=['a woman in a bikini at the beach','a woman in lingerie'],крылья=['a person with white angel wings and a halo'],могила=['a gravestone with R.I.P. and flowers'],больница=['an old man lying in a hospital bed','a person in a wheelchair'],стрелка=['a red arrow pointing from one photo to another photo'],селфи=['people taking a selfie holding a phone'],полнота=['a very overweight person'],рождество=['christmas decorations and snow'],костюмы=['actors in movie costumes on a film set'],красная_дорожка=['people in suits and evening dresses at a red carpet event'],белый_фон=['cutout portraits on a plain white background'],чб=['a black and white photo'],диван=['two people sitting on a sofa in a living room'])
E=np.concatenate([np.load(f'e{k}.npy') for k in range(4)]);E/=np.linalg.norm(E,axis=1,keepdims=True)
R=[r['id'] for k in range(4) for r in json.load(open(f'f{k}.json'))]
D={k:E@(np.mean([T(p) for p in v],0)-base) for k,v in Q.items()}
json.dump({i:{k:float(D[k][n]) for k in D} for n,i in enumerate(R)},open('zs.json','w'))
W={x['id']:x for x in json.load(open('W.json'))}
from sheet import sheet
xs=[]
for k in D:
    o=np.argsort(-D[k]); 
    for r in (0,20,60,120,200,300,400,500,700,900): xs.append(dict(W[R[o[r]]],c=f"{r}"))
sheet(xs,'zs.png',10,150)
