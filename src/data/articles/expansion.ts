import type { ArticleDraft } from '../../types/content'
import { images } from '../images'

export const expansion: ArticleDraft = {
  id: 'a-cosmic-expansion',
  slug: 'evrenin-genisleme-hizi',
  title: 'Evrenin Genişleme Hızı Neden Artıyor?',
  category: 'bilim',
  author: 'Ufuk Editör Ekibi',
  featured: true,
  summary:
    'Evrenin genişlediğini yaklaşık bir asırdır biliyoruz. Asıl sürpriz, bu genişlemenin yavaşlamak yerine hızlanıyor olmasıydı.',
  coverImage: images.galaxy,
  thumbImage: images.galaxy,
  highlights: [
    {
      title: 'Öne Çıkan',
      text: 'Hızlanan genişlemenin nedeni “karanlık enerji” olarak adlandırılıyor; ancak bu enerjinin gerçekte ne olduğu henüz bilinmiyor.',
    },
  ],
  content: [
    {
      type: 'paragraph',
      text: '1920’lerde Georges Lemaître ve Edwin Hubble’ın çalışmaları, uzak galaksilerin bizden uzaklaştığını ve daha uzaktakilerin daha hızlı uzaklaştığını gösterdi. Bu, evrenin genişlediği anlamına geliyordu. Genişleyen şey galaksilerin “içinden geçtiği” bir boşluk değil, uzayın kendisidir.',
    },
    { type: 'heading', text: '1998’in beklenmedik sonucu' },
    {
      type: 'paragraph',
      text: 'Kütleçekimin, maddeyi birbirine doğru çektiği için genişlemeyi zamanla yavaşlatması bekleniyordu. 1990’ların sonunda iki bağımsız ekip, bu yavaşlamayı ölçmek için çok uzaktaki Tip Ia süpernovaları inceledi. Bu patlamalar yaklaşık aynı gerçek parlaklığa sahip oldukları için “standart mum” olarak kullanılabiliyordu.',
    },
    {
      type: 'paragraph',
      text: 'Sonuç şaşırtıcıydı: Uzak süpernovalar beklenenden daha sönüktü, yani daha uzaktaydılar. Bu, evrenin genişlemesinin son birkaç milyar yıldır hızlandığını gösteriyordu. Saul Perlmutter, Brian Schmidt ve Adam Riess bu keşif nedeniyle 2011 Nobel Fizik Ödülü’nü aldı.',
    },
    { type: 'heading', text: 'Karanlık enerji: adı olan bir bilinmez' },
    {
      type: 'paragraph',
      text: 'Hızlanmanın ardındaki etkene “karanlık enerji” deniyor. Kozmik mikrodalga arka plan ışımasının ölçümleriyle birlikte değerlendirildiğinde, evrenin toplam enerji içeriğinin yaklaşık yüzde 68’inin karanlık enerji, yaklaşık yüzde 27’sinin karanlık madde ve yalnızca yaklaşık yüzde 5’inin bildiğimiz sıradan madde olduğu tahmin ediliyor.',
    },
    {
      type: 'paragraph',
      text: 'En basit açıklama, Einstein’ın denklemlerindeki “kozmolojik sabit”tir: Uzayın kendisine ait, zamanla değişmeyen bir enerji yoğunluğu. Ancak bu sabitin teorik olarak beklenen değeri ile gözlenen değer arasındaki büyük uyumsuzluk, fiziğin çözülmemiş sorularından biridir.',
    },
    { type: 'heading', text: 'Açık sorular' },
    {
      type: 'paragraph',
      text: 'Bugünkü genişleme hızını gösteren Hubble sabiti, farklı yöntemlerle ölçüldüğünde birbiriyle tam uyuşmayan değerler veriyor. Yakın evrendeki yıldız ve süpernova ölçümleri ile erken evrene dayanan hesaplamalar arasındaki bu fark “Hubble gerilimi” olarak biliniyor.',
    },
    {
      type: 'paragraph',
      text: 'Son yıllardaki bazı geniş galaksi taramaları, karanlık enerjinin zaman içinde değişiyor olabileceğine dair ipuçları sundu. Bu sonuçlar heyecan verici; fakat henüz kesin bir keşif düzeyine ulaşmış değil ve yeni verilerle sınanmaya devam ediyor.',
    },
    {
      type: 'paragraph',
      text: 'Kısacası evrenin hızlanarak genişlediğini güçlü kanıtlarla biliyoruz. Neden hızlandığı ise modern kozmolojinin en büyük sorularından biri olmaya devam ediyor.',
    },
    { type: 'heading', text: "Genişleyen uzay ne demek?" },
    { type: 'paragraph', text: "Genişlemeyi anlamak için sık kullanılan bir benzetme, üzerinde noktalar çizilmiş bir balonun şişirilmesidir. Balon büyüdükçe her nokta diğerlerinden uzaklaşır; hiçbir nokta “merkez” değildir. Benzer biçimde, evrende de genişlemenin bir merkezi yoktur. Hangi galaksiden bakarsanız bakın, uzak galaksilerin uzaklaştığını görürsünüz." },
    { type: 'paragraph', text: "Bu genişleme her şeyi büyütmez. Kütleçekimle birbirine bağlı yapılar, örneğin Güneş Sistemi, Samanyolu ya da yerel galaksi grubumuz, genişlemeyle birlikte büyümez. Hatta komşumuz Andromeda galaksisi bize yaklaşmaktadır. Genişleme, galaksi kümeleri arasındaki çok büyük ölçeklerde belirgin hâle gelir." },
    { type: 'heading', text: "Işığın kızıla kayması" },
    { type: 'paragraph', text: "Gökbilimciler uzaklaşma hızını, galaksilerin ışığındaki “kırmızıya kayma” ile ölçer. Uzay genişlerken içinden geçen ışığın dalga boyu da uzar ve tayftaki çizgiler kırmızı uca doğru kayar. Kayma ne kadar büyükse, ışık yola çıktığından bu yana evren o kadar çok genişlemiş demektir. Uzaklığın ayrıca ölçülmesiyle birlikte bu veri, genişlemenin zaman içindeki öyküsünü yeniden kurmayı sağlar." },
    { type: 'paragraph', text: "Hesaplamalar, genişlemenin evrenin ilk milyarlarca yılında kütleçekim nedeniyle yavaşladığını, yaklaşık beş ila altı milyar yıl önce ise hızlanmaya başladığını gösteriyor. Bu dönüm noktası, madde yoğunluğunun genişlemeyle seyrelmesi ve karanlık enerjinin etkisinin baskın hâle gelmesiyle açıklanıyor." },
  ],
  sources: [
    {
      label:
        'Riess, A. G. ve diğerleri (1998). Observational Evidence from Supernovae for an Accelerating Universe and a Cosmological Constant. The Astronomical Journal, 116, 1009.',
    },
    {
      label:
        'Perlmutter, S. ve diğerleri (1999). Measurements of Ω and Λ from 42 High-Redshift Supernovae. The Astrophysical Journal, 517, 565.',
    },
    {
      label: 'Planck Collaboration (2020). Planck 2018 results. VI. Cosmological parameters. Astronomy & Astrophysics, 641, A6.',
    },
    { label: 'The Nobel Prize in Physics 2011 — NobelPrize.org', url: 'https://www.nobelprize.org/prizes/physics/2011/summary/' },
  ],
}
