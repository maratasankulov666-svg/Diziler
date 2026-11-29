# Озвучка ep02: рассказчик — клон голоса A (Qwen3-TTS Base 1.7B, ref_voice.wav), персонажи — эталон VoiceDesign -> клон Base.
# Абзацы из paras.json, куски по голосам из segs.json. Проверка Whisper, до 3 попыток. Запуск: python tts.py [a b]
import os, re, sys, json, time, subprocess, torch, soundfile as sf, numpy as np, difflib, librosa
from qwen_tts import Qwen3TTSModel
torch.set_num_threads(4); os.makedirs("vo/seg", exist_ok=True)
paras = json.load(open("paras.json")); segs = json.load(open("segs.json"))
a, b = (int(sys.argv[1]), int(sys.argv[2])) if len(sys.argv) > 2 else (0, len(paras))
VOICES = {
  "henrik": ("An elderly Scandinavian man in his sixties speaking English with a light Nordic accent. Low, gentle, slightly hoarse and tired voice, "
             "warm and kind, a little sad. He talks quietly to one person, like a real character in a film, not a narrator.",
             "I've been watching this sky for forty years. I know when it's lying to me."),
  "dalton": ("A big middle-aged British man with a deep, calm, gravelly voice. Firm, practical and in control, not shouting, slightly weary. "
             "He talks to one person standing in front of him, like a character in a film, not a narrator.",
             "Nobody here wants trouble. We just want to get through the winter."),
  "pilot":  ("A calm professional female airline pilot in her forties, American accent. Clear, steady, warm but efficient, speaking on the radio, "
             "like a real pilot talking to a control tower.",
             "Tower, we have you in sight. Descending now, we'll be with you shortly."),
}
FX = {"narr": "anull", "henrik": "highpass=f=80,lowpass=f=9000", "dalton": "highpass=f=70,lowpass=f=8500",
      "henrik_radio": "highpass=f=300,lowpass=f=3400,acompressor=threshold=0.1:ratio=4,volume=1.2",
      "pilot": "highpass=f=320,lowpass=f=3300,acompressor=threshold=0.1:ratio=4,volume=1.2"}
TRIM = "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse"
if any(not os.path.exists(f"ref_{k}.wav") for k in VOICES):
    d = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign", device_map="cpu", dtype=torch.bfloat16)
    for k, (ins, line) in VOICES.items():
        if os.path.exists(f"ref_{k}.wav"): continue
        w, sr = d.generate_voice_design(text=line, instruct=ins, language="English"); sf.write(f"ref_{k}.wav", w[0], sr); print("ref", k, flush=True)
    del d
m = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-Base", device_map="cpu", dtype=torch.bfloat16)
PR = {"narr": m.create_voice_clone_prompt(ref_audio="ref_voice.wav", ref_text=open("ref_voice.txt").read().strip())}
for k, (ins, line) in VOICES.items(): PR[k] = m.create_voice_clone_prompt(ref_audio=f"ref_{k}.wav", ref_text=line)
PR["henrik_radio"] = PR["henrik"]
from faster_whisper import WhisperModel
wm = WhisperModel("small.en", device="cpu", compute_type="int8")
NUMW = set("zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty thirty forty fifty sixty seventy eighty ninety hundred thousand million first second third fourth seventieth percent".split())
words = lambda t: [w for w in re.findall(r"[a-z']+", re.sub(r"[0-9][0-9,.%]*(st|nd|rd|th|s)?", " ", t.lower())) if w not in NUMW and w != "and"]
def gen(text, spk, out):
    if os.path.exists(out): return
    best = None
    for attempt in range(3):
        t = time.time(); w, sr = m.generate_voice_clone(text=text, language="English", voice_clone_prompt=PR[spk])
        x = w[0]; y = librosa.resample(x.astype(np.float32), orig_sr=sr, target_sr=16000)
        hyp = " ".join(s.text for s in wm.transcribe(y, language="en")[0])
        acc = difflib.SequenceMatcher(None, words(text), words(hyp)).ratio()
        if best is None or acc > best[0]: best = (acc, x, sr)
        print(f"{out} try{attempt} {time.time()-t:.0f}s audio {len(x)/sr:.1f}s acc {acc:.3f}", flush=True)
        if acc >= 0.92: break
    sf.write(out, best[1], best[2])
for i in range(a, b):
    out = f"vo/p{i:03d}.wav"
    if os.path.exists(out): continue
    parts = segs.get(str(i), [["narr", paras[i]]]); files = []
    for j, (spk, text) in enumerate(parts):
        raw = f"vo/seg/p{i:03d}_{j}_{spk}.wav"; gen(text, spk, raw)
        proc = raw.replace(".wav", "_fx.wav")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-af", f"{FX[spk]},{TRIM}", "-ar", "24000", "-ac", "1", proc], check=True)
        files.append(proc)
    cat = []
    for f in files: x, sr = sf.read(f); cat += [x, np.zeros(int(.3 * sr))]
    sf.write(out, np.concatenate(cat[:-1]).astype(np.float32), 24000); print("PARA", i, flush=True)
print("ALL_DONE", flush=True)
