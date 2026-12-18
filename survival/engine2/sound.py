"""engine2 — звук эпизода: SFX + эмбиент локации + тихая своя подложка, всё процедурное (как lib/sound.py у Born Wild).
python engine2/sound.py <dir>   — читает <dir>/sfx_events.json ({dur, ev:[[t, kind, gain_db?, arg?], ...], music:{...}}) и <dir>/voice.wav,
пишет sfx.wav, music.wav, mix.wav (голос сверху, остальное приглушается под голосом, -14 LUFS).
Особые события: [t,'amb:store|dark|night|fire|space|none'] — смена эмбиента (кроссфейд 0.6 с), [t,'mus',0..1] — уровень подложки."""
import sys, os, json, numpy as np, soundfile as sf, subprocess
from scipy.signal import butter, sosfilt, fftconvolve

SR = 48000
D = sys.argv[1]
ev = json.load(open(os.path.join(D, 'sfx_events.json')))
DUR = ev['dur']; N = int(DUR * SR) + SR
rng = np.random.default_rng(7)
def T(d): return np.arange(int(d * SR)) / SR
def bp(x, lo, hi, o=2): return sosfilt(butter(o, [lo, hi], 'band', fs=SR, output='sos'), x)
def hp(x, f, o=2): return sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x)
def lpf(x, f, o=2): return sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)
def nz(n): return rng.standard_normal(n)
def norm(x, g=1.): return g * x / max(1e-9, np.abs(x).max())
db = lambda d: 10 ** (d / 20)
def chirp(f, t): return np.sin(2 * np.pi * np.cumsum(f) / SR)
def room(d=1.2, damp=4., lo=5000):
    t = T(d); return lpf(nz(len(t)) * np.exp(-t * damp), lo) * .3
IR_STORE = room(1.4, 3.2, 6000)   # большой зал магазина — гулкий
IR_OUT = room(.5, 9, 4000)
def wet(x, mix=.3, r=IR_STORE):
    y = fftconvolve(x, r)[:len(x) + len(r)]; x2 = np.concatenate([x, np.zeros(len(y) - len(x))])
    return x2 * (1 - mix) + norm(y, np.abs(x).max()) * mix

# ---------- звуки ----------
def whoosh(d=.5):
    n = int(d * SR); t = np.arange(n) / SR; k = t / t[-1]; x = nz(n)
    y = bp(x, 200, 600) * (1 - k) + bp(x, 600, 2000) * np.sin(np.pi * k) + bp(x, 2000, 6000) * k
    return norm(y * np.sin(np.pi * k) ** 2, db(-16))
def hit():                         # низкий удар (хук, поворот, смена главы)
    t = T(1.6); y = chirp(70 * np.exp(-t * 3) + 32, t) * np.exp(-t * 3) + lpf(nz(len(t)), 260) * np.exp(-t * 8) * .5
    return norm(wet(y, .3), db(-4))
def riser(d=2.):
    t = T(d); k = t / d; y = chirp(90 + 600 * k ** 2, t) * .35 + bp(nz(len(t)), 700, 7000) * k ** 2
    return norm(y * k ** 1.7, db(-14))
def clank(f=1.0):                  # банка о металл/пол: модальный звон + удар
    t = T(.7); fs = np.array([980, 2310, 3620, 5100]) * f
    y = sum(np.sin(2 * np.pi * ff * t + i) * np.exp(-t * (14 + i * 9)) / (1 + i * .6) for i, ff in enumerate(fs)) + hp(nz(len(t)), 1500) * np.exp(-t * 90) * .8
    return norm(wet(y, .25), db(-9))
def cans():                        # обвал нескольких банок
    y = np.zeros(int(1.6 * SR))
    for j in range(9):
        i = int((j * .11 + rng.uniform(0, .06)) * SR); s = clank(rng.uniform(.8, 1.25)) * rng.uniform(.4, 1)
        y[i:i + len(s)] += s[:len(y) - i]
    return norm(y, db(-6))
def thud():                        # коробка/тело о пол
    t = T(.5); y = chirp(120 - 140 * t, t) * np.exp(-t * 13) + lpf(nz(len(t)), 800) * np.exp(-t * 28) * .6
    return norm(wet(y, .2), db(-9))
def step():                        # шаг по плитке
    t = T(.18); y = lpf(nz(len(t)), 2500) * np.exp(-t * 60) + chirp(np.full(len(t), 90.), t) * np.exp(-t * 40) * .4
    return norm(y, db(-24))
def zap():                         # электрический разряд: треск + гул 120 Гц
    t = T(.6); y = np.zeros(len(t))
    for j in range(30):
        i = int(rng.uniform(0, .45) * SR); L = 300; y[i:i + L] += hp(nz(L), 2500) * np.exp(-np.arange(L) / SR * 500) * rng.uniform(.3, 1)
    y += np.sign(np.sin(2 * np.pi * 120 * t)) * .15 * np.exp(-t * 5)
    return norm(wet(y, .2), db(-9))
def glass():                       # лопнувшая лампа: хлопок + звон осколков
    t = T(1.4); y = lpf(nz(len(t)), 3000) * np.exp(-t * 40) * 1.2
    for j in range(22):
        i = int((.05 + rng.uniform(0, .9)) * SR); L = int(.12 * SR); tt = np.arange(L) / SR; f = rng.uniform(3000, 7500)
        y[i:i + L] += np.sin(2 * np.pi * f * tt) * np.exp(-tt * 45) * rng.uniform(.1, .5)
    return norm(wet(y, .3), db(-5))
def buzz(d=3.):                    # нарастающее гудение ламп («в зубах»)
    t = T(d); k = t / d; base = np.sign(np.sin(2 * np.pi * 120 * t)) * .5 + np.sin(2 * np.pi * 240 * t) * .3 + np.sin(2 * np.pi * 360 * t) * .2
    y = lpf(base, 2500) * (k ** 1.5) * (1 + .3 * np.sin(2 * np.pi * 9 * t))
    return norm(y, db(-12))
def powerdown():                   # всё гаснет: гул падает вниз
    t = T(2.2); f = 120 * np.exp(-t * 1.6) + 20; y = lpf(np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)), 1500) * np.exp(-t * 1.4)
    return norm(wet(y + chirp(60 * np.exp(-t) + 25, t) * np.exp(-t * 1.2) * .8, .3), db(-6))
def lighter():                     # кремень + вспыхнувшее пламя
    t = T(.9); y = hp(nz(len(t)), 3000) * np.exp(-t * 120) * 1.3
    i = int(.12 * SR); L = len(t) - i; tt = np.arange(L) / SR; y[i:] += bp(nz(L), 300, 2500) * (1 - np.exp(-tt * 30)) * np.exp(-tt * 3) * .7
    return norm(y, db(-11))
def ignite():                      # большой огонь вспыхнул
    t = T(2.5); y = lpf(nz(len(t)), 900) * (1 - np.exp(-t * 6)) * np.exp(-t * .8) + bp(nz(len(t)), 1500, 6000) * np.exp(-t * 3) * .3
    return norm(wet(y, .2, IR_OUT), db(-5))
def shutter():                     # затвор камеры телефона
    t = T(.15); y = hp(nz(len(t)), 2000) * (np.exp(-t * 200) + np.exp(-np.maximum(0, t - .06) * 200) * (t > .06))
    return norm(y, db(-14))
def ping():                        # уведомление
    t = T(.6); y = (np.sin(2 * np.pi * 1320 * t) * np.exp(-t * 8) + np.sin(2 * np.pi * 1760 * t) * np.exp(-t * 9) * (t > .09))
    return norm(y, db(-16))
def pop():
    t = T(.12); return norm(chirp(500 + 1400 * t / t[-1], t) * np.exp(-t * 30), db(-18))
def tick():
    t = T(.04); return norm(bp(nz(len(t)), 2500, 8000) * np.exp(-t * 200), db(-20))
def stamp():                       # «печать»/галочка
    t = T(.35); y = chirp(200 - 150 * t, t) * np.exp(-t * 20) + lpf(nz(len(t)), 1800) * np.exp(-t * 40)
    return norm(y, db(-9))
def drip():
    t = T(.25); return norm(chirp(700 + 1600 * t / t[-1], t) * np.exp(-t * 35), db(-14))
def gurgle():                      # кран кашляет воздухом
    t = T(1.4); y = bp(nz(len(t)), 150, 900) * (np.abs(np.sin(2 * np.pi * 3.2 * t)) ** 3) * np.exp(-t * 1.2)
    return norm(wet(y, .2), db(-10))
def knock():
    t = T(.35); y = chirp(np.full(len(t), 160.), t) * np.exp(-t * 30) + lpf(nz(len(t)), 1200) * np.exp(-t * 45)
    return norm(wet(y, .35), db(-6))
def chain():
    y = np.zeros(int(.8 * SR))
    for j in range(8): i = int(j * .07 * SR); s = clank(rng.uniform(1.6, 2.4)) * .4; y[i:i + len(s)] += s[:len(y) - i]
    return norm(y, db(-12))
def cart():                        # тележка катится
    t = T(2.); y = bp(nz(len(t)), 200, 1500) * (1 + .5 * np.sin(2 * np.pi * 14 * t)) + np.sin(2 * np.pi * 70 * t) * .2
    return norm(y * np.minimum(t / .2, 1) * np.minimum((2 - t) / .4, 1), db(-15))
def heartbeat():
    t = T(1.); y = np.zeros(len(t))
    for o in (0, .22): i = int(o * SR); L = int(.15 * SR); tt = np.arange(L) / SR; y[i:i + L] += chirp(55 - 20 * tt, tt) * np.exp(-tt * 25)
    return norm(y, db(-8))
def wind():
    t = T(3.); y = bp(nz(len(t)), 250, 1400) * (1 + .6 * np.sin(2 * np.pi * .4 * t)); return norm(y * np.sin(np.pi * t / t[-1]), db(-14))
def sparkle():
    t = T(1.); y = sum(np.sin(2 * np.pi * f * t) * np.exp(-t * d) * (t > o) for f, d, o in [(2637, 5, 0), (3951, 6, .07), (3136, 6, .14), (5274, 7, .22)])
    return norm(y, db(-20))
def sizzle():                      # солнечная вспышка / плазма
    t = T(2.); y = bp(nz(len(t)), 800, 6000) * np.minimum(t / .3, 1) * np.exp(-t * 1.2) + chirp(60 + 30 * t, t) * .3 * np.exp(-t)
    return norm(y, db(-12))
def bite():                        # хруст-укус (помидор, сухари)
    y = np.zeros(int(.4 * SR))
    for j in range(5):
        i = int((j * .045 + rng.uniform(0, .01)) * SR); L = int(.06 * SR)
        y[i:i + L] += hp(nz(L), 900) * np.exp(-np.arange(L) / SR * 70) * (1 - j * .12)
    return norm(y, db(-10))
def beep():
    t = T(.12); return norm(np.sin(2 * np.pi * 2400 * t) * (t < .1), db(-20))

# ---------- звуки эпизода 2 (аэропорт) ----------
def bark():                        # лай спаниеля: два тона с хрипотцой
    t = T(.28); f = 520 * np.exp(-t * 3) + 300; y = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * .4 + np.sin(2 * np.pi * np.cumsum(f * 2) / SR) * .3
    y = bp(y + bp(nz(len(t)), 600, 3000) * .5, 250, 3500) * np.minimum(t / .015, 1) * np.exp(-t * 9)
    return norm(wet(y, .25), db(-6))
def growl():
    t = T(1.6); y = bp(nz(len(t)), 80, 400) * (1 + .7 * np.sin(2 * np.pi * 28 * t)) * np.sin(np.pi * t / t[-1])
    return norm(y, db(-8))
def sniff():
    y = np.zeros(int(.8 * SR))
    for j in range(4): i = int(j * .16 * SR); L = int(.09 * SR); y[i:i + L] += hp(nz(L), 2500) * np.sin(np.pi * np.arange(L) / L)
    return norm(y, db(-16))
def radio():                       # щелчок рации + шипение
    t = T(.5); y = hp(nz(len(t)), 1500) * .35 * np.exp(-t * 5); y[:400] += nz(400) * 1.2
    return norm(bp(y, 400, 5000), db(-12))
def static(d=2.5):
    t = T(d); y = bp(nz(len(t)), 500, 6000) * (.6 + .4 * np.sin(2 * np.pi * 3 * t)) * np.minimum(t / .1, 1) * np.minimum((d - t) / .3, 1)
    return norm(y, db(-16))
def flap():                        # табло: дробь перелистываний
    y = np.zeros(int(1.2 * SR))
    for j in range(26): i = int((j * .04 + rng.uniform(0, .01)) * SR); L = int(.02 * SR); y[i:i + L] += hp(nz(L), 1800) * np.exp(-np.arange(L) / SR * 300)
    return norm(y, db(-12))
def groan():                       # «у-у-у» толпы
    t = T(1.4); y = sum(bp(nz(len(t)), f0, f0 * 1.4) for f0 in (180, 260, 340)) * np.sin(np.pi * t / t[-1])
    return norm(y, db(-18))
def rumble(d=2.5):
    t = T(d); y = lpf(nz(len(t)), 120) * np.minimum(t / .2, 1) * np.exp(-t * 1.1)
    return norm(y, db(-4))
def jet(d=3.):                     # гул реактивных двигателей
    t = T(d); k = np.minimum(t / .8, 1) * np.minimum((d - t) / .8, 1)
    y = bp(nz(len(t)), 300, 2500) * .7 + bp(nz(len(t)), 3000, 8000) * .25 + np.sin(2 * np.pi * 110 * t) * .1
    return norm(y * k, db(-8))
def pa():                          # «дин-дон» объявления
    t = T(1.4); y = np.sin(2 * np.pi * 659 * t) * np.exp(-t * 3) + np.sin(2 * np.pi * 523 * t) * np.exp(-np.maximum(t - .45, 0) * 3) * (t > .45)
    return norm(wet(y, .35), db(-12))
def steps(n=6):
    y = np.zeros(int(n * .32 * SR) + SR)
    for j in range(n): i = int(j * .32 * SR); s = step(); y[i:i + len(s)] += s
    return norm(y, db(-16))
def crunch():                      # шаг по пеплу: скрип стекла
    t = T(.22); y = bp(nz(len(t)), 1500, 7000) * np.exp(-t * 18) * (1 + .5 * np.sin(2 * np.pi * 90 * t))
    return norm(y, db(-16))
def cough():
    y = np.zeros(int(1.2 * SR))
    for j, o in enumerate((0, .28, .5)):
        i = int(o * SR); t = T(.22); s = bp(nz(len(t)), 200, 2000) * np.exp(-t * 12) + chirp(np.full(len(t), 140.), t) * .3 * np.exp(-t * 15); y[i:i + len(s)] += s * (1 - j * .2)
    return norm(wet(y, .15), db(-8))
def cough_old(): return lpf(cough(), 1500) * 1.2
def pen():
    t = T(1.6); y = bp(nz(len(t)), 2000, 6000) * (.5 + .5 * np.abs(np.sin(2 * np.pi * 6 * t)))
    return norm(y, db(-22))
def click():
    t = T(.06); return norm(hp(nz(len(t)), 2000) * np.exp(-t * 150), db(-14))
def door():                        # раздвижные двери
    t = T(1.2); y = bp(nz(len(t)), 300, 1500) * np.sin(np.pi * t / t[-1]) + np.sin(2 * np.pi * 90 * t) * .2
    return norm(y, db(-14))
def film():                        # плёнка тянется
    t = T(1.4); y = bp(nz(len(t)), 1500, 6000) * (1 + .8 * np.sin(2 * np.pi * 17 * t)) * np.sin(np.pi * t / t[-1])
    return norm(y, db(-16))
def flies():
    t = T(2.5); y = np.sin(2 * np.pi * (190 + 20 * np.sin(2 * np.pi * 3 * t)) * t) * (1 + .5 * np.sin(2 * np.pi * 11 * t))
    return norm(lpf(y, 1200) * np.sin(np.pi * t / t[-1]), db(-22))
def engine(d=3.):                  # мотор автобуса/тягача вдали
    t = T(d); y = lpf(np.sign(np.sin(2 * np.pi * 38 * t)) + nz(len(t)) * .3, 400) * np.minimum(t / .3, 1) * np.minimum((d - t) / .5, 1)
    return norm(y, db(-12))
def motor(): return engine(2.5) * .8
def engine_start():                # генератор кашляет и заводится
    t = T(2.4); f = np.where(t < .8, 14, 26 + 4 * np.sin(2 * np.pi * .5 * t)); y = lpf(np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) + nz(len(t)) * .4, 500)
    y *= np.where(t < .8, (np.sin(2 * np.pi * 3 * t) > 0) * .6, 1) * np.minimum((2.4 - t) / .4, 1)
    return norm(wet(y, .2), db(-6))
def pour():
    t = T(1.8); y = bp(nz(len(t)), 300, 2500) * (1 + .3 * np.sin(2 * np.pi * 7 * t)) * np.sin(np.pi * t / t[-1])
    return norm(y, db(-14))
def cord():
    t = T(.45); y = bp(nz(len(t)), 800, 4000) * np.exp(-t * 6) + chirp(300 + 900 * t, t) * .3 * np.exp(-t * 5)
    return norm(y, db(-10))
def zip_():
    t = T(.7); y = bp(nz(len(t)), 2000, 7000) * (1 + np.sign(np.sin(2 * np.pi * 70 * t))) * .5 * np.sin(np.pi * t / t[-1])
    return norm(y, db(-14))
def cloth():
    t = T(.5); return norm(bp(nz(len(t)), 800, 4000) * np.sin(np.pi * t / t[-1]), db(-18))
def hum_off():
    t = T(1.5); y = np.sin(2 * np.pi * (60 * np.exp(-t * 1.5) + 15) * t) * np.exp(-t * 1.2)
    return norm(y, db(-12))
def crack():                       # перелом/треск
    t = T(.3); y = hp(nz(len(t)), 1200) * np.exp(-t * 40) + chirp(np.full(len(t), 180.), t) * np.exp(-t * 30) * .5
    return norm(y, db(-5))
def fence():
    y = np.zeros(int(1.6 * SR))
    for j in range(10): i = int((j * .14 + rng.uniform(0, .03)) * SR); s = clank(rng.uniform(1.8, 2.6)) * .5; y[i:i + len(s)] += s[:len(y) - i]
    return norm(y, db(-8))
def siren(d=4.):
    t = T(d); f = 700 + 300 * np.sin(2 * np.pi * .9 * t); y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(t / .2, 1) * np.minimum((d - t) / .5, 1)
    return norm(wet(lpf(np.sign(y) * .3 + y, 3000), .3, IR_OUT), db(-8))
def horn():
    t = T(1.4); y = sum(np.sign(np.sin(2 * np.pi * f * t)) for f in (220, 277)) * np.minimum(t / .03, 1) * np.minimum((1.4 - t) / .1, 1)
    return norm(lpf(y, 2500), db(-4))
def axe():
    t = T(.4); y = whoosh(.25); z = np.zeros(len(t)); z[:len(y)] += y; i = int(.25 * SR); L = len(t) - i
    z[i:] += (hp(nz(L), 1500) * np.exp(-np.arange(L) / SR * 40)) * 1.5
    return norm(z, db(-4))
def creak():
    t = T(1.2); y = np.sin(2 * np.pi * (200 + 120 * np.sin(2 * np.pi * 2.5 * t)) * t) * (np.sin(2 * np.pi * 30 * t) > .3)
    return norm(bp(y, 200, 2000) * np.sin(np.pi * t / t[-1]), db(-12))
def crash():
    y = thud() * 1.5; g = glass() * .5; n = max(len(y), len(g)); z = np.zeros(n); z[:len(y)] += y; z[:len(g)] += g
    return norm(z, db(-2))
def shovel():
    t = T(.5); y = bp(nz(len(t)), 600, 4000) * np.exp(-t * 6) * (t < .35)
    return norm(y, db(-16))
def clunk():                       # рубильник огней ВПП
    t = T(.4); y = chirp(np.full(len(t), 90.), t) * np.exp(-t * 18) + hp(nz(len(t)), 1000) * np.exp(-t * 60)
    return norm(wet(y, .4, IR_OUT), db(-6))
def touchdown():
    t = T(2.5); y = hp(nz(len(t)), 1500) * np.exp(-t * 3) * (t > .02) + lpf(nz(len(t)), 200) * np.exp(-t * 1.5)
    return norm(y, db(-3))

def crowd():                      # всплеск толпы: гомон голосов (полосовой шум с «слоговой» модуляцией), 2.5 с
    t = T(2.5); m = sum(np.abs(np.sin(2 * np.pi * (3 + k * .7) * t + k)) for k in range(6)) / 6
    y = bp(nz(len(t)), 300, 2500) * (.4 + .6 * m) * np.minimum(t / .25, 1) * np.minimum((t[-1] - t) / .6, 1); return norm(y, db(-14))
def fire():                       # треск огня: шумовая подложка + случайные щелчки, 2 с
    t = T(2.); y = lpf(nz(len(t)), 900) * .3
    for i in rng.integers(0, len(t) - 2000, 40): y[i:i + 400] += hp(nz(400), 1500) * np.exp(-np.arange(400) / 60) * rng.uniform(.3, 1)
    return norm(y * np.minimum(t / .2, 1), db(-14))
def gull():                        # крик чайки: глиссандо вниз с хрипотцой
    d = .55; tt = T(d); f = 1900 - 900 * tt / d + 80 * np.sin(2 * np.pi * 18 * tt)
    return norm((chirp(f, tt) + .4 * chirp(f * 2.01, tt)) * np.sin(np.pi * tt / d) ** .6 * (1 + .3 * nz(len(tt))), .7)
def splash():                      # всплеск/чавканье ила
    n = int(.5 * SR); return norm(bp(nz(n), 300, 2500) * np.exp(-np.arange(n) / SR * 9), .8)
def whine(d=2.):                    # писк комара: высокий тон с вибрато и доплером
    tt = T(d); f = 620 + 60 * np.sin(2 * np.pi * 7 * tt) + 40 * np.sin(2 * np.pi * .7 * tt)
    return norm((chirp(f, tt) + .5 * chirp(f * 2, tt) + .25 * chirp(f * 3, tt)) * np.sin(np.pi * tt / d) ** .5, .6)
def wasp(d=1.6):                    # гул осы: низкое жужжание крыльев, нарастает и уходит
    tt = T(d); f = 150 + 20 * np.sin(2 * np.pi * 9 * tt)
    y = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * .6 + .4 * bp(nz(len(tt)), 200, 1600)
    return norm(lpf(y, 2200) * np.sin(np.pi * tt / d) ** .7, .8)
def tap():                          # хоботок/лапа стучит по стеклу
    n = int(.09 * SR); return norm(bp(nz(n), 1500, 6000) * np.exp(-np.arange(n) / SR * 70) + np.sin(2 * np.pi * 2300 * np.arange(n) / SR) * np.exp(-np.arange(n) / SR * 90), .7)
def clatter(n_=10):                 # цоканье хитиновых лап по крыше/бетону
    y = np.zeros(int(1.8 * SR))
    for k in range(n_): i = int(rng.uniform(0, 1.6) * SR); m = int(.03 * SR); y[i:i + m] += bp(nz(m), 1200, 5000) * np.exp(-np.arange(m) / SR * 160) * rng.uniform(.4, 1)
    return norm(y, .7)
def shriek():                       # визг богомола (как автосигнализация)
    tt = T(.9); f = 1800 + 900 * np.sin(2 * np.pi * 11 * tt)
    return norm((chirp(f, tt) + .5 * bp(nz(len(tt)), 2000, 7000)) * np.sin(np.pi * tt / .9) ** .4, .8)
def spray(d=1.2):                   # распылитель: шипение струи
    tt = T(d); return norm(bp(nz(len(tt)), 2500, 9000) * np.clip(tt / .05, 0, 1) * np.clip((d - tt) / .15, 0, 1), .6)
def hiss(d=2.):                     # огнетушитель: мощный выброс
    tt = T(d); return norm(bp(nz(len(tt)), 600, 8000) * np.clip(tt / .03, 0, 1) * np.exp(-tt * .6), .9)
def sneeze():                       # чих ребёнка
    a = bp(nz(int(.25 * SR)), 300, 1200) * np.linspace(0, 1, int(.25 * SR)) * .3; b = bp(nz(int(.18 * SR)), 800, 5000) * np.exp(-np.arange(int(.18 * SR)) / SR * 18)
    return norm(np.concatenate([a, b]), .7)
def bombers(d=5.):                  # гул бомбардировщиков, нарастает
    tt = T(d); y = lpf(nz(len(tt)), 300) + .3 * np.sin(2 * np.pi * 55 * tt) + .2 * np.sin(2 * np.pi * 57 * tt)
    return norm(y * np.clip(tt / d, 0, 1) ** 1.5, .9)
G = {k: v for k, v in globals().items() if callable(v) and k in (
    'bite whoosh hit riser clank cans thud step zap glass buzz powerdown lighter ignite shutter ping pop tick stamp drip gurgle knock chain cart heartbeat wind sparkle sizzle beep '
    'bark growl sniff radio static flap groan rumble jet pa steps crunch cough cough_old pen click door film flies engine motor engine_start pour cord zip_ cloth hum_off crack fence siren horn axe creak crash shovel clunk touchdown crowd fire gull splash whine wasp tap clatter shriek spray hiss sneeze bombers').split()}
G['zip'] = zip_

# ---------- эмбиент ----------
def amb(kind, n):
    t = np.arange(n) / SR
    if kind == 'none': return np.zeros(n)
    brown = np.cumsum(nz(n)); brown = hp(brown - lpf(brown, 2), 25)
    if kind == 'store':            # гул ламп 120 Гц + вентиляция + холодильники
        hum = (np.sin(2 * np.pi * 120 * t) + .5 * np.sin(2 * np.pi * 240 * t) + .2 * np.sin(2 * np.pi * 360 * t)) * (1 + .1 * np.sin(2 * np.pi * .3 * t))
        return norm(lpf(brown, 500), .5) * db(-30) + hum * db(-40)
    if kind == 'dark':             # тишина тёмного здания: низкий гул, редкие скрипы
        y = norm(lpf(brown, 200), .5) * db(-34)
        for i in rng.integers(0, n - SR, max(1, int(n / SR / 9))): L = int(.5 * SR); tt = np.arange(L) / SR; y[i:i + L] += chirp(300 + 80 * np.sin(2 * np.pi * 3 * tt), tt) * np.sin(np.pi * tt / tt[-1]) * db(-44)
        return y
    if kind == 'night':            # улица ночью: ветер
        return norm(bp(nz(n), 200, 1200) * (1 + .5 * np.sin(2 * np.pi * .13 * t + 1)), .5) * db(-30) + norm(lpf(brown, 300), .5) * db(-34)
    if kind == 'fire':             # рёв и треск огня
        y = norm(lpf(brown, 400), .5) * db(-22)
        c = np.zeros(n)
        for i in rng.integers(0, n - 600, int(n / SR * 25)): c[i:i + 600] += hp(nz(600), 1800) * np.exp(-np.arange(600) / SR * 400) * rng.uniform(0, 1) ** 2
        return y + norm(c, 1) * db(-26)
    if kind == 'hall':             # пустой огромный зал: низкий гул, далёкий ветер за стеклом
        return norm(lpf(brown, 180), .5) * db(-30) + norm(bp(nz(n), 300, 900) * (1 + .5 * np.sin(2 * np.pi * .07 * t)), .5) * db(-40)
    if kind == 'crowd':            # терминал с людьми: гомон
        y = sum(bp(nz(n), f0, f0 * 1.6) * (1 + .4 * np.sin(2 * np.pi * (.3 + i * .17) * t + i)) for i, f0 in enumerate((250, 400, 700, 1100)))
        return norm(y, .5) * db(-30)
    if kind == 'ashwind':          # снаружи: ветер с шорохом пепла
        return norm(bp(nz(n), 200, 1500) * (1 + .6 * np.sin(2 * np.pi * .11 * t)), .5) * db(-26) + norm(hp(nz(n), 4000), .5) * db(-42)
    if kind == 'wind':             # зимний ветер, вой
        return norm(bp(nz(n), 300, 900) * (1 + .8 * np.sin(2 * np.pi * .09 * t) ** 2), .5) * db(-24)
    if kind == 'gen':              # генератор рядом
        return norm(lpf(np.sign(np.sin(2 * np.pi * 26 * t)) + nz(n) * .3, 400), .5) * db(-32) + norm(lpf(brown, 200), .5) * db(-36)
    if kind == 'calm':             # тихое утро
        return norm(lpf(brown, 300), .5) * db(-38)
    if kind == 'sea':              # прибой: медленные волны шума
        return norm(lpf(nz(n), 900) * (.4 + .6 * np.sin(2 * np.pi * .11 * t) ** 2), .5) * db(-26) + norm(lpf(brown, 300), .5) * db(-36)
    if kind == 'nest':             # гнездо: низкий гул тысяч лап, редкие щелчки
        y = norm(lpf(brown, 140), .5) * db(-24) + norm(bp(nz(n), 900, 4000) * (1 + .5 * np.sin(2 * np.pi * .2 * t)), .5) * db(-40)
        return y
    if kind == 'swarm':            # туча комаров снаружи
        f = 600 + 40 * np.sin(2 * np.pi * .5 * t)
        return norm(sum(np.sin(2 * np.pi * np.cumsum(f * (1 + .03 * k)) / SR) for k in range(5)), .5) * db(-30)
    if kind == 'space':
        return norm(lpf(brown, 120), .5) * db(-26) + np.sin(2 * np.pi * 55 * t) * db(-38)
    return np.zeros(n)

sfx = np.zeros(N); ambs = []; mus_keys = []
for e in ev['ev']:
    t0, kind = e[0], e[1]
    if kind.startswith('amb:'): ambs.append((t0, kind[4:])); continue
    if kind == 'mus': mus_keys.append((t0, e[2])); continue
    g = db(e[2]) if len(e) > 2 and isinstance(e[2], (int, float)) else 1.
    arg = e[3] if len(e) > 3 else None
    if kind not in G: print('unknown sfx', kind); continue
    try: s = G[kind](arg) if arg is not None else G[kind]()
    except TypeError: s = G[kind]()   # эффект без параметра: лишний аргумент из раскадровки игнорируем
    i = int(t0 * SR)
    if i < 0: s = s[-i:]; i = 0
    if i >= N: continue
    j = min(N, i + len(s)); sfx[i:j] += s[:j - i] * g
ambs = sorted(ambs) or [(0, 'store')]
A = np.zeros(N); cache = {}; tt = np.arange(N) / SR
for idx, (t0, k) in enumerate(ambs):
    t1 = ambs[idx + 1][0] if idx + 1 < len(ambs) else N / SR
    if k not in cache: cache[k] = amb(k, N)
    w = np.clip((tt - t0) / .6 + 1, 0, 1) * np.clip((t1 - tt) / .6 + 1, 0, 1) if idx else np.clip((t1 - tt) / .6 + 1, 0, 1)
    A += cache[k] * w
L = int(DUR * SR)
sf.write(os.path.join(D, 'sfx.wav'), np.clip((sfx + A)[:L], -1, 1).astype(np.float32), SR)

# ---------- подложка: тёмный медленный пэд (свой, без лицензий), уровень по ключам 'mus' ----------
M = ev.get('music', {'root': 45})
hz = lambda m: 440 * 2 ** ((m - 69) / 12); root = M.get('root', 45); prog = [0, -4, -2, -5]; bar = 8.0
mus = np.zeros(N)
for b in range(int(DUR / bar) + 2):
    t0 = b * bar; Lb = int((bar + 2) * SR); t = np.arange(Lb) / SR; f = hz(root + prog[b % 4])
    p = sum(np.sin(2 * np.pi * ff * t + .3 * np.sin(2 * np.pi * .2 * t)) * a for ff, a in ((f / 2, .5), (f, .35), (f * 1.189, .25), (f * 1.498, .25), (f * 2, .1)))
    p *= np.minimum(t / 1.5, 1) * np.minimum(np.maximum(bar + 2 - t, 0) / 2, 1)
    a = int(t0 * SR); bb = min(N, a + Lb)
    if bb > a: mus[a:bb] += p[:bb - a]
lev = np.ones(N) * .6
for t0, v in sorted(mus_keys): lev[int(t0 * SR):] = v
k = int(.3 * SR); c = np.concatenate([[0], np.cumsum(np.pad(lev, (k - 1 - (k - 1) // 2, (k - 1) // 2)))]); lev = (c[k:] - c[:-k]) / k  # = np.convolve(lev, ones(k)/k, 'same'), но O(N)
mus = norm(lpf(mus, 1800), db(-20)) * lev
sf.write(os.path.join(D, 'music.wav'), mus[:L].astype(np.float32), SR)

v, s_, m_ = (os.path.join(D, f) for f in ('voice.wav', 'sfx.wav', 'music.wav'))
fc = ("[0:a]aresample=48000,asplit=3[v][sc1][sc2];[1:a][sc1]sidechaincompress=threshold=0.04:ratio=2.5:attack=15:release=250[s];"
      "[2:a][sc2]sidechaincompress=threshold=0.02:ratio=5:attack=20:release=400[m];"
      "[v][s][m]amix=inputs=3:duration=longest:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11")
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', v, '-i', s_, '-i', m_, '-filter_complex', fc, '-ar', '48000', '-t', str(DUR), os.path.join(D, 'mix.wav')], check=True)
print('sound ok:', D, 'events', len(ev['ev']), 'dur %.2f' % DUR)
