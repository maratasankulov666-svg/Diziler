# Звуки бункера: редкие, привязанные к событиям кадра (времена из lines.json/words.json). Синтез numpy -> sfx.wav (стерео 44.1 кГц).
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
# ---- подложка: гул вентиляции в бункере
hall_end = A(22) + 0.3
hum = lpf(n_(hall_end), 140) * 2.5 + 0.15 * tone(50, hall_end) + 0.05 * tone(100, hall_end); add(0, fade(hum, 1.0, 0.3), -30, 0, 0.05)
# 0: бег, хлопок гермодвери, сирена снаружи
for k, s in enumerate(np.arange(0.3, WT(0, 9), 0.27)): add(s, step(), -16 + k * 0.4, 0.15 * (-1) ** k, 0.2)
sl = WT(0, 8) + 0.2; add(WT(0, 6), whoosh(1.0, 80, 600), -20, 0.3, 0.2); add(sl, thud(48, 1.4), -6, 0, 0.35); add(sl, metal(1.6, 140), -15, 0.1, 0.4)
add(0.0, siren(sl + 0.3), -22, -0.2, 0.4); add(sl + 0.3, lpf(siren(B(2) - sl), 900), -26, 0, 0.5)
add(sl + 0.4, bp(n_(1.5), 200, 900) * env(int(1.5 * SR), 0.01, 0.4), -28, 0.2, 0.3)  # пыль/эхо
# 3-4: объявление системы
for k in range(3): add(A(4) - 0.9 + k * 0.28, beep(880 if k < 2 else 1320, 0.16), -14, 0, 0.3)
add(A(4), fade(siren(B(4) - A(4) + 1, 500, 700, 0.8), 0.5, 1.0), -30, 0, 0.5)
# 5-6: толпа оборачивается, шёпот
add(A(5), crowd(B(6) - A(5) + 0.5, 0.6), -30, 0, 0.3); add(A(5) + 0.6, whoosh(0.5, 300, 2500), -24, 0, 0.2)
add(A(6) + 0.3, bp(n_(0.15), 1500, 6000) * env(int(0.15 * SR), 0.002, 0.04), -20, 0.1, 0.1)  # пропуск
add(WT(6, 4), beep(1760, 0.1), -18, 0.1, 0.2)
# 8: сканеры
for s in np.arange(A(8) + 0.3, B(9), 0.59): add(s, beep(2093, 0.08), -20, rng.uniform(-0.5, 0.5), 0.15)
for k, s in enumerate(np.arange(A(8), B(8), 0.36)): add(s, step(), -24, -0.3 + 0.1 * (k % 2), 0.15)
add(A(9), crowd(B(9) - A(9) + 0.3, 0.7), -30)
# 10, 12, 15: тиканье таймера и удар
for i in (10, 15): [add(s, bp(n_(0.03), 2000, 6000) * env(int(0.03 * SR), 0.001, 0.008), -20, 0, 0.1) for s in np.arange(A(i), B(i) + 0.5, 0.5)]
add(WT(12, 5), thud(60, 1.0), -14, 0, 0.3); add(WT(12, 5), beep(440, 0.4), -22)
# 11: шаги героя
for k, s in enumerate(np.arange(A(11), B(11), 0.42)): add(s, step(), -24, 0.2 * (-1) ** k)
# 13-14: клавиатура, отказ
for s in np.arange(A(13), A(14) - 0.2, 0.09): add(s + rng.uniform(0, 0.04), bp(n_(0.02), 1500, 6000) * env(int(0.02 * SR), 0.001, 0.006), -26, -0.3, 0.1)
add(A(14) - 0.05, buzz(0.9), -12, 0, 0.3); add(A(14), thud(50, 1.0), -16)
# 15-17: тревога, крики, борьба
add(A(15), fade(siren(B(17) - A(15) + 0.5, 650, 950, 0.6), 0.3, 0.5), -27, 0, 0.5)
add(A(16), crowd(B(16) - A(16) + 1.5, 1.0, True), -22, 0, 0.35)
add(WT(17, 7), whoosh(0.35, 400, 3000), -18, 0.2); [add(s, step(), -18, 0.15 * (-1) ** k) for k, s in enumerate(np.arange(WT(17, 7), B(17) + 0.3, 0.3))]
add(B(17) - 1.2, bp(n_(0.9), 100, 1200) * env(int(0.9 * SR), 0.05, 0.5), -20, 0.4, 0.2)  # дверь шлюза едет
# 18: дверь закрывается, глухо
add(A(18) + 0.7, thud(45, 1.2), -8, 0.3, 0.2); add(A(18) + 0.7, metal(1.2, 110), -18, 0.3, 0.2)
# 19-21: тревога шлюза, удары кулаками, отсчёт
for s in np.arange(A(19), A(22), 0.6): add(s, beep(988, 0.25), -18, 0.3, 0.25)
for k, s in enumerate(np.arange(A(20), A(21) - 0.1, 2 * np.pi / 15)): add(s, thud(90, 0.3) * 0.8, -10 + rng.uniform(-2, 1), -0.2 * (-1) ** k, 0.25)
for k in range(3): add(WT(21, k), beep(1568, 0.22), -12, 0, 0.3)
# 22: наружная дверь, свет, свист воздуха
add(A(22), hiss(2.2), -12, 0.2, 0.4); add(A(22) + 0.2, bp(n_(1.4), 80, 600) * env(int(1.4 * SR), 0.1, 0.6), -16, 0.2, 0.3); add(A(22) + 0.2, whoosh(1.6, 600, 6000), -20)
# 23: тишина, только сердце
for s in (A(23) - 0.3, A(23) + 0.35, A(23) + 1.05): add(s, thud(42, 0.35), -18, 0, 0.05)
# 24-25: улица: птицы, машины
add(A(24), fade(birds(B(25) - A(24) + 1), 0.8, 0.8), -24, 0.3, 0.3); add(A(24), fade(lpf(n_(B(25) - A(24) + 1), 500) * 0.8, 1.0, 1.0), -30, 0, 0.2)
for s in (A(24) + 1.2, A(24) + 4.3, A(25) + 0.5): add(s, car(2.6), -20, rng.uniform(-0.6, 0.6), 0.15)
# 26-27: ручка, кнопка, бункер снова
add(A(26) + 0.2, bp(n_(1.6), 2500, 7000) * (0.5 + 0.5 * np.abs(np.sin(np.arange(int(1.6 * SR)) / SR * 14))), -26, 0.1, 0.05)
add(WT(27, 2), bp(n_(0.04), 800, 5000) * env(int(0.04 * SR), 0.001, 0.01) + 0.5 * thud(150, 0.04), -10, 0.2, 0.1)
for k in range(3): add(A(28) - 0.8 + k * 0.26, beep(880 if k < 2 else 1320, 0.16), -14, 0, 0.3)
add(A(28), fade(siren(B(29) - A(28) + 1.4, 500, 700, 0.8), 0.5, 1.0), -28, 0, 0.5); add(A(28), crowd(B(29) - A(28) + 1, 0.7), -30)
add(WT(29, 3), thud(38, 2.5), -6, 0, 0.4); add(WT(29, 3), metal(2.5, 60), -20, 0, 0.5)
st = mix.render(); write_wav("sfx.wav", st); print("sfx", round(D, 1), "s")
