#!/usr/bin/env python3
"""Lay the finished GIF set out on a 1920x1080 board and write video frames.

The GIFs are shown exactly as Slack would play them: each frame for its stored
duration, pixels doubled (nearest neighbour), nothing redrawn. 9.6 s is three
loops of the message GIF and ten of each emoji, so the film loops seamlessly.
"""
import sys
from pathlib import Path
from PIL import Image, ImageSequence

OUT = Path(__file__).parent / "out"
GROUND = (20, 19, 19)  # #141413
FPS, DUR = 30, 9.6


def load(name):
    im = Image.open(OUT / name)
    frames, times, t = [], [], 0
    for f in ImageSequence.Iterator(im):
        frames.append(f.convert("RGB"))
        times.append(t)
        t += f.info.get("duration", 100)
    return frames, times, t


def at(gif, ms):
    frames, times, total = gif
    ms %= total
    i = max(k for k, s in enumerate(times) if s <= ms)
    return frames[i]


def main(dest):
    dest = Path(dest)
    dest.mkdir(parents=True, exist_ok=True)
    hero = load("kestrel-shipped.gif")
    emoji = [load(n) for n in ("kestrel-flag.gif", "kestrel-ring.gif", "kestrel-boost.gif")]
    # every offset is even, so each 2x2 block of a GIF pixel sits exactly on one 4:2:0 chroma
    # sample of the video: colours stay inside their pixel instead of bleeding into the next one
    X0, Y0, GAP = 278, 60, 150
    ex = X0 + 960 + GAP
    eys = [60, 412, 764]
    offsets = [0, 320, 640]  # ms; the three emoji do not tick in step
    assert all(v % 2 == 0 for v in (X0, Y0, ex, *eys))
    for n in range(round(FPS * DUR)):
        ms = n * 1000 / FPS + 0.5
        board = Image.new("RGB", (1920, 1080), GROUND)
        board.paste(at(hero, ms).resize((960, 960), Image.NEAREST), (X0, Y0))
        for g, y, off in zip(emoji, eys, offsets):
            board.paste(at(g, ms + off).resize((256, 256), Image.NEAREST), (ex, y))
        board.save(dest / f"f{n:04d}.png")


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "frames")
