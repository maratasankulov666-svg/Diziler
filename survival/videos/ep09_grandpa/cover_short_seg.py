import numpy as np,onnxruntime as O,sys
from PIL import Image
im=Image.open('/home/user/Diziler/survival/videos/ep09_grandpa/cover_final_src.png').convert('RGB')
so=O.SessionOptions();so.intra_op_num_threads=2
def run(m,c,mean,std):
    x=np.asarray(c.resize((1024,1024),3)).astype('f4')/255;x=((x-mean)/std).transpose(2,0,1)[None].astype('f4')
    s=O.InferenceSession(f'm/{m}.onnx',so);y=s.run(None,{s.get_inputs()[0].name:x})[0][0,0];y=(y-y.min())/(y.max()-y.min());return Image.fromarray((y*255).astype('u1')).resize(c.size,3)
o=Image.new('RGB',(1720,1900),(0,255,0))
for r,(n,b) in enumerate((('bear',(500,0,1360,941)),('boy',(0,40,560,900)))):
    c=im.crop(b)
    for k,(m,mean,std) in enumerate((('isnet-anime',np.array((.485,.456,.406)),1.),('isnet-general-use',.5,1.))):
        a=run(m,c,mean,std);a.save(f'{n}_{k}.png');o.paste(c,(k*860,r*950),a)
o.save('seg.jpg')
