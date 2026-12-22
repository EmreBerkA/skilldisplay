import json
NEG="plastic or waxy skin, over-smoothed airbrushed complexion, poreless doll face, perfectly symmetrical face, dead flat eyes without specular highlight, helmet-like hair with no loose strands, flat untextured fabric, stiff mannequin posing, extra fingers, malformed hands, text, watermark, signature, busy or patterned background"
def sheet(body, face, details, palette):
    return ("Single character model sheet on ONE 16:9 landscape canvas (widescreen, width to height exactly 16:9). The canvas is divided into three zones by thin hairline rules. "
    "LEFT ZONE — a vertical column occupying about 34% of the canvas width, separated by a thin vertical rule: one bust portrait, head and shoulders, front-facing, centred, both shoulders fully visible, ending in a clean straight cut just below the chest, the face rendered in full detail: "+face+" Soft directional key light from the upper left in the left zone only. "
    "RIGHT-TOP ZONE — three FULL-BODY views of the SAME character side by side, front view, left side profile and back view, on one shared ground line. PROPORTIONS ARE CRITICAL: all three figures share exactly the same height, head-to-body ratio and costume details, correct anatomy, feet planted on the ground line, clear margin above the head and below the feet; no stretching or squashing to fit. The figure is "+body+" Faces on the full-body views match the bust portrait exactly. Flat even lighting in the right zones. "
    "RIGHT-BOTTOM ZONE — a detail strip beneath the three views: four to five small isolated close-up studies: "+details+" If they do not fit in one row, continue in a narrow column down the right edge — the detail studies give way, not the figures. Plain pure white background (#FFFFFF) throughout. "+palette)
P="1930s Republican-era southern Chinese river town, rainy night teahouse, warm lantern amber against cold rain blue-green."
cards=[
{"id":"C01","name":"沈青禾","aliases":[],"importance":"protagonist",
 "oneLiner":"守着亡父茶楼的年轻老板娘，每个雨夜替父亲擦一遍那张空椅子。",
 "persona":{"gender":"女","ageRange":"二十五岁上下（推断）","identity":"听雨楼老板娘，茶楼的当家人",
  "appearance":"（推断）身形清瘦挺直，乌发在脑后挽成低髻，插一支素银簪。穿深黛青色素面旗袍，外罩一件藏青短开衫，袖口挽起方便沏茶。手指细长，指腹有常年烫茶留下的薄茧。","personality":["沉静","细心","隐忍","有主意"],
  "temperament":"话少，说话前先看人。擦椅子、摆茶盏的动作一丝不乱，情绪全压在手上。","motivation":"守住父亲的茶楼，弄清父亲死的那一夜到底发生了什么。","arc":"从每晚替父亲擦空椅子的守丧人，到亲手摆下第七盏茶、坐上那张椅子的主人",
  "relationships":[{"name":"陆鸣","relation":"每逢雨夜来点七盏茶的怪客，后来是父亲救下的人"},{"name":"赵掌柜","relation":"想收走茶楼的茶栈掌柜，害死父亲的人"},{"name":"阿满","relation":"茶楼伙计"}],
  "evidence":["她都要把父亲常坐的那张靠窗的空椅子擦一遍","这一次，沈青禾亲自摆盏。"]},
 "image":{"prompt":"A slender Chinese woman of about twenty-five in 1930s southern China, upright and composed, the proprietor of a small riverside teahouse. She wears a plain deep teal-black qipao with a high mandarin collar and cloth knot buttons, under a short navy knitted cardigan with the sleeves pushed up for pouring tea. Oval face with a calm, watchful expression, straight dark brows, steady dark eyes, lips held closed; black hair in a low chignon at the nape held with one plain silver hairpin, a few loose strands at the temples. Natural skin with visible pores and slight unevenness, faint fatigue under the eyes; slender fingers with light calluses. Matte silk-cotton with a soft sheen at the collar, the cardigan's knit readable. Three-quarter view, waist-up, plain neutral background, soft directional key light from the upper left.",
  "promptLocal":"一九三〇年代中国南方小城，约二十五岁的女子，清瘦挺直，河边小茶楼的当家人。穿深黛青色素面旗袍，高立领、布盘扣，外罩藏青短针织开衫，袖子挽起便于沏茶。鹅蛋脸，神情沉静而警觉，眉直色深，眼神稳，双唇轻闭；乌发在颈后挽低髻，插一支素银簪，鬓边几缕碎发。皮肤自然，可见毛孔与轻微不匀，眼下略有倦色；手指细长带薄茧。四分之三视角，半身，纯中性背景，左上方柔和主光。",
  "negativePrompt":NEG,"tags":["character sheet","1930s china","teahouse","teal-black and amber palette","directional key light"],
  "sheet":sheet("a slender Chinese woman of about twenty-five in 1930s southern China, upright, in a plain deep teal-black qipao with a high mandarin collar and cloth knot buttons and a short navy knitted cardigan with pushed-up sleeves, black cloth shoes.","oval face, calm watchful expression, straight dark brows, steady dark eyes, black hair in a low chignon with one plain silver hairpin, natural skin with visible pores.","the plain silver hairpin in the chignon; the cloth knot buttons at the collar; a slender hand holding a small white porcelain teacup; the pushed-up knitted cuff; black cloth shoes.",P)},
 "voice":{"timbre":"清亮偏低的年轻女声，气息稳","pitch":"中","pace":"偏慢，句尾收得很干净","accent":"南方小城官话，略带吴语软音","emotion":"克制、平静，底下压着一股劲","referenceHint":"像一个把话都想好了才开口的人",
  "prompt":"Woman in her mid-twenties, clear low-mid alto, steady breath, measured slow pace, clean phrase endings. Mandarin with a soft southern accent. Restrained and calm, with quiet resolve underneath."}},
{"id":"C02","name":"陆鸣","aliases":["怪客"],"importance":"protagonist",
 "oneLiner":"雨夜推门的灰长衫怪客，只点七盏茶，第七盏敬给一张空椅子。",
 "persona":{"gender":"男","ageRange":"三十岁上下（推断）","identity":"前报馆记者，三年前被追杀的人",
  "appearance":"穿一件洗旧的灰长衫，打一把旧油纸伞，伞檐压得很低。（推断）身形瘦长，面颊微陷，下巴有没刮净的胡茬，眼神沉，坐姿笔直。","personality":["沉默","执拗","愧疚","警觉"],
  "temperament":"几乎不说话，说话也只有一句。动作有一种仪式感，喝一盏翻扣一盏，分毫不差。","motivation":"还沈伯年一条命，找回能扳倒赵家茶栈的证据。","arc":"从不开口的赎罪者到交出真相的证人，第七盏茶从欠债变成还债",
  "relationships":[{"name":"沈青禾","relation":"恩人的女儿"},{"name":"赵掌柜","relation":"三年前追杀他的人背后的主使"}],
  "evidence":["他穿一件洗旧的灰长衫，伞檐压得很低","“七盏茶，是你父亲救我的暗号。”陆鸣说"]},
 "image":{"prompt":"A lean Chinese man of about thirty in 1930s southern China, a former newspaper reporter, sitting very upright. He wears a long faded grey cotton changshan robe, washed many times, with a high collar and side fastening, the hem darkened by rain, and carries a worn oiled-paper umbrella. Gaunt face with slightly hollow cheeks, unshaven stubble along the jaw, heavy-lidded dark eyes with a guarded look, short black hair damp from rain. Skin with visible pores and a tired pallor. Cotton with a soft weave, thinned at the cuffs. Three-quarter view, waist-up, plain neutral background, soft directional key light from the upper left.",
  "promptLocal":"一九三〇年代中国南方，约三十岁的瘦长男子，前报馆记者，坐得笔直。穿一件洗得发白的灰色棉布长衫，高领、右衽侧襟，下摆被雨打湿发深，拿一把旧油纸伞。面颊微陷，下颌有没刮净的胡茬，眼睑沉，眼神戒备，短黑发被雨打湿。皮肤可见毛孔，带倦色。四分之三视角，半身，纯中性背景，左上方柔和主光。",
  "negativePrompt":NEG,"tags":["character sheet","1930s china","grey changshan","rain","cold blue palette"],
  "sheet":sheet("a lean Chinese man of about thirty in 1930s southern China in a long faded grey cotton changshan robe with a high collar and side fastening, the hem darkened by rain, black cloth shoes, holding a closed worn oiled-paper umbrella.","gaunt face, slightly hollow cheeks, unshaven stubble, heavy-lidded guarded dark eyes, short damp black hair, visible pores.","the worn oiled-paper umbrella with split ribs; the frayed cuff of the grey robe; one copper coin with a square hole held between two fingers; the rain-darkened hem; black cloth shoes wet at the toes.",P)},
 "voice":{"timbre":"低沉略哑的男中音","pitch":"低","pace":"很慢，每句之间留长停顿","accent":"北方口音的官话","emotion":"压抑、疲惫，带着愧疚","referenceHint":"像一个三年来只对一张空椅子说过话的人",
  "prompt":"Man around thirty, low slightly husky baritone, very slow pace with long pauses between lines. Mandarin with a northern accent. Suppressed, weary, carrying guilt."}},
{"id":"C03","name":"赵掌柜","aliases":[],"importance":"major",
 "oneLiner":"笑着来收茶楼的茶栈掌柜，体面底下压着一张茶票。",
 "persona":{"gender":"男","ageRange":"五十岁上下（推断）","identity":"江城最大茶栈的掌柜，暗中借运茶船私运烟土",
  "appearance":"（推断）身形富态，面团团的，总是笑。穿深酱色暗纹绸面马褂罩藏青长衫，胸前挂一条怀表金链，手上一枚玉扳指。","personality":["圆滑","贪婪","伪善","狠"],
  "temperament":"说话慢条斯理，句句带笑，笑意从不进眼睛。","motivation":"吞下听雨楼，把三年前的事永远压在河底。","arc":"笑着收茶楼的体面人，被一盏茶压住的茶票当众掀开底牌",
  "relationships":[{"name":"沈青禾","relation":"他想逼她卖掉茶楼"},{"name":"陆鸣","relation":"三年前他派人追杀的记者"}],
  "evidence":["赵掌柜的脸色一点一点白了下去。"]},
 "image":{"prompt":"A portly Chinese merchant of about fifty in 1930s southern China, the owner of the town's largest tea warehouse, smiling without warmth. He wears a dark umber silk magua jacket with a subtle woven pattern over a long navy changshan robe, a gold pocket-watch chain across the chest and a pale jade thumb ring. Round fleshy face, small sharp eyes narrowed by the smile, thin moustache, hair slicked back and greying at the temples. Skin with visible pores and a slight oily sheen. Silk with a low sheen and visible weave. Three-quarter view, waist-up, plain neutral background, soft directional key light from the upper left.",
  "promptLocal":"一九三〇年代中国南方，约五十岁的富态商人，城里最大茶栈的掌柜，笑意不达眼底。穿深酱色暗纹绸面马褂，罩藏青长衫，胸前挂怀表金链，手戴浅色玉扳指。圆脸多肉，小而锐利的眼睛被笑挤细，留细八字胡，头发向后梳，鬓角花白。皮肤可见毛孔，略带油光。四分之三视角，半身，纯中性背景，左上方柔和主光。",
  "negativePrompt":NEG,"tags":["character sheet","1930s china","merchant","umber silk","gold accents"],
  "sheet":sheet("a portly Chinese merchant of about fifty in 1930s southern China in a dark umber patterned silk magua jacket over a long navy changshan robe, a gold pocket-watch chain, black leather shoes.","round fleshy face, small sharp eyes narrowed by a cold smile, thin moustache, slicked-back hair greying at the temples, visible pores.","the gold pocket-watch chain; the pale jade thumb ring; the woven pattern of the silk jacket; a folded paper contract in one hand; polished black leather shoes.",P)},
 "voice":{"timbre":"圆润油滑的男中音","pitch":"中低","pace":"慢条斯理","accent":"本地口音，尾音拖长","emotion":"客气里带着威胁","referenceHint":"像一个笑着把契约推到你面前的人",
  "prompt":"Man around fifty, smooth rounded baritone, unhurried pace, drawn-out phrase endings, local southern accent. Polite on the surface, threatening underneath."}},
{"id":"C04","name":"阿满","aliases":[],"importance":"supporting",
 "oneLiner":"嘴碎胆小的茶楼伙计，最后替东家藏住了茶票。",
 "persona":{"gender":"男","ageRange":"十七八岁（推断）","identity":"听雨楼伙计","appearance":"（推断）个子不高，圆脸，剃短的头发。穿洗旧的靛蓝短褂和黑布裤，肩上搭一条白布巾，系一条围裙。","personality":["嘴碎","胆小","机灵","忠心"],
  "temperament":"手脚麻利，话比手还快，背地里嘀咕，当面不敢吭声。","motivation":"保住饭碗，护着东家。","arc":"嘴碎胆小的伙计，最后替东家藏住了茶票",
  "relationships":[{"name":"沈青禾","relation":"东家"},{"name":"陆鸣","relation":"他眼里的怪客"}],"evidence":["阿满说这人怕不是有病。"]},
 "image":{"prompt":"A short Chinese teahouse boy of about seventeen in 1930s southern China, quick and nervous. He wears a faded indigo cotton short jacket with cloth buttons, black cotton trousers, a plain apron and a white cloth towel over one shoulder. Round boyish face, wide alert eyes, closely cropped black hair. Young skin with freckles and visible pores. Three-quarter view, waist-up, plain neutral background, soft directional key light from the upper left.",
  "promptLocal":"一九三〇年代中国南方，约十七岁的茶楼伙计，个子不高，手脚麻利又有点紧张。穿洗旧的靛蓝棉布短褂配布扣、黑布裤，系素围裙，肩上搭一条白布巾。圆脸稚气，眼睛睁得大，短短的黑发。年轻皮肤带雀斑与毛孔。四分之三视角，半身，纯中性背景，左上方柔和主光。",
  "negativePrompt":NEG,"tags":["character sheet","1930s china","indigo cotton","teahouse","warm light"],
  "sheet":sheet("a short Chinese teahouse boy of about seventeen in 1930s southern China in a faded indigo cotton short jacket, black cotton trousers, a plain apron, a white towel over one shoulder, black cloth shoes.","round boyish face, wide alert eyes, closely cropped black hair, freckles, visible pores.","the white cloth towel over the shoulder; the cloth buttons of the indigo jacket; a hand carrying a stack of small teacups; the apron tie; black cloth shoes.",P)},
 "voice":{"timbre":"清脆的少年声，有点尖","pitch":"中高","pace":"快，嘀咕时更快","accent":"本地口音","emotion":"紧张、好奇","referenceHint":"像一个躲在柜台后面小声说闲话的伙计",
  "prompt":"Teenage boy around seventeen, bright slightly thin tenor, fast pace, faster when muttering, local southern accent. Nervous and curious."}},
{"id":"C05","name":"巡捕","aliases":["巡捕房的人"],"importance":"minor",
 "oneLiner":"结尾在茶楼门外收起伞的巡捕房来人。",
 "persona":{"gender":"男","ageRange":"三十多岁（推断）","identity":"巡捕房巡捕","appearance":"（推断）穿深色立领制服与大檐帽，披黑色雨披，手里收着一把黑伞。原文无外貌描写。","personality":["寡言","干练","公事公办"],
  "temperament":"站在门口不进屋，只等一句话。","motivation":"带走赵掌柜。","arc":"功能角色，不变：雨停之前出现在门口，收伞即收网",
  "relationships":[{"name":"陆鸣","relation":"跟着他来收网"}],"evidence":[]},
 "image":{"prompt":"A Chinese policeman in his thirties in 1930s southern China, standing at a doorway in the rain. Dark high-collared uniform with brass buttons, a peaked cap, a black rain cape over the shoulders, a closed black umbrella in one hand. Square face, impassive expression, short black hair under the cap. Skin with visible pores, rain beads on the cape. Three-quarter view, waist-up, plain neutral background, soft directional key light from the upper left.",
  "promptLocal":"一九三〇年代中国南方，三十多岁的警员，站在雨中的门口。深色立领制服配铜扣，大檐帽，肩披黑色雨披，手里收着一把黑伞。方脸，面无表情，帽下短黑发。皮肤可见毛孔，雨披上挂着雨珠。四分之三视角，半身，纯中性背景，左上方柔和主光。",
  "negativePrompt":NEG,"tags":["character sheet","1930s china","police uniform","rain","dark palette"],
  "sheet":sheet("a Chinese policeman in his thirties in 1930s southern China in a dark high-collared uniform with brass buttons, a peaked cap, a black rain cape, black boots, holding a closed black umbrella.","square face, impassive expression, short black hair under a peaked cap, visible pores.","the peaked cap badge area left plain; brass buttons; the black rain cape with rain beads; the closed black umbrella; black boots.",P)},
 "voice":{"timbre":"平直的男中音","pitch":"中","pace":"短促","accent":"官话","emotion":"公事公办","referenceHint":"像一个只说一句话就把人带走的人",
  "prompt":"Man in his thirties, flat mid baritone, short clipped delivery, standard Mandarin, businesslike and impassive."}}
]
for c in cards:
    json.dump(c,open(f"work/card-{c['id']}.json","w"),ensure_ascii=False,indent=1)
open('work/summary.txt','w').write("民国年间南方的江城，雨季连绵。听雨楼的老板娘沈青禾接手亡父的茶楼已经三年，父亲死在一个雨夜，巡捕房说是醉酒失足。这个雨季，一个穿灰长衫的怪客每逢下雨便来点七盏茶，把第七盏敬给父亲生前常坐的空椅子。与此同时，城里最大茶栈的赵掌柜一再托人来问，听雨楼卖不卖。")
