# Тест «живой» озвучки: A — текущий клон (ровный), B — клон от выразительного эталона, C — клон с эталонами по настроению абзаца.
import os, json, torch, soundfile as sf, numpy as np
from qwen_tts import Qwen3TTSModel
torch.set_num_threads(4)
TXT = [  # (настроение, текст) — крючок эпизода «последний мужчина»
 ("tense", "At three twelve in the afternoon, every man on Earth disappears. Four billion people. Gone, mid-step."),
 ("whisper", "Except you."),
 ("excited", "Within a week, you'll get eleven million marriage proposals. Within a month, three governments will try to own you."),
 ("dark", "And on day three hundred, the woman you love will sell you out... And it will save your life."),
]
BASE_DESC = ("A man in his thirties with a deep, warm, slightly husky American voice, a captivating storyteller narrating a suspense documentary. ")
MOODS = {
 "tense":   BASE_DESC + "Tense and gripping, low and deliberate, building suspense, short dramatic pauses between phrases.",
 "whisper": BASE_DESC + "Almost a whisper, very close to the microphone, intimate and mysterious, slow.",
 "excited": BASE_DESC + "Energetic and amazed, faster pace, rising intonation, like revealing a shocking fact.",
 "dark":    BASE_DESC + "Dark and ominous, slow, heavy pauses, the last words land like a twist.",
 "story":   BASE_DESC + "Expressive and lively, varied intonation and pace, emphasizes key words, never monotone.",
}
REFLINE = {"tense": "Nobody saw it coming. Not the scientists. Not the soldiers. Not you.",
           "whisper": "But somebody was watching. And they knew your name.",
           "excited": "Forty million views overnight! Your face is on every screen on the planet!",
           "dark": "She looked at you for a long time. Then she picked up the phone.",
           "story": "Here's the thing nobody tells you about the end of the world. It's quiet. Really quiet. And then it isn't."}
os.makedirs("out", exist_ok=True)
if not all(os.path.exists(f"ref_{k}.wav") for k in MOODS):
    d = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign", device_map="cpu", dtype=torch.bfloat16)
    for k in MOODS:
        if os.path.exists(f"ref_{k}.wav"): continue
        w, sr = d.generate_voice_design(text=REFLINE[k], instruct=MOODS[k], language="English"); sf.write(f"ref_{k}.wav", w[0], sr); print("ref", k, flush=True)
    del d
m = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-Base", device_map="cpu", dtype=torch.bfloat16)
PR = {"A": m.create_voice_clone_prompt(ref_audio="ref_A.wav", ref_text=open("ref_A.txt").read().strip())}
for k in MOODS: PR[k] = m.create_voice_clone_prompt(ref_audio=f"ref_{k}.wav", ref_text=REFLINE[k])
def say(text, pr):
    w, sr = m.generate_voice_clone(text=text, language="English", voice_clone_prompt=pr); return w[0], sr
for var in ["A", "B", "C"]:
    parts = []
    for mood, text in TXT:
        pr = PR["A"] if var == "A" else PR["story"] if var == "B" else PR[mood]
        x, sr = say(text, pr); parts += [x, np.zeros(int(sr * (.9 if mood in ("whisper", "dark") else .45)), np.float32)]
        print(var, mood, len(x) / sr, flush=True)
    sf.write(f"out/{var}.wav", np.concatenate(parts), sr)
print("DONE")
