# Звуки дуэли: редкие, привязанные к событиям кадра (времена те же, что в duel/shots.js EV). Синтез numpy -> sfx.wav.
import json, sys, numpy as np, scipy.signal as ss
sys.path.insert(0, "../../stick3d/audio-studio"); from sfxlib import Mix, write_wav
SR = 44100; L = json.load(open("lines.json")); WD = json.load(open("words.json"))
A = lambda i: L[i]["a"]; B = lambda i: L[i]["b"]
def WT(i, n): ws = [w for w in WD if w["line"] == i]; return ws[min(n, len(ws) - 1)]["a"]
D = B(len(L) - 1) + 1.6; mix = Mix(D); rng = np.random.default_rng(7)
def n_(d): return rng.standard_normal(int(d * SR))
def env(n, att, dec): t = np.arange(n) / SR; return np.minimum(1, t / max(att, 1e-4)) * np.exp(-t / dec)
def bp(x, lo, hi): b, a = ss.butter(2, [lo / (SR / 2), hi / (SR / 2)], "band"); return ss.lfilter(b, a, x)
def lpf(x, fc): b, a = ss.butter(2, fc / (SR / 2)); return ss.lfilter(b, a, x)
def hpf(x, fc): b, a = ss.butter(2, fc / (SR / 2), "high"); return ss.lfilter(b, a, x)
def tone(f, d, typ="sin"): t = np.arange(int(d * SR)) / SR; ph = 2 * np.pi * np.cumsum(np.broadcast_to(f, t.shape)) / SR; return np.sin(ph) if typ == "sin" else np.sign(np.sin(ph)) * 0.6
def fade(x, a=0.02, b=0.05): n = len(x); e = np.ones(n); ka, kb = int(a * SR), int(b * SR); e[:ka] = np.linspace(0, 1, ka); e[n - kb:] = np.linspace(1, 0, kb); return x * e
add = lambda t, x, db, pan=0.0, send=0.15: mix.add(t, x.astype(np.float64), db, pan, send)
step = lambda: bp(n_(0.09), 200, 2500) * env(int(0.09 * SR), 0.002, 0.02) + 0.6 * lpf(n_(0.09), 180) * env(int(0.09 * SR), 0.002, 0.03)
def thud(f=55, d=0.9): n = int(d * SR); t = np.arange(n) / SR; return np.sin(2 * np.pi * (f + 50 * np.exp(-t * 18)) * t) * env(n, 0.002, 0.25)
def metal(d=1.2, f0=180): n = int(d * SR); t = np.arange(n) / SR; x = sum(np.sin(2 * np.pi * f0 * k * (1 + 0.003 * k) * t) * np.exp(-t * (2 + k)) / k for k in (1, 2.76, 5.4, 8.9)); return x * env(n, 0.001, 0.5)
def siren(d, f0=600, f1=900, rate=0.45): t = np.arange(int(d * SR)) / SR; f = f0 + (f1 - f0) * (0.5 - 0.5 * np.cos(2 * np.pi * rate * t)); return fade(bp(tone(f, d, "sq"), 300, 3000), 0.4, 0.6)
def beep(f=1200, d=0.12): return fade(tone(f, d), 0.004, 0.02)
def buzz(d=0.7): return fade(bp(tone(110, d, "sq") + 0.5 * tone(220, d, "sq"), 80, 2500), 0.01, 0.06)
def crowd(d, k=1.0, shout=False):
    x = bp(n_(d), 250, 1800) * (0.6 + 0.4 * np.abs(lpf(n_(d), 3)) * 10)
    if shout: x = x * (1 + 20 * np.abs(lpf(n_(d), 6)))
    return fade(x, 0.5, 0.6) * k
def hiss(d): return fade(hpf(n_(d), 2500) * env(int(d * SR), 0.05, d * 0.7), 0.05, 0.2)
def whoosh(d, lo=150, hi=1800): x = n_(d); e = np.sin(np.pi * np.linspace(0, 1, len(x))) ** 2; return bp(x, lo, hi) * e * 2
# ---- события (как в shots.js)
grab = WT(4, 2) + 0.02; billDraw = A(5) - 0.32; shot1 = A(5) - 0.22; holster = A(6) + 0.1; yawn = WT(6, 5)
duskDraw = WT(8, 9) - 0.1; duskShots = [WT(8, 9), WT(8, 11), WT(8, 13)]
slide0 = WT(10, 6); drop = A(11) - 0.05; catch = WT(11, 1) + 0.06
twitch = WT(15, 9); finalDraw = WT(15, 13) + 0.24; finalShot = WT(15, 14); smoke = B(15) + 0.25
def gunshot(echo=1.0):
    n = int(0.6 * SR); crack = hpf(n_(0.6), 1800) * env(n, 0.0005, 0.018) * 2.2; body = bp(n_(0.6), 120, 1500) * env(n, 0.001, 0.07) * 1.6; boom = thud(52, 0.6) * 1.4
    x = crack + body + boom
    if echo: e = np.zeros(int(1.6 * SR)); e[:len(x)] += x; d = int(0.32 * SR); e[d:d + len(x)] += lpf(x, 1500) * 0.35 * echo; d = int(0.7 * SR); e[d:d + len(x)] += lpf(x, 900) * 0.18 * echo; x = e
    return x
def click(f=3000, d=0.03): return bp(n_(d), f * 0.5, min(f * 2, 18000)) * env(int(d * SR), 0.0005, 0.006) + 0.4 * tone(f * 0.6, d) * env(int(d * SR), 0.0005, 0.01)
def leather(d=0.12): return bp(n_(d), 500, 3500) * env(int(d * SR), 0.005, 0.04)
def spur(): n = int(0.25 * SR); t = np.arange(n) / SR; return sum(np.sin(2 * np.pi * f * t) * np.exp(-t * 18) for f in (3150, 4420, 5900)) * 0.4 * env(n, 0.001, 0.1)
def bell(f=220, d=3.0): n = int(d * SR); t = np.arange(n) / SR; return sum(np.sin(2 * np.pi * f * k * t) * np.exp(-t * (0.8 + 0.6 * k)) / k for k in (1, 2.0, 2.76, 4.07, 5.4)) * env(n, 0.002, 1.2)
def clink(f=2600): n = int(0.3 * SR); t = np.arange(n) / SR; return (np.sin(2 * np.pi * f * t) + 0.6 * np.sin(2 * np.pi * f * 1.48 * t)) * np.exp(-t * 22) * 0.6
def pop(): return fade(tone(np.linspace(500, 900, int(0.08 * SR)), 0.08), 0.003, 0.03) * 0.6
# ---- подложки: ветер днём, сверчки на закате, гул салуна
day_segs = [(0, A(8)), (A(9), A(10)), (A(13), D)]
for a, b in day_segs: add(a, fade(lpf(n_(b - a), 500) * 1.5 * (0.7 + 0.3 * np.sin(np.arange(int((b - a) * SR)) / SR * 0.7)), 0.4, 0.4), -30, 0, 0.1)
add(A(8), fade(bp(n_(B(8) - A(8) + 0.5), 3500, 6000) * (0.5 + 0.5 * np.sign(np.sin(np.arange(int((B(8) - A(8) + 0.5) * SR)) / SR * 2 * np.pi * 14))), 0.5, 0.5), -34, 0.4, 0.2)
add(A(8), fade(lpf(n_(B(8) - A(8) + 0.5), 300), 0.5, 0.5), -30)
add(A(10), crowd(A(13) - A(10), 0.5), -32, 0, 0.3); add(A(10), fade(lpf(n_(A(13) - A(10)), 200) * 1.5, 0.3, 0.3), -32)
# 0-1: перекати-поле, колокол «полдень»
add(0.2, fade(bp(n_(6.5), 800, 5000) * (0.4 + 0.6 * np.abs(np.sin(np.arange(int(6.5 * SR)) / SR * 3.2))), 1.0, 1.5), -30, 0.3, 0.15)
add(WT(1, 1), bell(196, 3.5), -16, 0, 0.45)
# 2: кивок — скрип кожи
add(WT(2, 10), leather(0.18), -26, 0.3, 0.1)
# 4: хватается — свист, кожа кобуры
add(grab - 0.05, whoosh(0.35, 400, 4000), -16, -0.2, 0.1); add(grab + 0.1, leather(0.15), -16, -0.2, 0.05)
add(grab + 0.2, fade(lpf(n_(billDraw - grab), 120) * 3, 0.3, 0.1), -24, 0, 0.1)  # напряжение
# 5: Билл выхватывает и стреляет, ты падаешь в пыль
add(billDraw, leather(0.08), -18, 0.3, 0.05); add(billDraw + 0.07, click(2400), -16, 0.3, 0.05)
add(shot1, gunshot(1.0), -2, 0.25, 0.35)
add(shot1 + 0.56, thud(60, 0.8), -9, -0.2, 0.15); add(shot1 + 0.56, bp(n_(0.8), 200, 1500) * env(int(0.8 * SR), 0.005, 0.25), -18, -0.2, 0.2)
# 6: убирает револьвер, зевок
add(holster + 0.27, leather(0.12), -18, 0.2, 0.05); add(holster + 0.3, click(1800), -20, 0.2, 0.05)
# 7: шаги и кружки
for k, s in enumerate(np.arange(A(7), B(7), 0.62)): add(s, step(), -26, 0.1, 0.1); add(s + 0.02, spur(), -30, 0.1, 0.1)
for k, s in enumerate(np.arange(A(7) + 0.1, B(7), 0.33)): add(s, step(), -24, -0.1, 0.1)
for s in (A(7) + 0.5, WT(7, 10), WT(7, 12)): add(s, clink(2600 + 300 * rng.uniform()), -24, -0.1, 0.2)
# 8: стрелки входят, три выстрела с эхом, три падения
for k, s in enumerate(np.arange(A(8), duskDraw - 0.3, 0.45)): add(s, step(), -24, -0.3, 0.15); add(s + 0.02, spur(), -28, -0.3, 0.15)
add(duskDraw + 0.05, click(2400), -18, 0.3, 0.05)
for i, s in enumerate(duskShots): add(s, gunshot(1.3), -3 - i, 0.25, 0.45); add(s + 0.6, thud(58 - 3 * i, 0.7), -12, -0.2, 0.2)
# 9: тихо, только напряжённый гул
add(WT(9, 5), fade(lpf(n_(B(9) - WT(9, 5) + 0.3), 100) * 3, 0.4, 0.4), -26)
# 10-12: салун — телефон скользит, падает, пойман
add(slide0, fade(bp(n_(drop - slide0), 1500, 6000) * 0.6, 0.1, 0.05), -24, 0.2, 0.05)
add(drop, whoosh(0.25, 800, 5000), -22, 0.2, 0.05); add(catch, bp(n_(0.06), 300, 3000) * env(int(0.06 * SR), 0.001, 0.015) + 0.5 * thud(140, 0.06), -12, 0.2, 0.05)
add(A(12) + 0.4, fade(tone(880, 0.1), 0.004, 0.03) * 0.5, -26, 0.1, 0.1)
# 13-14: пузыри мыслей, загрузка решения в замедлении
for s in (A(13) + 0.1, A(13) + 1.15, A(13) + 2.2): add(s, pop(), -18, 0.3, 0.1)
add(A(14), fade(lpf(n_(B(14) - A(14) + 0.4), 90) * 4 + 0.2 * tone(55, B(14) - A(14) + 0.4), 0.3, 0.4), -18, 0, 0.3)
for s in np.arange(A(14) + 0.2, B(14), 0.75): add(s, thud(45, 0.4), -16, 0, 0.1)  # сердце
for s in np.arange(A(14) + 0.1, B(14), 0.3): add(s, fade(tone(1500, 0.04), 0.003, 0.02) * 0.4, -28, 0.3, 0.05)
# 15: дрожь руки, выстрел, падение, сдувает дымок
add(twitch, leather(0.1), -24, -0.2, 0.05); add(finalDraw - 0.15, whoosh(0.2, 400, 4000), -20, -0.2, 0.1); add(finalDraw + 0.07, click(2400), -16, 0.3, 0.05)
add(finalShot, gunshot(1.2), -2, 0.25, 0.4); add(finalShot + 0.62, thud(60, 0.8), -10, -0.2, 0.2)
add(smoke + 0.45, fade(bp(n_(0.6), 400, 2000) * env(int(0.6 * SR), 0.05, 0.25), 0.05, 0.2), -20, 0.2, 0.15)
add(smoke + 1.1, spur(), -22, 0.2, 0.2)
st = mix.render(); write_wav("sfx.wav", st); print("sfx", round(D, 1), "s")
