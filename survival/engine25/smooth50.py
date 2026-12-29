import sys,glob,numpy as np
from PIL import Image
from concurrent.futures import ProcessPoolExecutor as P
L=sorted(glob.glob(sys.argv[1]+'/*.jpg'))
def f(p):
    i=Image.open(p);i.draft('L',(135,240));return np.asarray(i.convert('L').resize((90,160)),np.float32)
if __name__=='__main__':
    with P(3) as e:A=np.stack(list(e.map(f,L,chunksize=60)))
    d=np.abs(np.diff(A,axis=0)).mean((1,2))
    for i in range(3,len(d)-3):
        m=np.median(d[i-6 if i>6 else 0:i+7])
        if d[i]>2.4*m+3:print(f'{(i+1)/50:.2f}s {d[i]:.1f} обычно {m:.1f}')
