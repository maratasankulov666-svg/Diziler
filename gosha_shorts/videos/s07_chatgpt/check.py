# проверка дублей: длительность, громкость, что слышит Whisper. python3 check.py файлы… (можно запускать частями параллельно)
import sys,subprocess,numpy as np
from faster_whisper import WhisperModel
m=WhisperModel('small',device='cpu',compute_type='int8',cpu_threads=1)
for f in sys.argv[1:]:
    b=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar','16000','-f','f32le','-'],capture_output=True,check=True).stdout,'f4');i=np.where(np.abs(b)>.02*np.abs(b).max())[0];b=b[i[0]:i[-1]]
    s=''.join(x.text for x in m.transcribe(b,language='ru',beam_size=1,temperature=0,condition_on_previous_text=False,max_new_tokens=60)[0])
    print(f[3:-4],round(len(b)/16000,2),'rms',round(float(np.sqrt((b**2).mean())),3),s,flush=True)
