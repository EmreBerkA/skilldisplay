# Video durumu

Son güncelleme: 18 Aralık 2026. `nightly` dalındaki `data/items.json` ve `docs/candidates.md` dosyalarına göre hazırlandı. 18 Aralık gecesinin işleri `nightly` dalında, henüz `main` dalına merge edilmedi.

## 1. Video hazır, senin geri bildirimini bekliyor

Şu an yok.

## 2. Onaylandı (merge bekliyor)

Stickman Video Director, Claude Video Vision, Matt Pocock Skills v3 (18 Aralık).

## 3. Karar sende

| Skill | Durum |
|---|---|
| Huashu Motion | Videoyu beğenmedin. Güvenlikte concern var: kurulum her çalıştırmada npm'deki en yeni sürümü çekiyor. Video silinmeyecek, yenisi de yapılmayacak. |
| Graphify | Listede, videosu yok. Concern: `graphify-out/.graphify_python` dosyasındaki programı çalıştırıyor. |
| REA Video (#55) | Listeye eklenmedi. Concern: ChatCut seçilirse agent, sponsorun uygulamasını `curl \| sh` ile kendisi kuruyor (sürüm sabitlenmemiş, checksum yok). |

## 4. Güvenlikten geçti, video bekliyor

| Skill | Not |
|---|---|
| Ghost Editor (#61) | Gece job'ı videosunu yapabilir. Apple Silicon Mac için yapılmış; job'ın Linux ortamında çalışıp çalışmadığına bakılmalı. |
| MapStage (#63) | Gece job'ı videosunu yapabilir. Harita karolarını anahtarsız açık sunuculardan çekiyor. |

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

## 6. Ne güvenlik kontrolü ne video var

**Reddedildi:** Chengfeng Videocut (#58). Claude Code için kurulum yolu yok (bir Codex plugin'i). Ayrıca açılışta, incelenmemiş bir runtime yükleyicisini sormadan indirip çalıştırıyor ve kalıcı bir arka plan servisi kuruyor.

**Senin kararını bekleyen 7 büyük koleksiyon:** Meng To, Scientific Agent Skills, Trail of Bits, Claude Code Game Studios, gstack, Marketing Skills, Compound Engineering.

**Diğerleri:** longlist'te kalan adaylar (`docs/longlist.md`). Sıradaki inceleme #17 Take One. Lisansı NOASSERTION olan #8, #9 ve #11 atlandı.
