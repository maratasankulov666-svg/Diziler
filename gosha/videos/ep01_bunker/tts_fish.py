# Озвучка Fish Audio S3 Pro (Vercel AI Gateway): рассказчик «Инциденты 2.0», энергично (теги настроения); система — женский голос + фильтр в align.py.
import os, re, sys, time, difflib, numpy as np, librosa
sys.path.insert(0, "../../../tools"); from fish_tts import speak
from faster_whisper import WhisperModel
from script import S
from fish_tags import TAGS
V = {"narr": "2270bb203a424d1881678ba5e4b82b54", "sys": "2a1036d645634680b3cc69aeeb60375b"}
asr = WhisperModel("small", device="cpu", compute_type="int8")
NUM = {"сто","один","десять","пять","четыре","три","две","девять","девяносто"}
norm = lambda s: "".join(w for w in re.findall(r"[а-я]+", s.lower().replace("ё", "е")) if w not in NUM)
for i, (spk, text, gap) in enumerate(S):
    out = f"vo/s{i:02d}.wav"
    if os.path.exists(out): continue
    tag = TAGS.get(i, "[энергично]") if spk == "narr" else "[ровно, холодно, как автоматическое оповещение]"
    best = (0, None)
    for k in range(3):
        tmp = f"vo/t{i:02d}_{k}.wav"; speak(f"{tag} {text}", V[spk], tmp, temperature=0.8 if spk == "narr" else 0.5); time.sleep(12)
        a, _ = librosa.load(tmp, sr=16000); hyp = " ".join(x.text for x in asr.transcribe(a, language="ru")[0])
        r = difflib.SequenceMatcher(None, norm(text), norm(hyp)).ratio(); print(i, k, round(r, 3), round(len(a) / 16000, 2), hyp, flush=True)
        if r > best[0]: best = (r, tmp)
        if r >= .92: break
    os.replace(best[1], out); [os.remove(f) for f in os.listdir("vo") if False]
for f in os.listdir("vo"):
    if f.startswith("t"): os.remove("vo/" + f)
