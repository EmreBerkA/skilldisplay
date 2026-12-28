# film.py -- <kit folder> <sketch.png> <hdri> <plank diff> <plank nor> <out> <first> <last> [samples] [scale%] : the giraffe's house, on Blueprint's kit (bkit.py)
import sys,math,random,json,os
A=sys.argv[sys.argv.index('--')+1:]; sys.path.insert(0,A[0])
import bpy,bmesh; from mathutils import Vector,Matrix,Euler
import bkit as K
SK,HD,PD,PN,OUT,F0,F1=A[1],A[2],A[3],A[4],A[5],int(A[6]),int(A[7]); SM=int(A[8]) if len(A)>8 else 24; PC=int(A[9]) if len(A)>9 else 100
class Q(dict): pass
sc=bpy.context.scene
try: sc=K.setup({},samples=SM)
except Exception as e:                      # no graphics card here: same settings, on the processor
    for o in list(bpy.data.objects): bpy.data.objects.remove(o,do_unlink=True)
    K.ROOT=sc.collection; random.seed(7)
sc.render.engine='CYCLES'; cy=sc.cycles; cy.device='CPU'; cy.samples=SM; cy.use_adaptive_sampling=True; cy.adaptive_threshold=.05; cy.use_denoising=True; cy.denoiser='OPENIMAGEDENOISE'; cy.max_bounces=5; cy.diffuse_bounces=2; cy.glossy_bounces=2; cy.transparent_max_bounces=6; cy.caustics_reflective=cy.caustics_refractive=False
sc.render.use_persistent_data=True; sc.render.resolution_x,sc.render.resolution_y,sc.render.resolution_percentage=1920,1080,PC; sc.view_settings.view_transform='Khronos PBR Neutral'; sc.view_settings.look='None'; sc.render.image_settings.file_format='PNG'
ss=lambda x,a,b:(lambda t:t*t*(3-2*t))(max(0,min(1,(x-a)/(b-a)))); rnd=random.Random(5)
WAVES=[]; C0=(0,-2,0)
def wave(m,clay=(.82,.8,.76)):
    """white clay outside the wave, the real material inside"""
    N,L=m.node_tree.nodes,m.node_tree.links; out=next(n for n in N if n.type=='OUTPUT_MATERIAL'); real=out.inputs['Surface'].links[0].from_socket
    g=N.new('ShaderNodeNewGeometry'); d=N.new('ShaderNodeVectorMath'); d.operation='DISTANCE'; d.inputs[1].default_value=C0; L.new(g.outputs['Position'],d.inputs[0])
    r=N.new('ShaderNodeValue'); WAVES.append(r); mr=N.new('ShaderNodeMapRange'); mr.interpolation_type='SMOOTHSTEP'; sub=N.new('ShaderNodeMath'); sub.operation='SUBTRACT'; L.new(r.outputs[0],sub.inputs[0]); L.new(d.outputs['Value'],sub.inputs[1]); L.new(sub.outputs[0],mr.inputs['Value']); mr.inputs['From Min'].default_value=0; mr.inputs['From Max'].default_value=1.2
    if isinstance(clay,tuple): b=N.new('ShaderNodeBsdfPrincipled'); b.inputs['Base Color'].default_value=(*clay,1); b.inputs['Roughness'].default_value=.6; c=b.outputs[0]
    else: c=clay(N,L)
    mx=N.new('ShaderNodeMixShader'); L.new(mr.outputs[0],mx.inputs[0]); L.new(c,mx.inputs[1]); L.new(real,mx.inputs[2]); L.new(mx.outputs[0],out.inputs['Surface']); return m
def planks(name,tint,size=1.6,rough=.6,rot=0):
    m,N,L,b=K.new_mat(name); tc=N.new('ShaderNodeTexCoord'); oi=N.new('ShaderNodeObjectInfo'); mp=N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(1/size,)*3; mp.inputs['Rotation'].default_value=(0,0,rot)
    va=N.new('ShaderNodeVectorMath'); va.operation='ADD'; L.new(tc.outputs['Object'],va.inputs[0]); rv=N.new('ShaderNodeVectorMath'); rv.operation='SCALE'; rv.inputs['Scale'].default_value=9; cb=N.new('ShaderNodeCombineXYZ'); [L.new(oi.outputs['Random'],cb.inputs[k]) for k in range(3)]; L.new(cb.outputs[0],rv.inputs[0]); L.new(rv.outputs[0],va.inputs[1]); L.new(va.outputs[0],mp.inputs[0])
    t=N.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(PD,check_existing=True); t.projection='BOX'; t.projection_blend=.2; L.new(mp.outputs[0],t.inputs[0]); hs=N.new('ShaderNodeHueSaturation'); hs.inputs['Saturation'].default_value=.55; L.new(t.outputs[0],hs.inputs['Color']); v=N.new('ShaderNodeMath'); v.operation='MULTIPLY_ADD'; v.inputs[1].default_value=.5; v.inputs[2].default_value=1.35; L.new(oi.outputs['Random'],v.inputs[0]); L.new(v.outputs[0],hs.inputs['Value'])
    mx=K.mix_rgb(N,L,1.0,hs.outputs[0],(*tint,1) if len(tint)==3 else tint,'MULTIPLY'); L.new(mx,b.inputs['Base Color']); b.inputs['Roughness'].default_value=rough
    n=N.new('ShaderNodeTexImage'); n.image=bpy.data.images.load(PN,check_existing=True); n.image.colorspace_settings.name='Non-Color'; n.projection='BOX'; n.projection_blend=.2; L.new(mp.outputs[0],n.inputs[0]); nm=N.new('ShaderNodeNormalMap'); nm.inputs['Strength'].default_value=.6; L.new(n.outputs[0],nm.inputs['Color']); L.new(nm.outputs[0],b.inputs['Normal']); return m
LARCH=wave(planks('larch',(1.0,.72,.42))); PINE=wave(planks('pine',(1,.88,.68))); BLUE=wave(planks('door',(.10,.42,.50),rough=.45)); STONE=wave(K.principled('stone',(.32,.3,.27),.85)); WHITE=wave(K.principled('trim',(.86,.84,.78),.45)); IRON=wave(K.principled('iron',(.03,.03,.035),.4,.6)); YEL=wave(K.principled('smalldoor',(.95,.55,.05),.4)); DARK=K.principled('inside',(.012,.01,.009),.9); RED=wave(K.principled('box',(.75,.05,.03),.35))
def tiles():
    m,N,L,b=K.new_mat('tiles'); oi=N.new('ShaderNodeObjectInfo'); r=N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color=(.36,.075,.035,1); r.color_ramp.elements[1].color=(.62,.17,.07,1); L.new(oi.outputs['Random'],r.inputs[0]); L.new(r.outputs[0],b.inputs['Base Color']); b.inputs['Roughness'].default_value=.7; return m
TILE=wave(tiles())
P=[]                                        # (object, first frame, landing place, landing rotation)
def add(o,f,lift=None): P.append([o,f,o.location.copy(),o.rotation_euler.copy(),lift if lift is not None else rnd.uniform(2.5,5.5),(rnd.uniform(-1.4,1.4),rnd.uniform(-1.4,1.4)),(rnd.uniform(-.5,.5),rnd.uniform(-.5,.5),rnd.uniform(-.7,.7))]); return o
at=lambda k,n,a,b:a+(b-a)*k/max(1,n-1)
X,Y,EV,RG=2.5,2.0,7.4,9.4; roof=lambda x:RG-(RG-EV)*abs(x)/X
xs=[(-2.3+i*.92) for i in range(6)]; st=[(x,y) for y in (-1.8,1.8) for x in xs]+[(x,y) for x in (-2.3,2.3) for y in (-.6,.6)]
for i,(x,y) in enumerate(st): add(K.box('footing',x-.22,x+.22,y-.22,y+.22,0,.2,STONE,.03,1),at(i,len(st),40,54))
for i in range(20): add(K.box('floor',-X+.02+i*.25,-X+.24+i*.25,-Y,Y,.2,.26,PINE,.006,1),at(i,20,50,64))
fr=[]
for x in [-2.42,-1.65,-.95,.95,1.65,2.42]: fr+=[(x,-1.92),(x,1.92)]
for y in (-1.2,-.4,.4,1.2): fr+=[(-2.42,y),(2.42,y)]
for i,(x,y) in enumerate(fr): add(K.box('post',x-.06,x+.06,y-.06,y+.06,.26,EV,PINE,.006,1),at(i,len(fr),60,82),rnd.uniform(3,5))
for i,z in enumerate((2.6,5.0,7.34)):
    for s in (-1,1):
        for a,b in ([(-X,X)] if s>0 else [(-X,-.95),(.95,X)]): add(K.box('plate',a,b,s*1.92-.07,s*1.92+.07,z-.07,z+.07,PINE,.006,1),78+i*3)
        add(K.box('plate',s*2.42-.07,s*2.42+.07,-Y,Y,z-.07,z+.07,PINE,.006,1),79+i*3)
for i in range(8):
    y=-1.9+i*3.8/7
    for s in (-1,1): add(K.beam('rafter',(0,y,RG-.12),(s*(X+.02),y,EV-.12),.09,.16,PINE),88+i*1.6+(s>0))
add(K.box('ridge',-.05,.05,-Y,Y,RG-.22,RG-.04,PINE,.006,1),86)
# cladding, board by board, cut round the openings and along the gable
D=(-.85,.85,.0,5.75); WN=(-.78,.78,6.35,8.12); SW=(-.55,.55,2.3,6.2); H=.21; r=0; n=int((RG-.2)/H)
def cut(a,b,z,o): return [(a,b)] if not(o[2]-.02<z+H/2<o[3]+.02) else [(a,o[0]),(o[1],b)]
for r in range(n):
    z=.2+r*H; zc=z+H/2; hw=X+.05 if z+H<=EV else max(0,X*(RG-z-H)/(RG-EV)); t=94+r/n*42
    if hw>.12:
        for s in (-1,1):
            for a,b in (cut(-hw,hw,z,D if z<6 else WN) if s<0 else [(-hw,hw)]):
                if b-a>.06: add(K.box('clad',a,b,s*2.03-.02,s*2.03+.02,z,z+H-.012,LARCH,.005,1),t+rnd.uniform(0,4))
    if z+H<=EV+.05:
        for s in (-1,1):
            for a,b in (cut(-Y,Y,z,SW) if s>0 else [(-Y,Y)]): add(K.box('clad',s*2.53-.02,s*2.53+.02,a,b,z,z+H-.012,LARCH,.005,1),t+rnd.uniform(0,4))
# roof tiles
sl=math.hypot(X,RG-EV); ang=math.atan2(RG-EV,X); rows,cols=13,15
for s in (-1,1):
    add(K.beam('deck',(0,0,RG-.02),(s*(X+.3),0,roof(X+.3)-.02),2*Y+.5,.03,PINE),112)
    for i in range(rows):
        d=(i+.5)/rows*(sl+.38)
        for j in range(cols): x=s*d*math.cos(ang); y=-Y-.25+(j+.5+(i%2)*.0)*(2*Y+.5)/cols; add(K.obox('tile',(x,y,RG+.055-d*math.sin(ang)),(.29,(2*Y+.5)/cols-.012,.032),(0,s*(ang-.07),0),TILE,.008,1),at((rows-1-i)*cols+j,rows*cols,120,152)+rnd.uniform(0,3))
for j in range(9): add(K.box('cap',-.13,.13,-Y-.25+j*.5,-Y+.24+j*.5,RG+.04,RG+.13,TILE,.03,1),153+j*.5)
# trims, windows, the door and the door in the door
def frame(a,b,z0,z1,y,f,ax='y'):
    for p in ((a-.1,a,z0,z1+.1),(b,b+.1,z0,z1+.1),(a,b,z1,z1+.1),(a-.16,b+.16,z0-.08,z0)):
        add(K.box('trim',p[0],p[1],y-.06,y+.05,p[2],p[3],WHITE,.008,1) if ax=='y' else K.box('trim',y-.05,y+.06,p[0],p[1],p[2],p[3],WHITE,.008,1),f)
frame(*WN,-2.06,140); frame(D[0],D[1],.2,D[3],-2.06,142); frame(*SW,2.56,141,'x')
gl=wave(K.principled('pane',(.05,.09,.11),.05,0)); add(K.box('glass',2.5,2.52,SW[0],SW[1],SW[2],SW[3],gl,0),146)
for z in (3.6,4.9): add(K.box('bar',2.53,2.58,SW[0],SW[1],z-.03,z+.03,WHITE,.005,1),148)
add(K.box('bar',2.53,2.58,-.03,.03,SW[2],SW[3],WHITE,.005,1),149)
for i in range(6):
    a=D[0]+i*1.7/6
    add(K.box('door',a+.004,a+1.7/6-.004,-2.05,-1.99,.22 if not 1<=i<=4 else 2.42,D[3],BLUE,.008,1),146+i*1.2)
for z in (2.42,3.6,5.3): add(K.box('brace',D[0]+.05,D[1]-.05,-2.1,-2.05,z,z+.16,BLUE,.008,1),154)
add(K.box('knobplate',.52,.68,-2.12,-2.1,4.3,4.75,IRON,.01,1),157); add(K.sphere('knob',.6,-2.19,4.52,.085,IRON),158)
add(K.box('small',-.5,.5,-2.06,-2.0,.24,2.34,YEL,.01,1),156); frame(-.5,.5,.24,2.3,-2.09,157); add(K.sphere('knob2',.36,-2.11,1.2,.045,IRON),160); add(K.box('step',-.95,.95,-2.75,-2.06,0,.2,STONE,.03,1),150)
# chimney and the letterbox, at his height
add(K.box('chimney',.95,1.5,.4,1.0,7.9,9.9,STONE,.03,1),150); add(K.box('cap',.86,1.59,.31,1.09,9.9,10.02,WHITE,.02,1),153)
LX,LY=-7.95,.8; add(K.cyl('pole',3.75+LX,-3.1+LY,.055,0,5.0,PINE),154,6); add(K.box('letterbox',3.45+LX,4.05+LX,-3.35+LY,-2.85+LY,5.0,5.42,RED,.05,3),158); add(K.box('slot',3.57+LX,3.93+LX,-3.362+LY,-3.35+LY,5.24,5.28,DARK,0),158); add(K.box('flag',4.05+LX,4.08+LX,-3.2+LY,-3.1+LY,5.2,5.62,WHITE,.004,1),160)
BACK=K.box('dark',-1.5,1.5,1.2,1.25,.3,7.7,DARK,0); P.append([BACK,136,BACK.location.copy(),BACK.rotation_euler.copy(),0,(0,0),(0,0,0)]); NP=len([p for p in P if p[0].data.materials[0]!=DARK])
# ---- Gerald
def hide():
    m,N,L,b=K.new_mat('hide'); tc=N.new('ShaderNodeTexCoord'); no=N.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value=5; vv=K.mix_rgb(N,L,.07,tc.outputs['Object'],no.outputs['Color']); v=N.new('ShaderNodeTexVoronoi'); v.feature='DISTANCE_TO_EDGE'; v.inputs['Scale'].default_value=4.6; L.new(vv,v.inputs['Vector']); r=N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.05; r.color_ramp.elements[1].position=.085; r.color_ramp.elements[0].color=(.86,.66,.38,1); r.color_ramp.elements[1].color=(.36,.13,.035,1); L.new(v.outputs['Distance'],r.inputs[0]); L.new(r.outputs[0],b.inputs['Base Color']); b.inputs['Roughness'].default_value=.75; return m
HIDE=hide(); FACE=K.principled('face',(.72,.47,.22),.7); MUZ=K.principled('muzzle',(.62,.45,.3),.65); BLK=K.principled('blk',(.012,.008,.006),.12); HOOF=K.principled('dark',(.07,.035,.02),.6); LID=K.principled('lid',(.5,.28,.11),.7); EARI=K.principled('eari',(.75,.45,.36),.7)
G=bpy.data.objects.new('gerald',None); sc.collection.objects.link(G); HB=bpy.data.objects.new('head',None); sc.collection.objects.link(HB); HB.parent=G
def loft(name,pts,rad,mat,par,seg=40,n=60,flat=1):
    bm=bmesh.new(); rings=[]; f=lambda A,t:(lambda x,i:(lambda k,u:.5*(2*k[1]+(k[2]-k[0])*u+(2*k[0]-5*k[1]+4*k[2]-k[3])*u*u+(3*k[1]-k[0]-3*k[2]+k[3])*u**3))([A[max(0,min(len(A)-1,i+q))] for q in (-1,0,1,2)],x-i))(t*(len(A)-1),min(len(A)-2,int(t*(len(A)-1))))
    V=[Vector(p) for p in pts]
    for i in range(n+1):
        t=i/n; p=f(V,t); d=(f(V,min(1,t+.01))-f(V,max(0,t-.01))).normalized(); a=Vector((1,0,0)); a=(a-d*a.dot(d)).normalized(); b=d.cross(a); r=max(.002,f(rad,t)); rings.append([bm.verts.new(p+(a*math.cos(q/seg*6.28318)*flat+b*math.sin(q/seg*6.28318))*r) for q in range(seg)])
    for A_,B_ in zip(rings,rings[1:]):
        for q in range(seg): bm.faces.new((A_[q],A_[(q+1)%seg],B_[(q+1)%seg],B_[q]))
    bm.faces.new(rings[0][::-1]); bm.faces.new(rings[-1]); bm.normal_update(); me=bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); me.materials.append(mat); o=bpy.data.objects.new(name,me); sc.collection.objects.link(o); o.parent=par
    for p in me.polygons: p.use_smooth=True
    return o
loft('neck',[(0,1.0,5.6),(0,-.6,6.55),(0,-1.9,7.15),(0,-2.7,7.75),(0,-3.05,8.45),(0,-3.12,8.95)],[.5,.46,.4,.33,.27,.24],HIDE,G)
loft('mane',[(0,-.6,6.98),(0,-1.75,7.57),(0,-2.4,8.03),(0,-2.76,8.55),(0,-2.86,9.05)],[.05,.075,.075,.075,.04],HOOF,G,16,40,.5)
HB.location=(0,-3.12,9.0)                    # the head looks towards -y, its origin where the neck ends
loft('skull',[(0,.26,.02),(0,.12,.1),(0,-.15,.1),(0,-.45,-.02),(0,-.8,-.2),(0,-1.02,-.3),(0,-1.12,-.34)],[.03,.24,.29,.235,.165,.16,.03],FACE,HB,40,60,.92)
loft('muzzle',[(0,-.74,-.18),(0,-.9,-.25),(0,-1.06,-.32),(0,-1.17,-.37)],[.1,.178,.178,.03],MUZ,HB,40,40,1.12)
def ball(name,p,r,mat,sc_=(1,1,1),par=HB): o=K.sphere(name,0,0,0,r,mat); K.PARTS.pop(); o.parent=par; o.location=p; o.scale=sc_; return o
LIDS=[]
for s in (-1,1):
    ball('eye',(s*.2,-.33,.12),.1,BLK,(.8,1,1)); ball('spark',(s*.262,-.395,.17),.017,K.principled('w',(1,1,1),.3)); l=ball('lid',(s*.197,-.325,.132),.109,LID,(.76,1.02,1.0)); LIDS.append(l)
    loft('horn',[(s*.1,.0,.3),(s*.115,.03,.48),(s*.12,.05,.62)],[.055,.045,.05],FACE,HB,20,20); ball('knob',(s*.12,.05,.655),.075,HOOF)
    loft('ear',[(s*.2,.1,.2),(s*.36,.14,.27),(s*.54,.15,.3),(s*.68,.15,.28)],[.04,.1,.085,.01],FACE,HB,24,30,.45); loft('earin',[(s*.24,.075,.215),(s*.38,.085,.27),(s*.52,.095,.295),(s*.62,.11,.285)],[.015,.055,.045,.01],EARI,HB,20,20,.5)
    ball('nostril',(s*.075,-1.15,-.27),.026,BLK,(1.2,.8,.7))
loft('smile',[(-.17,-.95,-.4),(-.1,-1.12,-.445),(0,-1.18,-.45),(.1,-1.12,-.445),(.17,-.95,-.4)],[.006,.011,.012,.011,.006],HOOF,HB,10,30)
# ---- ground: the sketch, then grass
me=bpy.data.meshes.new('ground'); R_=300; me.from_pydata([(-R_,-R_,0),(R_,-R_,0),(R_,R_,0),(-R_,R_,0)],[],[(0,1,2,3)]); gr=bpy.data.objects.new('ground',me); sc.collection.objects.link(gr)
m,N,L,b=K.new_mat('ground'); no=N.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value=.35; no.inputs['Detail'].default_value=8; g=N.new('ShaderNodeNewGeometry'); L.new(g.outputs['Position'],no.inputs['Vector']); r=N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color=(.10,.105,.03,1); r.color_ramp.elements[1].color=(.21,.18,.065,1); r.color_ramp.elements[0].position=.35; r.color_ramp.elements[1].position=.65; L.new(no.outputs['Fac'],r.inputs[0]); L.new(r.outputs[0],b.inputs['Base Color']); b.inputs['Roughness'].default_value=1
def paper(N,L):
    b=N.new('ShaderNodeBsdfPrincipled'); b.inputs['Roughness'].default_value=.8; g=N.new('ShaderNodeNewGeometry'); mp=N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(1/16,1/9.6,1); mp.inputs['Location'].default_value=(.5,.5,0); L.new(g.outputs['Position'],mp.inputs[0]); t=N.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(SK); t.extension='CLIP'; L.new(mp.outputs[0],t.inputs[0]); L.new(K.mix_rgb(N,L,t.outputs['Alpha'],(.80,.77,.70,1),t.outputs[0]),b.inputs['Base Color']); return b.outputs[0]
wave(m,paper); me.materials.append(m)
GR=[]
def blade(k):
    bm=bmesh.new(); q=random.Random(k)
    for i in range(46):
        a=q.uniform(0,6.28); rr=q.uniform(0,.2); x,y=math.cos(a)*rr,math.sin(a)*rr; h=q.uniform(.16,.5); w=.007; dx,dy=q.gauss(0,.12),q.gauss(0,.12); c=q.uniform(0,3.14); ux,uy=math.cos(c)*w,math.sin(c)*w; v=[bm.verts.new(p) for p in ((x-ux,y-uy,0),(x+ux,y+uy,0),(x+dx*.45+ux*.7,y+dy*.45+uy*.7,h*.6),(x+dx*.45-ux*.7,y+dy*.45-uy*.7,h*.6),(x+dx,y+dy,h))]; bm.faces.new(v[:4]); bm.faces.new((v[3],v[2],v[4]))
    me=bpy.data.meshes.new('grass%d'%k); bm.to_mesh(me); bm.free(); me.materials.append(GM); return me
GM,N,L,b=K.new_mat('grass'); oi=N.new('ShaderNodeObjectInfo'); r=N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color=(.12,.15,.03,1); r.color_ramp.elements[1].color=(.5,.36,.13,1); L.new(oi.outputs['Random'],r.inputs[0]); L.new(r.outputs[0],b.inputs['Base Color']); b.inputs['Roughness'].default_value=.8
MS=[blade(k) for k in range(5)]
for i in range(6500):
    d=2.2+23*math.sqrt(rnd.random())**1.35; a=rnd.uniform(0,6.283); x,y=d*math.cos(a),d*math.sin(a)-1
    if (abs(x)<2.75 and abs(y)<2.3) or (abs(x)<1.1 and -7<y<0) or y>16: continue
    o=bpy.data.objects.new('g',MS[i%5]); sc.collection.objects.link(o); o.location=(x,y,0); o.rotation_euler=(0,0,rnd.uniform(0,6.28)); GR.append((o,math.dist((x,y),(0,-2)),rnd.uniform(.6,1.25)*(.55 if d<4 else 1)))
for i in range(5200):                        # and out to the hills, bigger and sparser
    a=math.radians(rnd.uniform(82,160)); d=30+150*rnd.random()**1.8; x,y=11+math.cos(a)*d,-17+math.sin(a)*d
    if y<13 and math.hypot(x,y+1)<22: continue
    o=bpy.data.objects.new('g',MS[i%5]); sc.collection.objects.link(o); o.location=(x,y,0); o.rotation_euler=(0,0,rnd.uniform(0,6.28)); GR.append((o,math.dist((x,y),(0,-2)),rnd.uniform(1.1,1.7)*(1+d/60)))
# ---- light: a white room, then the morning
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; N,L=w.node_tree.nodes,w.node_tree.links; bg=N['Background']; tc=N.new('ShaderNodeTexCoord'); mp=N.new('ShaderNodeMapping'); HROT=2.35; mp.inputs['Rotation'].default_value=(0,0,HROT); L.new(tc.outputs['Generated'],mp.inputs[0]); e=N.new('ShaderNodeTexEnvironment'); e.image=bpy.data.images.load(HD); L.new(mp.outputs[0],e.inputs[0]); bg2=N.new('ShaderNodeBackground'); L.new(e.outputs[0],bg2.inputs[0]); bg.inputs[0].default_value=(.93,.92,.9,1); bg.inputs[1].default_value=.75; WM=N.new('ShaderNodeMixShader'); L.new(bg.outputs[0],WM.inputs[1]); L.new(bg2.outputs[0],WM.inputs[2]); L.new(WM.outputs[0],N['World Output'].inputs[0])
sun=bpy.data.lights.new('sun','SUN'); sun.angle=.03; so=bpy.data.objects.new('sun',sun); sc.collection.objects.link(so); so.rotation_euler=(math.radians(52),0,math.radians(38))
cam=bpy.data.cameras.new('c'); cam.clip_end=2000; co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); sc.camera=co
def frame_(f):
    for o,f0,l,ro,lift,xy,dr in P:
        t=(f-f0)/15; o.hide_render=t<=0; e=1-(1-min(1,max(0,t)))**3; k=1-e; o.location=l+Vector((xy[0]*k,xy[1]*k,lift*k)); o.rotation_euler=(ro.x+dr[0]*k,ro.y+dr[1]*k,ro.z+dr[2]*k)
    W=34*ss(f,168,214)**1.6*(1 if f<214 else 1); W=W if f<214 else 400
    for r in WAVES: r.outputs[0].default_value=W-1.2*(W<1e-6)
    for o,d,s in GR: k=max(0,min(1,(W-d)/2.4)); o.hide_render=k<=0; o.scale=(s,s,s*k*(1.25-.25*k)+1e-4)
    q=ss(f,176,206); WM.inputs[0].default_value=q; bg2.inputs[1].default_value=.95; sun.energy=2.2+1.3*q; sun.color=(1,.95-.13*q,.88-.3*q)
    u=ss(f,34,158); az=-math.pi/2+(math.radians(33)+math.radians(5)*(f/366))*u; el=math.pi/2-.0001-(math.pi/2-math.radians(5.5))*u; z=ss(f,270,322); T=Vector((.0,0,0)).lerp(Vector((.6,-1.2,5.25)),ss(f,34,150)).lerp(Vector((.75,-2.4,8.15)),z); d=24+1.6*u-1.2*ss(f,205,270)-13.6*z
    co.location=T+Vector((math.cos(az)*math.cos(el)*d,math.sin(az)*math.cos(el)*d,math.sin(el)*d)); fw=(T-co.location).normalized(); up=Vector((0,1,0)).lerp(Vector((0,0,1)),ss(f,34,120)); rt=fw.cross(up).normalized(); up=rt.cross(fw); co.rotation_euler=Matrix((rt,up,-fw)).transposed().to_euler(); cam.lens=54-13.5*u
    g=1-(1-ss(f,222,258))**1.5; bob=.05*math.sin((f-222)/9)*math.exp(-max(0,f-250)/22) if f>222 else 0; G.location=(0,3.4*(1-g),-2.3*(1-g)+bob); hid=f<218
    for o in [c for c in list(G.children)+list(HB.children)]: o.hide_render=hid
    lk=ss(f,262,284); HB.rotation_euler=(.16*(1-lk)-.05*lk+.05*math.sin(f/14)*lk,.10*lk*math.sin(f/17),math.radians(21)*lk)
    bl=max([max(0,1-abs(f-c)/3.2) for c in (292,300,338)])
    for l in LIDS: l.rotation_euler=(-1.35+1.35*bl,0,0); l.hide_render=hid or bl<.12
os.makedirs(OUT,exist_ok=True); print('parts:',NP)
json.dump([p[1]+15 for p in P if p[0].data.materials[0]!=DARK],open(OUT+'/landings.json','w'))
for f in range(F0,F1,int(A[10]) if len(A)>10 else 1):
    fn='%s/f%04d.png'%(OUT,f)
    if os.path.exists(fn): continue
    frame_(f); sc.render.filepath=fn; bpy.ops.render.render(write_still=True)
