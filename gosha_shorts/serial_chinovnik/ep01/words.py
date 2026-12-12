# Тайминги слов для субтитров: Whisper word timestamps по каждой реплике (vo/pNN.wav), слова — из сценария.
import json, re, librosa
from faster_whisper import WhisperModel
from script import S
L = json.load(open("lines.json")); asr = WhisperModel("small", device="cpu", compute_type="int8"); out = []
for l in L:
    i = l["i"]; ws = S[i][1].split(); a, _ = librosa.load(f"vo/p{i:02d}.wav", sr=16000)
    segs = asr.transcribe(a, language="ru", word_timestamps=True)[0]; aw = [w for s in segs for w in s.words]
    if len(aw) == len(ws): tm = [(w.start, w.end) for w in aw]
    else:  # пропорционально длине слов
        tot = sum(len(w) for w in ws); d = len(a) / 16000; c = 0; tm = []
        for w in ws: tm.append((c / tot * d, (c + len(w)) / tot * d)); c += len(w)
    for w, (s, e) in zip(ws, tm): out.append({"line": i, "w": w, "a": round(l["a"] + s, 3), "b": round(l["a"] + e, 3)})
json.dump(out, open("words.json", "w"), ensure_ascii=False); print(len(out))
