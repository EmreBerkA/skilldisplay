# score.sh <exr dir>: six lamp positions of the score pipes, plus measured pipe tops
cd /root/S/film; mkdir -p sc; D=$1; P=../venv/bin/python
i=0; for w in .30,.42,.10,.01,0,0,.01,.12 .30,.12,.40,.10,.01,0,.01,.15 .32,.01,.12,.40,.10,.01,0,.18 .34,0,.01,.12,.40,.10,.01,.2 .36,0,.02,.20,.24,.24,.05,.2 .36,.02,.12,.24,.10,.20,.12,.2; do $P look.py $D score sc/$i.png $w; ffmpeg -v error -y -i sc/$i.png -vf scale=1920:-1 -q:v 2 sc/$i.jpg; i=$((i+1)); done
$P - $D <<'PY'
import os,sys,glob,json; os.environ['OPENCV_IO_ENABLE_OPENEXR']='1'
import cv2,numpy as np
z=cv2.imread(glob.glob(f'{sys.argv[1]}/score_z_*.exr')[0],-1); z=z[...,0] if z.ndim==3 else z
h,w=z.shape; r=z[int(h*.45)]<27; e=np.flatnonzero(np.diff(r.astype(int))); X=[]
for a,b in zip(e[::2],e[1::2]):
    c=(a+b)//2; X.append({'x':float(c/w),'top':float(np.argmax(z[:,c]<27)/h)})
slab=float((np.flatnonzero(z[:,int(w*.05)]<33)[0])/h)
for x in X: x['slab']=slab
print(X); json.dump(X,open('/root/S/film/score-x.json','w'))
PY
