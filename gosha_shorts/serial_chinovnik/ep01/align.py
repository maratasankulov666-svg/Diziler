# Склейка реплик: voice.wav (48k), lines.json (начало/конец), mouth.json (открытие рта по кадрам 30 fps для говорящего).
import json, subprocess, sys, numpy as np, soundfile as sf
from script import S
TEMPO = float(sys.argv[1]) if len(sys.argv) > 1 else 1.05
SR = 48000; FPS = 30; LEAD = 0.4
TRIM = "silenceremove=start_periods=1:start_threshold=-42dB,areverse,silenceremove=start_periods=1:start_threshold=-42dB,areverse"
FX = {k: f"{TRIM},atempo={TEMPO}" for k in ("bel", "mih", "dima", "korn", "stas", "ser", "zhek")}
FX["think"] = f"{TRIM},atempo={TEMPO},lowpass=f=7000,aecho=0.8:0.7:60|110:0.3|0.2,volume=0.9"
PHONE = {10, 17, 19}  # голос из телефона
HALL = {5, 6, 7, 8}  # эхо коридора
out = [np.zeros(int(LEAD * SR), np.float32)]; t = LEAD; lines = []
for i, (spk, text, gap, tag) in enumerate(S):
    af = FX[spk] + (",highpass=f=350,lowpass=f=3400,acompressor=threshold=0.1:ratio=4" if i in PHONE else "") + (",aecho=0.8:0.5:50:0.2" if i in HALL else "")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"vo/s{i:02d}.wav", "-af", af, "-ar", str(SR), "-ac", "1", f"vo/p{i:02d}.wav"], check=True)
    w, _ = sf.read(f"vo/p{i:02d}.wav", dtype="float32"); d = len(w) / SR
    lines.append({"i": i, "spk": spk, "text": text, "a": round(t, 3), "b": round(t + d, 3)})
    out.append(w); out.append(np.zeros(int(gap / TEMPO * SR), np.float32)); t += d + gap / TEMPO
out.append(np.zeros(int(6.0 * SR), np.float32)); v = np.concatenate(out)
sf.write("voice.wav", v, SR)
hop = SR // FPS; n = len(v) // hop
rms = np.array([np.sqrt(np.mean(v[k * hop:(k + 1) * hop] ** 2)) for k in range(n)])
m = np.zeros(n)
for L in lines:
    a, b = int(L["a"] * FPS), int(L["b"] * FPS); seg = rms[a:b]
    if len(seg): m[a:b] = np.clip(seg / (np.percentile(seg, 90) + 1e-6), 0, 1.2)
m = np.convolve(m, [.25, .5, .25], "same"); m = np.where(m < .18, 0, np.minimum(m, 1))
json.dump(lines, open("lines.json", "w"), ensure_ascii=False, indent=0)
json.dump([round(float(x), 2) for x in m], open("mouth.json", "w"))
print("dur", round(len(v) / SR, 2), "frames", n)
