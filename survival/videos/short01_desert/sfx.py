# Звук шортса: голос + синтезированные SFX (без музыки — решение канала). Тайминги — из words.json, как в story.ts.
# Запуск: python sfx.py  ->  mix.wav (48 кГц, -14 LUFS), длина = TOTAL кадров из story (E(12)+0.7 с)
import json, re, numpy as np, soundfile as sf, subprocess
SR = 48000
W = json.load(open("../../c3d/src/videos/desert/words.json"))
LINES = [re.sub(r"^\d+\.\s*", "", l.strip()) for l in open("SCRIPT.md").read().split("## Текст")[1].strip().splitlines() if l.strip()]
norm = lambda t: [x for x in re.sub(r"[^a-z0-9' -]", "", t.lower()).replace("-", " ").split() if x]
cnt = [len(norm(l)) for l in LINES]; first = list(np.cumsum([0] + cnt[:-1]))
S = lambda i: W[first[i]]["s"]; E = lambda i: W[first[i] + cnt[i] - 1]["e"]
def Wd(i, w, nth=0):
    n = 0
    for k, x in enumerate(norm(LINES[i])):
        if x == w:
            if n == nth: return W[first[i] + k]["s"]
            n += 1
    return S(i)
TOTAL = np.ceil((E(12) + 0.7) * 30) / 30
N = int(TOTAL * SR); rng = np.random.default_rng(7)
mix = np.zeros(N)
def add(sig, t, g=1.0):
    a = int(t * SR); b = min(N, a + len(sig))
    if a < N: mix[a:b] += sig[: b - a] * g
def env(n, att=0.005, rel=0.2):
    e = np.ones(n); a = int(att * SR); r = int(rel * SR)
    if a: e[:a] = np.linspace(0, 1, a)
    if r: e[-r:] *= np.linspace(1, 0, r) ** 2
    return e
def lp(x, k):  # one-pole low-pass, k in 0..1
    y = np.zeros_like(x); s = 0.0
    for i in range(len(x)): s += k * (x[i] - s); y[i] = s
    return y
def noise(d): return rng.standard_normal(int(d * SR))
def fil(x, hp=None, lpf=None):
    import scipy.signal as ss
    if hp: x = ss.sosfilt(ss.butter(2, hp, "hp", fs=SR, output="sos"), x)
    if lpf: x = ss.sosfilt(ss.butter(2, lpf, "lp", fs=SR, output="sos"), x)
    return x
t_all = np.arange(N) / SR
# ---- ambience: desert wind (day), crickets (night) ----
night0, night1 = Wd(11, "walk") - 0.1, S(12)
wind = fil(noise(TOTAL), hp=150, lpf=900) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.13 * t_all + 1) ** 2)
day_mask = np.where((t_all >= night0) & (t_all < night1), 0.25, 1.0)
mix += wind * 0.05 * day_mask
for k in range(int((night1 - night0) * 3)):
    t0 = night0 + k / 3 + rng.uniform(0, 0.1); d = 0.12
    tt = np.arange(int(d * SR)) / SR
    add(np.sin(2 * np.pi * 4300 * tt) * (np.sin(2 * np.pi * 45 * tt) > 0) * env(len(tt), 0.003, 0.03), t0, 0.025)
# ---- shot 2: steam hiss from the engine ----
def hiss(d, g=1.0): x = fil(noise(d), hp=2500, lpf=9000); return x * env(len(x), 0.08, 0.4) * g
add(hiss(S(2) - S(1)), S(1), 0.06)
# whoosh: camera crane / tilt to the sun
def whoosh(d=0.7):
    x = fil(noise(d), hp=300, lpf=3000); e = np.sin(np.linspace(0, np.pi, len(x))) ** 2; return x * e
add(whoosh(0.9), Wd(1, "forty") - 0.2, 0.18)
# flash after the hook: soft impact
def boom(f0=55, d=0.6):
    tt = np.arange(int(d * SR)) / SR; return np.sin(2 * np.pi * f0 * tt * (1 - 0.3 * tt)) * np.exp(-tt * 6) + fil(noise(d), lpf=400) * np.exp(-tt * 12) * 0.5
add(boom(), S(1) - 0.02, 0.35)
# shot 3: tiny sip (one gulp)
def gulp():
    tt = np.arange(int(0.16 * SR)) / SR; f = 180 + 500 * tt / 0.16
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tt / 0.16) ** 2
add(gulp(), Wd(2, "sip") + 0.1, 0.25)
# shot 4/5: footsteps on sand
def step(): x = fil(noise(0.09), hp=200, lpf=2500); return x * env(len(x), 0.002, 0.07)
for a, b, rate in [(S(3), S(5), 1.9 / 1.3 * 1.25)]:
    t = a + 0.3
    while t < b: add(step(), t, 0.07); t += 1 / rate
# shot 5: head pounding = heartbeat thumps
for k in range(int((Wd(4, "by", 1) - S(4)) / 0.45)): add(boom(48, 0.25), S(4) + k * 0.45, 0.25)
# shot 6: "Wait." record-scratch-ish stop: short downward chirp
tt = np.arange(int(0.25 * SR)) / SR; add(np.sin(2 * np.pi * np.cumsum(900 - 2800 * tt) / SR) * env(len(tt), 0.005, 0.1), S(5) - 0.05, 0.08)
# shot 7a: radiator steam, burst on "stops"; 7b sizzle on "cook"
add(hiss(Wd(6, "stops") - S(6)), S(6), 0.07)
add(hiss(1.2, 1.0) * 2, Wd(6, "stops"), 0.12); add(boom(70, 0.4), Wd(6, "stops"), 0.25)
sz = fil(noise(S(7) - Wd(6, "body")), hp=3000) * (0.6 + 0.4 * (rng.random(int((S(7) - Wd(6, "body")) * SR)) > 0.97)); add(sz * env(len(sz), 0.1, 0.3), Wd(6, "body"), 0.05)
# shot 8: nineteen bottles land (same timing as story.ts: ninet-0.4 + i*0.11 + 0.28)
def clonk(i):
    tt = np.arange(int(0.18 * SR)) / SR; f = 320 + 40 * (i % 5)
    return (np.sin(2 * np.pi * f * tt) + 0.4 * np.sin(2 * np.pi * 2.7 * f * tt)) * np.exp(-tt * 28) + fil(noise(0.18), lpf=1500) * np.exp(-tt * 40) * 0.6
nin = Wd(7, "nineteen")
for i in range(19): add(clonk(i), nin - 0.4 + i * 0.11 + 0.28, 0.12)
# shot 9: big drinking = gulps
for k in range(5): add(gulp(), Wd(9, "do") + 0.1 + k * 0.32, 0.22)
add(fil(noise(0.4), lpf=600) * env(int(0.4 * SR), 0.01, 0.3), Wd(9, "conserve"), 0.12)  # sits down: sand thump
# night: soft dissolve whoosh; final: low sting under the last words
add(whoosh(0.8), night0 - 0.4, 0.1)
add(whoosh(1.0), S(12) - 0.3, 0.1)
add(boom(42, 1.6), Wd(12, "gets") - 0.05, 0.3)
# ---- voice + mix ----
v, vsr = sf.read("voice.wav")
if v.ndim > 1: v = v.mean(1)
if vsr != SR:
    import librosa; v = librosa.resample(v, orig_sr=vsr, target_sr=SR)
voice = np.zeros(N); voice[: min(N, len(v))] = v[:N]
sf.write("sfx.wav", mix, SR); sf.write("voice48.wav", voice, SR)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "voice48.wav", "-i", "sfx.wav", "-filter_complex",
                "[0]volume=1[v];[1]volume=0.9[s];[v][s]amix=inputs=2:normalize=0,loudnorm=I=-14:LRA=7:TP=-1.5", "-ar", "48000", "mix.wav"], check=True)
print("TOTAL", TOTAL)
