# quick contact image from light-group EXRs: python3 look.py dir shot out.png w0..w7
import sys,os,glob; os.environ['OPENCV_IO_ENABLE_OPENEXR']='1'
import cv2,numpy as np
d,s,o=sys.argv[1:4]; w=[float(x) for x in sys.argv[4].split(',')]
t=0
for g,k in zip(['env','l0','l1','l2','l3','l4','l5','low'],w): t=t+k*cv2.imread(glob.glob(f'{d}/{s}_{g}_*.exr')[0],-1)[...,:3]
a,b,c,dd,e=2.51,.03,2.43,.59,.14; x=t; y=np.clip((x*(a*x+b))/(x*(c*x+dd)+e),0,1)**(1/2.2)
cv2.imwrite(o,(y*255).astype('uint8'))
