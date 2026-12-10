# Proje durumu

> Bu dosya her iş paketinin sonunda güncellenir.

**Son güncelleme:** 2026-12-10
**Sürüm:** 1.0.0
**Durum:** UFUK v1.0.0 — RELEASED — READY FOR FINAL DEVICE ACCEPTANCE

## İş paketleri

| Paket | Durum | Not |
|---|---|---|
| A — İçerik motoru | ✅ | JSON içerik, Zod şeması, `content:validate`, ağ kaynak denetimi (CI dışında) |
| B — Keşif ve okuma | ✅ | Günün keşfi, bildirim merkezi, 12 kategori, filtre/sıralama, Türkçe arama, okuma konumu/ayarları, paylaşım kartı |
| C — Kişisel kitaplık | ✅ | Kaydedilenler, okuma listesi, koleksiyonlar, notlar, okuma geçmişi |
| D — Test ve öğrenme | ✅ | Makale/kategori/günlük/karışık/tekrar modları, simge+metin geri bildirim, sonuç ekranı |
| E — Profil, veri, güvenlik | ✅ | Profil fotoğrafı hattı, `.ufukbackup` (isteğe bağlı AES-GCM), güvenli geri yükleme, iki adımlı silme |
| F — PWA | ✅ | Sürümlü service worker, çevrimdışı kabuk ve içerik, güncelleme istemi (test/not/geri yükleme sırasında uygulanmaz) |
| G — QA | ✅ (cihaz testi hariç) | 38 birim, 18 e2e, 14 ekran boyutunda taşma testi, 28 kanıt görüntüsü |
| H — Yayın | ✅ | Cloudflare Workers (`ufuk-app`), GitHub deposu, CI, v1.0.0 etiketi ve sürüm notu |

## Sayılar (ölçülmüş)

- İçerik: **48 makale, 161 soru, 83 kaynak, 20 lisanslı görsel**, 12 kategoride 4’er makale. Hedef 200 makale / 600 soru idi; **karşılanmadı**.
- Kaynak denetimi: 67 otomatik doğrulandı, 5 tarayıcıda elle doğrulandı (UNESCO otomatik istemcilere 403 veriyor), 11 URL’siz kitap/antik metin (`offline-only`).
- Testler: Vitest 38/38; Playwright mobil 18/18; kanıt üretimi 3/3.
- Üretim derlemesi: precache 105 dosya (~2,0 MB); en büyük JS parçası React (gzip ~78 KB).
- `npm audit --omit=dev`: 0 açık.

## Doğrulanmamış / yapılmamış

- Fiziksel iPhone, iPad ve Android cihaz testi **yapılmadı** → `docs/DEVICE_CHECKLIST.md` (PENDING USER VALIDATION).
- WebKit ve Firefox ile otomatik test **çalıştırılmadı**; yalnızca Chromium.
- Lighthouse / Core Web Vitals ölçümü **yapılmadı**.
- Makaleler yapay zekâ yardımıyla taslak olarak yazıldı (`editorialStatus: ai-draft`); bir alan uzmanı tarafından gözden geçirilmedi.
- Görseller çevrimdışı önbelleğe yalnızca “Çevrimdışı hazırla” ile ya da görüntülendikçe alınır.

## Sıradaki adım

Kullanıcının gerçek cihazlarda `docs/DEVICE_CHECKLIST.md` listesini doğrulaması. İçerik kitaplığını 200 makaleye genişletmek v1.1 için önerilir.
