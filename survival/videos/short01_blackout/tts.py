# Озвучка шортса: клон голоса канала A (Qwen3-TTS Base 1.7B), по строкам, проверка Whisper, затем склейка + words.json
import os, re, json, time, subprocess, torch, soundfile as sf, numpy as np, difflib, librosa
from qwen_tts import Qwen3TTSModel
torch.set_num_threads(4); os.makedirs("vo", exist_ok=True)
lines = json.load(open("lines.json"))
REF = "../../tests/tts_compare"
m = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-Base", device_map="cpu", dtype=torch.bfloat16)
prompt = m.create_voice_clone_prompt(ref_audio=f"{REF}/A_golos.mp3", ref_text=open(f"{REF}/text.txt").read().strip())
from faster_whisper import WhisperModel
wm = WhisperModel("small.en", device="cpu", compute_type="int8")
W = lambda t: re.findall(r"[a-z']+", t.lower())
for i, text in enumerate(lines):
    out = f"vo/l{i:02d}.wav"
    if os.path.exists(out): continue
    best = None
    for k in range(3):
        t = time.time(); w, sr = m.generate_voice_clone(text=text, language="English", voice_clone_prompt=prompt)
        x = w[0].astype(np.float32); y = librosa.resample(x, orig_sr=sr, target_sr=16000)
        hyp = " ".join(s.text for s in wm.transcribe(y, language="en")[0])
        acc = difflib.SequenceMatcher(None, W(text), W(hyp)).ratio()
        print(f"l{i:02d} try{k} {time.time()-t:.0f}s {len(x)/sr:.1f}s acc {acc:.3f}", flush=True)
        if best is None or acc > best[0]: best = (acc, x, sr)
        if acc >= 0.95: break
    sf.write(out, best[1], best[2])
print("TTS_DONE", flush=True)
