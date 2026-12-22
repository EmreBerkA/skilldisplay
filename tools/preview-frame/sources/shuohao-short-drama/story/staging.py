import json
d=json.load(open('work/staging-seed.json'))
I=lambda n,a,box,plan,on=False:{"name":n,"alt":a,"box":box,"plan":plan,"on":on}
d['locations'][0].update(readFrom="picture",items=[
 I("北墙雨窗","north rain window",[0.43,0.178,0.596,0.382],[0.30,0.0,0.62,0.02]),
 I("北墙条案","north wall console table",[0.326,0.345,0.409,0.441],[0.054,0.006,0.226,0.049]),
 I("窗边空椅子","empty armchair by the window",[0.472,0.324,0.523,0.49],[0.408,0.081,0.493,0.181],True),
 I("雕花屏风","carved lattice screen",[0.667,0.32,0.757,0.571],[0.81,0.006,0.85,0.33]),
 I("窗前茶桌","tea table by the window",[0.462,0.452,0.517,0.54],[0.408,0.21,0.492,0.315]),
 I("西侧茶桌","west tea table",[0.259,0.464,0.342,0.557],[0.098,0.297,0.182,0.403]),
 I("茶罐架","tea jar shelf",[0.844,0.423,0.983,0.529],[0.966,0.288,0.998,0.488]),
 I("客座圈椅","guest armchair",[0.44,0.381,0.512,0.604],[0.408,0.344,0.493,0.444],True),
 I("柜台","counter",[0.759,0.577,1.0,1.0],[0.794,0.525,0.866,0.875]),
 I("茶柜","tea cabinet",[0.892,0.249,1.0,1.0],[0.94,0.534,0.997,0.866]),
 I("大门","front door",[0.0,0.298,0.131,0.797],[0.0,0.575,0.012,0.75]),
 I("门边茶桌","table by the door",[0.0,0.731,0.243,0.991],[0.138,0.735,0.222,0.84])])
s=d['scenes'][0]
P={"C01":dict(present=True,item="窗边空椅子",side="east",along=0.5,posture="stand",facing="west"),
   "C02":dict(present=False,item=None,side=None,along=None,posture=None,facing=None),
   "C04":dict(present=True,item="柜台",side="east",along=0.36,posture="stand",facing="west")}
for p in s['places']: p.update(P[p['id']])
s.update(extras=0,extrasWhere=None,why="打烊前只剩两人：沈青禾在窗边擦父亲的空椅子，阿满在柜台后收拾；陆鸣第一拍才推门进来，开场不在。剧本没有别的客人，其余座位空着。")
json.dump(d,open('out/第七盏茶-staging.json','w'),ensure_ascii=False,indent=1)
