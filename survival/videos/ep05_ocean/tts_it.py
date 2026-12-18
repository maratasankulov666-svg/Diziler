# Итальянская озвучка ep05 через Fish Audio S3 Pro (tools/fish_tts.py), по кускам segs_it.json, с тегом настроения.
# Проверка Whisper (small, it) >= 0.9, до 3 попыток. Лимит шлюза 5 запросов/мин. Запуск из ep05_ocean: python tts_it.py
import os, sys, json, re, time, subprocess, difflib, numpy as np, soundfile as sf, librosa
sys.path.insert(0, "../../../tools"); from fish_tts import speak
from faster_whisper import WhisperModel
os.makedirs("vo_it/seg", exist_ok=True)
# готовые абзацы, сохранённые в git (it_vo_done/*.flac), восстанавливаем — озвучка продолжается с места остановки
for f in sorted(os.listdir("it_vo_done")) if os.path.isdir("it_vo_done") else []:
    w = "vo_it/" + f.replace(".flac", ".wav")
    if not os.path.exists(w): subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "it_vo_done/" + f, "-ar", "24000", "-ac", "1", w], check=True)
V = {"narr": "b525ef2064b549189d4ab19715da62c4",      # «Italian»: мужской, профессиональный, серьёзный
     "ines": "88fd721006f4465f9c99f45bcbdef3dd",      # «Italian» женский, средних лет
     "tom": "93bb9a05163d43878dae42c6261bb758",       # «Anziano Italiano»: тёплый, лёгкий региональный акцент (отец-рыбак)
     "tom_radio": "93bb9a05163d43878dae42c6261bb758",
     "brannock": "be5c7b58029f4966b99e154702281191",  # «Uomo Anziano Deciso»: энергичный, решительный (начальник порта)
     "radio": "6edde7ee3b284cce80f0c06d8b0014e9"}     # «Giorgia», дикторская
TAG = {"story": "[calm, engaging storytelling]", "tense": "[tense, serious]", "dark": "[low voice, dark, slow]",
       "whisper": "[whispering, intimate]", "excited": "[excited, energetic]",
       "ines": "[clear, quick, precise, calm]", "tom": "[warm, rough, tired, gentle]", "tom_radio": "[breathing hard, urgent, shouting over wind]",
       "brannock": "[loud, firm, authoritative]", "radio": "[steady, serious, news anchor]"}
SPEED = {"whisper": .92, "dark": .95}
FX = {"tom_radio": "highpass=f=300,lowpass=f=3200,acompressor=threshold=0.1:ratio=4,volume=1.3",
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
        wait = 13 - (time.time() - last[0])
        if wait > 0: time.sleep(wait)
        last[0] = time.time(); tmp = out + ".mp3"
        for z in range(6):   # 429 от шлюза: ждём минуту и повторяем
            try: speak(f"{TAG[key]} {text}", voice, tmp, speed=SPEED.get(key), tries=1); break
            except Exception as e: print("gateway wait", z, str(e)[:60], flush=True); time.sleep(65); last[0] = time.time()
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
