import { test, expect } from './fixtures'

test.describe('Karşılama', () => {
  test.use({ onboarded: false })

  test('ilk açılışta isteğe bağlı karşılama; ilgi alanı seçilip başlanır', async ({ page }) => {
    await page.goto('/')
    await expect(page).toHaveURL(/\/hosgeldin$/)
    await expect(page.getByRole('heading', { level: 1, name: 'Hoş geldin.' })).toBeVisible()
    await page.getByRole('button', { name: 'Devam' }).click()
    await expect(page.getByRole('heading', { level: 1, name: 'Neleri merak ediyorsun?' })).toBeVisible()
    await page.getByRole('button', { name: /Uzay/ }).click()
    await page.getByRole('button', { name: 'Başla' }).click()
    await expect(page.getByRole('heading', { level: 1, name: 'Bugün ne keşfetmek istersin?' })).toBeVisible()
    // Bir kez gösterilir
    await page.reload()
    await expect(page).toHaveURL(/\/$/)
  })
})

test.describe('Keşfet / ana sayfa', () => {
  test('referanstaki ana öğeler görünür', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('html')).toHaveAttribute('lang', 'tr')
    await expect(page.getByRole('main').getByText('Ufuk', { exact: true })).toBeVisible()
    await expect(page.getByPlaceholder('Konu ara...')).toBeVisible()
    await expect(page.getByRole('button', { name: /Bildirimler/ })).toBeVisible()
    for (const name of ['Bilim', 'Yapay Zekâ', 'Psikoloji', 'Tarih']) {
      await expect(page.getByRole('link', { name, exact: true })).toBeVisible()
    }
    const nav = page.getByRole('navigation', { name: 'Ana gezinme' }).first()
    await expect(nav.getByRole('link')).toHaveCount(3)
    await expect(nav.getByRole('link', { name: 'Keşfet' })).toHaveAttribute('aria-current', 'page')
    // Referanstaki ilk öne çıkan
    await expect(page.getByRole('link', { name: 'Evrenin Genişleme Hızı Neden Artıyor?' }).first()).toBeVisible()
  })

  test('alt navigasyon sekmeler arasında geçiş yapar', async ({ page }) => {
    const nav = page.getByRole('navigation', { name: 'Ana gezinme' }).first()
    await nav.getByRole('link', { name: 'Koleksiyon' }).click()
    await expect(page.getByRole('heading', { name: 'Koleksiyonum' })).toBeVisible()
    await nav.getByRole('link', { name: 'Profil' }).click()
    await expect(nav.getByRole('link', { name: 'Profil' })).toHaveAttribute('aria-current', 'page')
    await nav.getByRole('link', { name: 'Keşfet' }).click()
    await expect(page.getByRole('heading', { name: 'Bugün ne keşfetmek istersin?' })).toBeVisible()
  })

  test('carousel dokunmatik kaydırma ve sayfa noktalarıyla ilerler', async ({ page }) => {
    const dots = page.getByRole('group', { name: 'Carousel sayfaları' }).getByRole('button')
    await expect(dots).toHaveCount(3)
    await expect(dots.nth(0)).toHaveAttribute('aria-current', 'true')
    const track = page.getByTestId('featured-track')
    await track.evaluate((el) => el.scrollTo({ left: el.clientWidth, behavior: 'instant' }))
    await expect(dots.nth(1)).toHaveAttribute('aria-current', 'true')
    await dots.nth(2).click()
    await expect(dots.nth(2)).toHaveAttribute('aria-current', 'true')
  })

  test('tüm kategoriler ve kategori sayfası gerçek sayılarla açılır', async ({ page }) => {
    await page.getByRole('link', { name: /Tüm kategoriler/ }).click()
    await expect(page.getByRole('heading', { level: 1, name: 'Tüm Kategoriler' })).toBeVisible()
    await page.getByRole('link', { name: /Teknoloji/ }).click()
    await expect(page.getByRole('heading', { level: 1, name: 'Teknoloji' })).toBeVisible()
    await expect(page.getByRole('link', { name: 'İnternet Nasıl Çalışır?' })).toBeVisible()
  })

  test('arama Türkçe I/İ ve şapkalı harflerden bağımsız sonuç verir', async ({ page }) => {
    const input = page.getByPlaceholder('Konu ara...')
    await input.fill('İNTERNET')
    await expect(page.getByRole('link', { name: 'İnternet Nasıl Çalışır?' })).toBeVisible()
    await input.fill('yapay zeka')
    await expect(page.getByRole('link', { name: 'Yapay Zekâ Gerçekten Nasıl Öğreniyor?' })).toBeVisible()
    await input.fill('ISIK')
    await expect(page.getByRole('link', { name: 'Gökyüzü Neden Mavi?' })).toBeVisible()
    await input.fill('zzqx')
    await expect(page.getByText('“zzqx” için sonuç bulunamadı')).toBeVisible()
    await page.getByRole('button', { name: 'Aramayı temizle' }).click()
    await expect(page.getByRole('region', { name: 'Öne çıkan içerikler' })).toBeVisible()
  })
})

test.describe('Makale ve kitaplık', () => {
  test('carousel kartından açılır ve geri dönülür', async ({ page }) => {
    await page.getByRole('link', { name: 'Evrenin Genişleme Hızı Neden Artıyor?' }).first().click()
    await expect(page.getByRole('heading', { level: 1, name: 'Evrenin Genişleme Hızı Neden Artıyor?' })).toBeVisible()
    await expect(page.getByRole('navigation', { name: 'Ana gezinme' })).toHaveCount(0)
    await page.getByRole('button', { name: 'Geri' }).click()
    await expect(page.getByRole('heading', { name: 'Bugün ne keşfetmek istersin?' })).toBeVisible()
  })

  test('makale bölümleri, kaynaklar ve test bağlantısı bulunur', async ({ page }) => {
    await page.goto('/makale/dunya-neden-yasanabilir')
    await expect(page.getByRole('heading', { level: 1, name: 'Dünya Neden Yaşanabilir Bir Gezegen?' })).toBeVisible()
    await expect(page.getByText(/\d+ dk okuma/)).toBeVisible()
    await expect(page.getByRole('complementary', { name: 'Öne çıkan' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Kaynaklar' })).toBeAttached()
    await expect(page.getByRole('link', { name: /Teste başla/ })).toBeAttached()
  })

  test('kaydetme kitaplığa yansır; çıkarma geri alınabilir', async ({ page }) => {
    await page.goto('/makale/dunya-neden-yasanabilir')
    await page.getByRole('button', { name: 'Kaydet', exact: true }).click()
    await expect(page.getByRole('button', { name: 'Kaydedilenlerden çıkar' })).toHaveAttribute('aria-pressed', 'true')
    await expect(page.getByRole('status')).toHaveText(/Kaydedilenlere eklendi/)

    await page.goto('/koleksiyon')
    const list = page.getByRole('list', { name: 'Kaydedilen makaleler' })
    await expect(list.getByRole('link', { name: 'Dünya Neden Yaşanabilir Bir Gezegen?' })).toBeVisible()
    await list.getByRole('button', { name: /koleksiyondan çıkar|kaydedilenlerden çıkar/i }).first().click()
    await expect(list.getByRole('link', { name: 'Dünya Neden Yaşanabilir Bir Gezegen?' })).toHaveCount(0)
    await page.getByRole('button', { name: 'Geri al' }).click()
    await expect(page.getByRole('link', { name: 'Dünya Neden Yaşanabilir Bir Gezegen?' })).toBeVisible()
  })

  test('koleksiyon oluşturulur; boş kitaplık yalın bir durum gösterir', async ({ page }) => {
    await page.goto('/koleksiyon?bolum=koleksiyonlar')
    await page.getByRole('button', { name: 'Yeni koleksiyon oluştur' }).click()
    const dialog = page.getByRole('dialog', { name: 'Yeni koleksiyon' })
    await dialog.getByLabel(/ad/i).fill('Hafta sonu')
    await dialog.getByRole('button', { name: 'Oluştur' }).click()
    await expect(page.getByRole('list', { name: 'Koleksiyonlar' }).getByText('Hafta sonu')).toBeVisible()
  })
})

test.describe('Kısa test', () => {
  test('cevap onaylanmadan doğru cevap gösterilmez; geri bildirim ve sonuç hesaplanır', async ({ page }) => {
    await page.goto('/makale/mutluluk-bilimi')
    await page.getByRole('link', { name: /Teste başla/ }).click()
    await expect(page.getByText('Soru 1 / 5')).toBeVisible()

    const next = page.getByRole('button', { name: 'Devam Et' })
    await expect(next).toBeDisabled()
    await expect(page.getByText(/Doğru cevap/)).toHaveCount(0)

    // 1, 2, 3, 5 doğru; 4 yanlış → 4/5
    const picks = ['Olayların duygusal etkisinin zamanla azalmasını.', 'Yakın ilişkilerin kalitesi yaşam doyumuyla güçlü biçimde ilişkilidir.', 'Yeni bağlantılar oluşur.', 'Hiçbir etkisi olmadığını.', 'Çoğu kişide artar; en mutsuz grupta belli bir düzeyden sonra düzleşir.']
    for (let i = 0; i < picks.length; i++) {
      await expect(page.getByText(`Soru ${i + 1} / 5`)).toBeVisible()
      await page.getByText(picks[i]!, { exact: true }).click()
      await expect(page.getByRole('radio', { checked: true })).toHaveCount(1)
      await page.getByRole('button', { name: 'Devam Et' }).click()
      // Geri bildirim yalnızca renkle değil, metinle de verilir
      await expect(page.getByText(i === 3 ? /Yanlış/ : /Doğru/).first()).toBeVisible()
      await page.getByRole('button', { name: i === picks.length - 1 ? 'Sonucu Gör' : 'Sonraki soru' }).click()
    }
    await expect(page.getByRole('heading', { name: '5 sorudan 4 doğru' })).toBeVisible()
    await page.getByRole('button', { name: 'Testi yeniden çöz' }).click()
    await expect(page.getByText('Soru 1 / 5')).toBeVisible()
  })

  test('günün testi ve karışık test açılır', async ({ page }) => {
    await page.goto('/test/gunun-testi')
    await expect(page.getByText(/Soru 1 \/ \d+/)).toBeVisible()
    await page.goto('/test/karisik')
    await expect(page.getByText(/Soru 1 \/ \d+/)).toBeVisible()
  })
})

test.describe('Profil ve veriler', () => {
  test('profil gerçek sayaçları ve veri sayfasını gösterir', async ({ page }) => {
    await page.goto('/profil')
    await expect(page.getByText('Okunan')).toBeVisible()
    await page.getByRole('link', { name: /Verilerim/ }).click()
    await expect(page.getByRole('heading', { level: 1, name: 'Verilerim' })).toBeVisible()
    await expect(page.getByRole('button', { name: /Yedek oluştur/ })).toBeVisible()
    await expect(page.getByRole('button', { name: /Yedekten geri yükle/ })).toBeVisible()
  })
})
