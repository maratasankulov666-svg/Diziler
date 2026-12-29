# рывки в готовых кадрах: python3 smooth.py <папка кадров> — разница соседних кадров против медианы вокруг
import sys,glob,numpy as np
from PIL import Image
from concurrent.futures import ThreadPoolExecutor as T
L=sorted(glob.glob(sys.argv[1]+'/*.jpg'));f=lambda p:np.asarray(Image.open(p).convert('L').resize((108,192)),float)
A=list(T(4).map(f,L));n=[int(''.join(c for c in p.split('/')[-1] if c.isdigit())) for p in L]
d=[np.abs(A[i+1]-A[i]).mean() if n[i+1]==n[i]+1 else np.nan for i in range(len(A)-1)]
for i in range(len(d)):
    m=np.nanmedian(d[max(0,i-5):i+6])
    if d[i]>max(6,2.2*m):print(f'{n[i+1]/25:.2f}s скачок {d[i]:.1f} при обычных {m:.1f}')
    if d[i]==0:print(f'{n[i+1]/25:.2f}s кадр замер')
