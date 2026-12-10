import type { ArticleDraft } from '../../types/content'
import { images } from '../images'

export const blackholes: ArticleDraft = {
  id: 'a-black-holes',
  slug: 'kara-delikler-hakkinda-bilinenler',
  title: 'Kara Delikler Hakkında Bilinenler',
  category: 'bilim',
  author: 'Ufuk Editör Ekibi',
  featured: true,
  summary:
    'Işığın bile kaçamadığı bu bölgeler bir zamanlar yalnızca denklemlerde vardı. Bugün onları duyabiliyor ve gölgelerini görüntüleyebiliyoruz.',
  coverImage: images.blackhole,
  thumbImage: images.blackholeThumb,
  highlights: [
    {
      title: 'Öne Çıkan',
      text: 'Kara deliğin kendisi görünmez; gördüğümüz, çevresinde dönen ve ısınarak ışıyan madde ile bu maddenin oluşturduğu gölgedir.',
    },
  ],
  content: [
    {
      type: 'paragraph',
      text: 'Einstein’ın genel görelilik kuramı, kütlenin uzay-zamanı büktüğünü söyler. 1916’da Karl Schwarzschild bu denklemlerin bir çözümünü buldu: Yeterince küçük bir hacme sıkışmış kütle, çevresinde hiçbir şeyin —ışığın bile— geri dönemeyeceği bir sınır oluşturabiliyordu. Bu sınıra bugün “olay ufku” diyoruz.',
    },
    { type: 'heading', text: 'Nasıl oluşurlar?' },
    {
      type: 'paragraph',
      text: 'Yıldız kütleli kara delikler, Güneş’ten çok daha büyük kütleli yıldızların yaşamlarının sonunda kendi kütleçekimleri altında çökmesiyle oluşur. Galaksilerin merkezlerinde ise Güneş’in milyonlarca hatta milyarlarca katı kütleye sahip süper kütleli kara delikler bulunur. Bunların nasıl bu kadar büyüdüğü hâlâ araştırılıyor.',
    },
    {
      type: 'paragraph',
      text: 'Samanyolu’nun merkezindeki Sagittarius A*, yaklaşık 4 milyon Güneş kütlesindedir. Çevresindeki yıldızların yörüngelerini on yıllar boyunca izleyen Reinhard Genzel ve Andrea Ghez, bu gözlemler nedeniyle Roger Penrose ile birlikte 2020 Nobel Fizik Ödülü’nü paylaştı.',
    },
    { type: 'heading', text: 'Kara delikleri “duymak” ve “görmek”' },
    {
      type: 'paragraph',
      text: '2015’te LIGO dedektörleri, iki kara deliğin birleşmesiyle oluşan kütleçekim dalgalarını ilk kez doğrudan algıladı. Uzay-zamanın kendisindeki bu küçük titreşimler, evreni gözlemlemek için yepyeni bir pencere açtı.',
    },
    {
      type: 'paragraph',
      text: '2019’da Olay Ufku Teleskobu işbirliği, M87 galaksisinin merkezindeki süper kütleli kara deliğin gölgesini gösteren ilk görüntüyü yayımladı. Dünya’nın farklı noktalarındaki radyo teleskoplarının birlikte çalışmasıyla elde edilen görüntüyü, 2022’de Sagittarius A*’nın görüntüsü izledi.',
    },
    { type: 'heading', text: 'Hâlâ bilmediklerimiz' },
    {
      type: 'paragraph',
      text: 'Stephen Hawking, kuantum etkiler nedeniyle kara deliklerin çok zayıf bir ışınım yayması gerektiğini öne sürdü. Hawking ışınımı kuramsal olarak güçlü biçimde desteklenir; ancak gerçek bir kara delikte henüz gözlenmemiştir. Olay ufkunun içinde ne olduğu ve bilginin kaybolup kaybolmadığı ise fiziğin en derin sorularından biri olmayı sürdürüyor.',
    },
    { type: 'heading', text: "Olay ufkunun yakınında" },
    { type: 'paragraph', text: "Bir kara deliğe yaklaştıkça kütleçekimin etkisi hızla artar. Genel göreliliğe göre güçlü kütleçekim alanında zaman, uzaktaki bir gözlemciye göre daha yavaş akar. Bu etki çok daha zayıf biçimde Dünya’da da vardır: Küresel konumlama uydularındaki saatler, hem bu etkiyi hem de uyduların hızından kaynaklanan etkiyi hesaba katacak şekilde düzeltilir." },
    { type: 'paragraph', text: "Yıldız kütleli küçük bir kara deliğe yaklaşan bir cisim, kütleçekimin ön ve arka tarafı arasındaki büyük farkı nedeniyle boylamasına gerilir. Bilim insanları bu etkiyi esprili biçimde “spagettileşme” olarak adlandırır. Süper kütleli kara deliklerde ise olay ufku çok daha büyük olduğu için bu gerilme, ufuk geçilene kadar belirgin olmayabilir." },
    { type: 'heading', text: "Kara delikler her şeyi yutar mı?" },
    { type: 'paragraph', text: "Popüler kültürde kara delikler evrendeki her şeyi içine çeken dev elektrikli süpürgeler gibi anlatılır. Oysa yeterince uzaktan bakıldığında bir kara deliğin kütleçekimi, aynı kütledeki herhangi bir cisimden farklı değildir. Güneş bir anda aynı kütlede bir kara deliğe dönüşseydi, Dünya karanlıkta kalırdı ama yörüngesinde dolanmayı sürdürürdü." },
    { type: 'paragraph', text: "Çevresindeki gazı yutan kara delikler, aslında evrenin en parlak nesnelerinden bazılarını oluşturur. Kuasar adı verilen bu etkin galaksi çekirdeklerinde, kara deliğe doğru sarmallanan madde ısınır ve bütün bir galaksiden daha fazla ışık yayabilir." },
  ],
  sources: [
    {
      label:
        'The Event Horizon Telescope Collaboration (2019). First M87 Event Horizon Telescope Results. I. The Shadow of the Supermassive Black Hole. The Astrophysical Journal Letters, 875, L1.',
    },
    {
      label:
        'Abbott, B. P. ve diğerleri — LIGO Scientific Collaboration ve Virgo Collaboration (2016). Observation of Gravitational Waves from a Binary Black Hole Merger. Physical Review Letters, 116, 061102.',
    },
    { label: 'The Nobel Prize in Physics 2020 — NobelPrize.org', url: 'https://www.nobelprize.org/prizes/physics/2020/summary/' },
  ],
}
