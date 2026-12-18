# Итальянская озвучка ep01v2 (блэкаут) через Fish Audio S3 Pro (tools/fish_tts.py), по кускам segs_it.json, с тегом настроения.
# Проверка Whisper (small, it) >= 0.9, до 3 попыток. Лимит шлюза 5 запросов/мин. Запуск из ep01v2: python tts_it.py
import os, sys, json, re, time, subprocess, difflib, numpy as np, soundfile as sf, librosa
sys.path.insert(0, "../../../tools"); from fish_tts import speak
from faster_whisper import WhisperModel
os.makedirs("vo_it/seg", exist_ok=True)
V = {"narr": "b525ef2064b549189d4ab19715da62c4",      # «Italian»: мужской, профессиональный, серьёзный
     "marta": "88fd721006f4465f9c99f45bcbdef3dd",     # «Italian» женский, средних лет — Марта (67)
     "marta_door": "88fd721006f4465f9c99f45bcbdef3dd",  # Марта за воротами склада (приглушённо)
     "royce": "130bd00e5d89470bb0352d20b8c4bf8b"}     # «Narratore Calmo» — Ройс, вежливый и опасный
TAG = {"story": "[calm, engaging storytelling]", "tense": "[tense, serious]", "dark": "[low voice, dark, slow]",
       "whisper": "[whispering, intimate]", "excited": "[excited, energetic]",
       "marta": "[warm, slightly raspy, calm, firm, dry humor]", "marta_door": "[firm, slightly raised voice, talking through a door]",
       "royce": "[smooth, calm, polite, quietly threatening]"}
SPEED = {"royce": .9, "whisper": .92, "dark": .95}
FX = {"marta_door": "highpass=f=180,lowpass=f=1600,aecho=0.8:0.6:35|70:0.35|0.2,volume=0.85",
      "marta": "highpass=f=90,lowpass=f=9000", "royce": "highpass=f=80,lowpass=f=8000", "whisper": "volume=0.85"}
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
        wait = 15 - (time.time() - last[0])
        if wait > 0: time.sleep(wait)
        last[0] = time.time(); tmp = out + ".mp3"
        for z in range(60):   # шлюз общий (5 запросов/мин): при 429 ждём столько, сколько он просит
            try: speak(f"{TAG[key]} {text}", voice, tmp, speed=SPEED.get(key), tries=1); break
            except RuntimeError as e:
                m = re.search(r"Retry after (\d+)s", str(e)); d = int(m.group(1)) + 3 if m else 30
                print(f"429 wait {d}s", flush=True); time.sleep(d)
        else: raise RuntimeError("gateway down")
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
