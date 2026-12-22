# Быстрая озвучка: несколько реплик одного голоса одним запросом (лимит шлюза ~2/мин), нарезка по словам Whisper в самой тихой точке паузы.
# Каждая реплика проверяется отдельно; не прошедшие .88 остаются для tts.py (по одной).   python tts2.py ru en it
import sys, os, re, time, difflib, subprocess
src = open("tts.py").read().split("norm = lambda")[0]; exec(src)          # V, TAG, SPECIAL, speak, parse
import soundfile as sf
norm = lambda s: re.sub(r"[\W_]", "", s.lower().replace("ё", "е").replace("’", "'"))
wm = WhisperModel("small", device="cpu", compute_type="int8", cpu_threads=3)
def batches(L):
    open_ = {}
    for p in parse.load():
        if "id" not in p: continue
        for n, (who, ch) in enumerate(parse.runs(p[L])):
            out = f"{L}/vo/{p['id']}_{n}.wav"
            if os.path.exists(out): continue
            text = " ".join(t for _, t in ch); tag = SPECIAL.get(f"{p['id']}:{who}") or TAG[p["mood"] if who == "narr" else who]; it = (out, tag, text)
            b = open_.setdefault(who, [])
            if b and (len(b) >= 5 or sum(len(x[2]) for x in b) + len(text) > 620): yield who, b; b = open_[who] = []
            b.append(it)
    for who, b in open_.items():
        if b: yield who, b
for L in sys.argv[1:]:
    os.makedirs(f"{L}/vo", exist_ok=True)
    for who, b in list(batches(L)):
        tmp = f"{L}/vo/tmpb.mp3"; txt = " [long pause] ".join(f"{t} {x}" for _, t, x in b)
        for r in range(20):
            try: speak(txt, V[L][who], tmp); break
            except Exception as e: print("ERR", str(e)[:150], flush=True); time.sleep(20)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-ar", "48000", "-ac", "1", f"{L}/vo/tmpb.wav"], check=True)
        a, SR = sf.read(f"{L}/vo/tmpb.wav"); y = librosa.resample(a.astype(np.float32), orig_sr=SR, target_sr=16000)
        ws = [w for s in wm.transcribe(y, language=L, beam_size=2, word_timestamps=True)[0] for w in s.words]
        A = [(c, k) for k, w in enumerate(ws) for c in norm(w.word)]; B = [(c, i) for i, x in enumerate(b) for c in norm(x[2])]
        first, last = {}, {}
        for m in difflib.SequenceMatcher(None, [c for c, _ in A], [c for c, _ in B], autojunk=False).get_matching_blocks():
            if m.size < 2: continue
            for k in range(m.size): i = B[m.b + k][1]; w = A[m.a + k][1]; first.setdefault(i, w); last[i] = w
        cuts = [0]; ok = True
        for i in range(len(b) - 1):
            if i not in last or i + 1 not in first: ok = False; break
            s, e = ws[last[i]].end - .15, max(ws[first[i + 1]].start + .15, ws[last[i]].end + .1); seg = np.abs(a[int(s * SR):int(e * SR)]); q = int(.12 * SR)
            env = np.convolve(seg, np.ones(q) / q, "same") if len(seg) > q else seg; cuts.append(int(s * SR) + int(np.argmin(env[q // 2:-q // 2]) + q // 2 if len(seg) > 2 * q else len(seg) // 2))
        if not ok: print(L, "SPLIT FAIL", b[0][0], len(b), flush=True); continue
        cuts.append(len(a)); res = []
        for i, (out, _, x) in enumerate(b):
            part = a[cuts[i]:cuts[i + 1]]; hyp = "".join(norm(w.word) for w in ws if cuts[i] <= (w.start + w.end) / 2 * SR < cuts[i + 1]); acc = difflib.SequenceMatcher(None, norm(x), hyp, autojunk=False).ratio()
            if acc >= .88: sf.write(out, part, SR)
            res.append(f"{os.path.basename(out)[:-4]}:{acc:.2f}")
        print(L, who, " ".join(res), flush=True)
    print("BATCH_DONE", L, flush=True)
