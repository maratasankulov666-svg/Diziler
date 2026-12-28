import json,sys,random,os
from rapidocr_onnxruntime import RapidOCR
import cv2;cv2.setNumThreads(1)
k=int(sys.argv[1]);V=json.load(open('V.json'));random.seed(1)
h=[x for x in V if x['v']>=1e5];l=random.sample([x for x in V if x['v']<5000],1900);S=(h+l)[k::4]
e=RapidOCR(intra_op_num_threads=1,inter_op_num_threads=1);O={}
for x in S:
    im=cv2.imread(f"th/{x['id']}.jpg")
    if im is None: continue
    r,_=e(cv2.resize(im,(640,360)))
    O[x['id']]=[[t,round(float(c),2),int(min(p[1] for p in b)),int(max(p[1] for p in b)),int(min(p[0] for p in b)),int(max(p[0] for p in b))] for b,t,c in (r or []) if float(c)>.6]
json.dump(O,open(f'o{k}.json','w'));print('ocr',k,len(O))
