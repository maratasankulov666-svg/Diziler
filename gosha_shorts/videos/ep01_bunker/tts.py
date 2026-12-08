# Озвучка VoxCPM2: рассказчик = клон ref_narr.wav, система = клон ref_sys.wav + фильтр. Проверка Whisper (ru), до 3 попыток.
import os, re, difflib, subprocess, numpy as np, soundfile as sf, librosa
from voxcpm import VoxCPM
from faster_whisper import WhisperModel
from script import S
tts = VoxCPM.from_pretrained("openbmb/VoxCPM2", load_denoiser=False, device="cpu", optimize=False); SR = tts.tts_model.sample_rate
STY = {"narr": "Низкий мужской голос диктора, спокойный, загадочный, рассказывает историю, как в кино",
       "sys": "Ровный холодный женский голос автоматической системы оповещения, чёткий, без эмоций"}
if not os.path.exists("ref_sys.wav"):
    w = tts.generate(text=f"({STY['sys']})Внимание. Система убежища работает в штатном режиме. Сохраняйте спокойствие.", cfg_value=2.0, inference_timesteps=10)
    sf.write("ref_sys.wav", w, SR)
asr = WhisperModel("small", device="cpu", compute_type="int8"); os.makedirs("vo", exist_ok=True)
NUM = {"сто","один","десять","пять","четыре","три","две","девять","девяносто","десяти","сотня"}
norm = lambda s: "".join(w for w in re.findall(r"[а-я]+", s.lower().replace("ё", "е")) if w not in NUM)
for i, (spk, text, gap) in enumerate(S):
    out = f"vo/s{i:02d}.wav"
    if os.path.exists(out): continue
    best = (0, None)
    for k in range(3):
        w = tts.generate(text=f"({STY[spk]}){text}", reference_wav_path=f"ref_{spk}.wav", cfg_value=2.0, inference_timesteps=10)
        a = librosa.resample(np.asarray(w, dtype=np.float32), orig_sr=SR, target_sr=16000)
        hyp = " ".join(x.text for x in asr.transcribe(a, language="ru")[0])
        r = difflib.SequenceMatcher(None, norm(text), norm(hyp)).ratio()
        print(i, k, round(r, 3), hyp, flush=True)
        if r > best[0]: best = (r, w)
        if r >= .93: break
    sf.write(out, best[1], SR)
