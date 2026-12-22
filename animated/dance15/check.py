# Проверка готового видео: одиночные битые кадры и рывки (кадр против среднего соседей), выпавшие/повторные кадры.
import subprocess,numpy as np,sys
f=sys.argv[1];W,H=180,320
a=np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",f,"-vf",f"crop=iw:ih*0.68:0:0,scale={W}:{H}","-f","rawvideo","-pix_fmt","gray","-"],capture_output=True).stdout,np.uint8).reshape(-1,H,W).astype(float)
d=np.abs(np.diff(a,axis=0)).mean((1,2));s=np.abs(a[1:-1]-(a[:-2]+a[2:])/2).mean((1,2))
med=np.array([np.median(s[max(0,i-8):i+9]) for i in range(len(s))]);r=s/(med+.15)
print("кадров",len(a),"| повторов",int((d<.02).sum()),"| макс. выброс ×%.2f"%r.max(),"кадры",[(int(i)+1,round(float(r[i]),2)) for i in np.argsort(-r)[:6]])
