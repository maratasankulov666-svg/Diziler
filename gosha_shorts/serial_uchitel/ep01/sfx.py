# Звуки серии 1 (синтез) + музыка Kevin MacLeod «Investigations» (CC BY). Тайминги — из lines.json.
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

# 1996
mix.add(0, drone(B(2) + .4, 49), -10, send=.3)
mix.add(B(2) + .35, gunshot(), 0, send=.5)
mix.add(B(2) + .45, ring(2.4), -14, send=0)
# пробуждение
mix.add(B(2) + 1.2, hit(), -4, send=.2)                 # хук-титр
mix.add(A(4) - .1, alarm(2.0), -6, pan=.2)
mix.add(B(7) + .15, slam(), -2, pan=.6, send=.3)
mix.add(B(8) + .3, bell(1.8), -10, send=.25)            # титр серии
mix.add(A(10) - .1, whoosh(.4), -14)
mix.add(A(11) - .3, vibrate(.8), -8)
mix.add(A(12) + .9, hit(), -10)
# школа
mix.add(B(12) + .5, bell(2.2), -16, send=.4)
mix.add(A(13) - .3, crowd(B(14) - A(13) + 1.2), -6, send=.3)
mix.add(B(13) - .2, laugh(1.6), -8, send=.3)
mix.add(A(16) - 1.5, crowd(A(17) - A(16) + 1.5, .7), -8, send=.3)
mix.add(B(16) - .1, laugh(1.3), -10, send=.3)
mix.add(A(17) - .05, hit(), -14)
mix.add(A(19) + .4, hit(), -9)
mix.add(B(19) + .9, tap(), -2)                          # телефон на парту
mix.add(A(21) - .3, tap(), -8); mix.add(A(21) - .15, tap(), -10)
mix.add(A(22) - .3, hit(), -14)
# чат
for k, dt in enumerate([.2, 1.3, 2.4, 3.3]): mix.add(B(22) + .6 + dt, ping(), -8 if k != 2 else -6)
mix.add(A(23) - .4, drone(B(23) - A(23) + 1.6, 41), -9, send=.3)
mix.add(B(23) + 1.2, hit(), -6)
write_wav("sfx.wav", mix.render(wet=.8))
# музыка: с пробуждения до конца, тихо; затухание в конце
m0 = B(2) + 1.0
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "../../../assets/music/Investigations.mp3", "-af",
                f"atrim=0:{D - m0},afade=t=in:d=2,afade=t=out:st={D - m0 - 3}:d=3,adelay={int(m0 * 1000)}|{int(m0 * 1000)},volume=0.32,apad=whole_dur={D}",
                "-ar", "44100", "-ac", "2", "music.wav"], check=True)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "sfx.wav", "-i", "music.wav", "-filter_complex", "amix=inputs=2:normalize=0:duration=first", "bed.wav"], check=True)
print("ok", D)
