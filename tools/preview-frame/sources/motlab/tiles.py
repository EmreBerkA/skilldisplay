# The surface of the sea as two seamless tiles (slope x, slope y, height), summed from many small waves; and the ship's two plates as WebP. python tiles.py <plates> <assets out>
import sys, numpy as np; from PIL import Image
PL, OUT = sys.argv[1:3]; G = 1024
def tile(seed, size, V, d, cut):
    r = np.random.default_rng(seed); k = np.fft.fftfreq(G, 1/G)*2*np.pi/size; X, Y = np.meshgrid(k, k); K = np.hypot(X, Y); K[0, 0] = 1; Lw = V*V/9.81
    P = np.exp(-1/(K*Lw)**2)/K**4*(.12+.88*((X*d[0]+Y*d[1])/K)**2)*np.exp(-(K*cut)**2); P[0, 0] = 0; a = np.sqrt(P)*(r.normal(size=P.shape)+1j*r.normal(size=P.shape)); f = lambda q: np.fft.ifft2(q).real
    h, sx, sy = f(a), f(1j*X*a), f(1j*Y*a); s = .22/np.hypot(sx, sy).std()*.62; hs = 1/(h.std()*6); Image.fromarray((np.dstack([np.clip(.5+sx*s, 0, 1), np.clip(.5+sy*s, 0, 1), np.clip(.5+h*hs, 0, 1)])*255+.5).astype(np.uint8)).save(f'{OUT}/sea{seed}.png')
tile(1, 220, 9., (.8, .6), .30); tile(2, 90, 6., (.94, -.34), .10)
def sc(n): return np.asarray(Image.open(f'{PL}/ship_{n}.png')).astype(np.float32)
for n in ('moon', 'lamp'): im = sc(n)[:, ::-1]; Image.fromarray(im.astype(np.uint8)).save(f'{OUT}/ship_{n}.png')
