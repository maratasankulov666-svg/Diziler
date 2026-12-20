# Музыка и звуки «Танцевальной чумы»: своя средневековая плясовая (ре дорийский, ~102 уд/мин = шаг танцоров 1.7 Гц),
# синтез инструментами из animated/audio (дудка, табор, лютня, бурдон, колокол) + шумы событий по кадрам раскадровки.
# Выход: bed.wav (музыка + SFX, 48 кГц стерео). Сведение с голосом: master.sh voice.wav bed.wav mix.wav 69.4
import sys, json, numpy as np
sys.path.insert(0, "../../../animated/audio")
import instruments as I
from dsp import SR, rng, lp, hp, bp, write_wav, make_ir, convolve_st
F = lambda f: f / 30.0
D = 69.4; N = int(D * SR)
mus = np.zeros((2, N)); fx = np.zeros((2, N)); R = rng(5)
def put(buf, t, x, db=0.0, p=0.0):
    x = np.asarray(x, float) * 10 ** (db / 20)
    if x.ndim == 1: th = (p + 1) * np.pi / 4; x = np.stack([x * np.cos(th), x * np.sin(th)])
    i = int(t * SR); m = min(x.shape[1], N - i)
    if m > 0 and i >= 0: buf[:, i:i + m] += x[:, :m]
def noise(d): return R.standard_normal(int(d * SR))
def env(d, a, r): n = int(d * SR); e = np.ones(n); na, nr = max(1, int(a * SR)), max(1, int(r * SR)); e[:na] = np.linspace(0, 1, na); e[-nr:] *= np.linspace(1, 0, nr); return e
Q = 1 / 1.7  # quarter note = one hop of the dancers
# ---- the tune (bar, beat, quarters, midi), 8 bars, D dorian, own melody
TUNE = [(0,0,.5,74),(0,.5,.5,76),(0,1,.5,77),(0,1.5,.5,79),(0,2,1,81),(0,3,1,81),
        (1,0,.5,79),(1,.5,.5,81),(1,1,.5,79),(1,1.5,.5,77),(1,2,1,76),(1,3,1,74),
        (2,0,.5,72),(2,.5,.5,74),(2,1,.5,76),(2,1.5,.5,77),(2,2,1,79),(2,3,1,79),
        (3,0,.5,77),(3,.5,.5,79),(3,1,.5,77),(3,1.5,.5,76),(3,2,1,74),(3,3,1,72),
        (4,0,.5,74),(4,.5,.5,77),(4,1,.5,81),(4,1.5,.5,84),(4,2,1,83),(4,3,.5,81),(4,3.5,.5,79),
        (5,0,.5,77),(5,.5,.5,79),(5,1,.5,81),(5,1.5,.5,79),(5,2,1,77),(5,3,1,76),
        (6,0,.5,76),(6,.5,.5,79),(6,1,.5,77),(6,1.5,.5,76),(6,2,.5,74),(6,2.5,.5,72),(6,3,1,74),
        (7,0,2,74),(7,2,.5,69),(7,2.5,.5,72),(7,3,1,74)]
ROOT = [50, 50, 48, 48, 50, 53, 48, 50]  # D D C C D F C D
def dance(t0, t1, k=1.0, lead=True, drum=True, lute=True, drone=True, tempo=1.0):
    q = Q / tempo; bar = 4 * q; nb = int(np.ceil((t1 - t0) / bar))
    for b in range(nb):
        tb = t0 + b * bar; bi = b % 8
        if lead:
            for (bb, beat, ln, m) in TUNE:
                if bb != bi: continue
                ts = tb + beat * q
                if ts >= t1: continue
                put(mus, ts, I.fife(I.m2f(m), ln * q * 0.92, 0.75, R), -4 + 20 * np.log10(k), 0.15)
                put(mus, ts, I.fife(I.m2f(m - 12), ln * q * 0.9, 0.5, R), -13 + 20 * np.log10(k), -0.2)  # shawm an octave down
        if drum:
            for beat, v in ((0, .9), (1.5, .45), (2, .75), (3, .5), (3.5, .45)):
                ts = tb + beat * q
                if ts < t1: put(mus, ts, I.snare(v, R, 0.3, 0.55, 0.15), -6 + 20 * np.log10(k), -0.1)
        if lute:
            r = ROOT[bi] + 12
            for e, m in enumerate([r, r + 7, r + 12, r + 7, r, r + 7, r + 12, r + 7]):
                ts = tb + e * q / 2
                if ts < t1: put(mus, ts, I.pluck(I.m2f(m), 0.55, R, 0.6), -12 + 20 * np.log10(k), 0.3)
        if drone and tb < t1:
            d = min(bar, t1 - tb) + 0.05
            put(mus, tb, I.pad([I.m2f(38), I.m2f(45)], d, 0.4, R, att=0.05, rel=0.05), -12 + 20 * np.log10(k))
def pad(t0, t1, notes, db=-10): put(mus, t0, I.pad([I.m2f(m) for m in notes], t1 - t0, 0.45, R, att=0.6, rel=0.8), db)
def bell(t, m=62, db=-8): put(mus, t, I.glock(I.m2f(m), 0.8, R, 3.0) + 0.6 * I.glock(I.m2f(m - 12), 0.7, R, 3.0), db)
# ---- music by the picture
dance(0.0, F(200) - 0.05, 1.0)                                   # hook: the whole city dances
pad(F(206), F(305), [50, 53, 57], -6)                            # famine
dance(F(685), F(845), 0.45, lead=False, lute=False, drone=False)  # hundreds: only the crowd's drum
pad(F(845), F(958), [45, 50, 53], -7)                            # council
dance(F(958), F(1062), 0.55, lead=False, lute=False, drone=False)
dance(F(1062), F(1306), 1.0)                                      # the hired musicians
bell(F(1312), 57, -10)                                            # "Так что же это было?"
pad(F(1349), F(1575), [38, 45, 50, 53], -7)                      # explanation
for k, m in enumerate([74, 77, 76, 74]): put(mus, F(1579) + k * 0.9, I.pluck(I.m2f(m), 0.5, R, 1.2), -5, 0.2)
dance(F(1688), F(1726), 1.0)                                      # they jump up dancing
pad(F(1800), F(1905), [45, 50, 57], -7)                          # procession
bell(F(1852), 62, -12); bell(F(1852) + 1.6, 62, -15)
for b in range(4):                                                # September: the tune on the lute, slow
    for (bb, beat, ln, m) in TUNE:
        if bb == b: put(mus, F(1905) + 0.25 + (b * 4 + beat) * Q * 1.25, I.pluck(I.m2f(m), 0.5, R, 0.8), -2, 0.2)
put(mus, F(2011), I.snare(0.9, R, 0.3, 0.55, 0.15), -4); put(mus, F(2011) + Q * 0.5, I.snare(0.9, R, 0.3, 0.5, 0.15), -2)  # ba-dum
# ---- sound effects
def tap(): d = 0.07; return bp(noise(d), 300, 3500) * env(d, 0.001, 0.05) + 0.5 * lp(noise(d), 200) * env(d, 0.001, 0.05)
def shuffle(t0, t1, db, dens=12):
    for ts in np.arange(t0, t1, 1 / dens): put(fx, ts + 0.03 * R.random(), tap(), db + 3 * R.random(), R.uniform(-.7, .7))
def crowd(t0, t1, db, laugh=False):
    d = t1 - t0; x = bp(noise(d), 300, 2200) * (0.5 + 8 * np.abs(lp(noise(d), 4)))
    if laugh: x = x * (1 + 3 * (np.sin(2 * np.pi * 5.5 * np.arange(len(x)) / SR) > 0.3))
    put(fx, t0, x * env(d, 0.4, 0.5), db)
def whoosh(t, d=0.35, db=-20): x = bp(noise(d), 300, 3000) * np.sin(np.pi * np.linspace(0, 1, int(d * SR))) ** 2; put(fx, t - d / 2, x, db)
def thud(f=60, d=0.5): n = int(d * SR); tt = np.arange(n) / SR; return np.sin(2 * np.pi * (f + 60 * np.exp(-tt * 20)) * tt) * np.exp(-tt * 9)
shuffle(0, F(200), -24, 16); crowd(0, F(200), -26, True)
put(fx, F(200), I.glock(I.m2f(86), 0.8, R, 1.5), -14); whoosh(F(200), 0.5, -16)                 # flash
put(fx, F(341), bp(noise(0.5), 500, 2500) * env(0.5, 0.05, 0.2) * (1 + np.sin(np.linspace(0, 40, int(0.5 * SR)))), -26)  # door
for ts in np.arange(F(343), F(372), 0.42): put(fx, ts, tap(), -20, -0.2)                         # her steps
for sh in ((387, 437), (437, 539), (556, 683)):                                                  # her lonely dance taps
    for ts in np.arange(F(sh[0]), F(sh[1]), Q / 2): put(fx, ts, tap(), -17, 0)
for ts in np.arange(F(541), F(556), 0.9): put(fx, ts, lp(noise(0.6), 300) * env(0.6, 0.3, 0.3), -22)  # snore
crowd(F(575), F(600), -20, True)                                                                  # neighbours laugh
shuffle(F(600), F(683), -24, 8); shuffle(F(683), F(840), -21, 20); crowd(F(683), F(840), -26)
for k in range(4): put(fx, F(912) + k * 0.28, hp(noise(0.5), 3000) * env(0.5, 0.02, 0.3), -22, -0.3)  # steam
crowd(F(840), F(912), -30); shuffle(F(1010), F(1306), -22, 18); crowd(F(1010), F(1306), -26, True)
shuffle(F(1222), F(1306), -19, 26)
shuffle(F(1536), F(1575), -22, 18); shuffle(F(1688), F(1726), -22, 10)
for th in (1734, 1752, 1770): put(fx, F(th), thud(90, 0.4) + 0.4 * np.pad(bp(noise(0.08), 1500, 6000) * env(0.08, 0.001, 0.05), (0, int(0.32 * SR))), -6, 0.2)  # hammer
for ts in np.arange(F(1800), F(1900), 0.45): put(fx, ts, tap(), -26, -0.3)                         # procession steps
for k in range(14): put(fx, F(1905) + k * 0.5 + 0.2 * R.random(), tap(), -28, R.uniform(-.5, .5))  # calm square
for f in (70, 159, 248, 402, 600, 644, 755, 892, 912, 943, 1062, 1094, 1222, 1413, 1489, 1536, 1688, 1758, 1943): whoosh(F(f), 0.3, -24)
ir = make_ir(1.1, 3)
wet = convolve_st(mus, ir)[:, :N]
out = mus + 0.25 * wet + fx
out = out / np.max(np.abs(out)) * 0.9
write_wav("bed.wav", out, 16)
print("bed", D)
