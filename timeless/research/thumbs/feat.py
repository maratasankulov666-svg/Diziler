import json,sys,os,numpy as np,cv2,onnxruntime as ort
cv2.setNumThreads(1);k=int(sys.argv[1]);V=json.load(open('V.json'))[k::4]
o=ort.SessionOptions();o.intra_op_num_threads=1
s=ort.InferenceSession('m/clipv.onnx',o,providers=['CPUExecutionProvider'])
F=cv2.FaceDetectorYN.create('m/yunet.onnx','',(640,360),0.6,0.3,200)
mu=np.array([.48145466,.4578275,.40821073],'f4');sd=np.array([.26862954,.26130258,.27577711],'f4')
R=[];E=[];B=[];ids=[]
def flush():
    if B: E.append(s.run(None,{s.get_inputs()[0].name:np.stack(B)})[0]);B.clear()
for x in V:
    im=cv2.imread(f"th/{x['id']}.jpg")
    if im is None: continue
    im=cv2.resize(im,(640,360));_,f=F.detect(im);f=[] if f is None else f
    h=cv2.cvtColor(im,cv2.COLOR_BGR2HSV);g=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY)
    b,gr,r=[im[...,i].astype('f4') for i in range(3)];rg=r-gr;yb=(r+gr)/2-b
    a=sorted([float(z[2]*z[3])/(640*360) for z in f],reverse=True)
    seam=float(np.abs(g[:,322:326].astype(int)-g[:,314:318].astype(int)).mean())
    c=[(float(z[0]+z[2]/2)/640,float(z[1]+z[3]/2)/360) for z in f]
    R.append(dict(id=x['id'],faces=len(a),big=a[0] if a else 0,fsum=sum(a),fy=float(np.mean([q[1] for q in c])) if c else None,bri=float(g.mean()),con=float(g.std()),sat=float(h[...,1].mean()),colorful=float(np.hypot(rg.std(),yb.std())+.3*np.hypot(rg.mean(),yb.mean())),warm=float((r-b).mean()),red=float(((h[...,1]>150)&(h[...,2]>120)&((h[...,0]<8)|(h[...,0]>172))).mean()),yellow=float(((h[...,1]>150)&(h[...,2]>170)&(h[...,0]>20)&(h[...,0]<34)).mean()),white=float(((h[...,1]<25)&(h[...,2]>235)).mean()),dark=float((g<30).mean()),seam=seam))
    y=cv2.resize(im[:,:],(224,224),interpolation=cv2.INTER_AREA)[...,::-1].astype('f4')/255;B.append(((y-mu)/sd).transpose(2,0,1))
    if len(B)==16: flush()
flush();json.dump(R,open(f'f{k}.json','w'));np.save(f'e{k}.npy',np.concatenate(E));print(k,len(R),np.concatenate(E).shape)
