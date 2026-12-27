"""The film's sound, made from numbers: plucked strings for the steps, wood for the frog, rain, and a small bell when the lamp comes on."""
import sys, numpy as np, wave
SR = 48000; n = int(372/30*SR); out = np.zeros((n, 2)); rng = np.random.default_rng(2); t = lambda f: int(f/30*SR)
def pluck(freq, dur, amp, pan=.5, damp=.996):
    N = int(SR/freq); buf = rng.uniform(-1, 1, N); m = int(dur*SR); y = np.empty(m)
    for i in range(0, m, N): k = min(N, m-i); y[i:i+k] = buf[:k]; buf = damp*.5*(buf+np.roll(buf, 1))
    return (y*amp)[:, None]*[1-pan, pan]
def put(y, f): a = t(f); b = min(n, a+len(y)); out[a:b] += y[:b-a]
scale = [220, 246.9, 261.6, 329.6, 349.2, 440]
for i, f in enumerate(range(56, 156, 12)): put(pluck(scale[[0, 2, 3, 2, 4, 3, 1, 0, 2][i % 9]], 1.4, .30, .4), f)
for f in (97, 111, 126, 140): x = np.arange(int(.09*SR))/SR; put((np.sin(2*np.pi*620*x)*np.exp(-x*60)*.35)[:, None]*[.4, .6], f)
x = np.arange(int(.25*SR))/SR; put((np.sin(2*np.pi*(900-1400*x)*x)*np.exp(-x*22)*.4)[:, None]*[.35, .65], 158)
for i, f in enumerate(range(178, 216, 6)): put(pluck(scale[[3, 4, 3, 5, 4, 3, 2][i % 7]]*1.0, .7, .26, .45), f)
r = rng.normal(0, 1, (n, 2)); F = np.fft.rfft(r, axis=0); fr = np.fft.rfftfreq(n, 1/SR)[:, None]; r = np.fft.irfft(F*np.exp(-(np.log(np.maximum(fr, 20)/2600)**2)/1.1), n, axis=0); r /= r.std(); e = np.clip((np.arange(n)/SR*30-176)/50, 0, 1)*(1-.5*np.clip((np.arange(n)/SR*30-262)/20, 0, 1)); out += r*(.075*e)[:, None]
x = np.arange(int(3*SR))/SR; put(sum(np.sin(2*np.pi*q*x)*np.exp(-x*d)*a for q, d, a in ((880, 1.6, .16), (1318.5, 2.4, .09), (2217, 4, .04)))[:, None]*[.5, .5], 288)
for i, f in enumerate((292, 306, 322)): put(pluck([220, 329.6, 440][i], 2.2, .24, .5), f)
out *= np.clip((n-np.arange(n))/(.5*SR), 0, 1)[:, None]; out *= .7/np.abs(out).max()
w = wave.open(sys.argv[1], 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out*32767).astype('<i2').tobytes())
