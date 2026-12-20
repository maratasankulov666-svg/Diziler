# Склейка озвучки + тайминги: voice.wav, lines.json (начало/конец каждой строки), words.json (слова сценария с временем).
import json, re, subprocess, sys, numpy as np, soundfile as sf, librosa
from faster_whisper import WhisperModel
from script import S
TEMPO = float(sys.argv[1]) if len(sys.argv) > 1 else 1.0
SR = 48000; LEAD = 0.5
TRIM = "silenceremove=start_periods=1:start_threshold=-42dB,areverse,silenceremove=start_periods=1:start_threshold=-42dB,areverse"
FX = {"narr": f"{TRIM},atempo={TEMPO}", "sys": f"{TRIM},atempo={TEMPO * 0.97},highpass=f=180,lowpass=f=6000,aecho=0.8:0.6:28|47:0.25|0.18,volume=0.95"}
asr = WhisperModel("small", device="cpu", compute_type="int8")
out = [np.zeros(int(LEAD * SR), np.float32)]; t = LEAD; lines = []; words = []
for i, (spk, text, gap) in enumerate(S):
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"vo/s{i:02d}.wav", "-af", FX[spk], "-ar", str(SR), "-ac", "1", f"vo/p{i:02d}.wav"], check=True)
    w, _ = sf.read(f"vo/p{i:02d}.wav", dtype="float32"); d = len(w) / SR
    sw = text.split(); a16 = librosa.resample(w, orig_sr=SR, target_sr=16000)
    ww = [x for s in asr.transcribe(a16, language="ru", word_timestamps=True)[0] for x in s.words]
    if len(ww) == len(sw): tt = [(x.start, x.end) for x in ww]
    else:  # пропорционально длине слов между первым и последним распознанным
        a0 = ww[0].start if ww else 0; a1 = ww[-1].end if ww else d; L = sum(len(x) + 1 for x in sw); c = 0; tt = []
        for x in sw: s0 = a0 + (a1 - a0) * c / L; c += len(x) + 1; tt.append((s0, a0 + (a1 - a0) * c / L))
    for x, (s0, s1) in zip(sw, tt): words.append({"w": x, "a": round(t + s0, 3), "b": round(t + s1, 3), "line": i, "spk": spk})
    lines.append({"i": i, "spk": spk, "text": text, "a": round(t, 3), "b": round(t + d, 3)})
    out.append(w); g = gap / TEMPO; out.append(np.zeros(int(g * SR), np.float32)); t += d + g
out.append(np.zeros(int(1.2 * SR), np.float32)); v = np.concatenate(out)
sf.write("voice.wav", v, SR); json.dump(lines, open("lines.json", "w"), ensure_ascii=False, indent=0); json.dump(words, open("words.json", "w"), ensure_ascii=False)
n = sum(len(x[1].split()) for x in S); print("dur", round(len(v) / SR, 2), "words", n, "wpm", round(n / (len(v) / SR) * 60))
