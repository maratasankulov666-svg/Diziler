# Итальянская озвучка ep03 через Fish Audio S3 Pro (tools/fish_tts.py), по кускам segs_it.json, с тегом настроения.
# Проверка Whisper (small, it) >= 0.9, до 3 попыток. Лимит шлюза 5 запросов/мин. Запуск из ep03_sun: python tts_it.py
import os, sys, json, re, time, subprocess, difflib, numpy as np, soundfile as sf, librosa
sys.path.insert(0, "../../../tools"); from fish_tts import speak
from faster_whisper import WhisperModel
os.makedirs("vo_it/seg", exist_ok=True)
V = {"narr": "b525ef2064b549189d4ab19715da62c4",      # «Italian»: мужской, профессиональный, серьёзный
     "lena": "88fd721006f4465f9c99f45bcbdef3dd",      # «Italian» женский, средних лет — журналистка Лена
     "scientist": "d17f68089d2f4e7b81ee3ffbfeb13f2a", # «Catera», спокойная — учёная
     "official": "6edde7ee3b284cce80f0c06d8b0014e9",  # «Giorgia», дикторская — чиновница
     "radio": "6edde7ee3b284cce80f0c06d8b0014e9",     # «Giorgia» через радиофильтр
     "cashier": "d460c3fffc83496f8f40526d212649df",   # «yidaliyu», молодая и живая — кассирша
     "victor_radio": "130bd00e5d89470bb0352d20b8c4bf8b"}  # «Narratore Calmo», замедлен — Виктор (голосовое)
TAG = {"story": "[calm, engaging storytelling]", "tense": "[tense, serious]", "dark": "[low voice, dark, slow]",
       "whisper": "[whispering, intimate]", "excited": "[excited, energetic]",
       "lena": "[warm, wry, natural, intimate]", "scientist": "[calm, tired, precise, quiet]", "official": "[polite, cold, controlled]",
       "radio": "[steady, serious, news anchor]", "cashier": "[shocked, excited, breathless, fast]", "victor_radio": "[cold, calm, slow, menacing]"}
SPEED = {"victor_radio": .88, "whisper": .92, "dark": .95}
FX = {"victor_radio": "highpass=f=300,lowpass=f=3400,acompressor=threshold=0.1:ratio=4,volume=1.2",
      "radio": "highpass=f=250,lowpass=f=4500,acompressor=threshold=0.1:ratio=3,volume=1.1", "whisper": "volume=0.85"}
GAP = {"whisper": .75, "dark": .55}
TRIM = "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse"
segs = json.load(open("segs_it.json")); NP = max(s["p"] for s in segs) + 1
wm = WhisperModel("small", device="cpu", compute_type="int8")
norm = lambda t: re.findall(r"[a-zàèéìòù']+", t.lower().replace("’", "'"))
last = [0.0]
def gen(text, spk, out):
    if os.path.exists(out): return
    key = spk.split(":")[-1]; voice = V["narr" if spk.startswith("narr") else spk]; best = None
    for k in range(3):
        wait = 12.5 - (time.time() - last[0])
        if wait > 0: time.sleep(wait)
        last[0] = time.time(); tmp = out + ".mp3"
        speak(f"{TAG[key]} {text}", voice, tmp, speed=SPEED.get(key))
        y, _ = librosa.load(tmp, sr=16000)
        hyp = " ".join(s.text for s in wm.transcribe(y, language="it")[0])
        acc = difflib.SequenceMatcher(None, norm(text), norm(hyp)).ratio()
        print(f"{out} try{k} {len(y)/16000:.1f}s acc {acc:.3f}", flush=True)
        if best is None or acc > best[0]: best = (acc, tmp + f".{k}"); os.replace(tmp, best[1])
        if acc >= 0.9: break
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", best[1], "-ar", "24000", "-ac", "1", out], check=True)
for i in range(NP):
    out = f"vo_it/p{i:03d}.wav"
    if os.path.exists(out): continue
    parts = [s for s in segs if s["p"] == i]; cat = []
    for j, s in enumerate(parts):
        spk = s["spk"]; key = spk.split(":")[-1]; raw = f"vo_it/seg/p{i:03d}_{j}.wav"; gen(s["text"], spk, raw)
        proc = raw.replace(".wav", "_fx.wav")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-af", f"{FX.get(key, 'anull')},{TRIM}", "-ar", "24000", "-ac", "1", proc], check=True)
        x, sr = sf.read(proc)
        if j: cat.append(np.zeros(int(GAP.get(key, .3) * sr)))
        cat.append(x)
    sf.write(out, np.concatenate(cat).astype(np.float32), 24000); print("PARA", i, flush=True)
print("ALL_DONE", flush=True)
