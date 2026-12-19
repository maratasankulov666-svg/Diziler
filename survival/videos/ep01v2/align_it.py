# Склейка ИТАЛЬЯНСКОЙ озвучки ep01v2 (vo_it/ -> it/voice.wav, it/words.json). Паузы те же, что в align.py.
# python align_it.py 78 [TEMPO=1.0]
import json, re, numpy as np, soundfile as sf, librosa, subprocess, sys
from faster_whisper import WhisperModel
paras = json.load(open("paras_it.json")); N = int(sys.argv[1]); TEMPO = float(sys.argv[2]) if len(sys.argv) > 2 else 1.0
META = json.load(open("meta.json")); SR = 48000; out = []; parts = []; t = .35
wm = WhisperModel("small", device="cpu", compute_type="int8")
for i in range(N):
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"vo_it/p{i:03d}.wav", "-af", f"atempo={TEMPO},silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse", "-ar", str(SR), "-ac", "1", f"/tmp/voit_{i}.wav"], check=True)
    a, _ = sf.read(f"/tmp/voit_{i}.wav"); y = librosa.resample(a.astype(np.float32), orig_sr=SR, target_sr=16000)
    need = len(paras[i].split()); best = []
    for opt in (dict(initial_prompt=paras[i]), dict(condition_on_previous_text=False), dict(condition_on_previous_text=False, beam_size=1), dict(initial_prompt=paras[i], condition_on_previous_text=False, temperature=0.2)):
        segs, _ = wm.transcribe(y, language="it", word_timestamps=True, **opt)
        ws = [w for s_ in segs for w in s_.words]
        if abs(len(ws) - need) < abs(len(best) - need): best = ws
        if abs(len(ws) - need) <= need * .05: break
    if abs(len(best) - need) > need * .07: print("WARN para", i, len(best), need, flush=True)
    for w in best: out.append({"w": w.word.strip(), "s": round(t + w.start, 3), "e": round(t + w.end, 3), "p": i})
    parts.append(np.zeros(int(t * SR) - sum(len(p) for p in parts))); parts.append(a); t += len(a) / SR + (2.2 if i + 1 < len(META) and any(x.startswith('@ card') for x in META[i + 1]['at']) else 1.1 if i in (2, 6) else .7)
total = t + .8; v = np.concatenate(parts); v = np.concatenate([v, np.zeros(int(total * SR) - len(v))])
sf.write("it/voice.wav", v.astype(np.float32), SR)
json.dump({"duration": round(total, 3), "words": out}, open("it/words.json", "w"))
print("duration", round(total, 2), "words", len(out), "wpm", round(len(out) / (total / 60)))
