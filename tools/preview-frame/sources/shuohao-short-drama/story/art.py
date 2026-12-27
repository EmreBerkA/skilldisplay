import json
A="Weathered, lived-in materials: chipped paint, water stains, patina on metal, worn wood grain, dust in corners and light shafts; fabric and paper props show creases and age; nothing looks factory-new. Atmospheric depth with haze or volumetric light where the space allows"
B="Well-kept, actively maintained materials: sound lacquer with an even sheen, swept stone and timber, polished metal fittings, tight joinery, no peeling paint and no water staining; wear confined to the traffic a space like this really takes — thresholds, handrails, the stone directly inside a doorway. Atmospheric depth with haze or volumetric light where the space allows"
NEG="people, person, figure, silhouette, crowd, hands, face, warped perspective, melted geometry, text, watermark, signature, modern objects, neon"
NEGP="people, person, figure, hands, fingers, holding hand, warped perspective, melted geometry, text, watermark, busy background, shadow clutter"
def ssheet(master, details):
    return ("Environment design sheet on ONE 16:9 landscape canvas, divided by thin hairline rules into an L-shaped layout. MASTER VIEW in the upper left, about 72% of the width and 70% of the height: "+master+" RIGHT COLUMN two detail panels and BOTTOM ROW three detail panels, each a cropped close-up of the same space: "+details+" THE SPACE MUST BE IDENTICAL ACROSS ALL PANELS; nothing invented that is not present in the master view. Absolutely no people anywhere. ")
def psheet(scale, master, others):
    return ("Prop design sheet on ONE 16:9 landscape canvas, pure white background in every panel, thin hairline rules in an L-shaped layout, "+scale+". MASTER VIEW upper left, about 72% of the width: "+master+" BOTTOM ROW and RIGHT COLUMN: "+others+" No people and no hands anywhere. ")
S01m="the ground floor of a two-storey 1930s southern Chinese teahouse at night, empty scene, no people: dark lacquered rosewood tea tables with carved aprons, armchairs with curved crest rails, a tall carved lattice screen dividing the room, a hanging hexagonal wooden lantern chandelier with red silk panels glowing amber, an empty armchair beside a tall lattice window streaming with rain, a long counter with a tall tea cabinet behind it, worn dark plank floor reflecting lamplight."
art={"source":"第七盏茶","dynasty":"民国","lang":"zh",
"scenes":[
 {"id":"S01","name":"听雨楼大堂","primary":True,
  "summary":"设计意图：一间被雨困住的老茶楼。暖的是灯，冷的是窗外的雨，人坐在两种光之间。窗边那张空椅子是全剧的心脏，任何机位都要让它被看见。",
  "anchors":[{"name":"窗边空椅子","desc":"靠雕花高窗的一张红木圈椅，椅面磨得发亮，没人坐；第七盏茶总推到它面前"},{"name":"六角宫灯","desc":"大堂正中垂下的六角木框宫灯，红绢灯片，暖黄光，是大堂唯一的主光"},{"name":"雕花屏风","desc":"把大堂与后院隔开的四扇镂空木屏风，回纹格心，光从格子里漏出来"},{"name":"雨窗","desc":"高大的木格窗，玻璃上挂满雨水，窗外是冷蓝的雨夜街灯"},{"name":"茶柜与柜台","desc":"柜台后一面顶到梁的老茶柜，抽屉上贴着褪色的茶名红纸"}],
  "lighting":[{"state":"雨夜打烊前","prompt":"night, heavy rain outside, a single hexagonal lantern with red silk panels as the warm amber key light from above, cold blue-green streetlight spilling through the rain-streaked lattice window, deep shadows in the corners, light haze in the air"},
              {"state":"雨停清晨","prompt":"early morning just after rain, soft pale grey-blue daylight through the lattice window, the lantern unlit, wet sheen on the floor near the door, calm still air"}],
  "image":{"prompt":S01m+" "+A,"negativePrompt":NEG,
   "sheet":ssheet(S01m+" Night, heavy rain, warm amber lantern key light, cold blue-green window light.","the empty armchair by the rain window with its polished seat; the hexagonal lantern with red silk panels; the lattice screen with fret-pattern openings; the rain-streaked window glass; the tea cabinet drawers with faded red paper labels.")+A,
   "tags":["1930s china","teahouse interior","rosewood","lantern light","rain night","amber and blue-green"]},
  "usage":{"episodes":[1,3,4,5,6],"beats":["悬念钩","暗线浮出","反转","危机","打脸"]}},
 {"id":"S02","name":"后院账房","primary":True,
  "summary":"设计意图：父亲留下的小账房，三年没人动过。一盏油灯，一张书案，雨声隔着纸窗变闷——这里是女主独自面对真相的地方。",
  "anchors":[{"name":"油灯","desc":"书案上一盏玻璃罩煤油灯，灯罩熏黑了一圈"},{"name":"父亲的书案","desc":"一张旧红木书案，桌面有茶碗压出的圆印"},{"name":"账册架","desc":"墙边木架上整排蓝布面账册，按年份码放"},{"name":"纸格窗","desc":"糊着旧窗纸的格子窗，雨影在纸上流动"}],
  "lighting":[{"state":"雨夜油灯","prompt":"night, rain heard outside a paper lattice window, a single kerosene lamp on the desk as the only warm light, deep brown shadows, soft moving rain shadows on the window paper"}],
  "image":{"prompt":"a small back-room ledger office of a 1930s southern Chinese teahouse at night, empty scene, no people: an old rosewood desk with ring stains, a glass-chimney kerosene lamp, shelves of blue cloth-bound ledgers by year, a paper lattice window with rain shadows. "+A,"negativePrompt":NEG,
   "sheet":ssheet("a small back-room ledger office of a 1930s southern Chinese teahouse at night, an old rosewood desk, a glass-chimney kerosene lamp, shelves of blue cloth-bound ledgers, a paper lattice window. Night, single warm lamp.","the smoke-darkened lamp chimney; ring stains on the desk top; the row of blue cloth ledger spines; rain shadows on the window paper; the desk drawer pull.")+A,
   "tags":["1930s china","ledger office","kerosene lamp","rosewood","rain night"]},
  "usage":{"episodes":[2,3],"beats":["线索揭破","暗线浮出"]}},
 {"id":"S03","name":"雨夜码头","primary":False,"variantOf":"S01","changes":"复用听雨楼门外的雨街：换成码头栈板前景、系缆木桩与远处船灯，保留同一场冷蓝夜雨",
  "summary":"设计意图：只在回忆里出现的码头。看不清人，只看得见雨、灯和黑水，父亲在这里消失。",
  "anchors":[{"name":"湿栈板","desc":"被雨打得发亮的木栈板，缝里积着水"},{"name":"系缆木桩","desc":"缠着旧麻绳的黑木桩"},{"name":"远处船灯","desc":"河面上一盏摇晃的昏黄船灯"}],
  "lighting":[{"state":"回忆夜雨","prompt":"night, heavy rain on black river water, one distant swaying yellow boat lamp, cold blue ambient light, rain streaks catching the light, thick haze over the water"}],
  "image":{"prompt":"a wooden river dock of a 1930s southern Chinese town on a rainy night, empty scene, no people: wet plank decking, a black mooring post wrapped in old rope, black water, one distant yellow boat lamp in haze. "+A,"negativePrompt":NEG,
   "sheet":ssheet("a wooden river dock on a rainy night, wet planks, a mooring post with rope, black water, a distant boat lamp. Built from the teahouse street reference; keep the structure, materials and wear identical to the reference image.","rain pooling between planks; rope wound on the mooring post; the distant boat lamp in haze; rain rings on black water; the plank edge.")+A,
   "tags":["1930s china","river dock","rain night","cold blue","haze"]},
  "usage":{"episodes":[5],"beats":["危机"]}}
],
"props":[
 {"id":"P01","name":"缺口旧茶盏","scale":"手持级","summary":"戏剧功能：父亲用了二十年的茶盏。第四集女主把它当第七盏摆出，怪客一眼认出，大反转由它触发。",
  "anchors":[{"name":"盏沿缺口","desc":"盏沿一处米粒大的缺口，缺口边缘磨圆发黄"},{"name":"青白釉","desc":"微泛青的白釉，开细片"},{"name":"茶渍圈","desc":"盏内壁一圈洗不掉的褐色茶渍"}],
  "states":[{"state":"空盏","prompt":"the empty cup upright, handheld scale, chip on the rim facing camera"},{"state":"倒扣","prompt":"the cup turned upside down on a wooden tabletop, handheld scale"}],
  "relatedScenes":["S01"],"carriedBy":["沈青禾"],
  "image":{"prompt":"a small old Chinese porcelain teacup with a bluish-white crackle glaze, a rice-grain-sized chip on the rim worn smooth, a brown tea stain ring inside, handheld scale, pure white background, no people, no hands. "+A,"negativePrompt":NEGP,
   "sheet":psheet("handheld scale","the cup three-quarter view, chip visible.","the cup upside down; a top view showing the tea stain ring; a side orthographic view; a close-up of the chip.")+A,"tags":["1930s china","porcelain","crackle glaze","teacup"]},
  "usage":{"episodes":[4,6],"beats":["反转"]}},
 {"id":"P02","name":"父亲的账本","scale":"桌面级","summary":"戏剧功能：最后一页写着七盏未付，画着盏底一个赵字，把怪客、父亲之死与赵掌柜连成一线。夹层里藏着茶票。",
  "anchors":[{"name":"蓝布封面","desc":"褪色蓝布面，线装，书角磨白"},{"name":"最后一页","desc":"歪斜的毛笔字与一只小茶盏的速写"},{"name":"夹层","desc":"封底内衬开了一道口，可塞进一张纸"}],
  "states":[{"state":"合上","prompt":"the ledger closed on a desk, tabletop scale"},{"state":"翻到最后一页","prompt":"the ledger open at the last page with slanted brush writing and a small sketch of a teacup, tabletop scale"}],
  "relatedScenes":["S02"],"carriedBy":["沈青禾"],
  "image":{"prompt":"an old thread-bound Chinese account ledger with a faded blue cloth cover and worn white corners, tabletop scale, pure white background, no people, no hands. "+A,"negativePrompt":NEGP,
   "sheet":psheet("tabletop scale","the closed ledger three-quarter view.","the ledger open at the last page; the slit in the back cover lining; a side orthographic view of the thread binding.")+A,"tags":["1930s china","ledger","blue cloth","thread binding"]},
  "usage":{"episodes":[2,3],"beats":["线索揭破"]}},
 {"id":"P03","name":"赵家茶票","scale":"手持级","summary":"戏剧功能：印着茶栈戳记的发黄茶票，写的是船期与数目，是私运烟土的证据；结尾压在第七盏下当众揭穿赵掌柜。",
  "anchors":[{"name":"红色戳记","desc":"票面右下一方褪色的红印"},{"name":"船期数字","desc":"一列手写的日期与数目"},{"name":"折痕","desc":"对折两次留下的十字折痕"}],
  "states":[{"state":"折起","prompt":"the ticket folded twice, handheld scale"},{"state":"压在茶盏下","prompt":"the ticket flat on a dark wooden tabletop with a small teacup resting on one corner, handheld scale"}],
  "relatedScenes":["S01","S02"],"carriedBy":["沈青禾","阿满"],
  "image":{"prompt":"a yellowed 1930s Chinese paper tea receipt with a faded red seal stamp, a column of handwritten dates and numbers, cross-shaped fold creases, handheld scale, pure white background, no people, no hands. "+A,"negativePrompt":NEGP,
   "sheet":psheet("handheld scale","the receipt flat, three-quarter view.","the receipt folded; a close-up of the red seal; a back view.")+A,"tags":["1930s china","paper","red seal","receipt"]},
  "usage":{"episodes":[3,5,6],"beats":["暗线浮出","打脸"]}},
 {"id":"P04","name":"铜钱","scale":"手持级","summary":"戏剧功能：怪客每晚压在同一处的方孔铜钱，指向父亲当年放账本的位置。",
  "anchors":[{"name":"方孔","desc":"正中方孔，孔边磨亮"},{"name":"绿锈","desc":"边缘一圈薄绿锈"},{"name":"磨平的字","desc":"钱文磨得几乎看不清"}],
  "states":[{"state":"压在桌上","prompt":"one square-holed copper coin lying flat on a dark wooden table, handheld scale"}],
  "relatedScenes":["S01"],"carriedBy":["陆鸣"],
  "image":{"prompt":"one old Chinese square-holed copper coin, worn smooth inscription, thin green patina at the rim, handheld scale, pure white background, no people, no hands. "+A,"negativePrompt":NEGP,
   "sheet":psheet("handheld scale","the coin three-quarter view.","front and back orthographic views; a close-up of the patina; the coin edge.")+A,"tags":["1930s china","copper coin","patina"]},
  "usage":{"episodes":[1],"beats":["悬念钩"]}}
]}
json.dump(art,open('out/第七盏茶-art.json','w'),ensure_ascii=False,indent=1)
