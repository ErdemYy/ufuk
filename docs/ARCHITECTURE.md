# Mimari

Yalnızca istemci tarafında çalışan bir React tek sayfa uygulaması (SPA). Sunucu, API veya veritabanı yoktur; içerik TypeScript modüllerinde, kullanıcı koleksiyonu `localStorage`'dadır.

## Dizin yapısı

```
src/
  app/            App.tsx (sağlayıcılar + rotalar), AppShell.tsx (yerleşim, menü, sayfa geçişi), NotFoundPage
  components/     Paylaşılan arayüz bileşenleri ve SVG ikonlar
  features/
    discovery/    Ana sayfa, öne çıkan carousel, kategori ızgarası, arama, kategori sayfası
    articles/     Makale sayfası ve gövde bileşeni
    library/      Koleksiyon sayfası, kayıt sağlayıcısı (context + localStorage), sıralama
    quiz/         Quiz sayfası, sonuç ekranı, puanlama mantığı
    profile/      Profil sayfası
  data/           Kategoriler, görseller, görsel künyeleri, makaleler (+ quizler)
  hooks/          useSavedArticles
  lib/            readingTime (okuma süresi), search (Türkçe normalleştirme + puanlama)
  styles/         tokens.css, global.css
  types/          İçerik tipleri
tests/
  e2e/            Playwright mobil uçtan uca + kalite testleri
  evidence/       Kanıt ekran görüntüleri üreticisi
scripts/          Görsel ve ikon üretimi, marka betikleri
public/           manifest, favicon, ikonlar, marka SVG'leri
```

## Rotalar

| Yol | Ekran |
|---|---|
| `/` | Keşfet (arama sorgusu `?q=` içinde) |
| `/kategori/:categoryId` | Kategori listesi |
| `/makale/:slug` | Makale (sürükleyici; alt menü yok) |
| `/koleksiyon` | Koleksiyonum |
| `/test/:quizId` | Kısa Quiz (sürükleyici) |
| `/profil` | Profil |
| `*` | Bulunamadı |

## Sağlayıcı zinciri

`MotionConfig (reducedMotion="user")` → `SavedArticlesProvider` → `ToastProvider` → `BrowserRouter` → `AppShell` + rotalar.

## Durum

- **Kayıtlı içerikler:** `SavedArticlesProvider` — `ufuk.saved.v1` anahtarıyla `localStorage`; `isSaved`, `toggle`, `remove`, `restore` (geri al). İlk açılışta referanstaki dört kayıt örnek veri olarak gelir.
- **Arama:** URL durumu (`?q=`), paylaşılabilir ve geri tuşuyla uyumlu.
- **Quiz:** sayfa içi durum (soru indeksi, cevaplar); sonuç `scoreQuiz` ile hesaplanır.

## Erişilebilirlik altyapısı

İçeriğe geç bağlantısı, rota değişiminde sayfa başına kaydırma, `aria-current` menü, odak yönetimli `Popover`, `aria-live` bildirimler, `fieldset`/`radio` tabanlı quiz, `role="progressbar"`, tüm görsellerde Türkçe alternatif metin, yakınlaştırma engellenmez.

## PWA

`public/manifest.webmanifest` (standalone, tr, 192/512 + maskable ikonlar, SVG ikon), Apple Touch ikonu ve meta etiketleri. **Service worker yoktur** (Phase 01 kapsamı dışında).

## Kod grafiği

Graphify çıktısı `graphify-out/` altındadır. Analize göre en çok bağlantıya sahip düğümler: `ArticlePage`, `LibraryPage`, `CategoryIcon`, `CategoryPage`, `ProfilePage` (bkz. `graphify-out/GRAPH_REPORT.md`).
