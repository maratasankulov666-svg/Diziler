# Склейка строк (тишина обрезана, темп TEMPO, паузы GAP) -> voice.wav + words.json [{w,s,e,beat}]
import json, subprocess, re, difflib, numpy as np, soundfile as sf, sys
TEMPO = float(sys.argv[1]) if len(sys.argv) > 1 else 1.06
lines = json.load(open("lines.json")); SR = 24000
GAP = {0: .35, 3: .1, 4: .25, 6: .15, 9: .3, 10: .35, 11: .3}
TRIM = "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse"
parts, offs, t = [], [], 0.15
parts.append(np.zeros(int(.15 * SR), np.float32))
for i in range(len(lines)):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", f"vo/l{i:02d}.wav", "-af", f"{TRIM},atempo={TEMPO}", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout
    x = np.frombuffer(raw, np.float32); offs.append(t); parts.append(x); t += len(x) / SR
    g = GAP.get(i, .12); parts.append(np.zeros(int(g * SR), np.float32)); t += g
v = np.concatenate(parts); sf.write("voice.wav", v, SR)
from faster_whisper import WhisperModel
wm = WhisperModel("small.en", device="cpu", compute_type="int8")
y = subprocess.run(["ffmpeg", "-v", "error", "-i", "voice.wav", "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], capture_output=True).stdout
segs, _ = wm.transcribe(np.frombuffer(y, np.float32), language="en", word_timestamps=True, vad_filter=True)
hyp = [(w.word.strip(), w.start, w.end) for s in segs for w in s.words]
ref = [(w, b) for b, l in enumerate(lines) for w in l.split()]
n = lambda w: re.sub(r"[^a-z0-9']", "", w.lower())
sm = difflib.SequenceMatcher(None, [n(w) for w, _ in ref], [n(h[0]) for h in hyp], autojunk=False)
out = [None] * len(ref)
for a, b, k in sm.get_matching_blocks():
    for j in range(k): out[a + j] = {"w": ref[a + j][0], "s": round(hyp[b + j][1], 3), "e": round(hyp[b + j][2], 3), "beat": ref[a + j][1]}
for i in range(len(out)):  # дыры — интерполяция
    if out[i] is None:
        p = next((out[j] for j in range(i - 1, -1, -1) if out[j]), None); q = next((out[j] for j in range(i + 1, len(out)) if out[j]), None)
        s = p["e"] if p else 0; e = q["s"] if q else s + .3
        out[i] = {"w": ref[i][0], "s": round(s, 3), "e": round(max(e, s + .05), 3), "beat": ref[i][1]}
json.dump(out, open("words.json", "w"), indent=0)
print(f"voice {len(v)/SR:.1f}s, words {len(out)}, matched {sum(k for *_, k in sm.get_matching_blocks())}")
