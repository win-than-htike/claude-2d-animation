"""Every sound of the scene, made from numbers. Voices are nonsense babble that follows the Thai tones: placeholders for real voices.
python sound.py  ->  tmp/sound.wav"""
import json, os, wave
import numpy as np
from scipy.signal import butter, sosfilt, lfilter
here = os.environ.get("DIR", os.path.dirname(os.path.abspath(__file__))); SR = 48000; N = SR * 15; rng = np.random.default_rng(3); T = lambda d: np.arange(int(d * SR)) / SR
fx, vo, mu = (np.zeros((N, 2)) for _ in range(3))
def put(bus, t, x, g=1., pan=0.):
    i = int(t * SR); x = x[:max(0, N - i)]; bus[i:i + len(x), 0] += x * g * np.sqrt((1 - pan) / 2) * 1.4; bus[i:i + len(x), 1] += x * g * np.sqrt((1 + pan) / 2) * 1.4
def band(x, lo, hi): return sosfilt(butter(2, [lo, hi], 'bandpass', fs=SR, output='sos'), x)
def edge(x, a=.004, r=.02): n, m = int(a * SR), int(r * SR); x = x.copy(); x[:n] *= np.linspace(0, 1, n); x[-m:] *= np.linspace(1, 0, m); return x
def sweep(f): return np.sin(2 * np.pi * np.cumsum(f) / SR)
VOWEL = dict(a=(800, 1250, 2600), e=(480, 1950, 2600), i=(310, 2250, 2950), o=(500, 880, 2500), u=(340, 800, 2300), ae=(680, 1750, 2500))
TONE = dict(mid=(0, 0, -.5), low=(-2, -3.5, -4.5), fall=(3.5, 4, -4), high=(2.5, 3.5, 4.5), rise=(-3, -4, 4))
WHO = dict(thong=(82, .86, .35, -.45), phueak=(138, .95, .2, .45), jo=(265, 1.2, .12, .1), tuk=(430, 1.45, .5, 0))
def babble(who, d, tone, vowel):
    f0, size, rough, _ = WHO[who]; t = T(d + .05); u = np.clip(t / d, 0, 1); semi = np.interp(u, [0, .5, 1], TONE[tone]) + .25 * np.sin(2 * np.pi * 5.5 * t); f = f0 * 2 ** (semi / 12) * (1 + rough * .03 * np.repeat(rng.standard_normal(len(t) // 400 + 1), 400)[:len(t)])
    ph = np.cumsum(f) / SR; src = 2 * (ph % 1) - 1; src = lfilter([1], [1, -.86], src) * .3 + rng.standard_normal(len(t)) * .03; out = np.zeros(len(t))
    for k, (F, w, g) in enumerate(zip(VOWEL[vowel], (90, 130, 190), (1, .6, .28))):
        F *= size; r = np.exp(-np.pi * w / SR); out += g * lfilter([1 - r], [1, -2 * r * np.cos(2 * np.pi * F / SR), r * r], src) * 6
    env = np.minimum(1, t / .025) * np.clip((d + .05 - t) / .06, 0, 1); c = band(rng.standard_normal(int(.03 * SR)), 1500, 6000) * np.linspace(1, 0, int(.03 * SR)) * .16; out *= env; out[:len(c)] += c; return out / (np.abs(out).max() + 1e-9) * .5
def clink(): t = T(.5); return sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t * d) for f, a, d in [(2350, .5, 14), (3870, .35, 20), (5980, .22, 28), (1180, .2, 24)])
def whoosh(d=.4): t = T(d); return band(rng.standard_normal(len(t)), 300, 2600) * np.sin(np.pi * t / d) ** 2
def boing(): t = T(.6); return sweep(150 + 90 * np.exp(-t * 4) * np.sin(2 * np.pi * 11 * t)) * np.exp(-t * 6)
def plop(): t = T(.22); return sweep(260 + 900 * (t / .22) ** 2) * np.exp(-t * 17)
def thud(): t = T(.4); return sweep(55 + 110 * np.exp(-t * 26)) * np.exp(-t * 11)
def pluck(m, d=.5): t = T(d); f = 440 * 2 ** ((m - 69) / 12); return sum(np.sin(2 * np.pi * f * k * t) * np.exp(-t * (6 + 5 * k)) / k ** 1.4 for k in range(1, 7)) * .5
def whistle():
    out = []
    for m, d in [(88, .16), (91, .16), (95, .22), (93, .14), (91, .2)]: t = T(d); f = 440 * 2 ** ((m - 69) / 12) * (1 + .012 * np.sin(2 * np.pi * 6 * t) + .05 * np.exp(-t * 40)); out.append(edge(sweep(f) + .1 * band(rng.standard_normal(len(t)), 1800, 4000), .02, .03))
    return np.concatenate(out)
for e in json.load(open(here + '/tmp/events.json')):
    t, k = e['t'], e['type']
    if k == 'talk':
        x = babble(e['who'], e['d'], e['tone'], e['vowel']); g = dict(thong=.8, phueak=.8, jo=.62, tuk=.95)[e['who']]; put(vo, t, np.tanh(x * 3) * .4 if e['who'] == 'tuk' else x, g, WHO[e['who']][3])
    elif k == 'clink': put(fx, t, clink(), .2, .05)
    elif k == 'hm': put(fx, t, np.concatenate([pluck(64, .16), pluck(70, .5)]), .4)
    elif k == 'whoosh': put(fx, t, whoosh(), .7, .4)
    elif k == 'slam': put(fx, t, thud(), 1.1, .3); put(fx, t, band(rng.standard_normal(4800), 400, 5000) * np.exp(-T(.1) * 45), .8, .3); put(fx, t + .02, clink(), .16, .1); put(fx, t + .07, clink(), .1, -.2)
    elif k == 'boing': put(fx, t, boing(), .32, .35)
    elif k == 'whistle': put(fx, t, whistle(), .16, .1)
    elif k == 'inhale': d = .22; q = T(d); put(fx, t, band(rng.standard_normal(len(q)), 900, 5000) * (q / d) ** 2, .5)
    elif k == 'turn': put(fx, t, whoosh(.22), .5); put(fx, t + .13, thud(), .7)
    elif k == 'plop': put(fx, t, plop(), .7, .1)
    elif k == 'end': put(fx, t - .2, sum(pluck(m, .5) for m in (48, 60, 64, 67)), .28)
put(fx, 10.09, thud(), .9)
# little tune: walking bass and offbeat plucks. It stops for the scream and the stare
B = .3; bass = [40, 47, 43, 47, 45, 47, 43, 38]
for i in range(int(9.5 / B)):
    t = i * B; put(mu, t, pluck(bass[i % 8], .4), .42)
    if i % 2: put(mu, t, pluck(64 + [0, 3, 7][i % 3], .18), .13, .3); put(mu, t, band(rng.standard_normal(2400), 5000, 11000) * np.exp(-T(.05) * 90), .1, -.3)
# room: far street hum, and crickets in the awkward silence
hum = band(rng.standard_normal(N), 90, 420) * .02; put(fx, 0, hum, 1)
for t in np.arange(11.75, 13.5, .42): q = T(.24); put(fx, t, np.sin(2 * np.pi * 4300 * q) * (np.sin(2 * np.pi * 27 * q) > 0) * np.sin(np.pi * q / .24), .05, -.5)
talk = np.convolve(np.abs(vo).sum(1), np.ones(4800) / 4800, 'same'); mu *= (1 - .5 * np.clip(talk * 6, 0, 1))[:, None]
mix = np.tanh((fx + vo * .9 + mu) * 1.1); n = int(.12 * SR); mix[-n:] *= np.linspace(1, 0, n)[:, None]; mix *= .8 / np.abs(mix).max()
with wave.open(here + '/tmp/sound.wav', 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype('<i2').tobytes())
