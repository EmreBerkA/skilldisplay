# light-group EXRs -> three packed PNGs (lights 0-2, 3-5, env/low/near) + tint; sharp makes AVIFs from them
import os,glob,json,sys; os.environ['OPENCV_IO_ENABLE_OPENEXR']='1'
import cv2,numpy as np
d,s,out=sys.argv[1:4]
R=lambda g:cv2.imread(glob.glob(f'{d}/{s}_{g}_*.exr')[0],-1)
L={g:np.maximum(R(g)[...,:3],0) for g in['l0','l1','l2','l3','l4','l5','env','low']}
tot=sum(L.values()); mx=tot.max(2)+1e-6; tint=cv2.GaussianBlur(tot/mx[...,None],(0,0),1.2)
luma=lambda x:x@np.array([.0722,.7152,.2126],np.float32); k=mx/(luma(tot)+1e-6)
z=R('z'); z=z[...,0] if z.ndim==3 else z
lo,hi={'forest':(32.5,42.5),'mouth':(2.6,9.5),'bench':(11.6,11.985)}[s]; near=1-np.clip((z-lo)/(hi-lo),0,1); near=cv2.GaussianBlur(cv2.dilate(near,np.ones((5,5))),(0,0),2)
S={}
def enc(g):
    v=luma(L[g])*k; S[g]=max(.05,round(float(min(np.percentile(v,99.7),6)),4)); return np.clip(v/S[g],0,1)**(1/2.2)
E={g:enc(g) for g in L}
rgb=lambda a,b,c:(np.dstack([c,b,a])*255+.5).astype('uint8')
cv2.imwrite(f'{out}/{s}-a.png',rgb(E['l0'],E['l1'],E['l2'])); cv2.imwrite(f'{out}/{s}-b.png',rgb(E['l3'],E['l4'],E['l5'])); cv2.imwrite(f'{out}/{s}-c.png',rgb(E['env'],E['low'],near))
h,w=mx.shape; cv2.imwrite(f'{out}/{s}-t.png',cv2.resize((np.clip(tint,0,1)**(1/2.2)*255).astype('uint8'),(w//2,h//2),interpolation=cv2.INTER_AREA))
print(json.dumps({'w':w,'h':h,**S}))
