import numpy as np,glob
from PIL import Image
import sys;E=sys.argv[1]+'/'
F=sorted(glob.glob(E+'*.jpg'));A=np.stack([np.asarray(Image.open(f).convert('RGB').resize((480,270),3)).astype('f4') for f in F])
d=np.abs(A[1:]-A[:-1]).mean(3).reshape(len(A)-1,27,10,48,10).mean((2,4));print(len(F))
names='son mama papa papy mamy'.split();out=[]
for c in range(5):
    x=d[:,:,int(c*9.6):int(c*9.6+9.6)];top=np.sort(x.reshape(len(x),-1),1)[:,-6:].mean(1);med=np.array([np.median(top[max(0,i-5):i+6]) for i in range(len(top))]);r=top-med
    for i in np.argsort(-r)[:5]:out.append((round(float(r[i]),1),names[c],int(F[i+1][-9:-4]),round((int(F[i+1][-9:-4])-700)*2)))
print(*sorted(out,reverse=True)[:16],sep='\n')
