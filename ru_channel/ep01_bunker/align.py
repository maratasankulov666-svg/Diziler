# Склейка озвучки RU ep01: atempo (Fish ~138 -> ~126 сл/мин), паузы между абзацами (перед карточками — 2 с), тайминги слов Whisper (ru).
# python align.py [TEMPO] -> voice.wav, words.json
import json, numpy as np, soundfile as sf, librosa, subprocess, sys, os
from faster_whisper import WhisperModel
paras = json.load(open("paras.json")); TEMPO = float(sys.argv[1]) if len(sys.argv) > 1 else .913
CARDS = {11, 29, 36, 40, 44, 50, 52, 65, 69, 73, 78, 86, 92, 94, 98, 101, 106}
LONG = {3, 10, 22, 35, 43, 49, 51, 57, 64, 77, 85, 88, 97, 100, 102, 105, 109, 113, 118, 120}
SR = 48000; out = []; parts = []; t = .35; N = sum(os.path.exists(f"vo/p{i:03d}.wav") for i in range(len(paras)))
wm = WhisperModel("small", device="cpu", compute_type="int8")
for i in range(N):
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"vo/p{i:03d}.wav", "-af", f"atempo={TEMPO},silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse", "-ar", str(SR), "-ac", "1", f"/tmp/vo_{i}.wav"], check=True)
    a, _ = sf.read(f"/tmp/vo_{i}.wav"); y = librosa.resample(a.astype(np.float32), orig_sr=SR, target_sr=16000)
    need = len(paras[i].split()); best = []
    for opt in (dict(initial_prompt=paras[i]), dict(condition_on_previous_text=False)):
        segs, _ = wm.transcribe(y, language="ru", word_timestamps=True, **opt)
        ws = [w for s_ in segs for w in s_.words]
        if abs(len(ws) - need) < abs(len(best) - need) or not best: best = ws
        if abs(len(ws) - need) <= need * .06: break
    # тексты субтитров — из сценария (правильное написание), время — из Whisper (по числу слов)
    toks = paras[i].split()
    for k, w in enumerate(toks):
        j = min(len(best) - 1, round(k * len(best) / len(toks))) if best else 0
        s = best[j].start if best else k * .4; e = best[min(len(best) - 1, round((k + 1) * len(best) / len(toks)) - 1)].end if best else s + .35
        out.append({"w": w, "s": round(t + s, 3), "e": round(t + max(e, s + .08), 3), "p": i})
    if abs(len(best) - need) > need * .1: print("WARN para", i, len(best), need, flush=True)
    parts.append(np.zeros(int(t * SR) - sum(len(p) for p in parts))); parts.append(a)
    t += len(a) / SR + (2.0 if i + 1 in CARDS else 1.0 if i in LONG else .5)
total = t + 2.0; v = np.concatenate(parts); v = np.concatenate([v, np.zeros(int(total * SR) - len(v))])
sf.write("voice.wav", v.astype(np.float32), SR)
json.dump({"duration": round(total, 3), "words": out}, open("words.json", "w"), ensure_ascii=False)
print("paras", N, "duration", round(total, 2), "words", len(out), "wpm", round(len(out) / (total / 60)))
