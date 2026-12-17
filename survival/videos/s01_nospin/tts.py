# Озвучка Fish Audio S3 Pro (tools/fish_tts.py) для серии N из script.py.
# python tts.py 1   -> e1/vo/p000.wav ... + e1/paras.json ; python tts.py 0 -> шортс (e0/)
# Каждый кусок абзаца — отдельный запрос с тегом настроения; куски склеиваются в абзац. Лимит ~5 запросов/мин.
import sys, os, json, time, subprocess
sys.path.insert(0, os.path.abspath("../../../tools"))
from fish_tts import speak
import script as S

VOICE = {"narr": "536d3a5e000945adb7038665781a4aca",   # Ethan — рассказчик канала (11.12)
         "mom": "f6a19fe5ab494e1fa51bb1476d583a44",    # Abby, American woman
         "benny": "b9011feb3c6f46ddaeb90043fab0eb4a",  # Kid
         "ray": "b0f79e4bac084142a2ca8266bd959ae5",    # Grandpa
         "deacon": "7a18a1851d2649108c48ec9f2c80eb2c", # Dramatic Character Male
         "radio": "fde66512a4ba448fa1600bfdf35f290e"}  # EAS announcer
MOOD = {"story": "[calm, storytelling, engaging]", "tense": "[tense, urgent, fast]", "whisper": "[whispering, mysterious]",
        "excited": "[excited, intense, dramatic]", "dark": "[low voice, dark, slow]"}
CHAR = {"mom": "[scared, urgent, out of breath]", "benny": "[tired, small voice, scared]", "ray": "[gruff, slow, serious]",
        "deacon": "[loud, confident, shouting]", "radio": "[flat, official, serious]"}
FX = {"radio": "highpass=f=300,lowpass=f=3200,acompressor=threshold=0.1:ratio=4,volume=1.4",
      "mom": "highpass=f=250,lowpass=f=3800", "deacon": "highpass=f=200,lowpass=f=5000,volume=1.2"}

num = int(sys.argv[1]); D = f"e{num}"; os.makedirs(f"{D}/vo/seg", exist_ok=True)
paras = [it for it in S.EP[num]["items"] if it[0] == "p"]
json.dump([" ".join(t for _, t in it[1]) for it in paras], open(f"{D}/paras.json", "w"), indent=0)
json.dump([[[w, t] for w, t in it[1]] for it in paras], open(f"{D}/segs.json", "w"), indent=0)
for i, it in enumerate(paras):
    out = f"{D}/vo/p{i:03d}.wav"
    if os.path.exists(out): continue
    parts = []
    for j, (who, txt) in enumerate(it[1]):
        mood = who.split(":")[1] if who.startswith("narr") else None
        spk = "narr" if mood else who
        seg = f"{D}/vo/seg/{i:03d}_{j}.wav"
        if not os.path.exists(seg):
            tag = MOOD[mood] if mood else CHAR[spk]
            mp3 = seg[:-4] + ".mp3"
            for k in range(12):
                try: speak(f"{tag} {txt}", VOICE[spk], mp3); break
                except Exception as e: print('wait', k, str(e)[:80], flush=True); time.sleep(70)
            else: raise SystemExit('TTS failed')
            af = FX.get(spk, "anull")
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", mp3, "-af", af, "-ar", "48000", "-ac", "1", seg], check=True)
            time.sleep(13)   # лимит шлюза: 5 запросов/мин
        parts.append(seg)
    lst = f"{D}/vo/seg/{i:03d}.txt"
    gap = f"{D}/vo/seg/gap.wav"
    if not os.path.exists(gap):
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", "anullsrc=r=48000:cl=mono", "-t", "0.3", gap], check=True)
    open(lst, "w").write("".join(f"file '{os.path.abspath(p)}'\nfile '{os.path.abspath(gap)}'\n" for p in parts))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", lst, out], check=True)
    print("done", i, flush=True)
print("ALL_DONE", flush=True)
