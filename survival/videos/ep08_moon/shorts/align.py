# <lang>/vo/*.wav -> <lang>/voice.wav, words.json (слова сценария + времена Whisper). python align.py ru|en|it   ; fake: python3 align.py en fake
import json, sys, re, difflib, subprocess, os, parse
L = sys.argv[1]; FAKE = len(sys.argv) > 2; TEMPO = {"en": 1.08, "ru": 1.1, "it": 1.12}[L]
items = parse.load(); json.dump(items, open("script.json", "w"), ensure_ascii=False); os.makedirs(L, exist_ok=True)
out, t, parts, first = [], .06, [], True; SR = 48000; pend = False
if not FAKE:
    import numpy as np, soundfile as sf, librosa
    from faster_whisper import WhisperModel
    wm = WhisperModel("small", device="cpu", compute_type="int8", cpu_threads=3)
norm = lambda s: re.sub(r"[\W_]", "", s.lower().replace("ё", "е"))
def times(a, toks):
    r = max((times1(a, toks, p) for p in (1,)), key=lambda x: x[2])
    return r if r[2] >= len(toks) * .85 else max(r, times1(a, toks, 0), key=lambda x: x[2])   # подсказка иногда заставляет Whisper пропустить фразу
def times1(a, toks, prm):
    y = librosa.resample(a.astype(np.float32), orig_sr=SR, target_sr=16000); D = len(y) / 16000
    segs, _ = wm.transcribe(y, language=L, word_timestamps=True, initial_prompt=" ".join(toks)[:600] if prm else None, condition_on_previous_text=False); ws = [w for s in segs for w in s.words]
    A, B = [], []                                    # посимвольное сопоставление
    for w in ws:
        n = norm(w.word); [A.append((ch, w.start + (w.end - w.start) * k / max(1, len(n)), w.start + (w.end - w.start) * (k + 1) / max(1, len(n)))) for k, ch in enumerate(n)]
    for i, x in enumerate(toks): B += [(ch, i) for ch in norm(x)]
    S = [None] * len(toks); E = [None] * len(toks)
    for m in difflib.SequenceMatcher(None, [x[0] for x in A], [x[0] for x in B], autojunk=False).get_matching_blocks():
        for k in range(m.size):
            i = B[m.b + k][1]; s, e = A[m.a + k][1:]; S[i] = s if S[i] is None else min(S[i], s); E[i] = e if E[i] is None else max(E[i], e)
    known = [(-1, 0, 0)] + [(i, S[i], E[i]) for i in range(len(toks)) if S[i] is not None] + [(len(toks), D, D)]
    for (i0, _, e0), (i1, s1, _) in zip(known, known[1:]):
        for k in range(i0 + 1, i1): f = (s1 - e0) / (i1 - i0); S[k] = e0 + (k - i0 - 1) * f; E[k] = S[k] + f
    p = 0
    for i in range(len(toks)): S[i] = max(p, S[i]); E[i] = max(S[i] + .04, E[i]); p = S[i] + .02
    return S, E, sum(1 for k in known) - 2
for it in items:
    if "card" in it: pend = True; continue
    t += 0 if first else (2.1 if pend else .2); first = pend = False
    for n, (who, ch) in enumerate(parse.runs(it[L])):
        if n: t += .14
        toks = [(w, i) for i, x in ch for w in x.split()]
        toks = [(w, i) for w, i in toks]
        if FAKE: d = len(toks) * .4; S = [k * .4 for k in range(len(toks))]; E = [x + .36 for x in S]
        else:
            f = f"{L}/vo/{it['id']}_{n}.wav"; fx = {"radio": "highpass=f=300,lowpass=f=3400,volume=1.3,", "june": "highpass=f=220,lowpass=f=4200,", "voss": "highpass=f=250,lowpass=f=3600," if it["id"] == "k6" else ""}.get(who, "")
            tr = "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse"
            tmp = f"/tmp/al_{L}.wav"; subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f, "-af", f"{fx}atempo={TEMPO},{tr},loudnorm=I=-18:TP=-2,aresample=48000", "-ar", "48000", "-ac", "1", tmp], check=True)
            a, _ = sf.read(tmp); d = len(a) / SR; S, E, kn = times(a, [w for w, _ in toks])
            if kn < len(toks) * .75: print("WARN", it["id"], n, kn, len(toks), flush=True)
            parts.append((t, a))
        for (w, i), s, e in zip(toks, S, E): out.append({"w": w, "s": round(t + s, 3), "e": round(t + e, 3), "p": it["id"], "ch": i})
        t += d
D = t + .7
if not FAKE:
    v = np.zeros(int(D * SR) + 10, dtype=np.float32)
    for a0, a in parts: i = int(a0 * SR); v[i:i + len(a)] += a.astype(np.float32)[:len(v) - i]
    sf.write(f"{L}/voice.wav", v, SR)
json.dump({"duration": round(D, 3), "words": out}, open(f"{L}/words{'_fake' if FAKE else ''}.json", "w"), ensure_ascii=False)
print(L, "dur", round(D, 1), "words", len(out), "wpm", round(len(out) / D * 60))
