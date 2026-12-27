# Fetch Poly Haven assets via the public API, check MD5 + header. Usage: ph_get.py outdir spec...
# spec: hdri:<id>:<res>  tex:<id>:<res>:<map,map>  model:<id>:<res>
import json, sys, os, hashlib, subprocess, urllib.request
out = sys.argv[1]; os.makedirs(out, exist_ok=True)
log = []
def get(url, dest, md5):
    if os.path.exists(dest) and hashlib.md5(open(dest,'rb').read()).hexdigest() == md5: return
    subprocess.run(['curl','-s','--fail','--proto','=https','--max-filesize','200M',url,'-o',dest], check=True)
    h = hashlib.md5(open(dest,'rb').read()).hexdigest()
    if h != md5: os.remove(dest); raise SystemExit('MD5 mismatch '+url)
    ft = subprocess.run(['file','-b',dest],capture_output=True,text=True).stdout
    ok = any(x in ft for x in ['JPEG','PNG','Radiance','OpenEXR','JSON','data','text'])
    if not ok: os.remove(dest); raise SystemExit('bad type '+dest+' '+ft)
    log.append((os.path.basename(dest), md5, ft.split(',')[0]))
for spec in sys.argv[2:]:
    kind, aid, res, *rest = spec.split(':')
    files = json.loads(subprocess.run(['curl','-s','--fail','--proto','=https','https://api.polyhaven.com/files/'+aid],capture_output=True,check=True).stdout)
    if kind == 'hdri':
        f = files['hdri'][res]['hdr']; get(f['url'], os.path.join(out, os.path.basename(f['url'])), f['md5'])
    elif kind == 'tex':
        for m in rest[0].split(','):
            f = files[m][res]['jpg']; get(f['url'], os.path.join(out, os.path.basename(f['url'])), f['md5'])
    elif kind == 'model':
        g = files['gltf'][res]['gltf']; d = os.path.join(out, aid); os.makedirs(d, exist_ok=True)
        get(g['url'], os.path.join(d, os.path.basename(g['url'])), g['md5'])
        for rel, inc in g.get('include', {}).items():
            if not rel.endswith(('.bin','.jpg','.png')) or '..' in rel or rel.startswith('/'): raise SystemExit('bad include '+rel)
            dest = os.path.join(d, rel); os.makedirs(os.path.dirname(dest), exist_ok=True)
            get(inc['url'], dest, inc['md5'])
for l in log: print(*l, sep='  ')
