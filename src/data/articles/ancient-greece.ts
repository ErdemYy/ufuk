import type { ArticleDraft } from '../../types/content'
import { images } from '../images'

export const ancientGreece: ArticleDraft = {
  id: 'a-ancient-greece',
  slug: 'antik-yunanin-mirasi',
  title: 'Antik Yunan’ın Mirası',
  category: 'tarih',
  author: 'Ufuk Editör Ekibi',
  featured: true,
  summary:
    'Demokrasiden felsefeye, tiyatrodan tarih yazımına: Antik Yunan dünyasında filizlenen fikirler bugün hâlâ hayatımızın içinde.',
  coverImage: images.parthenon,
  thumbImage: images.parthenonThumb,
  highlights: [
    {
      title: 'Öne Çıkan',
      text: 'Antik Yunan’ın birçok düşünürü bugünkü Türkiye topraklarında, Ege kıyısındaki İyonya kentlerinde yaşadı.',
    },
  ],
  content: [
    {
      type: 'paragraph',
      text: 'Antik Yunan tek bir devlet değil, ortak bir dil ve kültürü paylaşan çok sayıda bağımsız kent devletinden oluşan bir dünyaydı. Atina, Sparta, Korint ve Ege’nin doğu kıyısındaki Milet gibi kentler; birbirleriyle hem rekabet etti hem de fikir alışverişinde bulundu.',
    },
    { type: 'heading', text: 'Demokrasinin sınırlı başlangıcı' },
    {
      type: 'paragraph',
      text: 'MÖ 508/507’de Kleisthenes’in reformlarıyla Atina’da yurttaşların meclise katılarak doğrudan karar verdiği bir yönetim biçimi gelişti. Ancak bu demokrasi bugünkü anlamda kapsayıcı değildi: Kadınlar, köleler ve kentte yaşayan yabancılar siyasi haklardan yararlanamıyordu.',
    },
    { type: 'heading', text: 'Felsefenin doğuşu' },
    {
      type: 'paragraph',
      text: 'Milet’te yaşayan Thales ve izleyicileri, doğadaki olayları mitlerle değil, gözlem ve akıl yürütmeyle açıklamaya çalıştı. Daha sonra Atina’da Sokrates’in soru sorma yöntemi, Platon’un Akademia’sı ve Aristoteles’in Lykeion’u; etik, siyaset, mantık ve doğa bilimleri üzerine yüzyıllar boyunca tartışılacak eserler ortaya çıkardı.',
    },
    { type: 'heading', text: 'Mimari, tiyatro ve tarih yazımı' },
    {
      type: 'paragraph',
      text: 'Atina Akropolisi’ndeki Parthenon, MÖ 447–432 yılları arasında tanrıça Athena adına inşa edildi. Dor düzenindeki sütunları ve oranlarıyla klasik mimarinin simgelerinden biri oldu. Akropolis bugün UNESCO Dünya Mirası Listesi’nde yer alıyor.',
    },
    {
      type: 'paragraph',
      text: 'Aiskhylos, Sophokles ve Euripides’in tragedyaları insan doğasını ve ahlaki ikilemleri sahneye taşıdı. Halikarnas’ta (bugünkü Bodrum) doğan Herodotos, geçmiş olayları sistemli biçimde araştırıp anlattığı için sıklıkla “tarihin babası” olarak anılır; Thukydides ise savaşı neden-sonuç ilişkileriyle incelemeye çalıştı.',
    },
    { type: 'heading', text: 'Bilimin erken adımları' },
    {
      type: 'paragraph',
      text: 'Helenistik dönemde İskenderiye önemli bir bilim merkezine dönüştü. Öklid’in “Elemanlar”ı geometriyi sistemleştirdi; Eratosthenes, gölge açılarını kullanarak Dünya’nın çevresini şaşırtıcı bir yakınlıkla hesapladı. Bu miras, sonraki dönemlerde İslam dünyası ve Avrupa’daki âlimler tarafından korunarak ve geliştirilerek aktarıldı.',
    },
    { type: 'heading', text: "Olimpiyatlar ve ortak kimlik" },
    { type: 'paragraph', text: "Geleneksel olarak MÖ 776’da başladığı kabul edilen Olimpiya oyunları, Zeus onuruna dört yılda bir düzenlenirdi. Birbirleriyle sık sık savaşan kent devletleri, oyunlar süresince bir ateşkes ilan ederdi. Ortak dil, tapınaklar, kehanet merkezleri ve bu tür festivaller, siyasi olarak bölünmüş Yunan dünyasında ortak bir kültürel kimliğin oluşmasına katkıda bulundu." },
    { type: 'heading', text: "Tıp ve gözlem" },
    { type: 'paragraph', text: "Kos adasında yaşayan Hipokrat ve onun adıyla anılan yazılar, hastalıkları doğaüstü nedenlerle değil, doğal etkenlerle açıklamaya çalıştı. Bugün tıp öğrencilerinin okuduğu andın kökeni bu geleneğe dayandırılır, ancak metin yüzyıllar içinde önemli ölçüde değişmiştir. Hipokrat geleneğindeki dikkatli gözlem ve kayıt tutma vurgusu, sonraki tıp anlayışını derinden etkiledi." },
    { type: 'heading', text: "Miras nasıl aktarıldı?" },
    { type: 'paragraph', text: "Antik Yunan eserlerinin bugüne ulaşması kendiliğinden olmadı. Pek çok metin kayboldu; kalanlar ise kopyalanarak, çevrilerek ve yorumlanarak aktarıldı. Bağdat’taki çeviri faaliyetleri, Bizans kütüphaneleri ve daha sonra Avrupa’daki üniversiteler, bu birikimin korunmasında önemli roller üstlendi." },
    { type: 'paragraph', text: "Antik Yunan’ı anlamak, onu kusursuz bir altın çağ olarak görmek anlamına gelmez. Kölelik, kadınların dışlanması ve sürekli savaşlar da bu dünyanın parçasıydı. Mirasın değeri, hem ilham veren fikirleri hem de sınırlılıkları birlikte görebildiğimizde daha iyi anlaşılır." },
  ],
  sources: [
    { label: 'Herodotos, Tarih (Historiai).' },
    { label: 'Thukydides, Peloponnesos Savaşı’nın Tarihi.' },
    { label: 'Aristoteles, Atinalıların Devleti (Athenaion Politeia).' },
    { label: 'UNESCO World Heritage Centre — Acropolis, Athens', url: 'https://whc.unesco.org/en/list/404' },
  ],
}
