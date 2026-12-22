# Озвучка Fish S3 Pro на трёх языках: /opt/dizi-venv/bin/python tts.py ru en it  -> <lang>/vo/<id>_<n>.wav (по кускам голоса). Проверка Whisper.
import sys, os, re, time, difflib, subprocess, librosa, numpy as np
sys.path.insert(0, "../../../tools"); from fish_tts import speak
from faster_whisper import WhisperModel
import parse
V = {"en": {"narr": "536d3a5e000945adb7038665781a4aca", "hero": "536d3a5e000945adb7038665781a4aca", "ada": "001262690f2a4eea84aa764cc536df24", "june": "f6a19fe5ab494e1fa51bb1476d583a44", "voss": "7a18a1851d2649108c48ec9f2c80eb2c", "radio": "fde66512a4ba448fa1600bfdf35f290e"},
     "ru": {"narr": "2270bb203a424d1881678ba5e4b82b54", "hero": "2270bb203a424d1881678ba5e4b82b54", "ada": "2a1036d645634680b3cc69aeeb60375b", "june": "a7b8d6d0a7b84fe093822d5d2877b002", "voss": "3bf8f6066d9a41bfb65a30781aa6fd69", "radio": "3e0e562c67e44a7fb0fc74f3f7d1d13f"},
     "it": {"narr": "b525ef2064b549189d4ab19715da62c4", "hero": "b525ef2064b549189d4ab19715da62c4", "ada": "52c8791870754146b88d5ef5c54e2778", "june": "88fd721006f4465f9c99f45bcbdef3dd", "voss": "37de5afc1dbd4685aaa616f2c1437598", "radio": "6edde7ee3b284cce80f0c06d8b0014e9"}}
TAG = {"story": "[calm, engaging storytelling]", "tense": "[tense, urgent]", "dark": "[low voice, dark, slow]", "whisper": "[quiet, mysterious]", "excited": "[excited, intense, dramatic]",
       "ada": "[elderly woman, calm, wise, dry humour]", "june": "[worried, emotional]", "voss": "[loud, commanding, confident]", "radio": "[flat, official, serious]", "hero": "[nervous]"}
SPECIAL = {"k6:voss": "[weak, broken, regretful, slow]", "k3:ada": "[shouting, urgent]", "l4:june": "[quiet, soft, almost whispering]", "l3:june": "[relieved, warm, emotional]", "i5:voss": "[cold, quiet, threatening]", "l6:ada": "[warm, smiling, satisfied]", "j4:ada": "[firm, urgent]"}
norm = lambda s: re.findall(r"[^\W\d_]+", s.lower().replace("ё", "е").replace("’", "'"))
wm = WhisperModel("small", device="cpu", compute_type="int8", cpu_threads=2)
for L in sys.argv[1:]:
    os.makedirs(f"{L}/vo", exist_ok=True)
    for p in parse.load():
        if "id" not in p: continue
        for n, (who, ch) in enumerate(parse.runs(p[L])):
            out = f"{L}/vo/{p['id']}_{n}.wav"
            if os.path.exists(out): continue
            text = " ".join(t for _, t in ch); tag = SPECIAL.get(f"{p['id']}:{who}") or TAG[p["mood"] if who == "narr" else who]; best = None
            for k in range(3):
                tmp = f"{L}/vo/tmp{k}.mp3"
                for r in range(20):
                    try: speak(f"{tag} {text}", V[L][who], tmp); break
                    except Exception as e: print("ERR", str(e)[:150], flush=True); time.sleep(20)
                y, _ = librosa.load(tmp, sr=16000)
                hyp = " ".join(s.text for s in wm.transcribe(y, language=L, beam_size=2)[0])
                acc = difflib.SequenceMatcher(None, "".join(norm(text)), "".join(norm(hyp))).ratio()
                if best is None or acc > best[0]: best = (acc, k, len(y) / 16000, hyp)
                if acc >= .88: break
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{L}/vo/tmp{best[1]}.mp3", "-ar", "48000", "-ac", "1", out], check=True)
            print(L, p["id"], n, who, f"{best[2]:.1f}s acc {best[0]:.2f}", "" if best[0] >= .88 else "LOW " + best[3], flush=True)
    print("ALL_DONE", L, flush=True)
