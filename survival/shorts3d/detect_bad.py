import subprocess, numpy as np, sys
W,H=108,192
p=subprocess.run(["ffmpeg","-loglevel","error","-i",sys.argv[1],"-vf",f"scale={W}:{H}","-f","rawvideo","-pix_fmt","gray","-"],capture_output=True).stdout
a=np.frombuffer(p,np.uint8).reshape(-1,H,W).astype(float)
bad=[]
for i,f in enumerate(a):
    s=H//5
    d=np.abs(f[s:]-f[:-s]).mean(); v=f.std()+1
    r=d/v
    if r<0.25: bad.append(i)
print(len(a),len(bad))
# ranges
rs=[];
for b in bad:
    if rs and b<=rs[-1][1]+1: rs[-1][1]=b
    else: rs.append([b,b])
open(sys.argv[2],"w").write(",".join(map(str,bad)))
