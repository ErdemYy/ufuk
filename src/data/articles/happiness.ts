import type { ArticleDraft } from '../../types/content'
import { images } from '../images'

export const happiness: ArticleDraft = {
  id: 'a-science-of-happiness',
  slug: 'mutluluk-bilimi',
  title: 'Mutluluk Bilimi',
  category: 'psikoloji',
  author: 'Ufuk Editör Ekibi',
  summary:
    'Psikologlar mutluluğu nasıl ölçüyor, araştırmalar neleri gösteriyor ve hangi popüler iddialar sanıldığı kadar sağlam değil?',
  coverImage: images.statue,
  thumbImage: images.statueThumb,
  highlights: [
    {
      title: 'Öne Çıkan',
      text: 'Araştırmalar tek bir “mutluluk formülü” sunmuyor; ancak yakın ilişkilerin iyi oluşla en tutarlı biçimde ilişkili etkenlerden biri olduğunu gösteriyor.',
    },
  ],
  content: [
    {
      type: 'paragraph',
      text: 'Psikoloji araştırmalarında mutluluk çoğunlukla “öznel iyi oluş” kavramıyla incelenir. Bu kavram; kişinin yaşamından genel olarak ne kadar memnun olduğunu, ne sıklıkla olumlu ve olumsuz duygular yaşadığını birlikte ele alır. Ölçümler çoğu zaman kişinin kendi bildirimine dayanır; bu da sonuçları yorumlarken dikkatli olmayı gerektirir.',
    },
    { type: 'heading', text: 'Alışma etkisi' },
    {
      type: 'paragraph',
      text: 'İnsanlar hem güzel hem de zor olaylara zamanla uyum sağlama eğilimindedir. “Hedonik uyum” denen bu süreç, yeni bir eşyanın ya da bir başarının verdiği sevincin neden kalıcı olmadığını açıklamaya yardımcı olur. 1978’de piyango kazananlarla yapılan ünlü bir çalışma bu fikri popülerleştirdi; ancak örneklemi küçüktü ve sonraki araştırmalar, bazı yaşam olaylarının etkisinin sanıldığından uzun sürebildiğini gösterdi.',
    },
    { type: 'heading', text: 'İlişkilerin gücü' },
    {
      type: 'paragraph',
      text: '1938’de başlayan Harvard Yetişkin Gelişimi Çalışması, katılımcıları ve sonra onların çocuklarını on yıllar boyunca izledi. Çalışmanın en çok vurgulanan bulgularından biri, ilişkilerin kalitesinin ileriki yaşlardaki sağlık ve yaşam doyumuyla güçlü biçimde ilişkili olmasıdır. Bu bir korelasyondur; yine de pek çok farklı çalışmada benzer bir tablo ortaya çıkar.',
    },
    { type: 'heading', text: 'Para mutluluğu artırır mı?' },
    {
      type: 'paragraph',
      text: 'Uzun süre, gelirin belirli bir düzeyden sonra duygusal iyi oluşu artırmadığı düşünüldü. 2023’te farklı sonuçlara ulaşmış araştırmacıların birlikte yürüttüğü bir analiz, daha nüanslı bir tablo çizdi: Çoğu insan için gelir arttıkça iyi oluş da artma eğiliminde. Ancak en mutsuz gruptaki kişilerde bu artış belli bir gelir düzeyinden sonra düzleşiyor.',
    },
    { type: 'heading', text: 'Alışkanlıklar ve öğrenen beyin' },
    {
      type: 'paragraph',
      text: 'Şükran günlüğü tutmak ya da başkalarına iyilik yapmak gibi uygulamalar üzerine yapılan deneylerde genellikle küçük ama ölçülebilir olumlu etkiler bulunur. Bu uygulamaların düzenli tekrarla alışkanlığa dönüşmesi, beynin değişebilme kapasitesiyle de ilişkilidir.',
    },
    {
      type: 'paragraph',
      text: 'Beyin, yeni bir beceri öğrendiğimizde sinir hücreleri arasında yeni bağlantılar kurar ve sık kullanılan bağlantıları güçlendirir. “Nöroplastisite” adı verilen bu özellik, alışkanlıkların neden zamanla kolaylaştığını açıklamaya yardımcı olur. Yine de mutluluğu tek bir beyin bölgesine ya da tek bir alışkanlığa indirgemek mümkün değil.',
    },
    {
      type: 'paragraph',
      text: 'Popüler kitaplarda sık görülen “mutluluğun yüzde 40’ı tamamen bizim elimizde” iddiası da eleştirilmiştir; bu oranın dayandığı hesaplamaların yanlış yorumlandığı öne sürülmüştür. Bilimin sunduğu şey kesin bir formül değil, iyi oluşu destekleyebilecek eğilimlerdir.',
    },
    { type: 'heading', text: "Mutluluk nasıl ölçülür?" },
    { type: 'paragraph', text: "Araştırmacılar çoğu zaman katılımcılardan yaşamlarını 0 ile 10 arasında bir ölçekte değerlendirmelerini ister. Bazı çalışmalar ise gün içinde rastgele anlarda telefonla kısa sorular sorarak o andaki duyguyu kaydeder. Bu iki yöntem farklı şeyler ölçer: Biri yaşamın genel değerlendirmesini, diğeri anlık duygusal deneyimi yakalar. Aynı kişi yaşamından memnun olduğunu söylerken gün içinde sık sık stres yaşayabilir." },
    { type: 'paragraph', text: "Ülkeler arası karşılaştırmalarda da benzer ölçekler kullanılır. Bu karşılaştırmalar; sağlık, sosyal destek, özgürlük duygusu ve güven gibi etkenlerin yaşam değerlendirmeleriyle ilişkili olduğunu gösterir. Yine de kültürel farklılıklar, insanların sorulara nasıl yanıt verdiğini de etkileyebilir." },
    { type: 'heading', text: "Küçük adımlar, gerçekçi beklentiler" },
    { type: 'paragraph', text: "Araştırmaların ortak mesajı, mutluluğun bir varış noktası değil, zaman içinde dalgalanan bir deneyim olduğudur. Uyku, fiziksel etkinlik, anlamlı ilişkiler ve kişinin değer verdiği şeylere zaman ayırması gibi davranışlar, iyi oluşla tutarlı biçimde ilişkilidir. Bununla birlikte bu bulguların çoğu ilişkiseldir; neyin neye yol açtığını kesin olarak söylemek her zaman mümkün değildir." },
    { type: 'paragraph', text: "Psikolojik zorluklar yaşayan kişiler için bu tür öneriler profesyonel desteğin yerini tutmaz. Mutluluk bilimi, herkese uyan bir reçete değil; kendi yaşamımızı daha bilinçli değerlendirmek için kullanabileceğimiz bir bakış açısı sunar." },
  ],
  sources: [
    {
      label:
        'Brickman, P., Coates, D. ve Janoff-Bulman, R. (1978). Lottery winners and accident victims: Is happiness relative? Journal of Personality and Social Psychology, 36(8), 917–927.',
    },
    {
      label:
        'Emmons, R. A. ve McCullough, M. E. (2003). Counting blessings versus burdens. Journal of Personality and Social Psychology, 84(2), 377–389.',
    },
    {
      label:
        'Killingsworth, M. A., Kahneman, D. ve Mellers, B. (2023). Income and emotional well-being: A conflict resolved. Proceedings of the National Academy of Sciences, 120(10).',
    },
    { label: 'Waldinger, R. ve Schulz, M. (2023). The Good Life. Simon & Schuster.' },
  ],
  optionalQuiz: {
    id: 'q-psychology',
    title: 'Mutluluk ve Öğrenen Beyin',
    questions: [
      {
        id: 'q-psy-1',
        category: 'psikoloji',
        prompt: '“Hedonik uyum” neyi ifade eder?',
        options: [
          { id: 'A', text: 'Mutluluğun genetik olarak sabit olmasını.' },
          { id: 'B', text: 'Olayların duygusal etkisinin zamanla azalmasını.' },
          { id: 'C', text: 'Yalnızca olumsuz olaylara alışabilmemizi.' },
          { id: 'D', text: 'Gelir arttıkça mutluluğun hep artmasını.' },
        ],
        correctOptionId: 'B',
        explanation:
          'Hedonik uyum, hem olumlu hem olumsuz olayların duygusal etkisinin zamanla azalarak kişinin önceki düzeyine yaklaşmasıdır.',
      },
      {
        id: 'q-psy-2',
        category: 'psikoloji',
        prompt: 'Harvard Yetişkin Gelişimi Çalışması’nın en çok vurgulanan bulgularından biri nedir?',
        options: [
          { id: 'A', text: 'Yakın ilişkilerin kalitesi yaşam doyumuyla güçlü biçimde ilişkilidir.' },
          { id: 'B', text: 'Mutluluk yalnızca gelire bağlıdır.' },
          { id: 'C', text: 'Kişilik yetişkinlikte hiç değişmez.' },
          { id: 'D', text: 'Yaş ilerledikçe herkes daha mutsuz olur.' },
        ],
        correctOptionId: 'A',
        explanation: 'Çalışma, ilişkilerin kalitesinin ileriki yaşlardaki sağlık ve yaşam doyumuyla güçlü biçimde ilişkili olduğunu öne çıkarır.',
      },
      {
        id: 'q-psy-3',
        category: 'psikoloji',
        prompt: 'Beynimiz yeni bir beceriyi öğrenirken, sinir hücreleri arasında ne olur?',
        options: [
          { id: 'A', text: 'Sinir hücreleri küçülür.' },
          { id: 'B', text: 'Yeni bağlantılar oluşur.' },
          { id: 'C', text: 'Mevcut bağlantılar tamamen silinir.' },
          { id: 'D', text: 'Sadece hafıza ile ilgili bölgeler çalışır.' },
        ],
        correctOptionId: 'B',
        explanation:
          'Öğrenme sırasında sinir hücreleri arasında yeni bağlantılar kurulur ve sık kullanılanlar güçlenir. Buna nöroplastisite denir.',
      },
      {
        id: 'q-psy-4',
        category: 'psikoloji',
        prompt: 'Şükran günlüğü gibi uygulamalarla ilgili deneyler genellikle ne gösterir?',
        options: [
          { id: 'A', text: 'Hiçbir etkisi olmadığını.' },
          { id: 'B', text: 'Kalıcı ve çok büyük etkiler yarattığını.' },
          { id: 'C', text: 'Küçük ama ölçülebilir olumlu etkiler bulunduğunu.' },
          { id: 'D', text: 'Yalnızca çocuklarda işe yaradığını.' },
        ],
        correctOptionId: 'C',
        explanation: 'Bu tür uygulamalarda bulunan etkiler genellikle küçüktür ama ölçülebilir ve olumludur.',
      },
      {
        id: 'q-psy-5',
        category: 'psikoloji',
        prompt: '2023’teki ortak analize göre gelir ve duygusal iyi oluş arasındaki ilişki nasıldır?',
        options: [
          { id: 'A', text: 'Gelir, iyi oluşu hiç etkilemez.' },
          { id: 'B', text: 'Herkes için belli bir gelirden sonra ilişki tamamen kaybolur.' },
          { id: 'C', text: 'Gelir arttıkça herkesin iyi oluşu aynı hızla artar.' },
          { id: 'D', text: 'Çoğu kişide artar; en mutsuz grupta belli bir düzeyden sonra düzleşir.' },
        ],
        correctOptionId: 'D',
        explanation:
          'Analiz, çoğu insan için ilişkinin sürdüğünü; en mutsuz grupta ise belirli bir gelir düzeyinden sonra düzleştiğini gösterdi.',
      },
    ],
  },
}
