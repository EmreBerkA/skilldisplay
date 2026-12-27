import json
SZ={"wide":"全景","medium":"中景","close":"特写","extreme-close":"大特写"}
MAN="a gaunt man in a faded grey robe"; WOMAN="a young proprietress in a dark qipao"; BOY="a teenage teahouse boy"
SPK={"C04":"the teenage boy with a bright, thin voice (S1)","C02":"the gaunt man with a low, husky voice (S2)","C01":"the young woman with a clear, low alto (S3)"}
script=json.load(open('out/第七盏茶-script.json'))['episodes'][0]['scenes'][0]['flow']
def line(n): return script[n-1]
def d(n):
    b=line(n); return f"<d>[Chinese] {b['line']}</d>"
def cut(beats,sec,size,cam,chars,frame,shot,en,lens,pos,comp,eye,focus,stab="stable",props=None,sfx=None):
    c={"beats":beats,"seconds":sec,"size":size,"camera":cam,"characters":chars,"props":props or [],"frame":SZ[size]+"，"+frame,
       "shot":shot,"lens":lens,"cameraPosition":pos,"composition":comp,"eyeline":eye,"focus":focus,"stability":stab,"_en":en}
    if sfx: c["sfx"]=sfx
    return c
def seg(sid,cuts,blocking,sound_zh,sound_en,music_zh=None,music_en=None):
    starts=[];t=0
    for c in cuts: starts.append(t); t+=c['seconds']
    if len(cuts)>1:
        align="How the reference pictures align with the target video — "+"; ".join(f"Picture {i+1} (from Shot {i+1}) aligns with the {s:.2f}-second mark of the target video" for i,s in enumerate(starts))+"."
    else:
        align="For the target video, at 0.00 seconds into the target video, <Picture 1> (from [Shot 1]) is fully referenced."
    rows=[]
    for i,c in enumerate(cuts):
        if i==0: rows.append(f"[Shot 1] {c['_en']}")
        else:
            s=starts[i]; rows.append(f"[Shot {i+1}] At 00:{int(s):02d}.{int(round((s-int(s))*1000)):03d}, the camera cuts to <Picture {i+1}>: {c['_en']}")
    h3=align+"\n\nintegrated_multimodal_description:\n"+"\n".join(rows)+f"\n\noverall_soundscape: {sound_en}\n\nnon_diegetic_music: {music_en or 'N/A'}"
    for c in cuts: c.pop('_en')
    s={"id":sid,"sceneIndex":1,"cuts":cuts,"h3Prompt":h3,"blocking":blocking,"soundscape":sound_zh}
    if music_zh: s["music"]=music_zh
    return s
OPEN="沈青禾站在窗边空椅子东侧中段，面朝西；阿满站在柜台东侧中段，面朝西；其余座位空着，没有其他人。"
segs=[
seg("E01-01",[
 cut([1,1],3,"wide","Tracking Shot",["C02"],"雨夜，听雨楼的木门被推开，陆鸣撑着油纸伞从冷蓝的雨幕里跨进门槛，身后是湿亮的石板长街",
   "跟拍，一名穿旧灰长衫的瘦削男子撑着油纸伞快步穿过雨中长街，伸手推开茶楼的木门跨进门槛",
   f"<Picture 1> holds the wooden door of the teahouse as {MAN}, a worn oiled-paper umbrella over his head, hurries out of the cold blue rain and pushes the door open; a tracking shot follows him across the threshold.",
   "35mm 广角，中景深","男子 + 平视侧面，从门内看出去","框架构图","前方的大堂","锁定男子与伞","slight-shake",sfx="门轴吱呀一声，雨声灌进来"),
 cut([2,2],3,"wide","Static Shot",["C01"],"宫灯下的听雨楼大堂，沈青禾站在窗边空椅子东侧拿布擦拭椅背，闻声回头，雕花雨窗透进冷蓝的光",
   "固定镜头，宫灯下空荡的茶楼大堂，一名穿深色旗袍的年轻老板娘正在窗边擦拭一张空椅子，听见门响回过头",
   f"In the lantern-lit hall, {WOMAN} wipes the back of an empty armchair beside a tall rain-streaked lattice window and turns her head toward the sound of the door; the camera holds a static shot.",
   "22mm 广角，深景深","全场 + 平视正面，由南向北","三分法","门口方向","锁定年轻老板娘与空椅子"),
 cut([3,3],2,"medium","Static Shot",["C04"],"柜台后阿满拎着抹布探出头，身后茶柜的抽屉贴着褪色红纸",
   "固定镜头，一名少年伙计拎着抹布从柜台后探出头，冲门口喊了一声",
   f"Behind the counter, {BOY} leans out with a rag in his hand; static shot as {SPK['C04']} calls toward the door: {d(3)}",
   "50mm 标准，中浅景深","少年伙计 + 平视正面","三分法","门口的男子","锁定少年伙计上半身"),
 cut([4,4],3,"medium","Push In",["C02"],"陆鸣收起油纸伞，在窗前茶桌南侧的客座圈椅坐下，正对那张空椅子，伞尖的雨水滴在地板上",
   "缓推，瘦削男子收起油纸伞，在空椅子对面的圈椅上坐下，伞尖的雨水一滴滴落在地板上",
   "The man folds his umbrella and sits down in the armchair facing the empty one across the low tea table, rainwater dripping from the umbrella tip onto the floorboards; a slow push in toward him.",
   "50mm 标准，中浅景深","男子 + 平视正侧面","三分法","对面的空椅子","锁定男子上半身",sfx="伞尖滴水")],
 OPEN+"陆鸣开场不在，第一镜从西侧大门进来，最后一镜坐进客座圈椅。",
 "门外大雨哗哗作响，门轴吱呀，湿伞收拢的窸窣声，伞尖滴水打在木地板上",
 "Heavy rain roars outside, the door hinge creaks, a wet umbrella rustles shut and drips onto the floorboards.",
 "低沉的大提琴长音，缓慢，夹着一下古琴拨弦","A single low cello drone, very slow, with one plucked guqin note."),
seg("E01-02",[
 cut([5,5],2,"close","Static Shot",["C02"],"陆鸣坐在客座圈椅上低着头，湿发贴在额前，开口点茶",
   "固定镜头，瘦削男子低着头，湿发贴着额头，头也不抬地开口",
   f"Close on the seated man, wet hair stuck to his forehead; static shot as {SPK['C02']} says without looking up: {d(5)}",
   "85mm 长焦，浅景深","男子 + 平视正面","中心构图","桌面","锁定男子面部"),
 cut([6,6],2,"medium","Static Shot",["C04"],"阿满站在柜台后愣住，转头看向东家",
   "固定镜头，少年伙计愣在柜台后，转头看向老板娘",
   f"The teenage boy freezes behind the counter and turns to look at the proprietress; static shot as {SPK['C04']} asks: {d(6)}",
   "50mm 标准，中浅景深","少年伙计 + 平视正面","三分法","老板娘","锁定少年伙计上半身"),
 cut([7,7],2,"medium","Static Shot",["C01"],"沈青禾站在空椅子旁，停下手里的布，朝柜台方向点头",
   "固定镜头，年轻老板娘停下手里的布，朝柜台点了点头",
   "The young woman stops wiping, the cloth still in her hand, and gives the boy a small nod; static shot.",
   "50mm 标准，中浅景深","年轻老板娘 + 平视正侧面","三分法","柜台","锁定年轻老板娘上半身"),
 cut([8,8],3,"close","Tilt Down",["C04"],"阿满在窗前茶桌上把七只白瓷茶盏摆成一排，提壶依次斟满，热气在宫灯下升起",
   "下摇，少年伙计把七只白瓷小盏在矮桌上摆成一排，提壶依次斟满，热气在灯下升起",
   "The boy sets seven small white porcelain cups in a row on the low table and fills them one by one from a teapot, steam rising under the lantern; a slow tilt down follows the pour.",
   "65mm 中长焦，浅景深","茶桌 + 俯视 30°","对角线","茶盏","锁定斟茶的壶嘴与茶盏",sfx="茶水注入瓷盏的细响"),
 cut([9,10],4,"medium","Static Shot",["C01","C04"],"窗前茶桌边，阿满凑到沈青禾耳边低声嘀咕，沈青禾眼睛盯着那排茶盏",
   "固定镜头，少年伙计凑到老板娘耳边压低声音嘀咕，老板娘眼睛不离那排茶盏，淡淡回了一句",
   f"By the table the boy leans toward the woman's ear; static shot as {SPK['C04']} mutters: {d(9)} {SPK['C01']} answers flatly, eyes still on the cups: {d(10)}",
   "50mm 标准，中浅景深","双人 + 平视正面","三分法","那排茶盏","锁定两人面部")],
 "开场在窗前茶桌边：陆鸣坐在桌南的客座圈椅上，面朝北；沈青禾站在桌北空椅子东侧，阿满在柜台后，随后提壶走到桌边。",
 "雨声隔着窗变闷，茶壶注水的细响，瓷盏轻碰桌面",
 "Rain muffled behind the window, the thin sound of tea poured into porcelain, cups touching the wooden table.",
 "大提琴长音延续，加一点极轻的木鱼节拍","The cello drone continues with a very soft woodblock pulse."),
seg("E01-03",[
 cut([11,11],3,"close","Static Shot",["C02"],"陆鸣端起第一盏一饮而尽，把空盏翻扣在桌上",
   "固定镜头，瘦削男子端起第一盏一饮而尽，把空盏翻扣在矮桌上",
   "The man lifts the first cup, drains it in one swallow and turns the empty cup upside down on the table; static shot.",
   "65mm 中长焦，浅景深","男子 + 平视侧面","三分法","手中茶盏","锁定手与茶盏",sfx="瓷盏扣在木桌上的一声轻响"),
 cut([12,12],3,"extreme-close","Truck Right",["C02"],"窗前茶桌上翻扣的茶盏一只接一只排开，第六只落下",
   "横移，矮桌上翻扣的茶盏一只接一只排开，镜头跟着落到第六只，男子的手停住",
   "A truck right glides along the row as the overturned cups line up one after another until the sixth comes down and his hand stops.",
   "100mm 微距，极浅景深","茶盏 + 平视贴桌面","对角线","第六只茶盏","锁定翻扣的茶盏"),
 cut([13,13],3,"close","Push In",["C02"],"陆鸣把第七盏茶推到窗边空椅子前，从袖中摸出一枚铜钱压在桌角，雨窗冷光映在盏沿",
   "缓推，男子把第七盏茶推到空椅子前，又从袖中摸出一枚方孔铜钱，压在桌角",
   "He slides the seventh, still-full cup across to the empty armchair, then takes a square-holed copper coin from his sleeve and presses it onto the corner of the table; a slow push in toward the cup, cold window light on its rim.",
   "40mm 标准，浅景深","茶桌 + 低机位正侧面","对角线","第七盏茶","锁定第七盏茶与铜钱",props=["P04"]),
 cut([14,14],3,"medium","Static Shot",["C01"],"沈青禾走近一步，站在空椅子旁看着陆鸣",
   "固定镜头，年轻老板娘走近一步，站在空椅子旁看着男子，语气平静",
   f"The young woman steps closer and stands beside the empty chair; static shot as {SPK['C01']} says calmly: {d(14)}",
   "50mm 标准，中浅景深","年轻老板娘 + 平视正面","三分法","男子","锁定年轻老板娘面部"),
 cut([15,15],2,"close","Static Shot",["C02"],"陆鸣看着那张空椅子，不看她",
   "固定镜头，男子只看着那张空椅子，不看她",
   f"Close on the man, eyes on the empty chair, not on her; static shot as {SPK['C02']} answers: {d(15)}",
   "85mm 长焦，浅景深","男子 + 平视正侧面","三分法","空椅子","锁定男子面部")],
 "开场在窗前茶桌边：陆鸣坐在桌南客座圈椅上，面朝北；沈青禾站在桌北空椅子东侧，面朝南；阿满已退回柜台。",
 "雨声，瓷盏一只只扣在木桌上的轻响，铜钱落桌的一声脆响",
 "Rain, the soft knock of porcelain cups turned over on wood one by one, then the small bright click of a copper coin set down.",
 "大提琴停住，只剩雨声","The cello stops; only the rain remains."),
seg("E01-04",[
 cut([16,16],2,"close","Static Shot",["C01"],"沈青禾站在空椅子旁，声音一紧",
   "固定镜头，年轻老板娘声音一紧",
   f"Close on the young woman; static shot as {SPK['C01']} says, her voice tightening: {d(16)}",
   "85mm 长焦，浅景深","年轻老板娘 + 平视正面","中心构图","男子","锁定年轻老板娘面部"),
 cut([17,17],2,"close","Static Shot",["C02"],"陆鸣终于抬眼看了她一下",
   "固定镜头，男子终于抬眼看了她一下",
   f"The man finally lifts his eyes to her; static shot as {SPK['C02']} says: {d(17)}",
   "85mm 长焦，浅景深","男子 + 平视正面","中心构图","年轻老板娘","锁定男子面部"),
 cut([18,18],3,"extreme-close","Push In",["C01"],"沈青禾看着桌角的铜钱，手里的布慢慢攥紧，指节发白",
   "缓推，老板娘手里的布慢慢攥紧，指节发白，桌角压着一枚铜钱",
   "A slow push in on her hand slowly tightening around the cloth, knuckles whitening, the copper coin on the table corner beyond.",
   "100mm 微距，极浅景深","手 + 平视侧面","中心构图","铜钱","锁定攥布的手",props=["P04"]),
 cut([19,19],3,"wide","Static Shot",["C02"],"陆鸣起身撑开油纸伞，推开大门走进雨里",
   "固定镜头，男子起身撑开油纸伞，推开木门走进雨里",
   "The man rises, opens the oiled-paper umbrella and pushes the door open into the rain; the camera holds a static shot.",
   "32mm 广角，中景深","大门 + 平视侧面","框架构图","门外长街","锁定男子与伞",sfx="门开，雨声变大")],
 "开场在窗前茶桌边：陆鸣坐在桌南客座圈椅上，面朝北；沈青禾站在桌北空椅子东侧，面朝南。",
 "雨声，布料攥紧的摩擦声，椅子挪动，门被推开时雨声猛地变大",
 "Rain, the rub of cloth being gripped, a chair scraping back, the rain suddenly loud as the door swings open.",
 "古琴一声低音拨弦","One low plucked guqin note."),
seg("E01-05",[
 cut([20,21],4,"medium","Static Shot",["C01","C02"],"大门口，沈青禾扶着门框，陆鸣背对她站在雨里",
   "固定镜头，年轻老板娘追到门口扶着门框，男子背对着她站在雨里，没有停步",
   f"At the doorway the woman holds the frame while the man stands in the rain with his back to her; static shot as {SPK['C01']} calls: {d(20)} {SPK['C02']} answers without turning: {d(21)}",
   "50mm 标准，中景深","双人 + 平视侧面，从门内看出去","框架构图","男子的背影","锁定门框边的年轻老板娘"),
 cut([22,22],2,"wide","Pull Out",["C02"],"长街雨幕，陆鸣的油纸伞影越走越远，消失在街尽头",
   "拉，雨幕中的长街，油纸伞的影子越走越远，消失在街尽头",
   "A pull out on the rain-swept street as the umbrella grows smaller and disappears at the far end.",
   "35mm 广角，深景深","长街 + 平视正面","中心构图","街尽头","锁定远去的伞"),
 cut([23,23],2,"medium","Static Shot",["C04"],"阿满在窗前茶桌边收拾茶盏，嘀咕",
   "固定镜头，少年伙计收拾着桌上的茶盏，小声嘀咕",
   f"The boy gathers the cups from the table; static shot as {SPK['C04']} mutters: {d(23)}",
   "50mm 标准，中浅景深","少年伙计 + 平视正面","三分法","茶盏","锁定少年伙计上半身"),
 cut([24,25],3,"medium","Push In",["C01"],"沈青禾走回窗前茶桌边，低头盯着铜钱压着的位置",
   "缓推，年轻老板娘走回桌边，低头盯着铜钱压着的位置",
   "The young woman walks back to the table and looks down at the spot where the coin lies; a slow push in as she says in an off-screen voiceover, very softly, while her lips remain completely closed: "+d(25),
   "50mm 标准，浅景深","年轻老板娘 + 俯视 20°","三分法","铜钱","锁定年轻老板娘面部",props=["P04"]),
 cut([26,26],3,"extreme-close","Static Shot",[],"第七盏茶的水面，一道车灯从雨窗外扫过，水面轻轻一晃",
   "固定镜头，第七盏茶的水面，一道车灯的光从雨窗外扫过，水面轻轻一晃",
   "Extreme close on the surface of the seventh cup; static shot as a passing headlight sweeps across the rain window and the tea trembles once.",
   "100mm 微距，极浅景深","茶盏 + 平视贴桌面","中心构图","茶面","锁定茶面",props=["P04"])],
 "开场在大门口：沈青禾扶着门框站在门内，面朝西；陆鸣在门外雨里，背对她；阿满在窗前茶桌边。",
 "大雨，远去的脚步声，茶盏碰撞，远处汽车驶过的引擎声",
 "Heavy rain, footsteps fading away, cups clinking together, the hiss of a distant car passing on the wet street.",
 "大提琴长音回来，渐弱","The cello drone returns and fades out."),
]
sb={"source":"第七盏茶","aspectRatio":"16:9","lang":"zh","episodes":[{"ep":1,"segments":segs}]}
json.dump(sb,open('out/第七盏茶-storyboard.json','w'),ensure_ascii=False,indent=1)
print(sum(c['seconds'] for s in segs for c in s['cuts']), sum(len(s['cuts']) for s in segs))
