# Итальянская озвучка серии (Fish Audio S3 Pro, tools/fish_tts.py) по кускам eN/it/segs_it.json, с тегом настроения.
# Проверка Whisper (small, it) >= 0.9, до 3 попыток. Лимит шлюза ~5 запросов/мин.
# Запуск из s01_nospin: /opt/dizi-venv/bin/python tts_it.py e1   (и e0 — шортс)
import os, sys, json, re, time, subprocess, difflib, numpy as np, soundfile as sf, librosa
sys.path.insert(0, "../../../tools"); from fish_tts import speak
from faster_whisper import WhisperModel
D = sys.argv[1] + "/it"; os.makedirs(f"{D}/vo/seg", exist_ok=True)
V = {"narr": "b525ef2064b549189d4ab19715da62c4",   # «Italian» мужской — рассказчик итальянского канала
     "mom": "88fd721006f4465f9c99f45bcbdef3dd",    # «Italian» женский, средних лет
     "benny": "42c4add3ca2e45febf7554ca3b9f0ef9",  # «Bambino Vivace» — детский голос
     "ray": "6fc2f046c9bd44f98dce8b8cc888a9a6",    # «Nonno» — пожилой мужчина
     "deacon": "37de5afc1dbd4685aaa616f2c1437598", # «Narratore Epico e Potente»
     "radio": "6edde7ee3b284cce80f0c06d8b0014e9"}  # «Giorgia», дикторская
TAG = {"story": "[calm, engaging storytelling]", "tense": "[tense, urgent]", "dark": "[low voice, dark, slow]",
       "whisper": "[whispering, mysterious]", "excited": "[excited, intense, dramatic]",
       "mom": "[scared, urgent, out of breath]", "benny": "[tired, small voice, scared]", "ray": "[gruff, slow, serious]",
       "deacon": "[loud, confident, shouting]", "radio": "[flat, official, serious]"}
SPEED = {"whisper": .92, "dark": .95, "ray": .92}
FX = {"radio": "highpass=f=300,lowpass=f=3200,acompressor=threshold=0.1:ratio=4,volume=1.4",
      "mom": "highpass=f=250,lowpass=f=3800", "deacon": "highpass=f=200,lowpass=f=5000,volume=1.2", "whisper": "volume=0.85"}
TRIM = "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse"
segs = json.load(open(f"{D}/segs_it.json")); NP = max(s["p"] for s in segs) + 1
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
        for r in range(30):
            try: speak(f"{TAG[key]} {text}", voice, tmp, speed=SPEED.get(key), tries=1); break
            except Exception as e: print("wait", r, str(e)[:80], flush=True); time.sleep(65)
        else: raise SystemExit("TTS failed")
        y, _ = librosa.load(tmp, sr=16000)
        hyp = " ".join(s.text for s in wm.transcribe(y, language="it")[0])
        acc = difflib.SequenceMatcher(None, norm(text), norm(hyp)).ratio()
        print(f"{out} try{k} {len(y)/16000:.1f}s acc {acc:.3f}", flush=True)
        if best is None or acc > best[0]: best = (acc, tmp + f".{k}"); os.replace(tmp, best[1])
        if acc >= 0.9: break
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", best[1], "-ar", "48000", "-ac", "1", out], check=True)
for i in range(NP):
    out = f"{D}/vo/p{i:03d}.wav"
    if os.path.exists(out): continue
    parts = [s for s in segs if s["p"] == i]; cat = []
    for j, s in enumerate(parts):
        spk = s["spk"]; key = spk.split(":")[-1]; raw = f"{D}/vo/seg/p{i:03d}_{j}.wav"; gen(s["text"], spk, raw)
        proc = raw.replace(".wav", "_fx.wav")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-af", f"{FX.get(key, 'anull')},{TRIM}", "-ar", "48000", "-ac", "1", proc], check=True)
        x, sr = sf.read(proc)
        if j: cat.append(np.zeros(int(.35 * sr)))
        cat.append(x)
    sf.write(out, np.concatenate(cat).astype(np.float32), 48000); print("PARA", i, flush=True)
print("ALL_DONE", flush=True)
