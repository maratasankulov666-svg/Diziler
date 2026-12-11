# Озвучка шортса: клон голоса канала (tests/voice_v2/golos_A.mp3) через Qwen3-TTS Base, по фразам, проверка Whisper.
import os, re, json, torch, soundfile as sf, numpy as np, librosa, difflib
from qwen_tts import Qwen3TTSModel
from faster_whisper import WhisperModel
torch.set_num_threads(4); os.makedirs("vo", exist_ok=True)
lines = [re.sub(r"^\d+\.\s*", "", l.strip()) for l in open("SCRIPT.md").read().split("## Текст")[1].strip().splitlines() if l.strip()]
REF = "../../tests/tts_compare"
m = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-Base", device_map="cpu", dtype=torch.bfloat16)
pr = m.create_voice_clone_prompt(ref_audio=f"{REF}/A_golos.mp3", ref_text=open(f"{REF}/text.txt").read().strip())
wm = WhisperModel("small", device="cpu", compute_type="int8")
norm = lambda t: re.findall(r"[a-z']+", t.lower())
for i, t in enumerate(lines):
    out = f"vo/l{i:02d}.wav"
    if os.path.exists(out): continue
    best = None
    for k in range(3):
        w, sr = m.generate_voice_clone(text=t, language="English", voice_clone_prompt=pr)
        a = librosa.resample(np.asarray(w[0], dtype=np.float32), orig_sr=sr, target_sr=16000)
        hyp = " ".join(s.text for s in wm.transcribe(a, language="en")[0])
        r = difflib.SequenceMatcher(None, norm(t), norm(hyp)).ratio()
        print(i, k, round(r, 3), hyp, flush=True)
        if not best or r > best[0]: best = (r, w[0], sr)
        if r >= 0.93: break
    sf.write(out, best[1], best[2])
