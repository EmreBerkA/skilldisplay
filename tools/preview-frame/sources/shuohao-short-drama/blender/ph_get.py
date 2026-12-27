#!/usr/bin/env python3
"""Fetch Poly Haven assets safely: https only, allowed hosts only, MD5 from the API, type checked by header.
Usage: ph_get.py <outdir> hdri:<id>:<res>:<fmt> | tex:<id>:<res>:<map,map> | model:<id>:<res>
Writes a manifest (id, file, url, md5) to <outdir>/manifest.tsv."""
import hashlib, json, os, subprocess, sys, urllib.parse

ALLOWED = {"api.polyhaven.com", "dl.polyhaven.org", "polyhaven.com"}
OK_EXT = {".hdr", ".exr", ".jpg", ".png", ".gltf", ".bin"}


def check_url(u):
    p = urllib.parse.urlparse(u)
    if p.scheme != "https" or p.hostname not in ALLOWED:
        raise SystemExit(f"refused url {u}")


def fetch(u, dest):
    check_url(u)
    subprocess.run(["curl", "-s", "--fail", "--proto", "=https", "--max-filesize", "200M", "-o", dest, u], check=True)


def api(path):
    u = "https://api.polyhaven.com/" + path
    out = subprocess.run(["curl", "-s", "--fail", "--proto", "=https", u], check=True, capture_output=True).stdout
    return json.loads(out)


def md5(p):
    h = hashlib.md5()
    with open(p, "rb") as f:
        for b in iter(lambda: f.read(1 << 20), b""):
            h.update(b)
    return h.hexdigest()


def kind(p):
    return subprocess.run(["file", "-b", p], capture_output=True, text=True).stdout.strip()


def get(outdir, rel, entry, manifest, aid):
    rel = rel.replace("\\", "/")
    if rel.startswith("/") or ".." in rel.split("/"):
        raise SystemExit(f"bad path {rel}")
    ext = os.path.splitext(rel)[1].lower()
    if ext not in OK_EXT:
        raise SystemExit(f"refused type {rel}")
    dest = os.path.join(outdir, aid, rel)
    os.makedirs(os.path.dirname(dest), exist_ok=True)
    fetch(entry["url"], dest)
    if md5(dest) != entry["md5"]:
        os.remove(dest)
        raise SystemExit(f"md5 mismatch {rel}")
    k = kind(dest)
    good = {".jpg": "JPEG", ".png": "PNG", ".hdr": "Radiance", ".exr": "OpenEXR", ".gltf": "JSON", ".bin": "data"}[ext]
    if ext == ".bin":
        # raw vertex data: libmagic guesses at random ("DOS executable" etc.), so check the size the glTF declares
        gl = json.load(open(next(os.path.join(os.path.dirname(dest), f) for f in os.listdir(os.path.dirname(dest)) if f.endswith(".gltf"))))
        if os.path.getsize(dest) not in [b.get("byteLength") for b in gl.get("buffers", [])]:
            os.remove(dest)
            raise SystemExit(f"bin size check failed {rel}")
    elif good not in k and not (ext == ".gltf" and "text" in k):
        os.remove(dest)
        raise SystemExit(f"header check failed {rel}: {k}")
    manifest.write(f"{aid}\t{rel}\t{entry['url']}\t{entry['md5']}\t{k[:40]}\n")
    print("ok", aid, rel, k[:40])


def main():
    outdir = sys.argv[1]
    os.makedirs(outdir, exist_ok=True)
    with open(os.path.join(outdir, "manifest.tsv"), "a") as man:
        for spec in sys.argv[2:]:
            t, aid, res, *rest = spec.split(":")
            files = api("files/" + aid)
            if t == "hdri":
                e = files["hdri"][res][rest[0]]
                get(outdir, f"{aid}_{res}.{rest[0]}", e, man, aid)
            elif t == "tex":
                for m in rest[0].split(","):
                    e = files[m][res]["jpg"]
                    get(outdir, f"{aid}_{m}_{res}.jpg", e, man, aid)
            elif t == "model":
                g = files["gltf"][res]["gltf"]
                get(outdir, os.path.basename(urllib.parse.urlparse(g["url"]).path), g, man, aid)
                for rel, e in g["include"].items():
                    get(outdir, rel, e, man, aid)


main()
