# Soundtrack for the Cornice brag video: 120 bpm, D minor, 11 s, one beat grid from frame 0.
import numpy as np, wave, sys
SR, BPM, DUR = 48000, 120, 11.0
beat = 60 / BPM
n = int(SR * DUR); t = np.arange(n) / SR
out = np.zeros((n, 2))
def hz(m): return 440 * 2 ** ((m - 69) / 12)
def env(length, a=0.01, r=0.3):
    x = np.arange(int(SR * length)) / SR
    return np.minimum(1, x / a) * np.exp(-x / r)
def add(sig, at, pan=0.0, gain=1.0):
    i = int(at * SR); j = min(n, i + len(sig)); s = sig[: j - i] * gain
    out[i:j, 0] += s * (1 - pan) ** 0.5; out[i:j, 1] += s * (1 + pan) ** 0.5
rng = np.random.default_rng(7)
# pad: Dm - Bb - F - C, two seconds each, soft saw stack through a one-pole low-pass
chords = [[50, 57, 62, 65], [46, 53, 58, 62], [53, 57, 60, 65], [48, 55, 60, 64], [50, 57, 62, 65], [50, 57, 62, 69]]
for k, ch in enumerate(chords):
    at = k * 2.0; L = 2.6 if k < 5 else DUR - at
    x = np.arange(int(SR * L)) / SR
    sig = sum(np.sin(2 * np.pi * hz(m) * x * d) for m in ch for d in (0.997, 1.003)) / 8
    e = np.minimum(1, x / 0.5) * np.minimum(1, np.maximum(0, (L - x) / 0.6))
    add(sig * e, at, gain=0.16)
# kick on every beat (soft), off-beat hat from bar 2, bass on the root
for b in range(int(DUR / beat)):
    at = b * beat
    if at >= 10.6: break
    x = np.arange(int(SR * 0.35)) / SR
    f = 48 + 60 * np.exp(-x * 30)
    add(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-x * 9), at, gain=0.5 if b % 2 == 0 else 0.32)
    if at >= 2.0:
        h = rng.standard_normal(int(SR * 0.05)); h = np.diff(h, prepend=0) * env(0.05, 0.001, 0.012)
        add(h, at + beat / 2, pan=0.3, gain=0.05)
    root = [38, 34, 41, 36, 38, 38][min(5, int(at // 2))]
    x = np.arange(int(SR * beat * 0.9)) / SR
    add(np.sin(2 * np.pi * hz(root) * x) * env(beat * 0.9, 0.01, 0.25), at, gain=0.22)
# effects, pitched to the key and kept under the music
def ping(m, at, g=0.08, pan=0.0):
    x = np.arange(int(SR * 0.6)) / SR
    add((np.sin(2 * np.pi * hz(m) * x) + 0.3 * np.sin(4 * np.pi * hz(m) * x)) * env(0.6, 0.003, 0.18), at, pan, g)
for i, at in enumerate([0.42, 0.62]): ping([69, 72][i], at, 0.05, -0.1 + 0.2 * i)             # headline lines
for i, at in enumerate([3.62, 3.86, 4.1]): ping([69, 72, 74][i], at, 0.05, -0.2 + 0.2 * i)   # rose rings
def swell(at, L=0.6, g=0.05):
    x = np.arange(int(SR * L)) / SR; s = rng.standard_normal(len(x))
    for _ in range(3): s = np.convolve(s, np.ones(24) / 24, "same")
    add(s * (x / L) ** 2 * np.minimum(1, (L - x) / 0.05), at - L, gain=g * 8)
swell(2.55); swell(5.0, 0.5, 0.04); swell(8.7)
for at in [2.95, 3.12, 3.36, 3.6]: ping(62, at, 0.03, 0.2)                          # blocks land
ping(74, 5.95, 0.09, 0.3)                                                            # tap
for at in [6.72, 6.84]:
    k = rng.standard_normal(int(SR * 0.03)) * env(0.03, 0.001, 0.008); add(k, at, 0.35, 0.08)  # keys
for m in [62, 65, 69]: ping(m, 6.92, 0.05)                                         # verdict chord
for m in [50, 57, 62, 66]: ping(m + 12, 8.82, 0.05)                                 # resolve
out *= np.minimum(1, np.maximum(0, (DUR - t) / 0.4))[:, None]
out /= np.abs(out).max() / 0.7
with wave.open(sys.argv[1], "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((out * 32767).astype("<i2").tobytes())
