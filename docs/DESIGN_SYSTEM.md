# Tasarım sistemi

Kaynak: `References/Ufuk_ Bilgiye Açılan Zarif Yol.png`. Renkler referans görselden piksel örneklemesiyle alınmış, metin renkleri WCAG AA kontrastı için gerektiği yerde koyulaştırılmıştır.

Tokenlar: `src/styles/tokens.css` (`--ufuk-*` CSS değişkenleri) → `src/styles/global.css` içindeki `@theme` ile Tailwind renk/font adlarına eşlenir (ör. `bg-canvas`, `text-ink-soft`, `text-bronze-text`).

## Renkler

| Rol | Token | Değer | Not |
|---|---|---|---|
| Zemin | `--ufuk-canvas` | `#FBF5F0` | Referanstan örneklendi; theme-color |
| Yüzey (kart) | `--ufuk-surface` | `#FCF6F1` | |
| Kabarık kart | `--ufuk-raised-*` | `#FAF2EB → #F5E9DE` | Kategori kartları |
| Kum / çip | `--ufuk-sand` | `#F6E8DA` | Kategori çipi, avatar |
| Vurgu kutusu | `--ufuk-highlight` | `#F5E8DC` | "Öne Çıkan" |
| Seçili | `--ufuk-selected` | `#F2E3D5` | Quiz seçili seçenek |
| İlerleme rayı | `--ufuk-track` | `#F3E6D9` | |
| Alt menü | `--ufuk-nav` | `#FCF7F3` | |
| Çizgi | `--ufuk-line` / `-soft` / `-strong` | `#EBDCCF` / `#F0E5DB` / `#B8977A` | |
| Bronz vurgu | `--ufuk-accent` | `#B58859` | İlerleme çubuğu, aktif nokta |
| Bronz (ikon) | `--ufuk-bronze` | `#A8794B` | |
| Bronz metin | `--ufuk-bronze-text` | `#8F663E` | Zemin üzerinde AA |
| Birincil düğme | `--ufuk-button-*` | `#9A785A → #7E5D3D` | Referans `#A37E5F → #8D6744`; krem metin kontrastı için koyulaştırıldı |
| Mürekkep | `--ufuk-ink` | `#2E241E` | Başlıklar |
| Gövde | `--ufuk-ink-body` | `#4A3E37` | |
| Yumuşak | `--ufuk-ink-soft` | `#6B5D54` | Zeminde 5.85:1 |
| Soluk | `--ufuk-ink-muted` | `#7A6C62` | Zeminde 4.68:1 |

## Tipografi

- **Başlıklar / marka:** Source Serif 4 (değişken, optik boyut). Başlıklarda `text-wrap: balance`; quiz sorusunda referanstaki satır kırılımı için `pretty`.
- **Arayüz ve gövde:** Inter (değişken, optik boyut).
- 390 px ölçekleri: ana sayfa başlığı 25.5 px/600; makale başlığı 30 px; koleksiyon başlığı 31 px/500; kart başlığı 18.5 px/600; quiz sorusu 27 px; gövde metni 16.5 px / 1.72.

## Boşluk ve şekil

- Yatay kenar boşluğu: 22–24 px (`--ufuk-gutter`).
- Yarıçaplar: öne çıkan kart 20, kategori kartı 16, liste kartı 17, küçük görsel 13, quiz seçeneği 15, makale içerik yüzeyi üst köşeleri 26, arama ve düğmeler tam yuvarlak.
- Gölgeler: yumuşak, sıcak tonlu (`--ufuk-shadow-card`, `-raised`, `-nav`).
- Alt menü yüksekliği 64 px + güvenli alan (`env(safe-area-inset-bottom)`).

## Bileşenler

`CategoryChip` (sm 22 px / md 34 px), `IconButton` (44×44; plain / soft / photo), `BottomNav` + `SideNav` (lg ve üzeri), `Wordmark` + `BrandSymbol`, `Popover` (odak tuzağı, Escape), `Toast` (aria-live, "Geri al"), `Photo` (srcSet, odak noktası), `ArticleListCard`, `FeaturedCarousel`, `CategoryGrid`, `SearchField`, `BackButton`.

## Hareket

Motion ile giriş animasyonları, kaydet düğmesinde yay (spring), liste ekleme/çıkarma (`AnimatePresence`), quiz ilerleme genişliği. `MotionConfig reducedMotion="user"` ve CSS `prefers-reduced-motion` bloğu ile azaltılmış hareket tercihi uygulanır.

## Duyarlı yerleşim

- < 768 px: telefon düzeni (referans).
- 768–1023 px: daha geniş kartlar, büyük görseller, ortalanmış okuma sütunu.
- ≥ 1024 px: sol kenar çubuğu (marka + slogan + menü), 4 sütunlu kategori ızgarası, alt menü gizli.

## Marka

Sembol: ufuk çizgisinin üzerinden doğan yarım güneş ve onun altında açık bir kitabın sayfaları gibi örtüşen iki kavis. Wordmark: Source Serif 4 (ağırlık 500, opsz 48) harf çizimleri. Kaynak dosyalar `public/brand/`, üretim betikleri `scripts/brand/` ve `scripts/generate-icons.mjs`.
