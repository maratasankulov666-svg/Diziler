# Звуки серии 1 «Бюджет не резиновый» (синтез) + музыка Kevin MacLeod «Investigations» (CC BY). Тайминги — из lines.json.
import sys, json, subprocess, numpy as np
sys.path.insert(0, "../../stick3d/audio-studio")
from sfxlib import Mix, write_wav, lp, SR
L = json.load(open("lines.json")); A = lambda i: L[i]["a"]; B = lambda i: L[i]["b"]
D = len(json.load(open("mouth.json"))) / 30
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
def engine(d, f=38):
    n = int(d * SR); t = np.arange(n) / SR; x = np.sin(2 * np.pi * f * t) + .5 * np.sin(2 * np.pi * 2 * f * t) + .3 * lp(noise(n), 200)
    return lp(x, 300) * np.minimum(1, t / .5) * np.minimum(1, (d - t) / .5) * .5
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

# хук: подпись
mix.add(0, drone(B(2) + .5, 49), -14, send=.3)
mix.add(.9, scratch(1.6), -10)
mix.add(B(0) - .2, tap(), -6)
# коридор
mix.add(A(3) - .3, crowd(B(5) - A(3) + .6, .4), -18, send=.4)
mix.add(B(5) + .4, hit(), -10); mix.add(B(5) + .4, slam(), -10)
# название + штамп
mix.add(B(6) + .3, whoosh(.5), -10)
mix.add(B(6) + 1.4, slam(), -4, send=.3)
mix.add(B(6) + 1.6, hit(), -6)
# ночь, машина
mix.add(A(7) - .3, engine(A(9) - A(7) + .3), -10)
mix.add(A(8), drone(B(8) - A(8) + 1.0, 41), -10, send=.3)
mix.add(A(9) - .4, brush(B(9) - A(9) + .9), -14, pan=-.2)
mix.add(A(10) - .2, engine(B(11) - A(10) + 1.6, 46), -6)
mix.add(A(10) - .1, screech(B(11) - A(10) + 1.3), -10)
mix.add(B(11) + 1.3, crash(), 0, send=.4)
mix.add(B(11) + 1.5, ring(3.0), -14, send=0)
# хрущёвка
mix.add(B(11) + 1.7, hit(), -6, send=.2)
for k in range(int((A(15) - B(11) - 1.5) / 1.3)): mix.add(B(11) + 1.9 + k * 1.3, drip(), -12, send=.4)
mix.add(A(13) - .1, hit(), -10)
mix.add(A(14) - .1, whoosh(.4), -14)
mix.add(A(15) - 1.2, ringtone(1.0), -6)
mix.add(A(15) - .2, tap(), -8)
# мэрия
mix.add(B(17) + .3, crowd(A(22) - B(17), .25), -22, send=.3)
mix.add(B(19) + .2, engine(2.2, 42), -8, pan=-.4)
mix.add(B(19) + 1.7, screech(.3), -22)
mix.add(A(20) - .5, door(), -6, pan=-.3)
mix.add(A(20) - .05, hit(), -10)
mix.add(A(21) - .3, drone(A(22) - A(21) + 2.5, 41), -9, send=.3)
mix.add(B(21) + .1, hit(), -8)
mix.add(B(22) + .6, hit(), -4)
write_wav("sfx.wav", mix.render(wet=.8))
# музыка: с пробуждения до конца, тихо
m0 = B(11) + 1.6
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "../../../assets/music/Investigations.mp3", "-af",
                f"atrim=0:{D - m0},afade=t=in:d=2,afade=t=out:st={D - m0 - 3}:d=3,adelay={int(m0 * 1000)}|{int(m0 * 1000)},volume=0.30,apad=whole_dur={D}",
                "-ar", "44100", "-ac", "2", "music.wav"], check=True)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "sfx.wav", "-i", "music.wav", "-filter_complex", "amix=inputs=2:normalize=0:duration=first", "bed.wav"], check=True)
print("ok", D)
