# Ufuk

**Öğren, keşfet, derinleş.**

Ufuk; bilim, yapay zekâ, psikoloji ve tarih konularında kısa, kaynaklı okumalar ve hızlı testler sunan bir öğrenme uygulamasıdır. Bu depo **Phase 01 — Premium Visual Foundation** aşamasındaki ön yüz prototipini içerir: `References/` klasöründeki onaylı tasarımın çalışan, duyarlı (responsive) ve test edilmiş bir uygulamaya dönüştürülmüş hâli.

> Durum: Phase 01 kullanıcı incelemesine hazır. Backend, kimlik doğrulama, yapay zekâ API'si ve yayın (deploy) **yoktur**.

## Hızlı başlangıç

```powershell
npm install
npm run dev
```

Geliştirme sunucusu: http://127.0.0.1:5173

## Komutlar

| Komut | Açıklama |
|---|---|
| `npm run dev` | Vite geliştirme sunucusu (127.0.0.1:5173) |
| `npm run build` | Tip kontrolü + üretim derlemesi (`dist/`) |
| `npm run preview` | Üretim derlemesini 4173 portunda sunar |
| `npm run typecheck` | `tsc -b` (strict) |
| `npm run lint` | oxlint |
| `npm test` | Vitest birim testleri |
| `npm run test:e2e` | Playwright (mobil uçtan uca + kanıt görüntüleri) |
| `npm run evidence` | Yalnızca kanıt ekran görüntüleri → `docs/reports/evidence/phase-01/` |
| `npm run icons` | Marka SVG'lerinden PNG ikonlar üretir |
| `npm run images` | `assets-src/originals/` görsellerinden WebP üretir (orijinaller depoda değildir) |

İlk Playwright çalıştırmasından önce: `npx playwright install chromium`.

## Teknoloji

React 19 · TypeScript (strict) · Vite 8 · Tailwind CSS 4 · Motion · React Router · Vitest · Playwright · özel SVG ikonlar · yerel barındırılan açık lisanslı fontlar (Source Serif 4, Inter — OFL-1.1).

## Belgeler

- [CLAUDE.md](CLAUDE.md) / [AGENTS.md](AGENTS.md) — yapay zekâ ajanları için çalışma kuralları
- [docs/PROJECT_VISION.md](docs/PROJECT_VISION.md)
- [docs/ROADMAP.md](docs/ROADMAP.md)
- [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md)
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)
- [docs/CONTENT_MODEL.md](docs/CONTENT_MODEL.md)
- [docs/ASSET_LICENSES.md](docs/ASSET_LICENSES.md)
- [docs/PROJECT_STATUS.md](docs/PROJECT_STATUS.md)
- [docs/reports/PHASE_01_VISUAL_FOUNDATION_TR.md](docs/reports/PHASE_01_VISUAL_FOUNDATION_TR.md)
