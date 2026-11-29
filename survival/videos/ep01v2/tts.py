# Озвучка ep01v2: клон голоса A (Qwen3-TTS Base 1.7B, эталон ref_voice.wav = tests/tts_compare/A_golos.mp3), по абзацам, проверка Whisper.
# python tts.py 0 8  -> vo/p000.wav .. vo/p007.wav
import os, re, sys, json, time, torch, soundfile as sf, numpy as np, difflib, librosa
from qwen_tts import Qwen3TTSModel
torch.set_num_threads(4); os.makedirs("vo", exist_ok=True)
paras = json.load(open("../ep01_blackout/paras.json"))
a, b = int(sys.argv[1]), int(sys.argv[2])
m = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-Base", device_map="cpu", dtype=torch.bfloat16)
prompt = m.create_voice_clone_prompt(ref_audio="ref_voice.wav", ref_text=open("ref_voice.txt").read().strip())
from faster_whisper import WhisperModel
wm = WhisperModel("small.en", device="cpu", compute_type="int8")
words = lambda t: re.findall(r"[a-z']+", t.lower())
for i in range(a, b):
    text, out = paras[i], f"vo/p{i:03d}.wav"
    if os.path.exists(out): continue
    best = None
    for attempt in range(3):
        t = time.time(); w, sr = m.generate_voice_clone(text=text, language="English", voice_clone_prompt=prompt)
        x = w[0]; y = librosa.resample(x.astype(np.float32), orig_sr=sr, target_sr=16000)
        hyp = " ".join(s.text for s in wm.transcribe(y, language="en")[0])
        acc = difflib.SequenceMatcher(None, words(re.sub(r"\d+", "", text)), words(re.sub(r"\d+", "", hyp))).ratio()
        if best is None or acc > best[0]: best = (acc, x, sr)
        print(f"p{i:03d} try{attempt} {time.time()-t:.0f}s audio {len(x)/sr:.1f}s acc {acc:.3f}", flush=True)
        if acc >= 0.95: break
    sf.write(out, best[1], best[2])
print("ALL_DONE", flush=True)
