import json,sys,os,hashlib,urllib.request,subprocess
out=sys.argv[1]
def get(u,p,md5):
    if not os.path.exists(p):
        subprocess.run(['curl','-sS','--fail','--proto','=https','--max-filesize','200M','-o',p,u],check=True)
    h=hashlib.md5(open(p,'rb').read()).hexdigest()
    if h!=md5: os.remove(p); raise SystemExit('MD5 mismatch '+p)
    print(os.path.basename(p),h,subprocess.run(['file','-b',p],capture_output=True,text=True).stdout[:50])
for a in sys.argv[2:]:
    k,i,r=a.split(':')
    j=json.loads(subprocess.run(['curl','-sS','--fail','--proto','=https','https://api.polyhaven.com/files/'+i],capture_output=True,check=True).stdout)
    if k=='h': f=j['hdri'][r]['exr']; get(f['url'],f'{out}/{i}.exr',f['md5'])
    else:
        for m,n in(('Diffuse','diff'),('Rough','rough'),('nor_gl','nor')):
            f=j[m][r]['jpg']; get(f['url'],f'{out}/{i}_{n}.jpg',f['md5'])
