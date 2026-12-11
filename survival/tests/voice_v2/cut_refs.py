# Восстанавливает эталоны рассказчика ref_<mood>.wav из golos_C.mp3 (4 фразы: tense, whisper, excited, dark; story = tense).
# Разрез по паузам между фразами (Whisper-сегменты). Запуск из tests/voice_v2 в /home/user/.venvs/qwen.
import json, numpy as np, librosa, soundfile as sf
from faster_whisper import WhisperModel
y, sr = librosa.load("golos_C.mp3", sr=24000); y16 = librosa.resample(y, orig_sr=sr, target_sr=16000)
segs, _ = WhisperModel("small.en", device="cpu", compute_type="int8").transcribe(y16, language="en", word_timestamps=True)
ws = [w for s in segs for w in s.words]; print(" ".join(w.word for w in ws))
refs = json.load(open("refs.json")); starts = {"tense": "At", "whisper": "Except", "excited": "Within", "dark": "And"}
idx = {}
for k, w0 in starts.items():
    idx[k] = next(i for i, w in enumerate(ws) if w.word.strip().lower().startswith(w0.lower()) and all(i > j for j in idx.values()))
order = list(starts); bounds = []
for j, k in enumerate(order):
    a = max(0, ws[idx[k]].start - .08); b = min(ws[idx[order[j + 1]] - 1].end + .15, ws[idx[order[j + 1]]].start - .1) if j + 1 < len(order) else ws[-1].end + .2
    seg = y[int(a * sr):int(b * sr)]; sf.write(f"ref_{k}.wav", seg, sr); print(k, round(a, 2), round(b, 2))
sf.write("ref_story.wav", sf.read("ref_tense.wav")[0], sr)
