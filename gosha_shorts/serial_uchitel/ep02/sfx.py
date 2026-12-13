# Звуки серии 2 «Счётчик» («Последний звонок») (синтез) + музыка Kevin MacLeod «Investigations» (CC BY). Тайминги — из lines.json.
import sys, json, subprocess, numpy as np
sys.path.insert(0, "../../stick3d/audio-studio")
from sfxlib import Mix, write_wav, lp, SR
L = json.load(open("lines.json")); A = lambda i: L[i]["a"]; B = lambda i: L[i]["b"]
D = min(len(json.load(open("mouth.json"))) / 30, B(25) + 4.4)
rng = np.random.default_rng(3); mix = Mix(D, rt60=0.8)
noise = lambda n: rng.standard_normal(n)
def env(n, att, dec): t = np.arange(n) / SR; return np.minimum(1, t / max(att, 1e-4)) * np.exp(-t / dec)
def tone(f, d, a=.005, dec=.3): n = int(d * SR); t = np.arange(n) / SR; return np.sin(2 * np.pi * f * t) * env(n, a, dec)
def hpf(x, fc): return x - lp(x, fc)
def gunshot():
    n = int(1.2 * SR); t = np.arange(n) / SR
    return (noise(n) * env(n, .0005, .05) * 1.2 + np.sin(2 * np.pi * (60 + 120 * np.exp(-t * 30)) * t) * env(n, .001, .18) * 1.4)
def ring(d): n = int(d * SR); t = np.arange(n) / SR; return np.sin(2 * np.pi * 3800 * t) * np.minimum(1, t / .05) * np.exp(-t / (d * .5)) * .25
def alarm(d):
    out = np.zeros(int(d * SR))
    for k in range(int(d / .5)):
        b = np.concatenate([tone(1300, .09, .002, .2), np.zeros(int(.04 * SR)), tone(1300, .09, .002, .2)]); i = int(k * .5 * SR); out[i:i + len(b)] += b[:len(out) - i]
    return out * .5
def slam(): n = int(.8 * SR); t = np.arange(n) / SR; return lp(noise(n), 500) * env(n, .001, .08) * 2.5 + np.sin(2 * np.pi * (70 + 40 * np.exp(-t * 20)) * t) * env(n, .001, .15)
def bell(d):  # школьный звонок: дребезг
    n = int(d * SR); t = np.arange(n) / SR; x = np.sign(np.sin(2 * np.pi * 26 * t)) * np.sin(2 * np.pi * 1850 * t) * .4 + np.sin(2 * np.pi * 2450 * t) * .2
    return x * np.minimum(1, t / .02) * np.minimum(1, (d - t) / .1)
def crowd(d, lvl=1.0):  # гул класса: полосовой шум с «слогами»
    n = int(d * SR); t = np.arange(n) / SR; x = hpf(lp(noise(n), 1800), 250)
    am = 0.6 + 0.4 * np.abs(np.sin(2 * np.pi * 2.3 * t) * np.sin(2 * np.pi * 3.7 * t + 1))
    return x * am * np.minimum(1, t / .4) * np.minimum(1, (d - t) / .4) * .35 * lvl
def laugh(d):
    n = int(d * SR); t = np.arange(n) / SR; out = np.zeros(n)
    for v in range(5):
        f0 = rng.uniform(220, 420); r = rng.uniform(4.5, 6.5); ph = rng.uniform(0, 6)
        ha = np.clip(np.sin(2 * np.pi * r * t + ph), 0, 1) ** 2; voice = np.sign(np.sin(2 * np.pi * f0 * t)) * .3 + hpf(noise(n), 1500) * .4
        out += lp(voice, 2500) * ha * np.exp(-t / (d * .7)) * rng.uniform(.5, 1)
    return out * .25 * np.minimum(1, (d - t) / .2)
def vibrate(d): n = int(d * SR); t = np.arange(n) / SR; return lp(np.sign(np.sin(2 * np.pi * 150 * t)), 400) * (np.sin(2 * np.pi * 2 * t) > 0) * .5
def ping(): return tone(1568, .25, .002, .08) * .6 + tone(2093, .25, .002, .06) * .4
def whoosh(d): n = int(d * SR); t = np.linspace(0, 1, n); return lp(noise(n), 1500) * np.sin(np.pi * t) ** 2 * 1.2
def hit(): n = int(2.5 * SR); t = np.arange(n) / SR; return np.sin(2 * np.pi * (45 + 30 * np.exp(-t * 6)) * t) * env(n, .002, .8) * 1.6 + lp(noise(n), 300) * env(n, .001, .3)
def drone(d, f=55):
    n = int(d * SR); t = np.arange(n) / SR; x = sum(np.sin(2 * np.pi * f * k * t + k) / k for k in (1, 2, 3, 5)) * .25
    return lp(x, 600) * np.minimum(1, t / 1.5) * np.minimum(1, (d - t) / 1.0)
def tap(): n = int(.06 * SR); return hpf(noise(n), 1200) * env(n, .0005, .012)

def scratch(d):  # ручка по бумаге
    n = int(d * SR); t = np.arange(n) / SR; return hpf(noise(n), 2500) * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 6 * t))) * .35
def brush(d):  # метла
    n = int(d * SR); t = np.arange(n) / SR; return lp(hpf(noise(n), 800), 5000) * np.clip(np.sin(2 * np.pi * .9 * t), 0, 1) ** 2 * .5
def screech(d):
    n = int(d * SR); t = np.arange(n) / SR; f = 2200 + 400 * np.sin(2 * np.pi * 7 * t)
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * .5 + hpf(noise(n), 3000) * .3) * np.minimum(1, t / .1) * np.minimum(1, (d - t) / .1)
def crash():
    n = int(2.0 * SR); t = np.arange(n) / SR; g = np.zeros(n)
    for k in range(25): i = int(rng.uniform(.05, 1.2) * SR); m = int(.03 * SR); g[i:i + m] += hpf(noise(m), 4000) * rng.uniform(.3, 1)
    return hit() [:n] * 1.2 + lp(noise(n), 900) * env(n, .001, .25) * 2 + g * .8
def drip(): return tone(1400, .15, .001, .03) * .5 + tone(900, .15, .001, .05) * .3
def ringtone(d):
    out = np.zeros(int(d * SR))
    for k in range(int(d / .4) + 1):
        b = tone(880, .18, .005, .5) + tone(1320, .18, .005, .5) * .5; i = int(k * .4 * SR)
        if i < len(out): out[i:i + len(b)] += b[:len(out) - i]
    return out * .4
def door(): return slam() * .7

def rewind(d):  # перемотка: падающий тон + шум ленты
    n = int(d * SR); t = np.arange(n) / SR; f = 1800 * np.exp(-t * 2.2) + 200
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * .35 + hpf(noise(n), 2500) * .25 * (0.6 + 0.4 * np.sin(2 * np.pi * 18 * t))) * np.minimum(1, t / .05) * np.minimum(1, (d - t) / .1)
tC = B(13) + 1.25; tA = B(21) + 0.2
# ХУК: улица у мэрии
mix.add(0, crowd(B(1) + .3, .3), -20, send=.3)
W = json.load(open("words.json")); WT = lambda i, n: [w for w in W if w["line"] == i][n]["a"]
def siren(d):  # полицейская сирена: качающийся тон, издалека → ближе
    n = int(d * SR); t = np.arange(n) / SR; f = 950 + 350 * np.sin(2 * np.pi * 0.9 * t)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) + .3 * np.sin(2 * np.pi * np.cumsum(2 * f) / SR)
    return lp(x, 3500) * np.minimum(1, t / 1.0) * np.minimum(1, (d - t) / .8) * .45
def punch():  # глухой удар кулаком + свист
    n = int(.5 * SR); t = np.arange(n) / SR
    return lp(noise(n), 900) * env(n, .001, .04) * 2.2 + np.sin(2 * np.pi * (110 + 60 * np.exp(-t * 40)) * t) * env(n, .001, .09) * 1.6
def thud():  # падение тела на асфальт
    n = int(.9 * SR); t = np.arange(n) / SR
    return lp(noise(n), 400) * env(n, .002, .12) * 2 + np.sin(2 * np.pi * (55 + 25 * np.exp(-t * 15)) * t) * env(n, .002, .2) * 1.4
def step(): n = int(.12 * SR); return lp(hpf(noise(n), 300), 2500) * env(n, .001, .03) * .8
def yard(d):  # вечерний двор: далёкий город + ветер
    n = int(d * SR); t = np.arange(n) / SR; x = lp(noise(n), 350) * (.7 + .3 * np.sin(2 * np.pi * .07 * t)) + hpf(lp(noise(n), 1500), 600) * .08
    return x * np.minimum(1, t / 1.5) * np.minimum(1, (d - t) / 1.0) * .5
def dog():  # далёкий лай
    out = np.zeros(int(1.2 * SR))
    for k in range(3):
        n = int(.16 * SR); t = np.arange(n) / SR; b = lp(np.sign(np.sin(2 * np.pi * (380 - 300 * t) * t)) * .5 + noise(n) * .3, 1200) * env(n, .005, .06); i = int(k * .32 * SR); out[i:i + n] += b
    return out
def tick(): n = int(.03 * SR); return hpf(noise(n), 3000) * env(n, .0005, .004) * .5
def paper(d): n = int(d * SR); t = np.arange(n) / SR; return hpf(noise(n), 2000) * np.abs(np.sin(2 * np.pi * 3 * t)) ** 3 * .35
def fridge(d): n = int(d * SR); t = np.arange(n) / SR; return lp(np.sin(2 * np.pi * 50 * t) + .4 * np.sin(2 * np.pi * 100 * t) + lp(noise(n), 200) * .5, 250) * .18 * np.minimum(1, t / 1) * np.minimum(1, (d - t) / 1)

tP0 = WT(0, 6) + .12; tP = WT(13, 6) + .12; tWalk = A(5) - 1.3; tRun = A(17) + .35; tDrop = tRun + .35; tTitle = B(4) + .35; tKit = A(18) - .5
# ХУК
mix.add(0, yard(B(1) + .3), -18, send=.2)
mix.add(tP0 - .2, whoosh(.25), -10); mix.add(tP0, punch(), -2, send=.3); mix.add(tP0 + .45, thud(), -6)
mix.add(B(1) + .1, rewind(1.2), -6)
# двор
mix.add(A(2) - .4, yard(tKit - A(2) + .4), -18, send=.2)
mix.add(A(2) + 3.0, dog(), -26, send=.6, pan=.6)
mix.add(A(2), drone(B(4) - A(2) + .3, 46), -14, send=.3)
mix.add(tTitle, hit(), -6); mix.add(tTitle - .05, whoosh(.4), -12)
for k in range(int((A(5) + .9 - tWalk) / .5)): mix.add(tWalk + .1 + k * .5, step(), -14, pan=.3)
mix.add(A(5) - .05, hit(), -14)
mix.add(A(9) - .3, drone(B(9) - A(9) + .8, 41), -10, send=.3)
mix.add(A(11) - .6, step(), -12); mix.add(A(11) - .1, step(), -12)
mix.add(A(12), drone(B(12) - A(12) + .4, 38), -10, send=.3)
mix.add(tP - .2, whoosh(.25), -10); mix.add(tP, punch(), -2, send=.3); mix.add(tP + .45, thud(), -5); mix.add(tP + .5, ring(2.5), -16, send=0)
mix.add(A(14) - .1, drone(B(14) - A(14) + .5, 36), -10)
mix.add(A(16) - .3, tap(), -10)
mix.add(A(17) - 1.6, siren(tKit - A(17) + 1.4), -8, pan=.5, send=.4)
for k in range(10): mix.add(tRun + k * .22, step(), -12 - k, pan=-.3)
mix.add(tDrop + .45, slam() * .4, -16)
# кухня
mix.add(tKit, fridge(B(25) - tKit + 1), -16)
for k in range(int((A(24) - tKit) / 1.0)): mix.add(tKit + k * 1.0, tick(), -14, send=.2)
mix.add(A(23) - .3, paper(.6), -12)
mix.add(A(24) - .3, hit(), -10)
mix.add(WT(24, 1), whoosh(.3), -14)
mix.add(A(25) - .2, drone(B(25) - A(25) + 3.0, 33), -6, send=.4)
mix.add(B(25) + .3, hit(), -2)
write_wav("sfx.wav", mix.render(wet=.8))
# музыка: двор — «Hitman», кухня/финал — «Investigations» (Kevin MacLeod, CC BY), тихо под голосом
m0, m1 = A(2) - .4, tKit
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "../../../assets/music/Hitman.mp3", "-i", "../../../assets/music/Investigations.mp3", "-filter_complex",
                f"[0:a]atrim=0:{m1 - m0 + 1},afade=t=in:d=1.5,afade=t=out:st={m1 - m0 - 1}:d=2,adelay={int(m0 * 1000)}|{int(m0 * 1000)},volume=0.26[a];"
                f"[1:a]atrim=0:{D - m1},afade=t=in:d=2,afade=t=out:st={D - m1 - 3}:d=3,adelay={int(m1 * 1000)}|{int(m1 * 1000)},volume=0.28[b];"
                f"[a][b]amix=inputs=2:normalize=0,apad=whole_dur={D}", "-ar", "44100", "-ac", "2", "music.wav"], check=True)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "sfx.wav", "-i", "music.wav", "-filter_complex", "amix=inputs=2:normalize=0:duration=first", "bed.wav"], check=True)
print("ok", D)
