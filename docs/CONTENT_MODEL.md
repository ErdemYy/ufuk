# İçerik modeli

Tipler: `src/types/content.ts`. Veriler: `src/data/`.

## Article

| Alan | Tip | Açıklama |
|---|---|---|
| `id` | string | Benzersiz kimlik |
| `slug` | string | URL parçası (`/makale/:slug`) |
| `title` | string | Başlık |
| `category` | `CategoryId` | `bilim` · `yapay-zeka` · `psikoloji` · `tarih` · `teknoloji` |
| `summary` | string | Özet (başlık altında) |
| `coverImage` / `thumbImage` | `ResponsiveImage` | `src`, `srcSet`, Türkçe `alt`, `focus`, `creditId`, isteğe bağlı `glow` |
| `readingMinutes` | number | **Elle yazılmaz**; metinden hesaplanır |
| `author` | string | Şu an "Ufuk Editör Ekibi" |
| `content` | `ContentBlock[]` | `paragraph` · `heading` · `quote` |
| `highlights` | `Highlight[]` | "Öne Çıkan" kutusu |
| `sources` | `Source[]` | `label` ve isteğe bağlı `url` (yalnızca doğrulanmış adresler) |
| `optionalQuiz` | `Quiz?` | 5 soruluk kısa test |
| `featured` | boolean? | Ana sayfa carousel'inde gösterilir |

Yazarken `ArticleDraft` (= `readingMinutes` hariç `Article`) kullanılır; `src/data/articles/index.ts` okuma süresini ekler.

## Okuma süresi

`src/lib/readingTime.ts`: özet + gövde blokları + öne çıkanlar sözcük sayısı ÷ **180 sözcük/dk** (Türkçe sondan eklemeli yapısı nedeniyle İngilizce için kullanılan 200–250'den düşük seçildi), yukarı yuvarlanır, en az 1 dk. Birim testi her makalenin değerinin bu fonksiyonla eşleştiğini doğrular.

Phase 01'deki makaleler 425–596 sözcüktür; okuma süreleri 2–3 dk çıkar. Referanstaki "6 dk / 7 dk / 8 dk / 9 dk" değerleri, bu değerler uydurulmamak için **taklit edilmemiştir**.

## Quiz

`Quiz { id, title, questions: QuizQuestion[] }`; `QuizQuestion { id, category, prompt, options: [A–D], correctOptionId, explanation }`. Puanlama ve ilerleme: `src/features/quiz/quizLogic.ts`.

Mevcut quizler: `q-earth` (Dünya), `q-psychology` (Mutluluk Bilimi — referanstaki 3. soru birebir), `q-ai` (Yapay Zekâ).

## Mevcut içerik

| Makale | Kategori | Öne çıkan | Quiz |
|---|---|---|---|
| Evrenin Genişleme Hızı Neden Artıyor? | Bilim | ✓ | — |
| Dünya Neden Yaşanabilir Bir Gezegen? | Bilim | — | q-earth |
| Kara Delikler Hakkında Bilinenler | Bilim | ✓ | — |
| Mutluluk Bilimi | Psikoloji | — | q-psychology |
| Yapay Zekâ Gerçekten Nasıl Öğreniyor? | Yapay Zekâ | — | q-ai |
| Antik Yunan'ın Mirası | Tarih | ✓ | — |

## Kaynak kuralları

- Yalnızca gerçek, doğrulanabilir yayınlar/kurumlar. DOI, yazar veya sayfa numarası uydurulmaz.
- URL yalnızca açılıp doğrulandıysa eklenir. Phase 01'de doğrulanan URL'ler: nobelprize.org (Fizik 2011 ve 2020), science.nasa.gov/earth, whc.unesco.org/en/list/404.
- İçerik genel bilgilendirme amaçlıdır; tıbbi/psikolojik tavsiye değildir.

## Kategoriler

`src/data/categories.ts`: Bilim, Yapay Zekâ, Psikoloji, Tarih (ana sayfada), Teknoloji (ana sayfada gösterilmez, henüz içerik yok).
