# UFUK v1.0.0 — Son Sürüm Raporu

**Tarih:** 2026-12-10 · **Sürüm:** 1.0.0 · **Durum:** UFUK v1.0.0 — RELEASED — READY FOR FINAL DEVICE ACCEPTANCE

Bu rapordaki tüm sayılar ölçülmüştür. Yapılmayanlar ayrıca ve açıkça belirtilmiştir (madde 30–31).

## 1. Özet
Ufuk; 12 alanda kısa, kaynaklı okumalar, kısa testler ve kişisel kitaplık sunan, hesap gerektirmeyen, çevrimdışı çalışan Türkçe bir PWA olarak yayınlandı.

## 2. Canlı adres
https://ufuk-app.iz-app.workers.dev — Cloudflare Workers Static Assets, Worker adı `ufuk-app`, ücretsiz plan.

## 3. Kaynak kodu
https://github.com/ErdemYy/ufuk — public, `main` dalı, MIT lisansı.

## 4. Onaylı tasarımın korunması
Sıcak porselen/krem/bronz palet, serif başlıklar, özel ince SVG ikonlar ve 3 sekmeli gezinme korundu. Ana sayfanın yapısı değişmedi: wordmark, “Bugün ne keşfetmek istersin?”, arama, öne çıkanlar (ilk slayt “Evrenin Genişleme Hızı Neden Artıyor?”), 4 kategori kartı. Koyu tema, gösterge paneli, XP veya rozet eklenmedi.

## 5. Görsel regresyon
Phase 01’de onaylanan ana sayfa ile son sürüm ana sayfası 390×844’te piksel düzeyinde karşılaştırıldı. **Farklı piksel oranı %0,18** (eşik: RGB toplam farkı > 48). Fark, bildirim noktası ve “Tüm kategoriler (12)” bağlantısından kaynaklanıyor. Yan yana görüntü: `28-visual-regression-phase01-vs-final.png`.

## 6. İçerik motoru (Paket A)
`content/` altında makale başına bir JSON dosyası var. Zod şeması `src/content/schema.ts` dosyasında. Derleme (`scripts/content/build.ts`) katalogu, soru bankasını ve makale parçalarını üretir. `npm run content:validate` şemayı, kimlikleri, ilişkileri, görselleri ve doğru şık dağılımını denetler.

## 7. İçerik miktarı
**48 makale, 161 soru, 83 kaynak, 20 görsel.** 12 kategorinin her birinde 4 makale var. Doğru şık dağılımı: A 39 · B 38 · C 41 · D 43.

## 8. Hedefle karşılaştırma
Hedef ≥200 makale / ≥600 soruydu. **Karşılanmadı:** 48/200 makale (%24), 161/600 soru (%27). Kaynak doğruluğu ve kalite, sayıya tercih edildi.

## 9. Kaynak doğrulama
`npm run content:check-sources` (CI dışında):
- 67 kaynak otomatik doğrulandı (Crossref DOI eşleşmesi veya sayfa metninde terim).
- 5 kaynak tarayıcıda elle doğrulandı (UNESCO otomatik istemcilere 403 döndürüyor).
- 11 kaynak URL’siz kitap ya da antik metin (`offline-only`).

Denetim sırasında bulunan hatalar düzeltildi:
- Hatalı bir DOI (Hester 1996) kaldırıldı.
- Kırık CERN bağlantısı, Berners-Lee’nin 1989 önerisinin W3C arşivindeki metniyle değiştirildi.
- Erişilemeyen USFS sayfası yerine SUNY ESF kaynağı kullanıldı.
- Rodin Müzesi bağlantısı düzeltildi.

## 10. Yapay zekâ şeffaflığı
Makaleler yapay zekâ yardımıyla taslak olarak yazıldı (`editorialStatus: ai-draft`). Bu durum makale sayfasında, Hakkında ekranında, README dosyalarında ve CONTENT_POLICY.md’de belirtilir. Bir alan uzmanının incelemesi **yapılmadı**.

## 11. Görsel lisansları
20 görselin hepsi Wikimedia Commons’tan alındı:
- Kamu malı: 9
- CC0: 5
- CC BY: 4
- CC BY-SA: 2

Kayıt `docs/ASSET_LICENSES.md`’dedir ve atıf her makalede gösterilir. Yapay zekâ ile üretilmiş görsel kullanılmadı. Bilimsel görselleştirmeler (`kind: visualization`) fotoğraf olarak sunulmaz.

## 12. Keşif (Paket B)
- Günün keşfi: çevrimdışı çalışır, takvim gününe göre döner.
- Bildirim merkezi: yalnızca gerçek yerel öğeleri gösterir (günün keşfi, günün testi, yarım kalan test, okuma listesi, yedek hatırlatması, güncelleme); sayaç değil, yalnızca nokta kullanır.
- “Tüm Kategoriler” ekranı gerçek sayıları gösterir.
- Kategori sayfasında seviye filtresi ve sıralama var.

## 13. Arama
Türkçe I/İ ve ı/i ile şapkalı harfler normalleştirilir. Örneğin “İNTERNET” sorgusu 3 sonuç, “ISIK” sorgusu “Gökyüzü Neden Mavi?” makalesini getirir (e2e testiyle doğrulandı). Arama geçmişi tutulmaz.

## 14. Okuma deneyimi
Okuma konumu ve devam etme, yazı boyutu ve satır aralığı ayarı, öne çıkanlar, sözlükçe, kaynakça ve görsel künyesi var. Paylaşım için bağlantı kopyalama, Web Share ve 1080×1350 PNG kart sunulur.

## 15. Okuma geçmişi
Bir makaleyi açmak onu “tamamlandı” saymaz. Okuma süresi yalnızca sekme görünürken sayılır (60 sn boşta kalma eşiği). Otomatik tamamlama için iki koşul gerekir: konum ≥ %92 ve okuma süresi, tahmini sürenin ≥ %40’ı.

## 16. Kişisel kitaplık (Paket C)
Kaydedilenler, okuma listesi, adlandırılmış koleksiyonlar (koleksiyonu silmek makaleleri silmez), makale başına en fazla 50 düz metin not (her biri en fazla 2000 karakter) ve geri al seçeneği var.

## 17. Testler ve öğrenme (Paket D)
Makale, kategori, günlük, karışık ve tekrar (son cevabı yanlış olan sorular) modları var. Doğruluk, harfe değil seçenek kimliğine göre ölçülür. Geri bildirim simge ve metinle verilir (“Doğru!”, “Yanlış. Doğru cevap: D”). Açıklama ve sonuç ekranı sunulur. Testler yarıda kalınan yerden sürdürülebilir.

## 18. Profil ve karşılama (Paket E)
İsteğe bağlı karşılama ekranı (“Atla” ile geçilebilir) ve gerçek sayaçlı profil var. Yerel öneriler, ilgi alanlarına ve okuma geçmişine dayalıdır.

Profil fotoğrafı hattı:
- 15 MB sınırı ve dosya imzası (magic bytes) denetimi
- Çözümleme, en fazla 50 MP ve 12000 px kenar sınırı
- EXIF yönünün uygulanması
- 512 px kare WebP olarak yeniden kodlama (EXIF ve GPS bilgisi silinir)
- Blob olarak saklama

## 19. Yerel veri katmanı
Dexie (IndexedDB) sürümlü şema kullanır. Tüm yazmalar kilit altında ve işlem (transaction) içinde yapılır. Hata durumunda veri otomatik olarak silinmez.

## 20. Yedekleme
`.ufukbackup` dosyası şunları içerir: ZIP, manifest, veri, medya ve SHA-256 sağlama toplamları. İsteğe bağlı şifreleme PBKDF2-SHA-256 (600 000 tekrar) ve AES-256-GCM kullanır; başlık AAD olarak doğrulanır. Özel bir kriptografi algoritması yazılmadı.

## 21. Geri yükleme güvenliği
- Yol izin listesi, yinelenen girdi denetimi ve gerçek açılmış boyut sınırları (zip bombasına karşı)
- Şema, ilişki ve medya imzası doğrulaması
- Özet gösterimi, onay ve güvenlik yedeği
- Web Locks altında tek işlem (transaction); hata olursa tamamı geri alınır
- Diğer sekmelere BroadcastChannel ile bildirim

Bunların hepsi birim testleriyle doğrulandı (madde 26).

## 22. Veri yönetimi
Gerçek depolama sayıları gösterilir: kayıt sayısı, fotoğraflar ve tarayıcı tahmini. Tüm verileri silmek iki adımlıdır (önce yedek önerilir, ardından “SİL” yazılır). Analitik, reklam veya telemetri yoktur. Üretimde demo kullanıcı verisi yoktur.

## 23. PWA (Paket F)
- Manifest: adı “Ufuk — Öğren, Keşfet, Derinleş”, kısa adı “Ufuk”, yön kilidi yok.
- Workbox service worker, sürümlü önbellek: precache 105 dosya (~2,0 MB).
- “Çevrimdışı hazırla” görseller için gerçek bir boyut tahmini gösterir.
- Güncelleme kullanıcı onayıyla uygulanır. Test, not düzenleme, profil formu ve geri yükleme sırasında güncelleme istenmez.

## 24. Çevrimdışı doğrulama (canlı)
Canlı adreste service worker etkinleşti ve 105 dosya ön belleğe alındı. Ağ kesildikten sonra daha önce açılmamış bir makale (“Kara Delikler…”) ve kategori sayfası (“Sanat”) açıldı. Bulunan ve düzeltilen hata: Cloudflare `/index.html` isteğine 307 yönlendirmesi döndürdüğü için service worker kurulumu başarısız oluyordu; `html_handling: "none"` ile giderildi.

## 25. Platformlar ve duyarlılık
14 ekran boyutunda (320×640 – 1920×1080) ve 10 rotada yatay taşma yok (e2e). Android’de kurulum düğmesi yalnızca `beforeinstallprompt` olayı geldiğinde gösterilir. iOS için kurulum rehberi Hakkında ekranındadır.

## 26. Testler
- Vitest 38/38: içerik, arama, test motoru, veri katmanı, yedek gidiş-dönüşü, şifreleme, kurcalama, SHA uyuşmazlığı, yol aşımı, zip bombası, atomik geri alma.
- Playwright mobil 18/18.
- Kanıt üretimi 3/3.
- Tip denetimi temiz; lint 0 hata (yalnızca uyarı).

## 27. Erişilebilirlik
Adlandırılmış düğmeler, ≥44 px dokunma hedefleri ve yakınlaştırma serbest (e2e). Alt sayfalarda (sheet) odak tuzağı ve Escape ile kapatma, `prefers-reduced-motion` desteği ve tüm görsellerde alternatif metin var.

## 28. Güvenlik
- `public/_headers`: sıkı CSP (`script-src 'self'`), HSTS, nosniff, `X-Frame-Options: DENY`, Referrer-Policy, Permissions-Policy, COOP, CORP. Canlı adreste doğrulandı.
- `npm audit --omit=dev`: 0 açık. Yalnızca geliştirme ortamında, derleme zamanında kullanılan 4 orta seviye uyarı (minimatch) var.
- Yayından önce çalışma ağacı, staging alanı ve Git geçmişi tarandı: token, anahtar, kişisel e-posta, Windows kullanıcı yolu, `.env`, `.wrangler`, `References/`, kanıt görüntüsü veya yedek dosyası yok.

## 29. Sürüm, yayın ve CI
- Sürüm her yerde 1.0.0: package.json, uygulama içi Hakkında, etiket.
- Etiket `v1.0.0` ve GitHub Release “Ufuk v1.0.0 — Öğren, Keşfet, Derinleş”.
- GitHub Actions CI: içerik doğrulama, tip denetimi, lint, birim testleri, derleme, e2e.
- Commit kimliği: kullanıcının GitHub noreply adresi.
- `v1.0.0` etiketinin işaret ettiği commit’te (27baa58) ilk CI çalışması lint adımında başarısız oldu: lint, bir Playwright fixture parametresini (`use`) React hook’u sandı. Düzeltme a280610 commit’inde yalnızca test dosyasına uygulandı ve `main` üzerinde CI tüm adımlarda geçti. Uygulama kodu iki commit arasında aynıdır; yayınlanmış etiket taşınmadı.

## 30. Yapılmayanlar
- Fiziksel iPhone, iPad ve Android testi **yapılmadı** → `docs/DEVICE_CHECKLIST.md` (PENDING USER VALIDATION).
- WebKit ve Firefox ile otomatik test **yapılmadı**; yalnızca Chromium.
- Lighthouse / Core Web Vitals **ölçülmedi**.
- İçerik hedefi (200 / 600) **karşılanmadı**.
- Uzman editör incelemesi **yapılmadı**.

## 31. Bilinen sınırlamalar
- Bazı kategorilerde aynı kapak görseli birden fazla makalede kullanılıyor (lisanslı görsel kitaplığı 20 görselden oluşuyor).
- Görseller ancak görüntülendikçe ya da “Çevrimdışı hazırla” ile çevrimdışı kullanılabilir.
- Bir alt sayfa (sheet) açıkken sayfa yenilenirse, tarayıcı geçmiş durumu korunduğu için sayfa yeniden açılır.

## 32. Sonraki adımlar
1. Gerçek cihaz kabulü (madde 30).
2. v1.1: içeriği 200 makaleye genişletmek, görsel çeşitliliğini artırmak, uzman incelemesi.
3. WebKit ve Firefox e2e projeleri ile Lighthouse ölçümü eklemek.
