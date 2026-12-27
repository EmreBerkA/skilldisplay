# The background: one real photo, Poly Haven's "Aarfontein Night" HDRI (CC0), as a flat 16:9 film plate. A virtual
# camera pans and pushes in slowly inside the panorama (a true reprojection per frame, not a slide over a still),
# then the plate is graded. Nothing is drawn or added: only exposure, black point, colour, lens bloom and vignette.
#   python plate.py <aarfontein_night_8k.hdr> <out dir> <first frame> <last frame> [step]
import subprocess, sys, os
import numpy as np, cv2
cv2.setNumThreads(1)
src, out, f0, f1 = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
step = int(sys.argv[5]) if len(sys.argv) > 5 else 1
os.makedirs(out, exist_ok=True)
SW, SH, W, H, N = 8192, 4096, 1920, 1080, 480
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-f', 'rawvideo', '-pix_fmt', 'gbrpf32le', '-'], capture_output=True, check=True).stdout
g, b, r = np.frombuffer(raw, '<f4').reshape(3, SH, SW)
# only the part of the panorama the camera sees, softened by half a pixel so stars drift without flicker
X0, X1, Y0, Y1 = 3600, 6600, 900, 2560
pano = np.stack([r, g, b], -1)[Y0:Y1, X0:X1].copy(); del raw, r, g, b
pano = np.minimum(pano, 12.0)                      # clip the hottest stars before filtering
# sensor noise off, stars kept: fine detail below the noise floor is cored away, anything clearly above it stays
# (a lower floor from the horizon down, so the ridges and rocks keep their edges)
rowlat = (.5 - (np.arange(Y0, Y1) + .5) / SH) * 180
CORE = np.interp(rowlat, [1.5, 3.5], [.05, .20]).astype(np.float32)[:, None, None]
base = cv2.GaussianBlur(np.minimum(pano, 0.6), (0, 0), 3.0)
pano = cv2.GaussianBlur(pano, (0, 0), 0.75)
fine = pano - base
lum = np.abs(fine).max(-1, keepdims=True)
keep = np.clip((lum / (base.mean(-1, keepdims=True) + .01) - CORE) / CORE, 0, 1)
pano = base + fine * keep * keep * (3 - 2 * keep); del base, fine, lum, keep

x, y = np.meshgrid(np.arange(W, dtype=np.float32) + .5 - W / 2, np.arange(H, dtype=np.float32) + .5 - H / 2)
def look(yaw, pitch, hfov):
    f = W / 2 / np.tan(np.radians(hfov) / 2)
    vx, vy, vz = x / f, -y / f, np.ones_like(x)
    p = np.radians(pitch)
    vy, vz = vy * np.cos(p) + vz * np.sin(p), -vy * np.sin(p) + vz * np.cos(p)
    lon, lat = np.arctan2(vx, vz) + np.radians(yaw), np.arctan2(vy, np.hypot(vx, vz))
    u, v = (lon / (2 * np.pi) + .5) * SW - .5 - X0, (.5 - lat / np.pi) * SH - .5 - Y0
    return cv2.remap(pano, u.astype(np.float32), v.astype(np.float32), cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE), np.degrees(lat)

def smooth(a, b, v):
    t = np.clip((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)

vig = 1 - 0.42 * smooth(0.55, 1.25, np.hypot(x / (W / 2), y / (H / 2) * 0.8))
rng = np.random.default_rng(5)
dither = rng.random((H, W, 3), dtype=np.float32) - 0.5
def grade(a, lat):
    # black point: take the grey airglow off the sky so the Milky Way stands out of real darkness
    sky = smooth(-1.5, 1.5, lat)[..., None]
    # (more of it low in the sky, where the airglow is thickest)
    low = (1 - smooth(3, 30, lat))[..., None] * sky
    a = np.maximum(a - np.float32([.064, .060, .054]) * sky - np.float32([.050, .038, .020]) * low, 0)
    a = a * np.float32([.82, 1.0, 1.34]) * (sky + (1 - sky) * np.float32([1.35, 1.25, 1.1]))
    warm = np.maximum(a[..., 0] - a[..., 2], 0)[..., None]       # the towns on the horizon keep their amber
    a = a * (1 + warm * np.float32([.5, .1, -.2]))
    a *= EXPO * vig[..., None]
    # lens bloom from the brightest stars and the towns
    hot = np.maximum(a - 0.55, 0); hot = hot / (1 + hot * .5)
    s = cv2.resize(hot, (W // 4, H // 4), interpolation=cv2.INTER_AREA)
    a = a + .28 * cv2.resize(cv2.GaussianBlur(s, (0, 0), 3), (W, H)) + .30 * cv2.resize(cv2.GaussianBlur(s, (0, 0), 16), (W, H))
    a = a * (2.51 * a + .03) / (a * (2.43 * a + .59) + .14)      # filmic curve
    return np.clip(a, 0, 1) ** (1 / 2.2)
EXPO = 0.78
for f in range(f0, f1 + 1, step):
    k = f / (N - 1)
    a, lat = look(43.5 + 5.0 * k, 9.4 - 0.5 * k, 76.0 - 4.5 * k)
    im = grade(a, lat) * 255 + dither
    cv2.imwrite(f'{out}/p{f:04d}.png', np.clip(im + .5, 0, 255).astype(np.uint8)[..., ::-1], [cv2.IMWRITE_PNG_COMPRESSION, 1])
