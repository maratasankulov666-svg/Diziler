# Склейка ИТАЛЬЯНСКОЙ озвучки ep05 (vo_it/ -> it/voice.wav, it/words.json). Паузы те же, что в align.py.
# python align.py [TEMPO]  -> voice.wav, words.json
import json, numpy as np, soundfile as sf, librosa, subprocess, sys, os
from faster_whisper import WhisperModel
paras = json.load(open("paras_it.json")); TEMPO = float(sys.argv[1]) if len(sys.argv) > 1 else .9
CARDS = {12, 21, 27, 32, 44, 51, 59, 70, 88}   # абзацы, перед которыми карточка DAY на весь экран (как в align.py)
LONG = {4, 11, 20, 26, 31, 37, 43, 50, 55, 58, 61, 69, 77, 83, 87, 89, 92, 94}   # смысловые паузы (как в align.py)
SR = 48000; out = []; parts = []; t = .35; N = sum(os.path.exists(f"vo_it/p{i:03d}.wav") for i in range(len(paras)))
wm = WhisperModel("small", device="cpu", compute_type="int8")
for i in range(N):
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"vo_it/p{i:03d}.wav", "-af", f"atempo={TEMPO},silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse", "-ar", str(SR), "-ac", "1", f"/tmp/voit_{i}.wav"], check=True)
    a, _ = sf.read(f"/tmp/voit_{i}.wav"); y = librosa.resample(a.astype(np.float32), orig_sr=SR, target_sr=16000)
    need = len(paras[i].split()); best = []
    for opt in (dict(initial_prompt=paras[i]), dict(condition_on_previous_text=False), dict(condition_on_previous_text=False, beam_size=1)):
        segs, _ = wm.transcribe(y, language="it", word_timestamps=True, **opt)
        ws = [w for s_ in segs for w in s_.words]
        if abs(len(ws) - need) < abs(len(best) - need): best = ws
        if abs(len(ws) - need) <= need * .05: break
    if abs(len(best) - need) > need * .07: print("WARN para", i, len(best), need, flush=True)
    for w in best: out.append({"w": w.word.strip(), "s": round(t + w.start, 3), "e": round(t + w.end, 3), "p": i})
    parts.append(np.zeros(int(t * SR) - sum(len(p) for p in parts))); parts.append(a)
    t += len(a) / SR + (2.0 if i + 1 in CARDS else 1.1 if i in LONG else .6)
total = t + 1.5; v = np.concatenate(parts); v = np.concatenate([v, np.zeros(int(total * SR) - len(v))])
sf.write("it/voice.wav", v.astype(np.float32), SR)
json.dump({"duration": round(total, 3), "words": out}, open("it/words.json", "w"))
print("paras", N, "duration", round(total, 2), "words", len(out), "wpm", round(len(out) / (total / 60)))
