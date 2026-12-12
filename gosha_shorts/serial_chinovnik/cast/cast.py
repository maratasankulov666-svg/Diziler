# Подбор голосов: пробная фраза каждым кандидатом, Whisper-точность и высота голоса.
import sys, time, re, difflib, librosa, numpy as np
sys.path.insert(0, "../../../tools"); from fish_tts import speak
from faster_whisper import WhisperModel
C = [("bel","4f5636abab7145598e4c2d613fe4813f","[холодно, надменно] Бюджет не резиновый, Глеб. Следующий."),
     ("bel","e9fe51c1d34045b0b7484b2e3e9583c8","[холодно, надменно] Бюджет не резиновый, Глеб. Следующий."),
     ("bel","311969852c71403fafea8c6cfd656da5","[холодно, надменно] Бюджет не резиновый, Глеб. Следующий."),
     ("mih","d4c7de3cd59e4136b81447991ccd1358","[тепло, с улыбкой] Ничего, Димка. В субботу приду, пойдём есть мороженое."),
     ("mih","fae6fa8fee9343049eecc1a1ffcb2acb","[тепло, с улыбкой] Ничего, Димка. В субботу приду, пойдём есть мороженое."),
     ("dima","76d4aadd0fdf40fabdf0364a70efb99e","[отчаянно, со слезами] Дяденька! Не закрывайте наш дом! Там Петька и хомяк!"),
     ("dima","a78c3bc7551e475da3abe0c408661d8c","[отчаянно, со слезами] Дяденька! Не закрывайте наш дом! Там Петька и хомяк!"),
     ("dima","f0483d757fe24e3eb98e92c3599958de","[отчаянно, со слезами] Дяденька! Не закрывайте наш дом! Там Петька и хомяк!"),
     ("korn","e89993ec089b4ff5ad397c0acbdb0877","[мягко, вкрадчиво] Не волнуйтесь, Виктор Андреевич. Шума не будет. Совсем."),
     ("korn","829eba07f0b9490d8347aa54d140f3a7","[мягко, вкрадчиво] Не волнуйтесь, Виктор Андреевич. Шума не будет. Совсем."),
     ("stas","6241e049c8264a31b919f8436c28eef4","[лениво, насмешливо] Ага. А я Шварценеггер. Пшёл, дед."),
     ("ser","917bfdf4ab0d4568b5a013936ab0ffce","[испуганно, кричит] Виктор Андреич! Тормоза не держат!"),
     ("zhek","497a2581567a4a91992ae375f64d0be2","[орёт] Савельев! Двор не метён! Ещё один прогул, и уволю!")]
asr = WhisperModel("small", device="cpu", compute_type="int8")
n = lambda s: "".join(re.findall(r"[а-я]+", s.lower().replace("ё", "е")))
for spk, v, t in C:
    out = f"{spk}_{v[:6]}.wav"; speak(t, v, out, temperature=.75); time.sleep(12)
    a, _ = librosa.load(out, sr=16000); hyp = " ".join(x.text for x in asr.transcribe(a, language="ru")[0])
    f0 = librosa.yin(a, fmin=60, fmax=500, sr=16000); f0 = np.median(f0[librosa.feature.rms(y=a)[0][:len(f0)] > .02]) if len(f0) else 0
    print(spk, v[:8], round(difflib.SequenceMatcher(None, n(re.sub(r"\[.*?\]", "", t)), n(hyp)).ratio(), 2), "F0", int(f0), round(len(a)/16000,1), hyp, flush=True)
