import type { ArticleDraft } from '../../types/content'
import { images } from '../images'

export const aiLearning: ArticleDraft = {
  id: 'a-how-ai-learns',
  slug: 'yapay-zeka-nasil-ogreniyor',
  title: 'Yapay Zekâ Gerçekten Nasıl Öğreniyor?',
  category: 'yapay-zeka',
  author: 'Ufuk Editör Ekibi',
  summary:
    'Bir yapay zekâ modeli kurallarla değil, örneklerle eğitilir. Peki “öğrenmek” bir makine için tam olarak ne anlama geliyor?',
  coverImage: images.robot,
  thumbImage: images.robotThumb,
  highlights: [
    {
      title: 'Öne Çıkan',
      text: 'Sinir ağları, tahminlerindeki hatayı küçültecek biçimde milyonlarca hatta milyarlarca sayısal ağırlığı adım adım ayarlayarak öğrenir.',
    },
  ],
  content: [
    {
      type: 'paragraph',
      text: 'Geleneksel yazılımda bir programcı bilgisayara ne yapacağını adım adım söyler. Makine öğrenmesinde ise model, çok sayıda örnek üzerinden veriler arasındaki örüntüleri kendisi bulur. Örneğin binlerce kedi ve köpek fotoğrafı gören bir model, ikisini ayırt etmeye yarayan özellikleri kendi iç temsillerinde biçimlendirir.',
    },
    { type: 'heading', text: 'Yapay sinir ağları' },
    {
      type: 'paragraph',
      text: 'Günümüz yapay zekâsının büyük bölümü yapay sinir ağlarına dayanır. Bu ağlar, katmanlar hâlinde dizilmiş basit hesaplama birimlerinden oluşur. Birimler arasındaki her bağlantının bir “ağırlığı” vardır. Biyolojik beyinden esinlenmiş olsalar da yapay sinir ağları beynin birebir kopyası değildir.',
    },
    { type: 'heading', text: 'Hata yaparak öğrenmek' },
    {
      type: 'paragraph',
      text: 'Eğitim sırasında model bir tahmin yapar ve bu tahminin doğru cevaptan ne kadar uzak olduğu bir “kayıp fonksiyonu” ile ölçülür. Ardından geri yayılım (backpropagation) adı verilen yöntemle her ağırlığın bu hataya katkısı hesaplanır ve ağırlıklar hatayı azaltacak yönde çok küçük miktarlarda güncellenir. Bu süreç milyonlarca kez tekrarlanır.',
    },
    { type: 'heading', text: 'Büyük dil modelleri' },
    {
      type: 'paragraph',
      text: 'Sohbet edebilen dil modelleri, ilk aşamada çok büyük metin koleksiyonları üzerinde bir sonraki kelime parçasını tahmin etmek üzere eğitilir. 2017’de tanıtılan “transformer” mimarisi, modellerin bir cümledeki uzak kelimeler arasındaki ilişkileri verimli biçimde öğrenmesini sağladı. Ardından modeller, insan geri bildirimiyle daha yararlı ve güvenli yanıtlar verecek şekilde ince ayardan geçirilir.',
    },
    { type: 'heading', text: 'Sınırlar ve açık tartışmalar' },
    {
      type: 'paragraph',
      text: 'Bu modeller etkileyici sonuçlar üretse de yanlış bilgiyi kendinden emin bir dille sunabilir. Eğitim verisindeki önyargıları da yansıtabilirler. Bir modelin dili gerçekten “anlayıp anlamadığı” ise araştırmacılar arasında hâlâ tartışılan bir konudur. Bu yüzden yapay zekâ çıktıları, özellikle önemli kararlarda, insan değerlendirmesiyle birlikte kullanılmalıdır.',
    },
    { type: 'heading', text: "Üç temel öğrenme biçimi" },
    { type: 'paragraph', text: "Denetimli öğrenmede model, doğru cevapları önceden etiketlenmiş örneklerle eğitilir; örneğin her e-postanın “istenmeyen” olup olmadığı belirtilmiştir. Denetimsiz öğrenmede etiket yoktur; model verideki benzerlikleri ve grupları kendisi bulmaya çalışır. Pekiştirmeli öğrenmede ise bir sistem, deneme yanılma yoluyla davranır ve aldığı ödül ya da cezaya göre stratejisini geliştirir. Satranç ve Go oynayan programlar bu yaklaşımın bilinen örnekleridir." },
    { type: 'paragraph', text: "Pratikte bu yöntemler sıklıkla birlikte kullanılır. Büyük dil modellerinin eğitimi de etiketsiz metinle başlayan, ardından örneklerle ve insan geri bildirimiyle süren çok aşamalı bir süreçtir." },
    { type: 'heading', text: "Ezberlemek ve genellemek" },
    { type: 'paragraph', text: "İyi bir model, eğitimde gördüğü örnekleri ezberlemekle kalmamalı, hiç görmediği yeni örneklerde de doğru tahmin yapabilmelidir. Buna genelleme denir. Bir model eğitim verisine fazla uyum sağlarsa, yani “aşırı öğrenirse”, yeni verilerde başarısı düşer. Bu nedenle araştırmacılar verinin bir bölümünü eğitimde hiç kullanmaz ve modeli bu ayrılmış veriyle sınar." },
    { type: 'paragraph', text: "Verinin niteliği de en az miktarı kadar önemlidir. Eksik, hatalı ya da belirli grupları yeterince temsil etmeyen veriyle eğitilen bir model, bu kusurları sonuçlarına da taşır. Bu yüzden yapay zekâ geliştirmede veri toplama ve değerlendirme, algoritma tasarımı kadar dikkat gerektiren bir aşamadır." },
  ],
  sources: [
    {
      label:
        'Rumelhart, D. E., Hinton, G. E. ve Williams, R. J. (1986). Learning representations by back-propagating errors. Nature, 323, 533–536.',
    },
    { label: 'Vaswani, A. ve diğerleri (2017). Attention Is All You Need. Advances in Neural Information Processing Systems 30.' },
    { label: 'Goodfellow, I., Bengio, Y. ve Courville, A. (2016). Deep Learning. MIT Press.' },
    {
      label:
        'Ouyang, L. ve diğerleri (2022). Training language models to follow instructions with human feedback. Advances in Neural Information Processing Systems 35.',
    },
  ],
  optionalQuiz: {
    id: 'q-ai',
    title: 'Yapay Zekâ Nasıl Öğrenir?',
    questions: [
      {
        id: 'q-ai-1',
        category: 'yapay-zeka',
        prompt: 'Makine öğrenmesini geleneksel programlamadan ayıran temel fark nedir?',
        options: [
          { id: 'A', text: 'Model, örneklerden örüntüleri kendisi çıkarır.' },
          { id: 'B', text: 'Her kuralı programcı tek tek yazar.' },
          { id: 'C', text: 'Hiç veri kullanılmaz.' },
          { id: 'D', text: 'Yalnızca görüntülerle çalışır.' },
        ],
        correctOptionId: 'A',
        explanation: 'Makine öğrenmesinde kurallar açıkça yazılmaz; model örneklerden örüntüleri öğrenir.',
      },
      {
        id: 'q-ai-2',
        category: 'yapay-zeka',
        prompt: 'Bir sinir ağında eğitim sırasında asıl değişen nedir?',
        options: [
          { id: 'A', text: 'Katman sayısı.' },
          { id: 'B', text: 'Bilgisayarın işlemcisi.' },
          { id: 'C', text: 'Bağlantıların ağırlıkları.' },
          { id: 'D', text: 'Eğitim verisinin kendisi.' },
        ],
        correctOptionId: 'C',
        explanation: 'Eğitim, bağlantı ağırlıklarının hatayı azaltacak yönde güncellenmesidir.',
      },
      {
        id: 'q-ai-3',
        category: 'yapay-zeka',
        prompt: 'Geri yayılım (backpropagation) ne işe yarar?',
        options: [
          { id: 'A', text: 'Veriyi internetten toplar.' },
          { id: 'B', text: 'Her ağırlığın hataya katkısını hesaplar.' },
          { id: 'C', text: 'Modeli daha az enerjiyle çalıştırır.' },
          { id: 'D', text: 'Modelin cevaplarını şifreler.' },
        ],
        correctOptionId: 'B',
        explanation: 'Geri yayılım, hatanın her ağırlığa göre değişimini hesaplayarak güncellemenin yönünü belirler.',
      },
      {
        id: 'q-ai-4',
        category: 'yapay-zeka',
        prompt: 'Büyük dil modelleri ilk eğitim aşamasında ne yapmayı öğrenir?',
        options: [
          { id: 'A', text: 'Fotoğrafları sınıflandırmayı.' },
          { id: 'B', text: 'Robotları hareket ettirmeyi.' },
          { id: 'C', text: 'Bir sonraki kelime parçasını tahmin etmeyi.' },
          { id: 'D', text: 'İnternette arama yapmayı.' },
        ],
        correctOptionId: 'C',
        explanation: 'Ön eğitimde amaç, metindeki bir sonraki kelime parçasını (token) tahmin etmektir.',
      },
      {
        id: 'q-ai-5',
        category: 'yapay-zeka',
        prompt: 'Yapay zekâ çıktıları için hangisi doğrudur?',
        options: [
          { id: 'A', text: 'Her zaman doğrudur.' },
          { id: 'B', text: 'Yanlış bilgiyi kendinden emin biçimde sunabilir.' },
          { id: 'C', text: 'Eğitim verisinden hiç etkilenmez.' },
          { id: 'D', text: 'İnsan değerlendirmesine gerek yoktur.' },
        ],
        correctOptionId: 'B',
        explanation: 'Modeller ikna edici ama yanlış yanıtlar üretebilir; önemli kararlarda insan değerlendirmesi gerekir.',
      },
    ],
  },
}
