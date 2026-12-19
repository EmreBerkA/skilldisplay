import sys,wave,numpy as np
w=wave.open(sys.argv[1]);sr=w.getframerate();x=np.frombuffer(w.readframes(w.getnframes()),dtype=np.int16).astype(float)/32768
off=float(sys.argv[2]) if len(sys.argv)>2 else 0
hop=int(sr*0.05)
for i in range(0,len(x)-hop,hop):
    db=20*np.log10(np.sqrt(np.mean(x[i:i+hop]**2))+1e-9)
    t=i/sr+off
    print(f"{int(t//60)}:{t%60:05.2f} {db:6.1f} "+"#"*max(0,int((db+60)/1.5)))
