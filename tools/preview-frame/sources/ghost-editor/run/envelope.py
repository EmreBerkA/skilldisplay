"""Speech islands of a mono WAV: 20 ms RMS (dBFS) and zero-crossing rate (a high rate = a fricative such as the /st/ of
"honest"). Run on the clip audio band-limited to 250-3500 Hz:
  ffmpeg -i tos-05-vertical.mp4 -vn -ac 1 -ar 16000 -af "highpass=f=250,lowpass=f=3500" clip.wav
  python3 -I envelope.py clip.wav"""
import sys, wave, numpy as np
w = wave.open(sys.argv[1]); sr = w.getframerate()
x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(float) / 32768
hop = int(sr * 0.02)
for i in range(0, len(x) - hop, hop):
    seg = x[i:i + hop]
    db = 20 * np.log10(np.sqrt(np.mean(seg ** 2)) + 1e-9)
    zc = np.mean(np.abs(np.diff(np.sign(seg)))) / 2
    print(f"{i / sr:5.2f} {db:6.1f} zc{zc:.2f} " + "#" * max(0, int((db + 55) / 1.2)))
