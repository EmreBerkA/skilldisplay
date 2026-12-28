# plan.py: where each of the 3,200 bees sits in every picture, and which bee goes where (shortest flights)
import json,sys,numpy as np
from PIL import Image,ImageDraw,ImageFont
from scipy.optimize import linear_sum_assignment as lsa
from scipy.spatial import cKDTree
W,H,N=1920,1080,3200; rng=np.random.default_rng(7); F=sys.argv[1]
def blank(): im=Image.new('L',(W,H)); return im,ImageDraw.Draw(im)
def word(t,size,cy):
    im,d=blank(); d.text((50,cy),t,font=ImageFont.truetype(F,size),fill=255,anchor='lm'); return im
def bars():
    im,d=blank()
    for i,v in enumerate((40,95,320)): x=330+i*440; d.rounded_rectangle((x,890-v*2.12,x+380,890),14,fill=255)
    return im
def jar():
    im,d=blank(); x=960
    d.rounded_rectangle((x-300,300,x+300,980),96,fill=255); d.rounded_rectangle((x-214,262,x+214,340),20,fill=255)
    d.rounded_rectangle((x-250,112,x+250,240),26,fill=255)
    d.rounded_rectangle((x-256,470,x+256,800),18,fill=0); return im
def pack(im,n):
    # an even spread: random start, then every bee moves to the middle of its own patch
    ys,xs=np.nonzero(np.array(im)>128); P=np.c_[xs,ys].astype(float); q=P[rng.choice(len(P),n,False)]
    for _ in range(38):
        k=cKDTree(q).query(P)[1]; c=np.bincount(k,minlength=n)
        q=np.c_[np.bincount(k,P[:,0],n)/np.maximum(c,1),np.bincount(k,P[:,1],n)/np.maximum(c,1)]
    return q,len(P)
def go(a,b):
    r,c=lsa(((a[:,None]-b[None])**2).sum(-1)); return b[c]
sw=np.c_[rng.uniform(-620,W+620,N),rng.uniform(-460,H+460,N)]
A,na=pack(word('3,199',560,470),N-1); wb=word('3,200',560,470); wc=np.array(word('3,',560,470)); cut=int(np.nonzero(wc.max(0)>128)[0].max())+3
keep=A[A[:,0]<cut]; wr=wb.copy(); wr.paste(0,(0,0,cut,H)); R,_=pack(wr,N-len(keep)); B=np.r_[keep,R]  # the 3 and the comma stay
nb=int((np.array(wb)>128).sum()); C,nc=pack(bars(),N); D,nd=pack(jar(),N)
A=np.r_[go(sw[:-1],A),[[1700,560]]]          # the last bee is late
m=A[:,0]>=cut; B2=A.copy(); B2[m]=go(A[m],R); C2=go(B2,C); D2=go(C2,D)
print([round((n/N)**.5,1) for n in (na,nb,nc,nd)])
json.dump({k:np.round(v,1).tolist() for k,v in dict(sw=sw,A=A,B=B2,C=C2,D=D2).items()},open(sys.argv[2],'w'))
