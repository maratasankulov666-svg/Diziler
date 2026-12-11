# Склейка озвучки ep04: темп до ~158 сл/мин, паузы между абзацами (перед карточками DAY/MONTH — 2.2 с), тайминги слов Whisper.
# python align.py [TEMPO]  -> voice.wav, words.json
import json, numpy as np, soundfile as sf, librosa, subprocess, sys, os
from faster_whisper import WhisperModel
paras = json.load(open("paras.json")); TEMPO = float(sys.argv[1]) if len(sys.argv) > 1 else .9
CARDS = {4, 12, 25, 30, 40, 47, 53, 59, 74, 77, 84, 85, 99}       # абзацы, перед которыми карточка DAY/MONTH
LONG = {2, 3, 11, 16, 24, 29, 39, 46, 52, 58, 62, 67, 70, 71, 76, 81, 82, 92, 96, 98, 102}   # смысловые паузы
SR = 48000; out = []; parts = []; t = .35; N = sum(os.path.exists(f"vo/p{i:03d}.wav") for i in range(len(paras)))
wm = WhisperModel("small.en", device="cpu", compute_type="int8")
for i in range(N):
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"vo/p{i:03d}.wav", "-af", f"atempo={TEMPO},silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse", "-ar", str(SR), "-ac", "1", f"/tmp/vo_{i}.wav"], check=True)
    a, _ = sf.read(f"/tmp/vo_{i}.wav"); y = librosa.resample(a.astype(np.float32), orig_sr=SR, target_sr=16000)
    need = len(paras[i].split()); best = []
    for opt in (dict(initial_prompt=paras[i]), dict(condition_on_previous_text=False), dict(condition_on_previous_text=False, beam_size=1)):
        segs, _ = wm.transcribe(y, language="en", word_timestamps=True, **opt)
        ws = [w for s_ in segs for w in s_.words]
        if abs(len(ws) - need) < abs(len(best) - need): best = ws
        if abs(len(ws) - need) <= need * .05: break
    if abs(len(best) - need) > need * .07: print("WARN para", i, len(best), need, flush=True)
    for w in best: out.append({"w": w.word.strip(), "s": round(t + w.start, 3), "e": round(t + w.end, 3), "p": i})
    parts.append(np.zeros(int(t * SR) - sum(len(p) for p in parts))); parts.append(a)
    t += len(a) / SR + ((2.7 if i + 1 == 4 else 2.0) if i + 1 in CARDS else 1.1 if i in LONG else .6)
total = t + 1.5; v = np.concatenate(parts); v = np.concatenate([v, np.zeros(int(total * SR) - len(v))])
sf.write("voice.wav", v.astype(np.float32), SR)
json.dump({"duration": round(total, 3), "words": out}, open("words.json", "w"))
print("paras", N, "duration", round(total, 2), "words", len(out), "wpm", round(len(out) / (total / 60)))
