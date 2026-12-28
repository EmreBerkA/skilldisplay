# Video durumu

Son güncelleme: 27 Aralık 2026. `nightly` dalındaki `data/items.json` ve `docs/candidates.md` dosyalarına göre hazırlandı. 19–27 Aralık işleri `nightly` dalında, `main` dalına merge bekliyor.

## 1. Düzeltme bekleyen videolar

| Skill | Durum |
|---|---|
| Shuohao Short-drama (#67) | Onaylı. Ekrandaki Çince kalıyor (senin kararın). |
| Drama Skills (#68) | Beğendin. Onaylı. Çince klasör adları ve panel kalıyor (senin kararın). |
| Make the Film (#85) | Plot çok basit, yeni detaylı ve yaratıcı hikâye (BACKLOG 32). Önce yeni commit yeniden taranacak. |
| Kinetograph (#80) | Fena değil; 15. saniyede zoom bitmeden sahne değişiyor, geçiş düzeltilecek (BACKLOG 33). |
| PaperMorph (#82) | Çocuk filmi gibi; profesyonel, yaratıcı yeni konu (BACKLOG 34). |
| motlab (#129) | Çocuk videosu gibi; profesyonel, ilgi çekici yeni konu (BACKLOG 36). |
| Riso Window Seat (#110) | Çocuksu; aynı riso görünümünde yeni konu (BACKLOG 37). |
| Showtime (#120) | Konu ilgi çekmedi; daha yaratıcı, örn. ortaçağ/şövalye/ejderha fragmanı (BACKLOG 38). |
| Cinetic (#83) | En az beğendiğin: skill anlaşılmıyor, ilgi çekmiyor; baştan yapılacak (BACKLOG 35). |

## 2. Onaylandı (merge bekliyor)

Ghost Editor v2, Take One v2 (21 Aralık). MapStage v3: sondaki eğik "Trebia" etiketi kaldırıldı (21 Aralık). Cinematic Skill ve Sprite Stacking (27 Aralık). Papercraft v3 (boyun düzeltildi; en sevdiğin videolardan) ve Award Site Builder v2 (Undo by Bight sneaker) (27 Aralık). Music Skill v3 (Samanyolu fotoğrafı, yıldız timelapse için "Long Exposure"; 27 Aralık). Visual Explainer v2, Floorplan ve Draw Your Font (28 Aralık). RuiC Holo Card siteden kaldırıldı, dosyaları `docs/removed/` altında (28 Aralık).

## 3. Karar sende

| Skill | Durum |
|---|---|
| Huashu Motion | Videoyu beğenmedin. Güvenlikte concern var: kurulum her çalıştırmada npm'deki en yeni sürümü çekiyor. Video silinmeyecek, yenisi de yapılmayacak. |
| Graphify | Listede, videosu yok. Concern: `graphify-out/.graphify_python` dosyasındaki programı çalıştırıyor. |
| REA Video (#55) | Listeye eklenmedi. Concern: ChatCut seçilirse agent, sponsorun uygulamasını `curl \| sh` ile kendisi kuruyor (sürüm sabitlenmemiş, checksum yok). |

## 4. Güvenlikten geçti, video bekliyor

Visual Explainer (#78), Kinetograph (#80), Floorplan (#81): 27 Aralık incelemesinden geçti. PaperMorph (#82), Cinetic (#83): 27 Aralık öğleden sonra geçti.

## 5. API anahtarı isteyenler (ayrı yol)

Bu skill'lerin videosunu gece çalışan job'lar yapmıyor, sen ayrıca ele alıyorsun: kendi anahtarınla bir kerelik çalıştırma, sabit bir görsel ya da olduğu gibi bırakmak. Hepsi güvenlik incelemesinden geçti.

- Dream Loop
- Video Use
- Banana Claude
- AI Image Generator
- Agent Sprite Forge
- OpenShorts (#56)
- Video Podcast Maker (#59)
- HeyGen Skills (#62)
- Story to Hand-drawn Video (#71): Codex için yapılmış; Claude Code'da OpenAI anahtarı ve Codex kurulumu gerekiyor. Şimdilik listede.

## 6. Listelenmeyenler

**Reddedildi:** Chengfeng Videocut (#58). Claude Code için kurulum yolu yok (bir Codex plugin'i). Ayrıca açılışta, incelenmemiş bir runtime yükleyicisini sormadan indirip çalıştırıyor ve kalıcı bir arka plan servisi kuruyor.

**Senin kararınla listelenmedi:** Geo Sleuth (#84, 27 Aralık): fotoğrafın çekildiği yeri buluyor, özel kişileri bulmaya karşı gerçek bir sınır yok, fotoğrafı GPS bilgisiyle Baidu ve Yandex'e yüklüyor. OpenMotion (#66, 21 Aralık). Ajanın ne yapacağını incelenen kod değil şirketin sunucusu belirliyor; kurulum metni bazı adımları kullanıcıya söylememesini istiyor; OpenDesign hesabı istiyor. Vox Director (#70, 21 Aralık): ünlü yüzü ve markayı engelleyen model filtrelerini aşmayı özellik olarak anlatıyor, gerçek kişinin yüzünü ve sesini izin kuralı olmadan kopyalıyor. OpenStoryline (#69, 21 Aralık): 3 aydır güncellenmemiş, aslında bir web uygulaması, LLM ve VLM anahtarı istiyor. CapCut CLI (#73, 23 Aralık): plugin kurulumu sabitlenmemiş sürümü kendiliğinden kuruyor; cloud modu CapCut uygulamasını taklit ederek ByteDance'in özel API'sine ses yüklüyor. Digital Human Koubo (#72, 23 Aralık): listeden çıkarıldı; ajana Renoise reklam linkini takip koduyla verdiriyor. App Store Screenshots (#79, 27 Aralık): Apple'ın dağıtılmasını yasakladığı cihaz çerçevesi görsellerini repoda dağıtıyor.

**Senin kararını bekleyen 7 büyük koleksiyon:** Meng To, Scientific Agent Skills, Trail of Bits, Claude Code Game Studios, gstack, Marketing Skills, Compound Engineering.

**Diğerleri:** longlist'te kalan adaylar (`docs/longlist.md`). 27 Aralık gecesi incelenen: #78 Visual Explainer, #79 App Store Screenshots, #80 Kinetograph, #81 Floorplan. Atlananlar: #55 Geo Sleuth (konum bulma, kişiyi ifşa riski), #57 Mono Color ve #59 Draw Your Font (aktif değil). Lisansı NOASSERTION olan #26 BaoCut ve #27 Vibe Knowledge Film de atlandı. Lisansı NOASSERTION olan #8, #9 ve #11 atlandı.
