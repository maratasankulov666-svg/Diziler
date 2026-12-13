# Озвучка Fish S3 Pro, разные голоса; проверка Whisper (лучший из 3 дублей).
import os, re, sys, time, difflib, librosa
sys.path.insert(0, "../../../tools"); from fish_tts import speak
from faster_whisper import WhisperModel
from script import S
V = {"hero": "b4b3cd5e89cc4fb682301b43e627d5ef", "think": "b4b3cd5e89cc4fb682301b43e627d5ef",
     "ksu": "0786b17418a146dfa037e87e5f112953",      "bug": "0497fd94cb1b4f0f8080a08ca22e8816",  # Бугай: «Грубый мужской голос» (хриплый)
     "shn": "2d3fa430b0fe491597f8eee096061486"}  # Шнырь: «гопник»
asr = WhisperModel("small", device="cpu", compute_type="int8")
DIG = lambda s: s.replace("96", "девяносто шестом").replace("47", "сорок семь").replace("90", "девяносто").replace("150", "сто пятьдесят").replace("7", "семь")
norm = lambda s: DIG(s) and "".join(re.findall(r"[а-я]+", DIG(s).lower().replace("ё", "е")))
only = set(map(int, sys.argv[1:]))
for i, (spk, text, gap, tag) in enumerate(S):
    out = f"vo/s{i:02d}.wav"
    if os.path.exists(out) and i not in only: continue
    best = (-1, None)
    for k in range(3):
        tmp = f"vo/t{i:02d}_{k}.wav"; speak(f"{tag} {text}", V[spk], tmp, temperature=0.75); time.sleep(12)
        a, _ = librosa.load(tmp, sr=16000); hyp = " ".join(x.text for x in asr.transcribe(a, language="ru")[0])
        r = difflib.SequenceMatcher(None, norm(text), norm(hyp)).ratio(); print(i, spk, k, round(r, 3), round(len(a) / 16000, 2), hyp, flush=True)
        if r > best[0]: best = (r, tmp)
        if r >= .9: break
    os.replace(best[1], out)
for f in os.listdir("vo"):
    if f.startswith("t"): os.remove("vo/" + f)
