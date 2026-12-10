# AGENTS.md — Ufuk

Bu dosya, bu depoda çalışan tüm yapay zekâ kodlama ajanları için bağlayıcı çalışma kurallarıdır. İçerik [CLAUDE.md](CLAUDE.md) ile aynıdır; ikisi birlikte güncellenmelidir.

Başka bir geliştirme aracına (ör. Antigravity) geçildiğinde okuma sırası: bu dosya → `docs/PROJECT_STATUS.md` → `docs/ARCHITECTURE.md` → `docs/DESIGN_SYSTEM.md` → `graphify-out/GRAPH_REPORT.md` → son faz raporu (`docs/reports/`).

## 1. Amaç

Ufuk, "Öğren, keşfet, derinleş." sloganıyla kısa, kaynaklı okumalar ve hızlı testler sunan Türkçe bir öğrenme uygulamasıdır. Şu anki durum: **v1.0.0 yayınlandı** (Cloudflare Workers + GitHub); gerçek cihaz kabulü bekleniyor (`docs/DEVICE_CHECKLIST.md`). Arka uç yoktur; tüm kişisel veriler cihazda tutulur.

## 2. Referans kuralları

- Onaylı tasarım: `References/Ufuk_ Bilgiye Açılan Zarif Yol.png` (1448×1086, 4 telefon ekranı).
- `References/` içindeki dosyalar **asla değiştirilmez, taşınmaz veya silinmez**. Yalnızca okunur.
- Görsel kararlar bu referansa göre verilir; çelişki olursa referans kazanır.
- Benzerlik yüzdesi **ölçülmeden yazılmaz**. Karşılaştırma `docs/reports/evidence/phase-01/15-reference-comparison.png` gibi yan yana görsellerle yapılır.

## 3. Tasarımın korunması

- Renk, yazı, boşluk ve gölge değerleri `src/styles/tokens.css` (`--ufuk-*`) ve `src/styles/global.css` (`@theme`) içindedir. Bileşenlerde yeni sabit renk eklemek yerine token kullanın.
- Fontlar yereldir (`@fontsource-variable/*`). CDN font eklemeyin.
- İkonlar `src/components/icons.tsx` içindeki özel SVG'lerdir; ikon kütüphanesi eklemeyin.
- Marka varlıkları `scripts/brand/` betikleriyle üretilir; elle düzenlenen PNG yoktur.
- Koyu tema, XP/seri, bildirim sistemi bu aşamada kapsam dışıdır.
- Erişilebilirlik ve `prefers-reduced-motion` desteği geriletilemez.

## 4. Teknoloji yığını

React 19, TypeScript strict (`noUncheckedIndexedAccess` açık), Vite 8, Tailwind CSS 4 (`@tailwindcss/vite`), Motion (`motion/react`), React Router (bildirimsel `BrowserRouter`), Vitest + Testing Library + jsdom, Playwright (Chromium), sharp (görsel/ikon üretimi), oxlint.

## 5. Graphify

Graphify yerel olarak kuruludur (`graphify` CLI, sürüm 0.9.123). Kod grafiği `graphify-out/` altındadır (`graph.json`, `graph.html`, `GRAPH_REPORT.md`). Analiz dışı bırakılanlar `.graphifyignore` dosyasındadır (node_modules, dist, test çıktıları, görseller, fontlar, References, kanıt görüntüleri).

Doğrulanmış komutlar (`graphify --help` çıktısından):

```powershell
graphify extract . --code-only    # yerel AST çıkarımı, API anahtarı gerekmez
graphify cluster-only .           # GRAPH_REPORT.md ve topluluk adları
graphify update .                 # kod değişikliğinden sonra yeniden çıkarım
graphify query "<soru>"
graphify god-nodes
```

Mimari bir soru sorulduğunda önce `graphify-out/GRAPH_REPORT.md` okunmalıdır. Kodda yapısal değişiklikten sonra `graphify update .` çalıştırın.

## 6. Test komutları

```powershell
npm run typecheck
npm run lint
npm test
npm run build
npx playwright test --project=mobile
npm run evidence
```

Bir aşama "tamamlandı" sayılmadan önce bunların hepsi geçmelidir.

## 7. Faz yöntemi

1. Referansı ve mevcut durumu incele.
2. Uygula (küçük, gözden geçirilebilir değişiklikler).
3. 390×844'te referansla görsel karşılaştırma; birden fazla iyileştirme turu.
4. Testler + kanıt ekran görüntüleri.
5. Belgeleri ve `docs/PROJECT_STATUS.md`'yi güncelle.
6. Türkçe faz raporu yaz; yapılmayanları açıkça belirt.
7. Kullanıcı onayını bekle.

## 8. Kullanıcı onayı gerektirenler

- Bir sonraki faza geçmek (kullanıcı görsel onay vermeden **geçilmez**).
- Git remote eklemek, push, GitHub deposu oluşturmak.
- Yayın / Cloudflare deployment.
- Git kimliği oluşturmak (kullanıcıya ait olmayan kimlik oluşturulmaz).
- Global paket güncellemeleri, sistem ayarı değişiklikleri.
- Lisansı belirsiz görsel veya içerik eklemek.

## 9. Dürüstlük

Yapılmamış işlem tamamlanmış gibi raporlanmaz. Fiziksel cihaz testi yapılmadıysa bu açıkça yazılır. Uydurma kaynak, DOI veya yazar eklenmez.
