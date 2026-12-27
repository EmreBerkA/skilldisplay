"""The front page: our own invented paper. The masthead and small print are ordinary type; the headline is the new font. python news.py <out.png> <kid font> <serif black> <serif regular> <tooth.png>"""
import sys, random
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops
import numpy as np
out, KF, SB, SR, TP = sys.argv[1:]; W, H = 2600, 3400; random.seed(2); im = Image.new('L', (W, H), 236); d = ImageDraw.Draw(im); f = lambda p, s: ImageFont.truetype(p, s); INK = 26
def ctr(t, y, ft): w = d.textlength(t, font=ft); d.text(((W-w)/2, y), t, font=ft, fill=INK)
ctr('The Kitchen Post', 120, f(SB, 268)); d.line((150, 462, W-150, 462), fill=INK, width=5); d.line((150, 474, W-150, 474), fill=INK, width=2); d.text((160, 490), 'MONDAY MORNING', font=f(SR, 44), fill=INK); t = 'LATE EDITION'; d.text((W-160-d.textlength(t, font=f(SR, 44)), 490), t, font=f(SR, 44), fill=INK); ctr('No. 6', 490, f(SR, 44)); d.line((150, 562, W-150, 562), fill=INK, width=3)
def fit(t, y, width):
    s = 100; s = int(100*width/d.textlength(t, font=f(KF, 100))); ft = f(KF, s); b = d.textbbox((0, 0), t, font=ft); d.text(((W-(b[2]-b[0]))/2-b[0], y-b[1]), t, font=ft, fill=INK); return y+b[3]-b[1]
y = fit('TOOTH', 640, 2060); y = fit('FALLS OUT!', y+70, 2260)+90; d.line((150, y, W-150, y), fill=INK, width=2); y += 40
ph = Image.open(TP).convert('L').resize((1230, 900)); a = np.asarray(ph, np.float32)/255; yy, xx = np.mgrid[0:900, 0:1230]; c = 9.0; u, v = (xx+yy)/1.414, (xx-yy)/1.414; r = np.hypot((u % c)-c/2, (v % c)-c/2); rad = np.sqrt(np.clip(1-a, 0, 1)/np.pi)*c*1.06; ht = np.clip((r-rad)*1.6+.5, 0, 1); im.paste(Image.fromarray((INK+ht*(236-INK)).astype(np.uint8)), (150, y)); d.text((150, y+914), 'The tooth, shortly after breakfast.', font=f(SR, 46), fill=INK)
S = ("It was loose on Friday. By Sunday it was very loose. This morning, halfway through a slice of toast, it was out. Witnesses at the table say nobody pulled it. The tooth is small, white and in good condition, and has been moved to a glass of water for its own safety. "
"A gap has opened at the front, bottom left, and whistling is now possible. Officials in dressing gowns called the news excellent. The tooth fairy could not be reached before lunch but is expected tonight, late, by the usual window. The price has not been announced. A second tooth, next door, is said to be wobbling. More on this as it develops. ")*4
ft = f(SR, 50); words = S.split(); i = 0
def column(x, y0, w, y1):
    global i; y = y0
    while y < y1:
        ln = []
        while i < len(words) and d.textlength(' '.join(ln+[words[i]]), font=ft) <= w: ln.append(words[i]); i += 1
        sp = (w-sum(d.textlength(q, font=ft) for q in ln))/max(1, len(ln)-1); x_ = x
        for q in ln: d.text((x_, y), q, font=ft, fill=INK); x_ += d.textlength(q, font=ft)+sp
        y += 63
column(1440, y-8, 1010, y+960); y2 = y+1010; cw = 700; [column(150+k*(cw+100), y2, cw, H-190) for k in range(3)]; [d.line((150+k*(cw+100)-50, y2, 150+k*(cw+100)-50, H-170), fill=120, width=2) for k in (1, 2)]
im = im.filter(ImageFilter.GaussianBlur(.8)); n = np.asarray(im, np.float32); g = np.random.default_rng(1).normal(0, 1, (H, W)); g = np.asarray(Image.fromarray(((g-g.min())/(g.max()-g.min())*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.4)), np.float32); g = (g-g.mean())/g.std(); n = n+g*2.6+(n < 90)*np.abs(g)*7
rgb = np.stack([n*1.0, n*.975, n*.90], 2); Image.fromarray(np.clip(rgb, 0, 255).astype(np.uint8)).save(out)
