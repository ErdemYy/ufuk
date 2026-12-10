# Ufuk

**Öğren, keşfet, derinleş.**

Ufuk, sakin ve Türkçe bir öğrenme uygulamasıdır: 12 alanda kısa, kaynaklı okumalar; hatırlamayı güçlendiren kısa testler ve kişisel bir kitaplık. Her şey tarayıcında, cihazında çalışır. Hesap yok, sunucuda kullanıcı verisi yok, analitik yok.

**Canlı sürüm:** https://ufuk-app.iz-app.workers.dev · [English README](README.md)

## Özellikler

- **Keşfet** — günün keşfi, öne çıkanlar, gerçek sayılarla 12 kategori, seviye filtresi ve sıralama, Türkçe karakterlere duyarlı arama (I/İ, ı/i, â/a).
- **Oku** — okuma konumu ve ilerleme, yazı boyutu ve satır aralığı ayarı, öne çıkanlar, sözlükçe, bağlantılı kaynaklar, her makalede görsel künyesi.
- **Kitaplık** — kaydedilenler, okuma listesi ve adlandırılmış koleksiyonlar (koleksiyonu silmek makaleleri silmez), makale başına düz metin notlar.
- **Öğren** — makale, kategori, günlük, karışık testler ve yanlış cevaplarından oluşan *tekrar* modu; geri bildirim yalnızca renkle değil, simge ve metinle verilir.
- **Verilerin senin** — her şey cihazındaki IndexedDB’de tutulur. `.ufukbackup` dosyası olarak dışa aktar (istersen parolayla AES-256-GCM şifreli), güvenle geri yükle (doğrulama, atomik geri yükleme, güvenlik yedeği) ya da tümünü sil.
- **Kurulabilir PWA** — ilk ziyaretten sonra çevrimdışı çalışır; güncellemeler test, not düzenleme veya geri yükleme sırasında asla uygulanmaz.

## İçerik hakkında

Kitaplıkta şu anda 12 kategoride **48 makale ve 161 soru** ile **83 kaynak** bulunur. Makaleler **yapay zekâ yardımıyla taslak olarak hazırlanmış** ve gösterilen kaynaklarla karşılaştırılmıştır; her makalede editoryal durum, yayın ve gözden geçirme tarihleri belirtilir. Ayrıntılar: [CONTENT_POLICY.md](CONTENT_POLICY.md).

## Başlangıç

```powershell
npm install
npm run dev
```

Komutların tamamı için İngilizce README’deki tabloya bakın. Mimari: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) · Proje durumu: [docs/PROJECT_STATUS.md](docs/PROJECT_STATUS.md).

## Lisans

Kod: [MIT](LICENSE) © erdem (ErdemYy). Görseller ve fontlar kendi lisanslarına tabidir: [docs/ASSET_LICENSES.md](docs/ASSET_LICENSES.md).
