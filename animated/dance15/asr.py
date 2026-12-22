import glob,json,subprocess,numpy as np
from faster_whisper import WhisperModel
m=WhisperModel("small",device="cpu",compute_type="int8")
for f in sorted(glob.glob("vo/t*.wav")):
    a=np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",f,"-ar","16000","-ac","1","-f","f32le","-"],capture_output=True).stdout,np.float32)
    w=[(round(float(x.start),2),round(float(x.end),2),x.word) for s in m.transcribe(a,language="ru",word_timestamps=True)[0] for x in s.words]
    json.dump(w,open(f[:-3]+"json","w"),ensure_ascii=False); print(f,*w)
