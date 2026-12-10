import type { ArticleDraft } from '../../types/content'
import { images } from '../images'

export const earth: ArticleDraft = {
  id: 'a-earth-habitability',
  slug: 'dunya-neden-yasanabilir',
  title: 'Dünya Neden Yaşanabilir Bir Gezegen?',
  category: 'bilim',
  author: 'Ufuk Editör Ekibi',
  summary:
    'Dünya’yı yaşama elverişli kılan birçok koşulun, nadir bir denge içinde bir araya gelmesiyle oluştuğunu keşfedelim.',
  coverImage: images.earth,
  thumbImage: { ...images.earth, focus: '50% 45%' },
  highlights: [
    {
      title: 'Öne Çıkan',
      text: 'Dünya’daki yaşam, gezegenimizin konumu, atmosferi ve suyun varlığı gibi birçok etkenin uyumuyla mümkün oluyor.',
    },
  ],
  content: [
    {
      type: 'paragraph',
      text: 'Güneş Sistemi’nde sekiz gezegen var; ancak bugüne kadar yaşam izine rastladığımız tek yer Dünya. Bunun nedeni tek bir “şanslı” özellik değil. Gezegenimizi yaşanabilir kılan şey, birbirini destekleyen pek çok koşulun aynı anda ve uzun süre boyunca sürdürülebilmesi.',
    },
    { type: 'heading', text: 'Doğru uzaklık: yaşanabilir kuşak' },
    {
      type: 'paragraph',
      text: 'Dünya, Güneş’ten ortalama yaklaşık 150 milyon kilometre uzakta yörüngede dolanır. Bu mesafe, gökbilimcilerin “yaşanabilir kuşak” adını verdiği bölgenin içinde kalır: Bir gezegenin yüzeyinde suyun sıvı hâlde bulunabileceği uzaklık aralığı. Daha yakında su buharlaşıp uzaya kaçabilir; daha uzakta ise kalıcı olarak donabilir.',
    },
    {
      type: 'paragraph',
      text: 'Yine de uzaklık tek başına yetmez. Venüs, yaşanabilir kuşağın iç sınırına yakın olmasına rağmen yoğun karbondioksit atmosferi nedeniyle yüzeyinde yaklaşık 460 °C sıcaklık taşır. Bu, atmosferin en az konum kadar belirleyici olduğunu gösterir.',
    },
    { type: 'heading', text: 'Isıyı dengeleyen bir atmosfer' },
    {
      type: 'paragraph',
      text: 'Atmosferdeki su buharı, karbondioksit ve metan gibi gazlar, yüzeyden yayılan ısının bir kısmını tutar. Sera etkisi denen bu süreç olmasaydı, Dünya’nın ortalama yüzey sıcaklığı yaklaşık −18 °C olurdu. Gerçekte bu değer yaklaşık 15 °C civarındadır. Yani doğal sera etkisi yaşam için gereklidir; sorun, bu dengenin hızla değişmesidir.',
    },
    {
      type: 'paragraph',
      text: 'Stratosferdeki ozon tabakası ise Güneş’ten gelen zararlı morötesi ışınların büyük bölümünü soğurur. Karadaki yaşamın yaygınlaşması, bu koruyucu tabakanın oluşmasıyla yakından ilişkilidir.',
    },
    { type: 'heading', text: 'Sıvı su ve uzun vadeli iklim döngüleri' },
    {
      type: 'paragraph',
      text: 'Okyanuslar yüzeyin yaklaşık yüzde 71’ini kaplar. Su, kimyasal tepkimeler için mükemmel bir çözücüdür ve büyük ısı sığası sayesinde sıcaklık değişimlerini yumuşatır.',
    },
    {
      type: 'paragraph',
      text: 'Levha tektoniği de bu tabloda önemli bir rol oynar. Karbonat–silikat döngüsü olarak bilinen süreçte karbondioksit; yağmurla kayalara bağlanır, okyanus tabanında birikir ve volkanizmayla yeniden atmosfere döner. Milyonlarca yıllık bu döngünün, iklimi uzun vadede belirli sınırlar içinde tutmaya yardımcı olduğu düşünülüyor.',
    },
    { type: 'heading', text: 'Görünmez kalkan ve sessiz bir dengeleyici' },
    {
      type: 'paragraph',
      text: 'Dünya’nın sıvı dış çekirdeğindeki hareketler bir manyetik alan oluşturur. Bu alan, Güneş rüzgârındaki yüklü parçacıkların büyük bölümünü saptırır. Manyetik alanın atmosferin korunmasına ne ölçüde katkı sağladığı ise bilim insanları arasında hâlâ tartışılan bir konudur.',
    },
    {
      type: 'paragraph',
      text: 'Ay da görünenden daha önemli olabilir. Birçok araştırmacıya göre büyük uydumuz, Dünya’nın eksen eğikliğini yaklaşık 23,4 derece civarında görece kararlı tutarak mevsimlerin aşırı dalgalanmasını sınırlar.',
    },
    { type: 'heading', text: 'Bir denge, bir sorumluluk' },
    {
      type: 'paragraph',
      text: 'Bugün binlerce ötegezegen biliniyor ve bazıları yıldızlarının yaşanabilir kuşağında yer alıyor. Ancak bir gezegenin gerçekten yaşanabilir olup olmadığını anlamak için atmosferini, suyunu ve jeolojik etkinliğini de bilmemiz gerekir. Bu bilgiler çoğu zaman henüz elimizde değil.',
    },
    {
      type: 'paragraph',
      text: 'Dünya’yı özel kılan, bu koşulların milyarlarca yıl boyunca birlikte işleyebilmiş olması. Bu dengenin kırılgan olduğunu bilmek, onu anlamanın ve korumanın ilk adımı.',
    },
    { type: 'heading', text: "Yaşamın tarifi: su, enerji ve kimya" },
    { type: 'paragraph', text: "Biyologlar, bildiğimiz yaşam için genellikle üç temel gereksinimden söz eder: sıvı bir çözücü, bir enerji kaynağı ve karbon, hidrojen, azot, oksijen, fosfor ve kükürt gibi temel elementler. Dünya bu üçünü aynı anda sunar. Güneş ışığı fotosentezi besler; okyanus tabanındaki hidrotermal bacalar ise ışığın hiç ulaşmadığı yerlerde kimyasal enerjiyle yaşayan toplulukları destekler." },
    { type: 'paragraph', text: "Bu ikinci örnek, yaşamın yalnızca güneşli yüzeylerde değil, beklenmedik ortamlarda da var olabileceğini gösterdi. Bu nedenle gökbilimciler, buzla kaplı yüzeylerinin altında sıvı okyanus bulunduğu düşünülen Jüpiter’in uydusu Europa ve Satürn’ün uydusu Enceladus’u da dikkatle inceliyor." },
    { type: 'heading', text: "Uzun bir zaman çizelgesi" },
    { type: 'paragraph', text: "Dünya yaklaşık 4,5 milyar yıl önce oluştu. Bilinen en eski yaşam izlerinin yaşı konusunda tartışmalar sürse de, mikrobiyal yaşamın en az 3,5 milyar yıldır var olduğu genel kabul görür. Atmosferde kalıcı oksijen birikimi ise yaklaşık 2,4 milyar yıl önce, fotosentez yapan mikroorganizmaların etkisiyle başladı. Bugün soluduğumuz havanın kimyası, gezegenle yaşamın milyarlarca yıllık ortak öyküsünün bir sonucudur." },
    { type: 'paragraph', text: "Bu uzun süre boyunca gezegen buzul dönemleri, büyük volkanik olaylar ve kitlesel yok oluşlar yaşadı. Yaşanabilirlik hiçbir zaman sabit bir durum olmadı; Dünya’nın asıl özelliği, bu dalgalanmalara rağmen sıvı suyu ve yaşamı korumayı başarmasıdır." },
  ],
  sources: [
    {
      label:
        'Kasting, J. F., Whitmire, D. P. ve Reynolds, R. T. (1993). Habitable Zones around Main Sequence Stars. Icarus, 101(1), 108–128.',
    },
    {
      label:
        'Laskar, J., Joutel, F. ve Robutel, P. (1993). Stabilization of the Earth’s obliquity by the Moon. Nature, 361, 615–617.',
    },
    { label: 'NASA Science — Earth', url: 'https://science.nasa.gov/earth/' },
  ],
  optionalQuiz: {
    id: 'q-earth',
    title: 'Dünya’nın Yaşanabilirliği',
    questions: [
      {
        id: 'q-earth-1',
        category: 'bilim',
        prompt: '“Yaşanabilir kuşak” neyi tanımlar?',
        options: [
          { id: 'A', text: 'Bir gezegenin en sıcak bölgesini.' },
          { id: 'B', text: 'Yüzeyde suyun sıvı kalabileceği uzaklık aralığını.' },
          { id: 'C', text: 'Atmosferi en kalın gezegenleri.' },
          { id: 'D', text: 'Ay’ın yörüngesindeki güvenli bölgeyi.' },
        ],
        correctOptionId: 'B',
        explanation:
          'Yaşanabilir kuşak, bir yıldız çevresinde gezegen yüzeyinde sıvı suyun bulunabileceği uzaklık aralığıdır.',
      },
      {
        id: 'q-earth-2',
        category: 'bilim',
        prompt: 'Doğal sera etkisi olmasaydı Dünya’nın ortalama yüzey sıcaklığı yaklaşık kaç olurdu?',
        options: [
          { id: 'A', text: 'Yaklaşık 15 °C' },
          { id: 'B', text: 'Yaklaşık 30 °C' },
          { id: 'C', text: 'Yaklaşık −18 °C' },
          { id: 'D', text: 'Yaklaşık −80 °C' },
        ],
        correctOptionId: 'C',
        explanation:
          'Sera gazları olmadan ortalama sıcaklık yaklaşık −18 °C olurdu; bugünkü ortalama yaklaşık 15 °C’dir.',
      },
      {
        id: 'q-earth-3',
        category: 'bilim',
        prompt: 'Ozon tabakasının yaşam için temel katkısı nedir?',
        options: [
          { id: 'A', text: 'Zararlı morötesi ışınların çoğunu soğurur.' },
          { id: 'B', text: 'Gezegenin manyetik alanını üretir.' },
          { id: 'C', text: 'Okyanusların tuzluluğunu dengeler.' },
          { id: 'D', text: 'Ay’ın çekim etkisini azaltır.' },
        ],
        correctOptionId: 'A',
        explanation: 'Stratosferdeki ozon, Güneş’ten gelen zararlı morötesi ışınların büyük bölümünü soğurur.',
      },
      {
        id: 'q-earth-4',
        category: 'bilim',
        prompt: 'Dünya’nın manyetik alanı nereden kaynaklanır?',
        options: [
          { id: 'A', text: 'Atmosferdeki şimşeklerden.' },
          { id: 'B', text: 'Ay’ın çekim kuvvetinden.' },
          { id: 'C', text: 'Okyanus akıntılarından.' },
          { id: 'D', text: 'Sıvı dış çekirdekteki hareketlerden.' },
        ],
        correctOptionId: 'D',
        explanation: 'Sıvı demir–nikel dış çekirdekteki akışlar, “jeodinamo” adı verilen süreçle manyetik alanı oluşturur.',
      },
      {
        id: 'q-earth-5',
        category: 'bilim',
        prompt: 'Karbonat–silikat döngüsü iklimi hangi zaman ölçeğinde etkiler?',
        options: [
          { id: 'A', text: 'Günler içinde.' },
          { id: 'B', text: 'Yalnızca mevsimler boyunca.' },
          { id: 'C', text: 'Milyonlarca yıllık süreçlerde.' },
          { id: 'D', text: 'Yalnızca buzul çağlarında.' },
        ],
        correctOptionId: 'C',
        explanation:
          'Bu döngü kayaların aşınması, çökelme ve volkanizma yoluyla işler; etkisi milyonlarca yıllık ölçeklerde ortaya çıkar.',
      },
    ],
  },
}
