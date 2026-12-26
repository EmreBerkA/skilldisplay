import json,subprocess,sys,hashlib,pathlib
from concurrent.futures import ThreadPoolExecutor
D=pathlib.Path(sys.argv[1]); jobs=[]
def api(i): return json.loads(subprocess.run(['curl','-s','--fail','--proto','=https',f'https://api.polyhaven.com/files/{i}'],capture_output=True,check=True).stdout)
def get(j):
    url,md5,dst=j; dst.parent.mkdir(parents=True,exist_ok=True)
    assert url.startswith('https://dl.polyhaven.org/'),url
    if not dst.exists(): subprocess.run(['curl','-s','--fail','--proto','=https','--max-filesize','200M','-o',str(dst),url],check=True)
    ok=hashlib.md5(dst.read_bytes()).hexdigest()==md5
    if not ok: dst.unlink()
    return ok,dst.name,md5
for a in sys.argv[2:]:
    kind,i,r=a.split(':'); f=api(i)
    if kind=='m':
        g=f['gltf'][r]['gltf']; jobs.append((g['url'],g['md5'],D/i/f'{i}.gltf'))
        for p,v in g['include'].items():
            assert '..' not in p and not p.startswith('/') and p.split('.')[-1] in('bin','jpg','png','exr'),p
            jobs.append((v['url'],v['md5'],D/i/p))
    elif kind=='h':
        g=f['hdri'][r]['exr']; jobs.append((g['url'],g['md5'],D/f'{i}.exr'))
    else:
        for m in ('Diffuse','nor_gl','Rough'):
            g=f[m][r]['jpg']; jobs.append((g['url'],g['md5'],D/i/f'{m}.jpg'))
with ThreadPoolExecutor(12) as ex: res=list(ex.map(get,jobs))
print(len(res),'files; bad:',[x for x in res if not x[0]])
for x in res:
    if x[1].endswith(('.gltf','.exr','Diffuse.jpg')): print(x[1],x[2])
