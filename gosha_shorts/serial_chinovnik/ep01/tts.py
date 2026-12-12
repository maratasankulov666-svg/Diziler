# Озвучка Fish S3 Pro, разные голоса; проверка Whisper (лучший из 3 дублей).
import os, re, sys, time, difflib, librosa
sys.path.insert(0, "../../../tools"); from fish_tts import speak
from faster_whisper import WhisperModel
from script import S
V = {"bel": "e9fe51c1d34045b0b7484b2e3e9583c8", "think": "e9fe51c1d34045b0b7484b2e3e9583c8",  # Беляков: «Чиновник Уверенный мужской бас»
     "mih": "d4c7de3cd59e4136b81447991ccd1358",   # Михалыч: «Дед»
     "dima": "76d4aadd0fdf40fabdf0364a70efb99e",  # Дима: «Голос мальчика»
     "korn": "829eba07f0b9490d8347aa54d140f3a7",  # Корнеев: «Мужской» (мягкий, вкрадчивый)
     "stas": "6241e049c8264a31b919f8436c28eef4", "ser": "917bfdf4ab0d4568b5a013936ab0ffce", "zhek": "497a2581567a4a91992ae375f64d0be2"}
asr = WhisperModel("small", device="cpu", compute_type="int8")
DIG = lambda s: s
norm = lambda s: DIG(s) and "".join(re.findall(r"[а-я]+", DIG(s).lower().replace("ё", "е")))
only = set(map(int, sys.argv[1:]))
for i, (spk, text, gap, tag) in enumerate(S):
    out = f"vo/s{i:02d}.wav"
    if os.path.exists(out) and i not in only: continue
    best = (-1, None)
    for k in range(3):
        tmp = f"vo/t{i:02d}_{k}.wav"; speak(f"{tag} {text}", V[spk], tmp, temperature=0.75); time.sleep(12)
        a, _ = librosa.load(tmp, sr=16000); hyp = " ".join(x.text for x in asr.transcribe(a, language="ru")[0])
        r = difflib.SequenceMatcher(None, norm(text), norm(hyp)).ratio(); print(i, spk, k, round(r, 3), round(len(a) / 16000, 2), hyp, flush=True)
        if r > best[0]: best = (r, tmp)
        if r >= .9: break
    os.replace(best[1], out)
for f in os.listdir("vo"):
    if f.startswith("t"): os.remove("vo/" + f)
