import json,sys,cv2,numpy as np
def sheet(xs,fn,cols=8,w=200):
    h=int(w*9/16);rows=-(-len(xs)//cols);S=np.zeros((rows*(h+14),cols*w,3),'u1')
    for i,x in enumerate(xs):
        im=cv2.imread(f"th/{x['id']}.jpg");r,c=divmod(i,cols);y=r*(h+14)
        if im is not None: S[y+14:y+14+h,c*w:c*w+w]=cv2.resize(im,(w,h),interpolation=cv2.INTER_AREA)
        cv2.putText(S,f"{x['v']//1000}K {x['c'].encode('ascii','ignore').decode()[:20]}",(c*w+2,y+11),0,.36,(255,255,255),1,cv2.LINE_AA)
    cv2.imwrite(fn,S)
if __name__=='__main__':
    V=json.load(open('V.json'));R=[x for x in V if x['d']<=120]
    def cap(xs,n,k=3):
        c={};o=[]
        for x in xs:
            if c.get(x['c'],0)<k: c[x['c']]=c.get(x['c'],0)+1;o.append(x)
        return o[:n]
    sheet(cap(sorted(R,key=lambda x:-x['v']),88),'top.png')
    import random;random.seed(3)
    F=[x for x in R if x['v']<1500];random.shuffle(F);sheet(cap(F,88,2),'flop.png')
