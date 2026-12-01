#!/usr/bin/env python3
"""Synthesises the 12 s music bed for the Night Ferry teaser (96 BPM, A minor), so the preview owns its music.
    python3 music.py raw/night_ferry_bed.wav
Needs numpy. Kick on every beat (the skill measures this grid with scenes.py --beats), a pad, a sub bass,
a snap on beats 2 and 4 from bar 2 and one big hit on the downbeat of bar 4 where the title lands."""
import sys
import wave

import numpy as np

SR, BPM, LEN = 48000, 96, 12.0
BEAT = 60 / BPM
n = int(SR * LEN)
t = np.arange(n) / SR
rng = np.random.default_rng(96)
L = np.zeros(n)
R = np.zeros(n)


def place(sig, at, gain=1.0, pan=0.0):
    i = int(at * SR)
    j = min(n, i + len(sig))
    L[i:j] += sig[: j - i] * gain * (1 - max(0, pan))
    R[i:j] += sig[: j - i] * gain * (1 + min(0, pan))


def lowpass(x, cutoff):
    a = np.exp(-2 * np.pi * cutoff / SR)
    y = np.empty_like(x)
    acc = 0.0
    for k in range(len(x)):  # one-pole, run twice for 12 dB/oct
        acc = (1 - a) * x[k] + a * acc
        y[k] = acc
    return y


def kick():
    d = np.arange(int(0.45 * SR)) / SR
    f = 46 + 90 * np.exp(-d * 28)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.exp(-d * 7.5) + 0.25 * np.sin(ph * 2) * np.exp(-d * 30)


def hat():
    d = np.arange(int(0.08 * SR)) / SR
    x = rng.standard_normal(len(d))
    x = x - lowpass(x, 6000)
    return x * np.exp(-d * 55)


def saw(freq, dur, detune=0.0):
    d = np.arange(int(dur * SR)) / SR
    out = np.zeros(len(d))
    for c in (-detune, 0, detune):
        out += 2 * ((d * freq * (1 + c)) % 1) - 1
    return out / 3


# pad: A minor add9, slow swell, warm low-pass; it swells again into bar 4
pad = np.zeros(n)
for f in (110.0, 164.81, 196.0, 246.94, 261.63):
    pad += saw(f, LEN, 0.004)
pad = lowpass(lowpass(pad, 900), 900)
env = np.clip(t / 1.6, 0, 1) * (0.75 + 0.25 * np.clip((t - 6.0) / 1.5, 0, 1)) * np.clip((LEN - t) / 2.0, 0, 1)
L += pad * env * 0.32
R += pad * env * 0.32

# sub bass under each kick, A1 then F1 in bar 3
for b in range(int(10 / BEAT)):
    at = b * BEAT + 0.02
    f = 55.0 if (b // 4) % 4 != 2 else 43.65
    d = np.arange(int(BEAT * 0.45 * SR)) / SR
    place(np.sin(2 * np.pi * f * d) * np.minimum(1, d * 14) * np.exp(-d * 6), at, 0.22)

# kick on every beat (soft in bar 1), a noise snap on beats 2 and 4 from bar 2
for b in range(int(10 / BEAT)):
    place(kick(), b * BEAT, 0.7 if b < 4 else 1.0)
    if b >= 4 and b % 2 == 1:
        place(hat(), b * BEAT, 0.22)

# the hit on bar 4: a low boom and a long filtered noise swell into it
d = np.arange(int(3.5 * SR)) / SR
boom = np.sin(2 * np.pi * (38 + 40 * np.exp(-d * 9)) * d) * np.exp(-d * 1.4)
place(boom, 7.5, 0.7)
sw = rng.standard_normal(int(1.2 * SR))
sw = lowpass(sw, 2500) * np.linspace(0, 1, len(sw)) ** 3
place(sw, 7.5 - 1.2, 0.25)

mix = np.stack([L, R], axis=1)
mix /= np.max(np.abs(mix)) / 0.89
pcm = (mix * 32767).astype("<i2")
with wave.open(sys.argv[1], "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(pcm.tobytes())
print("wrote", sys.argv[1])
