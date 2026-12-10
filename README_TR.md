<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/showcase/logo-dark.svg" />
  <img src="public/brand/ufuk-logo.svg" width="150" alt="Ufuk" />
</picture>

### Öğren, keşfet, derinleş.

Sakin, Türkçe bir öğrenme uygulaması: kısa ve kaynaklı okumalar, kısa testler ve yalnızca cihazında duran kişisel bir kitaplık.

[**Ufuk’u aç →**](https://ufuk-app.iz-app.workers.dev)

[![CI](https://github.com/ErdemYy/ufuk/actions/workflows/ci.yml/badge.svg)](https://github.com/ErdemYy/ufuk/actions/workflows/ci.yml)
[![Sürüm](https://img.shields.io/github/v/release/ErdemYy/ufuk?color=a8794b&label=s%C3%BCr%C3%BCm)](https://github.com/ErdemYy/ufuk/releases/latest)
[![Lisans: MIT](https://img.shields.io/badge/lisans-MIT-8f663e)](LICENSE)
[![PWA](https://img.shields.io/badge/PWA-%C3%A7evrimd%C4%B1%C5%9F%C4%B1-82603f)](#uygulama-gibi-kur)

[English](README.md) · Türkçe

</div>

<br />

<p align="center">
  <img src="docs/showcase/hero-tr.jpg" width="100%" alt="Ufuk’u gösteren üç telefon: makale sayfası, öne çıkan galaksi yazısıyla Keşfet ekranı ve bir test sorusu" />
</p>

<br />

<table>
<tr>
<td width="25%" valign="top"><b>12 alan</b><br /><sub>Uzay, tarih, bilim, psikoloji, yapay zekâ, felsefe ve dahası</sub></td>
<td width="25%" valign="top"><b>Kaynaklı okumalar</b><br /><sub>83 kaynak: DOI’li makaleler, müzeler, UNESCO, NASA</sub></td>
<td width="25%" valign="top"><b>Hesap yok</b><br /><sub>Kayıt, çerez, analitik ya da reklam yok</sub></td>
<td width="25%" valign="top"><b>Çevrimdışı çalışır</b><br /><sub>Bir kez kur, bağlantı olmadan okumaya devam et</sub></td>
</tr>
</table>

---

## Her gün yeni bir şey keşfet

Günün keşfinden başla, öne çıkan yazılar arasında kaydır ya da on iki kategoriye göz at. Seviyeye göre süz, sıralamayı değiştir ve Türkçeyi yazdığın gibi ara: *isik* yazınca *Işık*, *INTERNET* yazınca *İnternet* bulunur.

<p align="center">
  <img src="docs/showcase/discover.jpg" width="100%" alt="Kategori ızgarası, Keşfet ana ekranı ve seviye filtreleriyle Uzay kategorisi" />
</p>

## Dikkatine saygı duyan okuma

Her makale birkaç dakikada okunur; bir “Öne Çıkan” kutusu, kısa bir sözlükçe ve dayandığı kaynaklarla gelir. Ufuk kaldığın yeri hatırlar; yazı boyutunu ve satır aralığını sen seçersin. Her görselin künyesi ve lisansı gösterilir.

<p align="center">
  <img src="docs/showcase/read.jpg" width="100%" alt="Makale metni, kapak fotoğraflı makale başlığı ve okuma ayarları paneli" />
</p>

## Öğren, sonra kendini sına

Her makale kısa bir testle biter. Yanlış cevaplar yalnızca işaretlenmez, açıklanır ve daha sonra *tekrar* turunda karşına çıkar. Kategori testleri, günlük test ve karışık test de vardır. Doğru ve yanlış hiçbir zaman yalnızca renkle değil, simge ve metinle gösterilir.

<p align="center">
  <img src="docs/showcase/learn.jpg" width="100%" alt="Seçilmiş cevaplı bir test sorusu, doğru cevabı açıklayan geri bildirim ve sonuç özeti" />
</p>

## Kitaplığın, cihazında

Makaleleri kaydet, okuma listesi tut, koleksiyonlar oluştur ve not al. Her şey tarayıcının kendi veritabanında (IndexedDB) saklanır, hiçbir yere gönderilmez. İstediğin zaman `.ufukbackup` dosyası olarak dışa aktar, istersen parolayla kilitle (AES-256-GCM) ve başka bir cihazda geri yükle.

<p align="center">
  <img src="docs/showcase/library.jpg" width="100%" alt="Kaydedilen makaleler listesi, okuma istatistikli profil ekranı ve veri ve yedekleme ekranı" />
</p>

## Uygulama gibi kur

Ufuk bir Progressive Web App’tir. Ana ekranına eklediğinde tam ekran açılır ve bağlantı olmadan da çalışır. Güncellemeler, testini, notunu ya da geri yüklemeni bitirene kadar bekler.

<p align="center">
  <img src="docs/showcase/devices.jpg" width="100%" alt="Masaüstü tarayıcıda, tablette ve telefonda Ufuk" />
</p>

<p align="center">
  <img src="docs/showcase/gallery.jpg" width="100%" alt="Yan yana altı ekran: karşılama, Keşfet, makale, test geri bildirimi, kitaplık ve profil" />
</p>

---

## İçerik hakkında

Kitaplıkta şu anda 12 kategoride **48 makale ve 161 soru** ile **83 kaynak** bulunur. Makaleler **yapay zekâ yardımıyla taslak olarak hazırlanmış** ve gösterilen kaynaklarla karşılaştırılmıştır; henüz bir alan uzmanı tarafından incelenmemiştir. Her makalede editoryal durum, yayın tarihi ve son gözden geçirme tarihi yazar. Düzeltmeler çok değerli: [CONTENT_POLICY.md](CONTENT_POLICY.md) ve [CONTRIBUTING.md](CONTRIBUTING.md).

## Tasarımdan gelen gizlilik

|  |  |
|---|---|
| **Hesap** | Yok. Kaydolacak bir şey yok. |
| **Verilerin** | Tarayıcında kalır. Ufuk’un sunucu tarafı yoktur. |
| **İzleme** | Analitik, çerez, reklam ya da üçüncü taraf isteği yok. |
| **Yedekler** | Cihazında oluşturulur ve okunur; parolayla şifreleme isteğe bağlıdır. |
| **Yayın** | Sıkı Content-Security-Policy, HSTS ve diğer güvenlik başlıkları ([`public/_headers`](public/_headers)). |

Bir güvenlik açığı mı buldun? Lütfen [SECURITY.md](SECURITY.md) dosyasındaki adımları izle.

## Geliştiriciler için

<details>
<summary><b>Yerelde çalıştır</b></summary>

<br />

Node.js 24 veya üstü gerekir.

```powershell
git clone https://github.com/ErdemYy/ufuk.git
cd ufuk
npm install
npm run dev          # http://127.0.0.1:5173
```

| Komut | Ne yapar |
|---|---|
| `npm run build` | İçeriği derler, tip denetimi yapar ve `dist/` içine paketler |
| `npm run typecheck` · `npm run lint` | Sıkı TypeScript · oxlint |
| `npm test` | Birim testleri: içerik, test motoru, veri katmanı, yedekleme ve geri yükleme |
| `npx playwright test --project=mobile` | 390×844 ekranda uçtan uca testler |
| `npm run content:validate` | Her makale, soru, kaynak ve görseli şemaya göre denetler |
| `npm run content:check-sources` | Kaynak URL ve DOI’lerini ağ üzerinden denetler (CI’da çalışmaz) |
| `npm run deploy` | Derler ve Cloudflare Workers’a yayınlar |

Makaleler [`content/`](content/) içinde, her biri ayrı bir JSON dosyası olarak durur ve derleme sırasında `src/generated/` içine dönüştürülür. Mimari notları: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) · Proje durumu: [docs/PROJECT_STATUS.md](docs/PROJECT_STATUS.md).

Bu sayfadaki ürün görselleri, uygulamanın gerçek ekran görüntülerinden [`scripts/showcase/`](scripts/showcase/) ile üretilir. Cihaz çerçeveleri CSS ile çizilmiştir; fotoğraf değildir.

</details>

<details>
<summary><b>Teknoloji</b></summary>

<br />

React 19 · TypeScript (strict) · Vite · Tailwind CSS 4 · Motion · React Router · Dexie (IndexedDB) · Zod · fflate · vite-plugin-pwa (Workbox) · Vitest · Playwright · Cloudflare Workers Static Assets

</details>

## Lisans

Kod [MIT Lisansı](LICENSE) ile yayımlanmıştır © erdem (ErdemYy). Görseller ve fontlar kendi lisanslarına tabidir: [docs/ASSET_LICENSES.md](docs/ASSET_LICENSES.md).
