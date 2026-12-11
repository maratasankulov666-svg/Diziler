# Склейка фраз -> voice.wav (темп до ~165 сл/мин), Whisper-тайминги слов -> words.json для story.ts
import glob, json, re, subprocess, numpy as np, soundfile as sf, librosa, sys
from faster_whisper import WhisperModel
SR = 24000
GAP = {6: 0.45, 12: 0.45, 1: 0.35, 5: 0.25, 9: 0.35}
parts = []
for i, f in enumerate(sorted(glob.glob("vo/l*.wav"))):
    a, sr = librosa.load(f, sr=SR); a, _ = librosa.effects.trim(a, top_db=38)
    parts += [np.zeros(int(GAP.get(i, 0.22) * SR)) if i else np.zeros(int(0.08 * SR)), a]
v = np.concatenate(parts + [np.zeros(int(0.15 * SR))])
sf.write("voice_raw.wav", v, SR)
lines = [re.sub(r"^\d+\.\s*", "", l.strip()) for l in open("SCRIPT.md").read().split("## Текст")[1].strip().splitlines() if l.strip()]
nw = sum(len(l.split()) for l in lines)
wpm = nw / (len(v) / SR) * 60
tempo = float(sys.argv[1]) if len(sys.argv) > 1 else min(1.25, max(1.0, 165 / wpm))
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "voice_raw.wav", "-af", f"atempo={tempo:.3f},highpass=f=70", "voice.wav"], check=True)
print("wpm raw", round(wpm), "tempo", round(tempo, 3), "dur", round(len(v) / SR / tempo, 2))
a, _ = librosa.load("voice.wav", sr=16000)
m = WhisperModel("small", device="cpu", compute_type="int8")
segs, _ = m.transcribe(a, language="en", word_timestamps=True, vad_filter=True)
hyp = [(re.sub(r"[^a-z0-9']", "", w.word.lower()), w.start, w.end) for s in segs for w in s.words]
hyp = [h for h in hyp if h[0]]
# align to the script tokens (numbers spelled out in the script)
norm = lambda t: [x for x in re.sub(r"[^a-z0-9' -]", "", t.lower()).replace("-", " ").split() if x]
ref = [w for l in lines for w in norm(l)]
import difflib
sm = difflib.SequenceMatcher(None, ref, [h[0] for h in hyp], autojunk=False)
out = [None] * len(ref)
for tag, i1, i2, j1, j2 in sm.get_opcodes():
    if tag == "equal":
        for k in range(i2 - i1): out[i1 + k] = (hyp[j1 + k][1], hyp[j1 + k][2])
    elif j2 > j1:  # replace: spread the hyp span over the ref words
        t0, t1 = hyp[j1][1], hyp[j2 - 1][2]
        for k in range(i2 - i1): out[i1 + k] = (t0 + (t1 - t0) * k / (i2 - i1), t0 + (t1 - t0) * (k + 1) / (i2 - i1))
for i in range(len(out)):  # fill gaps by interpolation
    if out[i] is None:
        a0 = next((out[j][1] for j in range(i - 1, -1, -1) if out[j]), 0); b0 = next((out[j][0] for j in range(i + 1, len(out)) if out[j]), a0 + 0.3)
        out[i] = (a0, (a0 + b0) / 2)
words = [{"w": w, "s": round(s, 3), "e": round(e, 3)} for w, (s, e) in zip(ref, out)]
json.dump(words, open("../../c3d/src/videos/desert/words.json", "w"))
json.dump(words, open("words.json", "w"))
print("matched", sum(1 for t, *_ in sm.get_opcodes() if t == "equal"), "ratio", round(sm.ratio(), 3), "end", words[-1]["e"])
