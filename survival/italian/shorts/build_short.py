"""Итальянский шортс-тизер из готового IT-эпизода (вертикаль 1080x1920, ~50 с).
Запуск из survival/:  /opt/dizi-venv/bin/python italian/shorts/build_short.py italian/shorts/s01_sun.json [step]
step: all (по умолчанию) | tts | clips | sound | video
План (json): ep — папка эпизода (нужен <ep>/it/words.json и scene.js с lang=it), title — вопрос сверху,
lines — реплики: {v: голос (narr|isla|...), tag: настроение Fish, text, clips: [[src_t, focus_x, show_w?], ...], fx: [sfx]}.
Клипы реплики делят её длительность поровну; src_t — время в IT-эпизоде, focus_x — центр кадра по x (0..1920),
show_w — сколько px ширины оригинала видно (1100 по умолчанию, больше = мельче и шире).
Последняя реплика (cta) идёт поверх стоп-кадра с глитчем и плашкой «EPISODIO COMPLETO SUL CANALE»."""
import json, os, re, subprocess, sys, time
import numpy as np, soundfile as sf
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))  # survival/
sys.path.insert(0, os.path.join(os.path.dirname(ROOT), 'tools'))
PLAN_P = sys.argv[1]; STEP = sys.argv[2] if len(sys.argv) > 2 else 'all'
PLAN = json.load(open(PLAN_P)); NAME = os.path.splitext(os.path.basename(PLAN_P))[0]
OUT = os.path.join(ROOT, 'italian/shorts/out', NAME); os.makedirs(OUT, exist_ok=True)
VOICES = {'narr': 'b525ef2064b549189d4ab19715da62c4', 'isla': '88fd721006f4465f9c99f45bcbdef3dd',
          'calmo': '130bd00e5d89470bb0352d20b8c4bf8b', 'catera': 'd17f68089d2f4e7b81ee3ffbfeb13f2a',
          'giorgia': '6edde7ee3b284cce80f0c06d8b0014e9', 'anziano': '93bb9a05163d43878dae42c6261bb758',
          'deciso': 'be5c7b58029f4966b99e154702281191'}
VOICES.update(PLAN.get('voices', {}))
FPS = 30; W, H = 1080, 1920; SR = 48000
FONT = os.path.join(ROOT, 'styles/thumb/fonts/Anton-Regular.ttf')
LINES = PLAN['lines']; SCENE = PLAN.get('scene', PLAN['ep'] + '/scene.js')


def letters(s): return re.sub(r'[^a-zàèéìòóù0-9]', '', s.lower())


# ---------------- 1. озвучка: группы подряд идущих реплик одного голоса, по одному запросу на группу -------------
def tts():
    from fish_tts import speak
    from faster_whisper import WhisperModel
    groups = []
    for i, L in enumerate(LINES):
        if groups and groups[-1]['v'] == L['v']: groups[-1]['ids'].append(i)
        else: groups.append({'v': L['v'], 'ids': [i]})
    wm = None; parts = []; t = 0.0; words = []
    for gi, g in enumerate(groups):
        text = ' '.join(f"[{LINES[i].get('tag', 'tense, dramatic, fast')}] {LINES[i]['text']}" for i in g['ids'])
        wav = f'{OUT}/g{gi:02d}.wav'; key = f'{OUT}/g{gi:02d}.txt'
        if not (os.path.exists(wav) and open(key).read() == text):
            for k in range(6):
                try: speak(text, VOICES[g['v']], wav, speed=PLAN.get('speed', {}).get(g['v'], 1.08)); break
                except Exception as e: print('tts retry', e); time.sleep(62)
            open(key, 'w').write(text)
        y, sr = sf.read(wav); y = y.mean(1) if y.ndim > 1 else y
        if sr != SR:
            import librosa; y = librosa.resample(y, orig_sr=sr, target_sr=SR)
        nz = np.where(np.abs(y) > .01)[0]; y = y[max(0, nz[0] - 1200): nz[-1] + 2400]  # обрезать тишину
        if wm is None: wm = WhisperModel('small', device='cpu', compute_type='int8')
        import librosa; y16 = librosa.resample(y, orig_sr=SR, target_sr=16000).astype(np.float32)
        segs, _ = wm.transcribe(y16, language='it', word_timestamps=True)
        ww = [(w.start, w.end, w.word) for s in segs for w in s.words]
        print('whisper:', ' '.join(x[2] for x in ww))
        # слова сценария -> время по доле букв
        sw = [(i, w) for i in g['ids'] for w in LINES[i]['text'].split()]
        cl = np.cumsum([len(letters(w)) for _, w in sw]); tot = cl[-1]
        wl = np.cumsum([len(letters(x[2])) for x in ww]); wtot = max(1, wl[-1])
        ft = np.array([v for x in ww for v in (x[0], x[1])])
        fx = np.concatenate([(np.concatenate([[0], wl[:-1]]) / wtot)[:, None], (wl / wtot)[:, None]], 1).ravel()
        for k, (i, w) in enumerate(sw):
            a = (cl[k] - len(letters(w))) / tot; b = cl[k] / tot
            s_, e_ = np.interp(a + 1e-4, fx, ft), np.interp(b - 1e-4, fx, ft)
            words.append({'w': w, 's': round(t + s_, 3), 'e': round(t + max(e_, s_ + .08), 3), 'line': i})
        parts.append(y); gap = PLAN.get('gap', .18); parts.append(np.zeros(int(gap * SR))); t += len(y) / SR + gap
    voice = np.concatenate(parts); sf.write(f'{OUT}/voice.wav', voice.astype(np.float32), SR)
    # границы реплик: начало первого слова (первая — 0), конец — начало следующей
    st = [min(w['s'] for w in words if w['line'] == i) for i in range(len(LINES))]; st[0] = 0
    dur = len(voice) / SR + PLAN.get('tail', .25)
    lines = [{'s': round(st[i], 3), 'e': round(st[i + 1] if i + 1 < len(LINES) else dur, 3)} for i in range(len(LINES))]
    json.dump({'duration': dur, 'words': words, 'lines': lines}, open(f'{OUT}/timing.json', 'w'), ensure_ascii=False, indent=0)
    print('voice %.1f s' % dur)


def timing(): return json.load(open(f'{OUT}/timing.json'))


def cuts():
    """Список планов: (t0 в шортсе, длительность, src_t, focus, show_w, line)."""
    T = timing(); res = []
    for i, L in enumerate(LINES):
        a, b = T['lines'][i]['s'], T['lines'][i]['e']; cs = L['clips']; d = (b - a) / len(cs)
        for k, c in enumerate(cs):
            res.append((a + k * d, d, c[0], c[1] if len(c) > 1 else 960, c[2] if len(c) > 2 else 1100, i))
    return res


# ---------------- 2. рендер планов из сцены эпизода ----------------
def clips():
    pg = f"engine2/page.html?scene={SCENE}&lang=it&nosub=1"
    wins = [f'{c[2]:.3f}:{c[2] + c[1] + .05:.3f}' for c in cuts()]
    subprocess.run(['node', 'engine2/render_clips.js', pg, f'{OUT}/clips', str(FPS), *wins], cwd=ROOT, check=True)


# ---------------- 3. звук: эффекты эпизода в окнах планов + переходы + подложка ----------------
def sound():
    T = timing(); src = os.path.join(ROOT, PLAN.get('sfx_src', PLAN['ep'] + '/it/sfx_events.json'))
    if not os.path.exists(src):
        subprocess.run(['node', 'engine2/render.js', f"engine2/page.html?scene={SCENE}&lang=it", '--sfx', src], cwd=ROOT, check=True)
    E = json.load(open(src)); ev = E['ev']; out = []; C = cuts()
    for k, (t0, d, s, *_ ) in enumerate(C):
        for e in ev:
            if e[1] == 'mus' or e[1].startswith('amb:'): continue
            if s - .05 <= e[0] < s + d: out.append([round(t0 + e[0] - s, 3), *e[1:]])
        amb = [e for e in ev if e[1].startswith('amb:') and e[0] <= s]
        if amb: out.append([round(t0, 3), amb[-1][1]])
        if k: out.append([round(t0 - .12, 3), 'whoosh', -10])
    out += [[0, 'hit', -2], [0, 'mus', .9]]
    last = T['lines'][-1]['s']
    out += [[max(0, last - 2.0), 'riser', -6], [last, 'hit', 0], [last, 'static', -14]]
    for e in PLAN.get('sfx', []): out.append(e)
    json.dump({'dur': T['duration'], 'ev': sorted(out, key=lambda e: e[0]), 'music': PLAN.get('music', {'root': 45})}, open(f'{OUT}/sfx_events.json', 'w'))
    subprocess.run(['/opt/dizi-venv/bin/python', 'engine2/sound.py', OUT], cwd=ROOT, check=True)


# ---------------- 4. монтаж кадров ----------------
def font(sz): return ImageFont.truetype(FONT, sz)


def text_img(parts, sz, stroke=10):
    """parts: [(слово, цвет)], одна строка -> RGBA."""
    f = font(sz); sp = int(sz * .28)
    ws = [f.getbbox(p[0], stroke_width=stroke) for p in parts]
    wd = sum(b[2] - b[0] for b in ws) + sp * (len(parts) - 1) + stroke * 2; ht = int(sz * 1.45) + stroke * 2
    im = Image.new('RGBA', (max(1, wd), ht)); d = ImageDraw.Draw(im); x = stroke
    for (txt, col), b in zip(parts, ws):
        d.text((x - b[0], stroke + int(sz * .1)), txt, font=f, fill=col, stroke_width=stroke, stroke_fill=(0, 0, 0)); x += b[2] - b[0] + sp
    return im


def wrap_title(t, sz, maxw):
    f = font(sz); lines = [[]]
    for w in t.split():
        if lines[-1] and f.getlength(' '.join(lines[-1] + [w])) > maxw: lines.append([])
        lines[-1].append(w)
    return [' '.join(l) for l in lines]


def video():
    T = timing(); C = cuts(); dur = T['duration']; N = int(dur * FPS)
    words = T['words']; hot = set(x.lower() for x in PLAN.get('hot', []))
    # подписи: куски по 2-3 слова внутри реплики
    chunks = []
    for i in range(len(LINES)):
        lw = [w for w in words if w['line'] == i]; cur = []
        for w in lw:
            cur.append(w)
            if len(cur) >= 3 or re.search(r'[.,?!:]$', w['w']) and len(cur) >= 2: chunks.append(cur); cur = []
        if cur: chunks.append(cur)
    title = PLAN['title'].upper(); tl = wrap_title(title, 108, 1000); hk = set(x.upper() for x in PLAN.get('title_hot', []))
    tit_imgs = [text_img([(w, (255, 222, 40) if re.sub(r'[^\wÀ-Ù]', '', w) in hk else (255, 255, 255)) for w in l.split()], 108, 12) for l in tl]
    cta = text_img([('EPISODIO COMPLETO', (255, 222, 40))], 92, 10); cta2 = text_img([('SUL CANALE', (255, 255, 255))], 92, 10)
    readers = {}

    def frame_of(k, t):
        c = C[k]; fi = int((t - c[0]) * FPS)
        r = readers.get(k)
        if r is None:
            for kk in list(readers): readers.pop(kk)[0].kill()
            p = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', f'{OUT}/clips/c{k:02d}.mp4', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
            r = readers[k] = [p, -1, None]
        while r[1] < fi:
            buf = r[0].stdout.read(1920 * 1080 * 3)
            if len(buf) < 1920 * 1080 * 3: break
            r[2] = Image.frombuffer('RGB', (1920, 1080), buf); r[1] += 1
        return r[2]

    enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                            '-i', f'{OUT}/mix.wav', '-c:v', 'libx264', '-crf', '19', '-preset', 'medium', '-pix_fmt', 'yuv420p',
                            '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', f'{OUT}/{NAME}.mp4'], stdin=subprocess.PIPE)
    last_line = len(LINES) - 1; t_cta = T['lines'][last_line]['s']; freeze = None
    for n in range(N):
        t = n / FPS
        k = max(i for i, c in enumerate(C) if c[0] <= t + 1e-6) if t < t_cta else None
        if k is not None:
            src = frame_of(k, t); lt = (t - C[k][0]) / max(.1, C[k][1]); freeze = src; focus, sw = C[k][3], C[k][4]; ktime = t - C[k][0]
        else:
            src = freeze; ktime = t - t_cta; lt = 1
        # фон: размытый тот же кадр
        can = src.resize((96, 54)).crop((33, 0, 63, 54)).filter(ImageFilter.GaussianBlur(2)).resize((W, H), Image.BILINEAR)
        can = Image.eval(can, lambda v: int(v * .5))
        # передний план: окно оригинала шириной sw, медленный наезд + толчок на склейке
        z = 1 + .07 * lt - (.06 * max(0, 1 - ktime / .25) if k is not None else 0)
        if k is None: z = 1.07 + .25 * min(1, ktime / 1.2)
        cw = sw / z; ch = min(1080, cw * 1060 / W); cx = min(max(focus, cw / 2), 1920 - cw / 2); cy = 540
        box = (cx - cw / 2, cy - ch / 2, cx + cw / 2, cy + ch / 2)
        fg = src.resize((W, int(round(W * ch / cw))), Image.BILINEAR, box=box)
        y0 = 930 - fg.height // 2
        if k is None and ktime < .5:  # глитч на обрыве
            a = np.asarray(fg).copy(); sh = int(24 * (1 - ktime / .5)) + 4
            a[..., 0] = np.roll(a[..., 0], sh, 1); a[..., 2] = np.roll(a[..., 2], -sh, 1)
            for _ in range(5):
                yy = np.random.randint(0, a.shape[0] - 40); a[yy:yy + 30] = np.roll(a[yy:yy + 30], np.random.randint(-80, 80), 1)
            fg = Image.fromarray(a)
        if k is None: fg = Image.eval(fg, lambda v: int(v * .55))
        can.paste(fg, (0, y0))
        d = ImageDraw.Draw(can)
        # вспышка на первой реплике и на обрыве
        fl = max(0, 1 - t / .18) + (max(0, 1 - (t - t_cta) / .2) if t >= t_cta else 0)
        if fl > 0: can = Image.blend(can, Image.new('RGB', (W, H), (255, 255, 255)), min(1, fl) * .85); d = ImageDraw.Draw(can)
        # прогресс-бар
        d.rectangle((0, 0, int(W * t / dur), 10), fill=(255, 222, 40))
        # заголовок-вопрос (с покачиванием в первую секунду)
        ty = 70 if len(tit_imgs) > 1 else 180; sc = 1 + .25 * max(0, 1 - t / .3)
        for im in tit_imgs:
            if sc != 1: im2 = im.resize((int(im.width * sc), int(im.height * sc)))
            else: im2 = im
            can.paste(im2, ((W - im2.width) // 2, ty - (im2.height - im.height) // 2), im2); ty += im.height - 34
        # подписи
        if k is not None or True:
            ch_ = next((c for c in chunks if c[0]['s'] - .05 <= t < (c[-1]['e'] + .25)), None)
            if ch_ and not (t >= t_cta and ch_[0]['line'] != last_line):
                parts = []
                for w in ch_:
                    on = w['s'] - .03 <= t
                    if not on: continue
                    base = re.sub(r'[^\wàèéìòóù\'%°-]', '', w['w'].upper(), flags=re.I) or w['w'].upper()
                    hotw = letters(w['w']) in hot or any(ch.isdigit() for ch in w['w'])
                    cur = w['s'] - .03 <= t < w['e'] + .05
                    parts.append((base, (255, 222, 40) if (cur or hotw) else (255, 255, 255)))
                if parts:
                    im = text_img(parts, 104, 11); age = t - ch_[0]['s']; s2 = 1 + .22 * max(0, 1 - age / .12)
                    if im.width > W - 60: s2 *= (W - 60) / im.width
                    if s2 != 1: im = im.resize((int(im.width * s2), int(im.height * s2)))
                    yy = (1400 if t < t_cta else 1480) - im.height // 2
                    can.paste(im, ((W - im.width) // 2, yy), im)
        if t >= t_cta:  # плашка
            a = min(1, (t - t_cta) / .25); pul = 1 + .04 * np.sin((t - t_cta) * 9)
            for j, im in enumerate((cta, cta2)):
                im2 = im.resize((int(im.width * pul * a + 1), int(im.height * pul * a + 1)))
                can.paste(im2, ((W - im2.width) // 2, 800 + j * 140 - im2.height // 2), im2)
            d = ImageDraw.Draw(can); cxp, cyp = W // 2, 1120; r = 70 * pul
            d.ellipse((cxp - r, cyp - r, cxp + r, cyp + r), fill=(230, 30, 30)); d.polygon([(cxp - 22, cyp - 34), (cxp - 22, cyp + 34), (cxp + 36, cyp)], fill=(255, 255, 255))
        enc.stdin.write(can.tobytes())
        if n % 300 == 0: print('frame', n, '/', N, flush=True)
    enc.stdin.close(); enc.wait()
    for r in readers.values(): r[0].kill()
    print('OK', f'{OUT}/{NAME}.mp4')


if __name__ == '__main__':
    steps = ['tts', 'clips', 'sound', 'video'] if STEP == 'all' else STEP.split(',')
    for s in steps: globals()[s]()
