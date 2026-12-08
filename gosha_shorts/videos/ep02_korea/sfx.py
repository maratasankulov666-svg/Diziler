# Звуки «4-й этаж в Корее»: редкие, привязанные к событиям кадра (времена из lines.json/words.json и раскадровки shots.js).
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
def birds(d):
    x = np.zeros(int(d * SR)); m = int(0.12 * SR)
    for _ in range(int(d * 2.2)):
        s0 = int(rng.uniform(0, d - 0.2) * SR); f = rng.uniform(2500, 4200); x[s0:s0 + m] += fade(tone(np.linspace(f, f * 1.4, m), 0.12), 0.01, 0.04) * 0.4
    return x
def car(d): t = np.arange(int(d * SR)) / SR; e = np.exp(-((t - d / 2) / (d / 4)) ** 2); return lpf(n_(d), 400) * e * 3 + 0.2 * tone(60 + 15 * (t > d / 2), d) * e
def click(db_f=3000, d=0.03): return bp(n_(d), 800, db_f) * env(int(d * SR), 0.001, 0.008) + 0.5 * thud(160, d)
def ding(f=1318.5, d=1.6): t = np.arange(int(d * SR)) / SR; return (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * f * 2.01 * t) + 0.15 * np.sin(2 * np.pi * f * 3.02 * t)) * env(len(t), 0.002, 0.45)
def chime(fs, gap=0.12, d=1.4): x = np.zeros(int((d + gap * len(fs)) * SR)); [x.__setitem__(slice(int(i * gap * SR), int(i * gap * SR) + int(d * SR)), x[int(i * gap * SR):int(i * gap * SR) + int(d * SR)] + ding(f, d) * 0.6) for i, f in enumerate(fs)]; return x
def drone(d, f=55): t = np.arange(int(d * SR)) / SR; return fade((np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 1.5 * t + np.sin(t * 0.7)) + 0.3 * lpf(n_(d), 200) * 4) * 0.5, 0.6, 0.8)
def slide(d=0.9): return fade(bp(n_(d), 150, 1400) * 0.8 + 0.2 * tone(90, d), 0.08, 0.25)
def roll(d): return fade(lpf(n_(d), 260) * 3 * (1 + 0.3 * np.sin(np.arange(int(d * SR)) / SR * 40)), 0.2, 0.3)
def sting(): return fade(bp(n_(0.6), 200, 3000) * env(int(0.6 * SR), 0.003, 0.25) * 1.5, 0.003, 0.1) + 0.7 * thud(70, 0.6)
def boing(): t = np.arange(int(0.5 * SR)) / SR; return np.sin(2 * np.pi * (300 + 220 * np.sin(t * 40) * np.exp(-t * 6)) * t) * env(len(t), 0.003, 0.18)
def steps(t0, t1, dt, db, pan=0.0, send=0.15):
    for k, s in enumerate(np.arange(t0, t1, dt)): add(s, step(), db + rng.uniform(-1.5, 0.5), pan + 0.12 * (-1) ** k, send)
# ---- улица: птицы, город, машины (0 .. A(3)), снова на 16-17 и в финале
for a, b in ((0, A(3) - 0.1), (A(16) - 0.1, A(18) - 0.1), (A(25) - 0.1, D)):
    add(a, fade(birds(b - a), 0.3, 0.4), -27, 0.3, 0.3); add(a, fade(lpf(n_(b - a), 420) * 0.9, 0.3, 0.4), -31, 0, 0.2)
for s in (0.6, 4.4, A(16) + 0.8, A(17) + 1.5, A(25) + 0.6): add(s, car(2.6), -24, rng.uniform(-0.6, 0.6), 0.15)
# 0: табличка 4 переворачивается в F
fp = WT(0, 6) - 0.05; add(fp, whoosh(0.5, 300, 3000), -18, 0.3, 0.2); add(fp + 0.48, click(4000, 0.05), -12, 0.3, 0.25); add(fp + 0.5, chime([1046.5, 1318.5]), -22, 0.3, 0.35)
# 1-2: шаги + чемодан, телефон
add(A(1) - 0.1, roll(A(2) + 0.2 - A(1)), -22, -0.2, 0.1); steps(A(1), A(2) + 0.15, 0.42, -22)
add(WT(2, 1), chime([1568, 2093], 0.09, 0.6), -18, 0.1, 0.15)  # уведомление
# 3: холл — шаги, кнопка вызова, лифт приехал, двери
add(A(3) - 0.1, fade(lpf(n_(A(8) - A(3)), 160) * 1.5, 0.3, 0.3), -34, 0, 0.1)  # тихий гул здания
steps(A(3), WT(3, 4) - 0.35, 0.4, -22, 0, 0.25); add(WT(3, 4) - 0.05, click(), -12, 0.2, 0.15)
add(WT(3, 5) + 0.1, ding(), -14, 0, 0.4); add(WT(3, 5) + 0.25, slide(0.8), -20, 0, 0.2)
# 5: пересчёт кнопок — короткие «пики», 6: акцент
for n in range(5): add(WT(5, n), click(5000, 0.025), -12, 0.1, 0.1); add(WT(5, n) + 0.01, beep(1760 if n != 3 else 1320, 0.07), -24, 0.1, 0.15)
add(A(6) - 0.05, sting(), -12, 0, 0.3)
# 7: двери лифта закрываются, шаги к лестнице
steps(A(7), B(7) - 0.35, 0.4, -22, 0, 0.25); add(B(7) - 0.6, slide(0.6), -24, -0.2, 0.2); add(B(7) - 0.15, click(2500, 0.05), -18, 0.3, 0.3)
# 8: бег по лестнице (гулко)
steps(A(8), B(8), 0.26, -18, 0, 0.45)
# 9-11: коридор, табличка F «светится»
steps(A(9), B(9) - 0.1, 0.38, -22, 0, 0.3); add(WT(11, 4) - 0.1, chime([880, 1108.7, 1318.5], 0.07, 1.0), -20, -0.3, 0.4)
# 12: вопросики
for k in range(3): add(A(12) + k * 0.12, boing(), -22, (k - 1) * 0.4, 0.15)
# 14-15: холл, охранник, чай
steps(A(14), WT(14, 3) + 0.3, 0.38, -22, 0, 0.25); add(A(15) + 0.3, click(6000, 0.02) * 0.7, -22, -0.3, 0.1)
add(A(15) + 0.9, fade(bp(n_(0.7), 500, 3500) * (0.5 + 0.5 * np.sin(np.arange(int(0.7 * SR)) / SR * 30)), 0.05, 0.2), -26, -0.3, 0.1)  # сёрб
# 18: появление 4 — «вжух»; 19-20: мел, надгробие, гул
add(A(18) - 0.1, whoosh(0.6, 200, 2500), -20, 0.2, 0.3)
add(A(19) + 0.2, click(7000, 0.02), -22, -0.3, 0.2)
tb = WT(20, 6) - 0.5; add(tb, bp(n_(0.9), 60, 500) * env(int(0.9 * SR), 0.05, 0.4) * 2, -14, 0.3, 0.35); add(tb + 0.6, thud(45, 1.2), -12, 0.3, 0.3)
add(tb, drone(A(21) + 1.0 - tb, 49), -24, 0, 0.5)
add(WT(21, 4) - 0.2, buzz(0.5), -18, 0.3, 0.2)
# 22: жуткая дверь
add(A(22) - 0.1, drone(B(22) - A(22) + 0.6, 41), -20, 0, 0.6); steps(A(22) + 0.4, B(22), 0.5, -24, 0, 0.3)
# 23: нажатие F
tp = WT(23, 5) - 0.1; add(tp, click(), -10, 0.1, 0.15); add(tp + 0.05, ding(1568, 1.2), -18, 0.1, 0.35); add(WT(23, 7) - 0.2, chime([1046.5, 1318.5, 1568], 0.08, 1.0), -22, -0.2, 0.3)
# 24: дверь друга, 25: финал
add(A(24) - 0.1, fade(bp(n_(0.7), 300, 1500) * (0.4 + np.abs(np.sin(np.arange(int(0.7 * SR)) / SR * 9))), 0.05, 0.2), -24, 0.3, 0.3); add(A(24) - 0.1, click(3000, 0.05), -18, 0.3, 0.3)
add(A(25), chime([523.25, 659.25, 783.99, 1046.5], 0.15, 2.0), -22, 0, 0.45)
st = mix.render(); write_wav("sfx.wav", st); print("sfx", round(D, 1), "s")
