# Голоса персонажей (не рассказчик): Марта и Ройс. Qwen3-TTS VoiceDesign делает эталон голоса один раз,
# дальше каждая реплика — клоном этого эталона (Base 1.7B), чтобы голос не «плыл» между репликами.
# Абзацы с репликами режутся на куски [говорящий, текст]; куски склеиваются в vo/p###.wav (поверх версии рассказчика).
# Реплики Марты за воротами склада (абзац 22) — приглушённые, как сквозь металл. Запуск: python chars.py
import os, json, subprocess, torch, soundfile as sf, numpy as np
from qwen_tts import Qwen3TTSModel
torch.set_num_threads(4); os.makedirs("vo/seg", exist_ok=True)
VOICES = {
  "marta": ("An elderly American woman in her late sixties. Warm, slightly raspy and low for a woman, calm, firm and practical, "
            "with dry humor. She talks naturally to one person standing in front of her, like a real character in a scene, not a narrator.",
            "Listen to me. You don't need a miracle, you need a bucket and a little patience."),
  "royce": ("A middle-aged American man with a smooth, low, soft-spoken voice. Calm, polite and unhurried, friendly on the surface "
            "but quietly threatening. He talks to one person in front of him, like a character in a film, not a narrator.",
            "Nobody wants trouble here. I'm just a reasonable man asking for a reasonable thing."),
}
SEG = {
  22: [("marta", "I know you're in there. I saw your headlamp. My name is Marta. I live across the street. I ran the pumps at the water plant for thirty-one years. And you're going to waste every drop in that store unless somebody shows you how.")],
  26: [("marta", "You're standing on a water tank,"), ("narr", "she says."), ("marta", "Your roof. Look at it. It's flat, it's enormous, and it's covered in drains. This roof is about two acres. One inch of rain on it gives you about fifty thousand gallons.")],
  29: [("marta", "Boil it if you've got fuel,"), ("narr", "she says."), ("marta", "Sun it if you don't. And never, ever drink from the river. The river is downstream of everybody.")],
  45: [("narr", "SOS. Marta grabs your arm."), ("marta", "The headlamp!"), ("narr", "You flash back with your headlamp. On, off. On, off. Someone over there is alive.")],
  49: [("narr", "The man in front is calm and polite. His name is Royce. He looks at the store, and the roof garden, and the rope."), ("royce", "Nice setup. A lot of glass. It'd be a shame if someone came through that glass at night.")],
  51: [("narr", "Before he leaves, he waves you closer. Away from Marta."), ("royce", "There's a seat on my truck. Tonight. Clean water, a doctor, a real bed. Just you. All you have to do is open the pharmacy for me. Antibiotics, insulin, painkillers. Out here, a pill is worth more than a gun.")],
  60: [("narr", "On the last page, there's one line, written for you."), ("marta", "Leave before the store decides for you.")],
}
FX = {"marta": "highpass=f=90,lowpass=f=9000", "royce": "highpass=f=80,lowpass=f=8000",
      "marta_door": "highpass=f=180,lowpass=f=1600,aecho=0.8:0.6:35|70:0.35|0.2,volume=0.85", "narr": "anull"}
if any(not os.path.exists(f"ref_{k}.wav") for k in VOICES):
    d = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign", device_map="cpu", dtype=torch.bfloat16)
    for k, (ins, line) in VOICES.items():
        if os.path.exists(f"ref_{k}.wav"): continue
        w, sr = d.generate_voice_design(text=line, instruct=ins, language="English"); sf.write(f"ref_{k}.wav", w[0], sr); print("ref", k, flush=True)
    del d
m = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-Base", device_map="cpu", dtype=torch.bfloat16)
P = {"narr": m.create_voice_clone_prompt(ref_audio="ref_voice.wav", ref_text=open("ref_voice.txt").read().strip())}
for k, (ins, line) in VOICES.items(): P[k] = m.create_voice_clone_prompt(ref_audio=f"ref_{k}.wav", ref_text=line)
for i, segs in SEG.items():
    files = []
    for j, (spk, text) in enumerate(segs):
        out = f"vo/seg/p{i:03d}_{j}_{spk}.wav"
        if not os.path.exists(out):
            w, sr = m.generate_voice_clone(text=text, language="English", voice_clone_prompt=P[spk]); sf.write(out, w[0], sr)
        fx = FX["marta_door" if (spk == "marta" and i == 22) else spk]
        # голоса персонажей медленнее рассказчика не замедляем отдельно: общий atempo в align.py
        proc = f"vo/seg/p{i:03d}_{j}_{spk}_fx.wav"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", out, "-af", f"{fx},silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse", "-ar", "24000", "-ac", "1", proc], check=True)
        files.append(proc)
    parts = []
    for f in files: a, sr = sf.read(f); parts += [a, np.zeros(int(.3 * sr))]
    sf.write(f"vo/p{i:03d}.wav", np.concatenate(parts[:-1]).astype(np.float32), 24000); print("para", i, flush=True)
json.dump({str(k): [s for s, _ in v] for k, v in SEG.items()}, open("speakers.json", "w"))
print("CHARS_DONE", flush=True)
