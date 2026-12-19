# Итальянская озвучка ep02 (Аэропорт) через Fish Audio S3 Pro (tools/fish_tts.py), по кускам segs_it.json, с тегом настроения.
# Проверка Whisper (small, it) >= 0.9, до 3 попыток. Лимит шлюза 5 запросов/мин. Запуск из ep02_airport: python tts_it.py
import os, sys, json, re, time, subprocess, difflib, numpy as np, soundfile as sf, librosa
sys.path.insert(0, "../../../tools"); from fish_tts import speak
from faster_whisper import WhisperModel
os.makedirs("vo_it/seg", exist_ok=True)
V = {"narr": "b525ef2064b549189d4ab19715da62c4",      # «Italian»: мужской, профессиональный, серьёзный
     "henrik": "be5c7b58029f4966b99e154702281191",    # «Uomo Anziano Deciso»: пожилой, ниже рассказчика
     "dalton": "efd09a04745a4ebc8287e878aae31980",    # «Voce Uomo Coinvolgente»: низкий, спокойный
     "pilot": "d17f68089d2f4e7b81ee3ffbfeb13f2a"}     # «Catera», спокойная (пилот по рации)
V["henrik_radio"] = V["henrik"]
TAG = {"story": "[calm, engaging storytelling]", "tense": "[tense, serious]", "dark": "[low voice, dark, slow]",
       "whisper": "[whispering, intimate]", "excited": "[excited, energetic]",
       "henrik": "[old, tired, gentle, hoarse, sad]", "henrik_radio": "[old, tired, gentle, hoarse, quiet]",
       "dalton": "[deep, calm, firm, in control]", "pilot": "[calm, professional pilot on the radio]"}
SPEED = {"henrik": .92, "henrik_radio": .92, "whisper": .92, "dark": .95}
FX = {"henrik": "highpass=f=80,lowpass=f=9000", "dalton": "highpass=f=70,lowpass=f=8500",
      "henrik_radio": "highpass=f=300,lowpass=f=3400,acompressor=threshold=0.1:ratio=4,volume=1.2",
      "pilot": "highpass=f=320,lowpass=f=3300,acompressor=threshold=0.1:ratio=4,volume=1.2", "whisper": "volume=0.85"}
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
        while True:   # общий лимит шлюза (5/мин) делят все сессии: ждём и повторяем
            try: speak(f"{TAG[key]} {text}", voice, tmp, speed=SPEED.get(key)); break
            except RuntimeError as e: print("WAIT", str(e)[:60], flush=True); time.sleep(45)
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
