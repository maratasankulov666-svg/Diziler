# Эталон «excited» вышел слишком высоким (225 Гц — звучит как другой человек). Генерируем заново, берём близкий к story (~130 Гц).
import torch, soundfile as sf, numpy as np, librosa
from qwen_tts import Qwen3TTSModel
torch.set_num_threads(4)
INS = ("A man in his thirties with a deep, warm, slightly husky American voice, a captivating storyteller narrating a suspense documentary. "
       "Low-pitched chest voice, never high or squeaky. Energetic and amazed, a bit faster, punchy emphasis on key words, like revealing a shocking fact.")
LINE = "Forty million views overnight! Your face is on every screen on the planet!"
d = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign", device_map="cpu", dtype=torch.bfloat16)
best = None
for k in range(4):
    w, sr = d.generate_voice_design(text=LINE, instruct=INS, language="English"); x = w[0]
    f0, _, _ = librosa.pyin(librosa.resample(x.astype(np.float32), orig_sr=sr, target_sr=16000), fmin=60, fmax=320, sr=16000); f = np.nanmedian(f0)
    print("try", k, "F0 %.0f" % f, flush=True)
    if best is None or abs(f - 135) < abs(best[0] - 135): best = (f, x, sr)
    if 115 < f < 160: break
sf.write("ref_excited.wav", best[1], best[2]); print("chosen F0 %.0f" % best[0])
del d
m = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-Base", device_map="cpu", dtype=torch.bfloat16)
pr = {k: m.create_voice_clone_prompt(ref_audio=f"ref_{k}.wav", ref_text=t) for k, t in [("tense", "Nobody saw it coming. Not the scientists. Not the soldiers. Not you."), ("whisper", "But somebody was watching. And they knew your name."), ("excited", LINE), ("dark", "She looked at you for a long time. Then she picked up the phone.")]}
TXT = [("tense", "At three twelve in the afternoon, every man on Earth disappears. Four billion people. Gone, mid-step."), ("whisper", "Except you."),
 ("excited", "Within a week, you'll get eleven million marriage proposals. Within a month, three governments will try to own you."),
 ("dark", "And on day three hundred, the woman you love will sell you out... And it will save your life.")]
parts = []
for mood, text in TXT:
    w, sr = m.generate_voice_clone(text=text, language="English", voice_clone_prompt=pr[mood]); parts += [w[0], np.zeros(int(sr * (.9 if mood in ("whisper", "dark") else .45)), np.float32)]
sf.write("out/C.wav", np.concatenate(parts), sr); print("DONE")
