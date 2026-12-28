# count.py <frames> <landings.json> <font.ttf> <out>: writes the number of landed parts on the frames, in the sketch's own hand
import sys,json,os,shutil,skia
A,J,F,O=sys.argv[1:5];os.makedirs(O,exist_ok=True);L=sorted(json.load(open(J)));ft=skia.Font(skia.Typeface.MakeFromFile(F),132);fs=skia.Font(skia.Typeface.MakeFromFile(F),78)
for f in range(366):
    p='%s/f%04d.png'%(A,max(33,f));o='%s/f%04d.png'%(O,f);a=min(1,max(0,(f-44)/8))*min(1,max(0,(206-f)/14))
    if a<=0: shutil.copy(p,o);continue
    im=skia.Image.open(p);s=skia.Surface(1920,1080);c=s.getCanvas();c.drawImage(im,0,0);n=str(sum(l<=f for l in L));q=skia.Paint(Color=skia.Color(28,52,140,int(255*a)),AntiAlias=True)
    c.drawString(n,104,968,ft,q);c.drawString('parts',104+ft.measureText(n)+26,968,fs,q);s.makeImageSnapshot().save(o,skia.kPNG)
