# Video durumu

Son güncelleme: 21 Aralık 2026. `nightly` dalındaki `data/items.json` ve `docs/candidates.md` dosyalarına göre hazırlandı. 19–21 Aralık işleri `nightly` dalında, `main` dalına merge bekliyor.

## 1. Video hazır, senin geri bildirimini bekliyor

Şu an yok.

## 2. Onaylandı (merge bekliyor)

Ghost Editor v2, Take One v2 (21 Aralık). MapStage v3: sondaki eğik "Trebia" etiketi kaldırıldı (21 Aralık).

## 3. Karar sende

| Skill | Durum |
|---|---|
| Huashu Motion | Videoyu beğenmedin. Güvenlikte concern var: kurulum her çalıştırmada npm'deki en yeni sürümü çekiyor. Video silinmeyecek, yenisi de yapılmayacak. |
| Graphify | Listede, videosu yok. Concern: `graphify-out/.graphify_python` dosyasındaki programı çalıştırıyor. |
| REA Video (#55) | Listeye eklenmedi. Concern: ChatCut seçilirse agent, sponsorun uygulamasını `curl \| sh` ile kendisi kuruyor (sürüm sabitlenmemiş, checksum yok). |

## 4. Güvenlikten geçti, video bekliyor

| Skill | Not |
|---|---|
| Music Skill (#65) | Anahtarsız; enstrümantal müzik yazıp çalıyor ve mix'liyor. |
| Shuohao Short-drama Skills (#67) | Anahtarsız (karakter görseli adımı hariç); romanı kısa dizi ön hazırlığına çeviriyor. Dokümanlar Çince. |
| Drama Skills (#68) | Anahtarsız (yalnızca üretim adımı ücretli); romandan senaryo, storyboard ve video prompt'ları, yerel panel. Dokümanlar Çince. |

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

## 6. Listelenmeyenler

**Reddedildi:** Chengfeng Videocut (#58). Claude Code için kurulum yolu yok (bir Codex plugin'i). Ayrıca açılışta, incelenmemiş bir runtime yükleyicisini sormadan indirip çalıştırıyor ve kalıcı bir arka plan servisi kuruyor.

**Senin kararınla listelenmedi:** OpenMotion (#66, 21 Aralık). Ajanın ne yapacağını incelenen kod değil şirketin sunucusu belirliyor; kurulum metni bazı adımları kullanıcıya söylememesini istiyor; OpenDesign hesabı istiyor. Vox Director (#70, 21 Aralık): ünlü yüzü ve markayı engelleyen model filtrelerini aşmayı özellik olarak anlatıyor, gerçek kişinin yüzünü ve sesini izin kuralı olmadan kopyalıyor. OpenStoryline (#69, 21 Aralık): 3 aydır güncellenmemiş, aslında bir web uygulaması, LLM ve VLM anahtarı istiyor.

**Senin kararını bekleyen 7 büyük koleksiyon:** Meng To, Scientific Agent Skills, Trail of Bits, Claude Code Game Studios, gstack, Marketing Skills, Compound Engineering.

**Diğerleri:** longlist'te kalan adaylar (`docs/longlist.md`). Sıradaki inceleme #24 Story to Hand-drawn Video. Lisansı NOASSERTION olan #8, #9 ve #11 atlandı.
