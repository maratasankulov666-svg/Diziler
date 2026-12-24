import json,wave,numpy as np
from faster_whisper import WhisperModel
m=WhisperModel("small",device="cpu",compute_type="int8",cpu_threads=4)
s,_=m.transcribe(np.frombuffer(wave.open("v16.wav").readframes(10**9),"<i2").astype("f4")/32768,language="ru",word_timestamps=True,beam_size=3)
w=[[round(x.start,2),round(x.end,2),x.word.strip()] for q in s for x in q.words]
json.dump(w,open("words.json","w"),ensure_ascii=False);print(w)
