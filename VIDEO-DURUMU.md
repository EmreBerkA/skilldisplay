# Video durumu

Son güncelleme: 17 Aralık 2026. `nightly` dalındaki `data/items.json` ve `docs/candidates.md` dosyalarına göre hazırlandı. `nightly` henüz `main` dalına merge edilmedi.

## 1. Video hazır, senin geri bildirimini bekliyor

16 Aralık gecesi yeniden yapılan videolar:

Şu an yok.

**Yeniden yapılacak:** Matt Pocock Skills v3 (BACKLOG #22). v2 için "fena değil" dedin, ama izledikten sonra skill'lerin ne yaptığını anlayamadın.

## 2. Onaylandı (merge bekliyor)

Anidoodle, Claude Drawing Skill, Superpowers, Draw.io Skill, Blender Skills, Kami v2, Ponytail v2.

## 3. Karar sende

| Skill | Durum |
|---|---|
| Huashu Motion | Videoyu beğenmedin. Güvenlikte concern var: kurulum her çalıştırmada npm'deki en yeni sürümü çekiyor. Video silinmeyecek, yenisi de yapılmayacak. |
| Graphify | Listede, videosu yok. Concern: `graphify-out/.graphify_python` dosyasındaki programı çalıştırıyor. |
| REA Video (#55) | Listeye eklenmedi. Concern: ChatCut seçilirse agent, sponsorun uygulamasını `curl \| sh` ile kendisi kuruyor (sürüm sabitlenmemiş, checksum yok). |

## 4. Güvenlikten geçti, video bekliyor

| Skill | Not |
|---|---|
| Stickman Video Director (#57) | Gece job'ı videosunu yapabilir |
| Claude Video Vision (#60) | Gece job'ı videosunu yapabilir |

## 5. API anahtarı isteyenler (ayrı yol)

Bu skill'lerin videosunu gece çalışan job'lar yapmıyor, sen ayrıca ele alıyorsun: kendi anahtarınla bir kerelik çalıştırma, sabit bir görsel ya da olduğu gibi bırakmak. Hepsi güvenlik incelemesinden geçti.

- Dream Loop
- Video Use
- Banana Claude
- AI Image Generator
- Agent Sprite Forge
- OpenShorts (#56)
- Video Podcast Maker (#59)

## 6. Ne güvenlik kontrolü ne video var

**Reddedildi:** Chengfeng Videocut (#58). Claude Code için kurulum yolu yok (bir Codex plugin'i). Ayrıca açılışta, incelenmemiş bir runtime yükleyicisini sormadan indirip çalıştırıyor ve kalıcı bir arka plan servisi kuruyor.

**Senin kararını bekleyen 7 büyük koleksiyon:** Meng To, Scientific Agent Skills, Trail of Bits, Claude Code Game Studios, gstack, Marketing Skills, Compound Engineering.

**Diğerleri:** longlist'te kalan adaylar (`docs/longlist.md`). Lisansı NOASSERTION olan #8, #9 ve #11 atlandı.
