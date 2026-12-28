import json,sys,random,os,glob
from rapidocr_onnxruntime import RapidOCR
import cv2;cv2.setNumThreads(1)
k=int(sys.argv[1]);V=json.load(open('V.json'));random.seed(2)
S=random.sample([x for x in V if 5000<=x['v']<1e5],1300)[k::4]
e=RapidOCR(intra_op_num_threads=1,inter_op_num_threads=1);O={}
for x in S:
    im=cv2.imread(f"th/{x['id']}.jpg")
    if im is None: continue
    r,_=e(cv2.resize(im,(640,360)))
    O[x['id']]=[[t,round(float(c),2),int(min(p[1] for p in b)),int(max(p[1] for p in b)),int(min(p[0] for p in b)),int(max(p[0] for p in b))] for b,t,c in (r or []) if float(c)>.6]
json.dump(O,open(f'omid{k}.json','w'))
