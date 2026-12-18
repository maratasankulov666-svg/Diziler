# Склейка ИТАЛЬЯНСКОЙ озвучки (eN/it/vo -> eN/it/voice.wav, words.json), паузы как в align.py. Whisper small, it.
# /opt/dizi-venv/bin/python align_it.py e1 1.0 "6,10,14,24,29" .55
import json, numpy as np, soundfile as sf, librosa, subprocess, sys, os
from faster_whisper import WhisperModel
D = sys.argv[1]; TEMPO = float(sys.argv[2]); CARDS = {int(x) for x in sys.argv[3].split(',')} if len(sys.argv) > 3 and sys.argv[3] else set()
GAP = float(sys.argv[4]) if len(sys.argv) > 4 else .55
D = D + "/it"; paras = json.load(open(f"{D}/paras_it.json")); SR = 48000; out = []; parts = []; t = .35
wm = WhisperModel("small", device="cpu", compute_type="int8")
for i in range(len(paras)):
    tmp = f"/tmp/alit_{D.replace('/','_')}_{i}.wav"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{D}/vo/p{i:03d}.wav", "-af", f"atempo={TEMPO},silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse", "-ar", str(SR), "-ac", "1", tmp], check=True)
    a, _ = sf.read(tmp); y = librosa.resample(a.astype(np.float32), orig_sr=SR, target_sr=16000)
    need = len(paras[i].split()); best = []
    for opt in (dict(initial_prompt=paras[i]), dict(condition_on_previous_text=False)):
        segs, _ = wm.transcribe(y, language="it", word_timestamps=True, **opt)
        ws = [w for s_ in segs for w in s_.words]
        if abs(len(ws) - need) < abs(len(best) - need) or not best: best = ws
        if abs(len(ws) - need) <= need * .05: break
    if abs(len(best) - need) > need * .08: print("WARN para", i, len(best), need, flush=True)
    for w in best: out.append({"w": w.word.strip(), "s": round(t + w.start, 3), "e": round(t + w.end, 3), "p": i})
    parts.append(np.zeros(int(t * SR) - sum(len(p) for p in parts))); parts.append(a)
    t += len(a) / SR + (2.0 if i + 1 in CARDS else GAP)
total = t + 1.2; v = np.concatenate(parts); v = np.concatenate([v, np.zeros(int(total * SR) - len(v))])
sf.write(f"{D}/voice.wav", v.astype(np.float32), SR)
json.dump({"duration": round(total, 3), "words": out}, open(f"{D}/words.json", "w"))
print(D, "paras", len(paras), "duration", round(total, 2), "words", len(out), "wpm", round(len(out) / (total / 60)))
