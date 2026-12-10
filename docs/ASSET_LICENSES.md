# Varlık lisansları

Bu dosya, uygulamada kullanılan tüm üçüncü taraf görsel ve font varlıklarının kaynağını ve lisansını kaydeder. Tam Commons meta verisi (açıklama, yazar, lisans alanları) `assets-src/commons-metadata.json` dosyasındadır. Yüksek çözünürlüklü orijinaller `assets-src/originals/` altında yerel olarak tutulur ve depoya eklenmez (`.gitignore`); uygulamanın kullandığı WebP türevleri `src/assets/images/` altındadır ve `npm run images` ile yeniden üretilir.

## Görseller

| Kullanım | Dosya (Commons) | Yazar / kurum | Lisans | Yapılan değişiklikler |
|---|---|---|---|---|
| Öne çıkan kart: "Evrenin Genişleme Hızı…" | [Messier 81 HST.jpg](https://commons.wikimedia.org/wiki/File:Messier_81_HST.jpg) | NASA, ESA and the Hubble Heritage Team (STScI/AURA) | Kamu malı (NASA) | Koyu tuvale yerleştirildi, radyal kenar yumuşatma, kırpma, WebP |
| Makale kapağı: "Dünya Neden Yaşanabilir…" | [An orbital sunrise crowns Earth's horizon (iss072e340644)](https://commons.wikimedia.org/wiki/File:An_orbital_sunrise_crowns_Earth%27s_horizon_(iss072e340644).jpg) | NASA Johnson Space Center | Kamu malı (NASA) | Üste düz koyu alan eklendi, kırpma, WebP. Gün doğumu parlaması arayüzde CSS ile eklenir (fotoğrafa işlenmez) |
| Kara delik kapağı ve küçük görsel | [SVS14146 – BH accretion disk viz desktop](https://commons.wikimedia.org/wiki/File:Black_Hole_Desktop_%26_Phone_Wallpapers_(SVS14146_-_BH_accretion_disk_viz_desktop).png) | NASA Scientific Visualization Studio | Kamu malı (NASA) | Kare kırpım, yeniden boyutlandırma, WebP |
| Mutluluk Bilimi (heykel) | [Pentelic Marble Head of Apollo, Kassel Type (28268953276)](https://commons.wikimedia.org/wiki/File:Pentelic_Marble_Head_of_Apollo,_Kassel_Type,_Roman_2nd_C._AD_Copy_of_Greek_Bronze_Original,_c._470-460_BC_(28268953276).jpg) | Gary Todd | CC0 1.0 | Kare kırpım, hafif sıcak ton (recomb), WebP |
| Yapay zekâ (robot) | [Sophia (robot).jpg](https://commons.wikimedia.org/wiki/File:Sophia_(robot).jpg) | ITU Pictures (Flickr) | **CC BY 2.0** — atıf zorunlu | Kırpma, yeniden boyutlandırma, WebP. Atıf makale sayfasının altındaki görsel künyesinde gösterilir |
| Antik Yunan (Parthenon) | [Parthenon south edge Acropolis Athens.jpg](https://commons.wikimedia.org/wiki/File:Parthenon_south_edge_Acropolis_Athens.jpg) | Jebulon | CC0 1.0 | Kare kırpım, hafif sıcak ton, WebP |

Reddedilen aday: *Ameca Generation 1.jpg* (CC BY-SA 4.0) — "kendi eseri" beyanı tartışmalı olduğu için kullanılmadı.

Not: Referans tasarımdaki görseller **kullanılmamıştır**; benzer kompozisyona sahip lisanslı görseller seçilmiştir. Bu nedenle fotoğrafların içerikleri referanstan farklıdır (ör. robot görseli, kara delik görselleştirmesi).

NASA görselleri NASA'nın medya kullanım ilkelerine göre genellikle telif kapsamında değildir; NASA logosu/onayı ima edilmez.

## Fontlar

| Font | Paket | Lisans |
|---|---|---|
| Source Serif 4 (değişken, opsz) | `@fontsource-variable/source-serif-4` 5.3.2 | SIL Open Font License 1.1 |
| Inter (değişken, opsz) | `@fontsource-variable/inter` 5.3.1 | SIL Open Font License 1.1 |

Fontlar npm paketinden derlemeye dahil edilir ve uygulama ile birlikte sunulur; CDN kullanılmaz.

## Marka varlıkları

Ufuk logosu, sembolü, wordmark'ı, favicon ve uygulama ikonları bu proje için üretilmiştir (`scripts/brand/`). Wordmark, Source Serif 4 (OFL-1.1) harf çizimlerinden yola dönüştürülmüştür; OFL, font çıktısı olarak üretilen logo/grafiklerin kullanımına izin verir.

## İkonlar

Arayüz ikonları (`src/components/icons.tsx`) bu proje için elle çizilmiş SVG'lerdir; üçüncü taraf ikon kütüphanesi kullanılmamıştır.
