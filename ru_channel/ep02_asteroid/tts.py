# Озвучка RU ep02: Fish S3 Pro, голос №5 канала, по абзацам -> vo/p###.wav. Проверка Whisper (ru), до 3 попыток.
# python tts.py [a b]   (из ru_channel/ep02_asteroid). Пауза 12 с между запросами (лимит шлюза). В конце пишет ALL_DONE.
import json, os, sys, time, re, difflib, numpy as np, librosa
sys.path.insert(0, "../../tools"); from fish_tts import speak
from faster_whisper import WhisperModel
VOICE = "2270bb203a424d1881678ba5e4b82b54"
P = json.load(open("tts.json")); paras = json.load(open("paras.json")); os.makedirs("vo", exist_ok=True)
a, b = (int(sys.argv[1]), int(sys.argv[2])) if len(sys.argv) > 2 else (0, len(P))
wm = WhisperModel("small", device="cpu", compute_type="int8")
norm = lambda s: re.sub(r"[^а-яё ]", " ", s.lower().replace("ё", "е")).split()
for i in range(a, b):
    out = f"vo/p{i:03d}.wav"
    if os.path.exists(out): continue
    best = (-1, None)
    for k in range(3):
        tmp = f"vo/tmp_{i}_{k}.wav"
        try: speak(P[i], VOICE, tmp)
        except Exception as e: print("ERR", i, e, flush=True); time.sleep(30); continue
        y, _ = librosa.load(tmp, sr=16000)
        segs, _ = wm.transcribe(y, language="ru", beam_size=1)
        txt = " ".join(s.text for s in segs)
        r = difflib.SequenceMatcher(None, norm(paras[i]), norm(txt)).ratio()
        dur = len(y) / 16000; wpm = len(paras[i].split()) / dur * 60
        print(f"p{i:03d} try{k} ratio {r:.2f} dur {dur:.1f} wpm {wpm:.0f}", flush=True)
        if r > best[0]: best = (r, tmp)
        time.sleep(12)
        if r >= .86: break
    if best[1]: os.replace(best[1], out)
    for f in os.listdir("vo"):
        if f.startswith(f"tmp_{i}_"): os.remove("vo/" + f)
print("ALL_DONE", flush=True)
