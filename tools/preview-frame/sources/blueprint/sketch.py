# sketch.py <font.ttf> <out.png>: the ballpoint sketch the film starts from. 200 px per metre, 16 x 9.6 m, the plan in the middle.
import sys,math,random,skia
random.seed(4);W,H,PX=3200,1920,200
s=skia.Surface(W,H);c=s.getCanvas();c.clear(skia.Color(247,243,232))
for i in range(5200):c.drawCircle(random.random()*W,random.random()*H,random.random()*1.6,skia.Paint(Color=skia.Color(120,100,70,14),AntiAlias=True))
for y in range(120,H,120):c.drawLine(0,y,W,y,skia.Paint(Color=skia.Color(120,150,190,60),StrokeWidth=3))
def pen(p,w=7,a=235):
    for k in range(2):
        q=skia.Path();n=0
        for (x0,y0),(x1,y1) in zip(p,p[1:]):
            m=max(2,int(math.hypot(x1-x0,y1-y0)/60))
            for i in range(m+1):
                t=i/m;X=x0+(x1-x0)*t+random.gauss(0,1.7);Y=y0+(y1-y0)*t+random.gauss(0,1.7)
                q.lineTo(X,Y) if n else q.moveTo(X,Y);n=1
        c.drawPath(q,skia.Paint(Color=skia.Color(28,52,140,a if k==0 else 90),StrokeWidth=w,Style=skia.Paint.kStroke_Style,StrokeCap=skia.Paint.kRound_Cap,StrokeJoin=skia.Paint.kRound_Join,AntiAlias=True))
P=lambda x,y:(W/2+x*PX,H/2-y*PX)
def rect(x0,y0,x1,y1,w=7):pen([P(x0-.05,y0),P(x1+.04,y0)],w);pen([P(x1,y0-.05),P(x1,y1+.04)],w);pen([P(x1+.05,y1),P(x0-.04,y1)],w);pen([P(x0,y1+.05),P(x0,y0-.04)],w)
F=lambda z:skia.Font(skia.Typeface.MakeFromFile(sys.argv[1]),z)
def text(t,x,y,z=120,r=0):
    c.save();X,Y=P(x,y);c.translate(X,Y);c.rotate(r);c.drawString(t,0,0,F(z),skia.Paint(Color=skia.Color(28,52,140),AntiAlias=True));c.restore()
rect(-2.5,-2,2.5,2,11);rect(-2.35,-1.85,2.35,1.85,5)
pen([P(-.85,-2.2),P(-.85,-1.75)],9);pen([P(.85,-2.2),P(.85,-1.75)],9);pen([P(-.85+1.7*math.cos(a/10),-2-1.7*math.sin(a/10)) for a in range(0,16)],5);pen([P(-.85,-2),P(-.85,-3.7)],7)
for i in range(7):pen([P(-1.9+i*.6,1.85),P(-2.3+i*.6,1.2)],3,120)
text('bedroom, all of it',-1.75,.05,128,-2)
pen([P(-2.5,2.5),P(2.5,2.5)],4);pen([P(-2.35,2.6),P(-2.5,2.5),P(-2.35,2.4)],4);pen([P(2.35,2.6),P(2.5,2.5),P(2.35,2.4)],4);text('5 m',-.35,2.64,120)
# the front view, small, on the right
def E(p,w=6):pen([P(4.05+x*.42,-3.2+z*.63) for x,z in p],w)
E([(0,0),(5,0),(5,7.4),(2.5,9.4),(0,7.4),(0,0)],8);E([(1.65,.1),(1.65,5.8),(3.35,5.8),(3.35,.1)]);E([(2.1,.1),(2.1,2.1),(2.9,2.1),(2.9,.1)],4)
E([(1.75,6.6),(1.75,8.1),(3.25,8.1),(3.25,6.6),(1.75,6.6)]);E([(2.25,6.6),(2.2,7.5),(2.1,8.0)],6);E([(2.85,6.6),(2.8,7.6),(2.75,8.35)],6)
E([(2.1,8.0),(1.75,7.85),(1.15,8.0),(1.0,8.3),(1.2,8.55),(1.9,8.75),(2.4,8.95),(2.75,8.75),(2.75,8.35)],6)
for x in (2.1,2.45):E([(x,8.9),(x-.05,9.3)],6);E([(x-.12,9.3),(x+.02,9.3),(x+.02,9.4),(x-.12,9.4),(x-.12,9.3)],6)
E([(2.75,8.75),(3.3,8.95),(2.85,8.55)],6);E([(1.95,8.5),(2.05,8.5)],9)
for x,z in ((2.45,7.0),(2.6,7.5),(2.35,7.75)):E([(x-.12,z),(x+.1,z+.12),(x+.12,z-.1),(x-.12,z)],4)
E([(6.6,0),(6.6,5)],5);E([(6.25,5),(6.95,5),(6.95,5.6),(6.25,5.6),(6.25,5)],5)
text('door 5.7 m',5.35,-3.75,110);text('letterbox',6.36,1.0,84,-4);text('(his height!)',6.3,.64,76,-4)
text('A house for Gerald.',-7.55,3.05,230,-3);text('He is a giraffe.',-7.5,2.2,150,-3)
s.makeImageSnapshot().save(sys.argv[2],skia.kPNG)
