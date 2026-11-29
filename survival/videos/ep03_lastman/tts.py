# Озвучка ep03 — ЖИВОЙ рассказчик (отзыв: «не монотонно, интереснее»).
# Рассказчик: клон Qwen3-TTS Base от эталонов по настроению (tests/voice_v2/ref_<mood>.wav: story, tense, whisper, excited, dark),
# каждый кусок абзаца — своим настроением (script.py: n(MOOD, text)), плюс темп и пауза по настроению.
# Персонажи: VoiceDesign-эталон -> клон Base. Проверка Whisper, до 3 попыток. Запуск: python tts.py [a b]
import os, re, sys, json, time, subprocess, torch, soundfile as sf, numpy as np, difflib, librosa
from qwen_tts import Qwen3TTSModel
torch.set_num_threads(4); os.makedirs("vo/seg", exist_ok=True)
VREF = "../../tests/voice_v2"
paras = json.load(open("paras.json")); segs = json.load(open("segs.json"))
if isinstance(segs, list):   # [{p, spk, text}] -> {p: [[spk, text]]}
    d = {}; [d.setdefault(str(s["p"]), []).append([s["spk"], s["text"]]) for s in segs]; segs = d
a, b = (int(sys.argv[1]), int(sys.argv[2])) if len(sys.argv) > 2 else (0, len(paras))
MODE = os.environ.get("NARR", "C")   # A — ровный клон, B — один выразительный эталон, C — эталон по настроению
MOODS = {"story": "Here's the thing nobody tells you about the end of the world. It's quiet. Really quiet. And then it isn't.",
         "tense": "Nobody saw it coming. Not the scientists. Not the soldiers. Not you.",
         "whisper": "But somebody was watching. And they knew your name.",
         "excited": "Forty million views overnight! Your face is on every screen on the planet!",
         "dark": "She looked at you for a long time. Then she picked up the phone."}
VOICES = {
  "lena": ("A woman in her early thirties, American, warm, quick and a little wry, a journalist; natural, intimate, talks to one person like in a film.",
           "Relax. If I wanted to sell you out, I'd have done it at the last gas station."),
  "scientist": ("A woman in her fifties, precise, calm, tired, slightly British accent, a senior scientist speaking quietly at a kitchen table.",
                "I've looked at a lot of blood in my life. I've never seen anything like yours."),
  "victor": ("A man in his sixties, cold, slow, deep and calm voice with a slight Eastern European accent, a submarine captain who never raises his voice.",
             "I have waited a long time in the dark. I can wait a little longer."),
  "radio": ("A professional female news anchor, clear, serious, steady, broadcast style.",
            "This is an emergency broadcast. Please remain in your homes."),
  "cashier": ("A nineteen year old American girl, shocked and excited, breathless, talking fast.",
              "No way. No way! Are you serious right now?"),
  "official": ("A woman in her forties, government official, polite, cold, perfectly controlled, every word measured.",
               "Please, sit down. This won't take long. We just need your signature."),
}
FX = {"narr": "anull", "lena": "highpass=f=80", "scientist": "highpass=f=80", "victor": "highpass=f=70", "cashier": "highpass=f=90", "official": "highpass=f=80",
      "victor_radio": "highpass=f=300,lowpass=f=3400,acompressor=threshold=0.1:ratio=4,volume=1.2",
      "radio": "highpass=f=250,lowpass=f=4500,acompressor=threshold=0.1:ratio=3,volume=1.1"}
MOODFX = {"story": "anull", "tense": "atempo=0.97", "whisper": "atempo=0.93,volume=0.8", "excited": "atempo=1.04,volume=1.08", "dark": "atempo=0.95"}
GAP = {"whisper": .75, "dark": .55}   # пауза ПЕРЕД куском этого настроения
TRIM = "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse"
if any(not os.path.exists(f"ref_{k}.wav") for k in VOICES):
    dm = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign", device_map="cpu", dtype=torch.bfloat16)
    for k, (ins, line) in VOICES.items():
        if os.path.exists(f"ref_{k}.wav"): continue
        w, sr = dm.generate_voice_design(text=line, instruct=ins, language="English"); sf.write(f"ref_{k}.wav", w[0], sr); print("ref", k, flush=True)
    del dm
m = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-Base", device_map="cpu", dtype=torch.bfloat16)
PR = {}
if MODE == "A": PR["narr"] = m.create_voice_clone_prompt(ref_audio=f"{VREF}/ref_A.wav", ref_text=open(f"{VREF}/ref_A.txt").read().strip())
for k, line in MOODS.items(): PR["narr:" + k] = m.create_voice_clone_prompt(ref_audio=f"{VREF}/ref_{k}.wav", ref_text=line)
for k, (ins, line) in VOICES.items(): PR[k] = m.create_voice_clone_prompt(ref_audio=f"ref_{k}.wav", ref_text=line)
PR["victor_radio"] = PR["victor"]
def prompt_for(spk):
    # «excited»-эталон у VoiceDesign выходит на ~200 Гц (звучит как другой человек) -> азарт даём эталоном story + темп/громкость
    if spk.startswith("narr"): return PR["narr"] if MODE == "A" else PR["narr:story"] if MODE in ("B",) or spk == "narr:excited" else PR.get(spk, PR["narr:story"])
    return PR[spk]
from faster_whisper import WhisperModel
wm = WhisperModel("small.en", device="cpu", compute_type="int8")
NUMW = set("zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty thirty forty fifty sixty seventy eighty ninety hundred thousand million billion first second third percent".split())
words = lambda t: [w for w in re.findall(r"[a-z']+", re.sub(r"[0-9][0-9,.%]*(st|nd|rd|th|s)?", " ", t.lower())) if w not in NUMW and w != "and"]
def gen(text, spk, out):
    if os.path.exists(out): return
    best = None
    for attempt in range(3):
        t = time.time(); w, sr = m.generate_voice_clone(text=text, language="English", voice_clone_prompt=prompt_for(spk))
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
    parts = segs.get(str(i), [["narr:story", paras[i]]]); cat = []
    for j, (spk, text) in enumerate(parts):
        raw = f"vo/seg/p{i:03d}_{j}_{spk.replace(':', '-')}.wav"; gen(text, spk, raw)
        mood = spk.split(":")[1] if spk.startswith("narr:") else None
        af = (MOODFX.get(mood, "anull") if mood and MODE != "A" else FX.get(spk.split(":")[0], "anull"))
        proc = raw.replace(".wav", "_fx.wav")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-af", f"{af},{TRIM}", "-ar", "24000", "-ac", "1", proc], check=True)
        x, sr = sf.read(proc)
        if j: cat.append(np.zeros(int((GAP.get(mood, .3) if MODE != "A" else .3) * sr)))
        cat.append(x)
    sf.write(out, np.concatenate(cat).astype(np.float32), 24000); print("PARA", i, flush=True)
print("ALL_DONE", flush=True)
