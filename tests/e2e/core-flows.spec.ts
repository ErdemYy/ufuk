import { test, expect } from './fixtures'

test.describe('Keşfet / ana sayfa', () => {
  test('referanstaki ana öğeler görünür', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('html')).toHaveAttribute('lang', 'tr')
    await expect(page.getByRole('main').getByText('Ufuk', { exact: true })).toBeVisible()
    await expect(page.getByRole('heading', { level: 1, name: 'Bugün ne keşfetmek istersin?' })).toBeVisible()
    await expect(page.getByPlaceholder('Konu ara...')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Bildirimler' })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Profil' }).first()).toBeVisible()
    for (const name of ['Bilim', 'Yapay Zekâ', 'Psikoloji', 'Tarih']) {
      await expect(page.getByRole('link', { name, exact: true })).toBeVisible()
    }
    // Referanstaki üç sekme, yeni sekme yok
    const nav = page.getByRole('navigation', { name: 'Ana gezinme' }).first()
    await expect(nav.getByRole('link')).toHaveCount(3)
    await expect(nav.getByRole('link', { name: 'Keşfet' })).toHaveAttribute('aria-current', 'page')
  })

  test('alt navigasyon sekmeler arasında geçiş yapar', async ({ page }) => {
    await page.goto('/')
    const nav = page.getByRole('navigation', { name: 'Ana gezinme' }).first()
    await nav.getByRole('link', { name: 'Koleksiyon' }).click()
    await expect(page.getByRole('heading', { name: 'Koleksiyonum' })).toBeVisible()
    await expect(nav.getByRole('link', { name: 'Koleksiyon' })).toHaveAttribute('aria-current', 'page')
    await nav.getByRole('link', { name: 'Profil' }).click()
    await expect(page.getByRole('heading', { name: 'Profil', level: 1 })).toBeVisible()
    await nav.getByRole('link', { name: 'Keşfet' }).click()
    await expect(page.getByRole('heading', { name: 'Bugün ne keşfetmek istersin?' })).toBeVisible()
  })

  test('carousel dokunmatik kaydırma ve sayfa noktalarıyla ilerler', async ({ page }) => {
    await page.goto('/')
    const dots = page.getByRole('group', { name: 'Carousel sayfaları' }).getByRole('button')
    await expect(dots).toHaveCount(3)
    await expect(dots.nth(0)).toHaveAttribute('aria-current', 'true')

    // Dokunmatik kaydırma, tarayıcının yerel scroll-snap kaydırmasıyla aynı olayları üretir
    const track = page.getByTestId('featured-track')
    await track.evaluate((el) => el.scrollTo({ left: el.clientWidth, behavior: 'instant' }))
    await expect(dots.nth(1)).toHaveAttribute('aria-current', 'true')

    await dots.nth(2).click()
    await expect(dots.nth(2)).toHaveAttribute('aria-current', 'true')
  })

  test('kategori kartı kategori sayfasını açar', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('link', { name: 'Psikoloji', exact: true }).click()
    await expect(page.getByRole('heading', { level: 1, name: 'Psikoloji' })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Mutluluk Bilimi' })).toBeVisible()
  })

  test('demo arama Türkçe karakterlerden bağımsız sonuç verir', async ({ page }) => {
    await page.goto('/')
    const input = page.getByPlaceholder('Konu ara...')
    await input.fill('kara delik')
    await expect(page.getByRole('link', { name: 'Kara Delikler Hakkında Bilinenler' })).toBeVisible()
    await input.fill('yapay zeka')
    await expect(page.getByRole('link', { name: 'Yapay Zekâ Gerçekten Nasıl Öğreniyor?' })).toBeVisible()
    await input.fill('zzqx')
    await expect(page.getByText('“zzqx” için sonuç bulunamadı')).toBeVisible()
    await page.getByRole('button', { name: 'Aramayı temizle' }).click()
    await expect(page.getByRole('region', { name: 'Öne çıkan içerikler' })).toBeVisible()
  })
})

test.describe('Makale', () => {
  test('carousel kartından açılır ve geri dönülür', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('link', { name: 'Evrenin Genişleme Hızı Neden Artıyor?' }).click()
    await expect(page.getByRole('heading', { level: 1, name: 'Evrenin Genişleme Hızı Neden Artıyor?' })).toBeVisible()
    await expect(page.getByRole('navigation', { name: 'Ana gezinme' })).toHaveCount(0)
    await page.getByRole('button', { name: 'Geri' }).click()
    await expect(page.getByRole('heading', { name: 'Bugün ne keşfetmek istersin?' })).toBeVisible()
  })

  test('referanstaki makale bölümleri ve kaynakça bulunur', async ({ page }) => {
    await page.goto('/makale/dunya-neden-yasanabilir')
    await expect(page.getByRole('heading', { level: 1, name: 'Dünya Neden Yaşanabilir Bir Gezegen?' })).toBeVisible()
    await expect(page.getByText('Ufuk Editör Ekibi')).toBeVisible()
    await expect(page.getByText(/\d+ dk okuma/)).toBeVisible()
    await expect(page.getByRole('complementary', { name: 'Öne Çıkan' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Kaynaklar' })).toBeAttached()
    await expect(page.getByRole('link', { name: /Teste başla/ })).toBeAttached()
  })

  test('kaydetme ve kayıttan çıkarma koleksiyona yansır', async ({ page }) => {
    await page.goto('/makale/dunya-neden-yasanabilir')
    const save = page.getByRole('button', { name: 'Koleksiyona kaydet' })
    await save.click()
    await expect(page.getByRole('button', { name: 'Koleksiyondan çıkar' })).toHaveAttribute('aria-pressed', 'true')
    await expect(page.getByRole('status')).toHaveText(/Koleksiyona eklendi/)

    await page.goto('/koleksiyon')
    await expect(page.getByRole('link', { name: 'Dünya Neden Yaşanabilir Bir Gezegen?' })).toBeVisible()
    // Koleksiyondan çıkar + geri al
    await page.getByRole('button', { name: 'Dünya Neden Yaşanabilir Bir Gezegen? — koleksiyondan çıkar' }).click()
    await expect(page.getByRole('link', { name: 'Dünya Neden Yaşanabilir Bir Gezegen?' })).toHaveCount(0)
    await page.getByRole('button', { name: 'Geri al' }).click()
    await expect(page.getByRole('link', { name: 'Dünya Neden Yaşanabilir Bir Gezegen?' })).toBeVisible()
  })
})

test.describe('Koleksiyon', () => {
  test('referanstaki dört kayıt sırayla listelenir; sıralama ve filtre çalışır', async ({ page }) => {
    await page.goto('/koleksiyon')
    const titles = page.getByRole('list', { name: 'Kaydedilen içerikler' }).getByRole('heading', { level: 3 })
    await expect(titles).toHaveText([
      'Kara Delikler Hakkında Bilinenler',
      'Mutluluk Bilimi',
      'Yapay Zekâ Gerçekten Nasıl Öğreniyor?',
      'Antik Yunan’ın Mirası',
    ])
    await page.getByRole('button', { name: 'Sıralama: Eklenme Tarihi' }).click()
    await page.getByRole('menuitemradio', { name: 'Başlık (A–Z)' }).click()
    await expect(titles.first()).toHaveText('Antik Yunan’ın Mirası')
    await expect(page.getByRole('button', { name: 'Sıralama: Başlık (A–Z)' })).toBeFocused()

    await page.getByRole('button', { name: 'Kategoriye göre filtrele' }).click()
    await page.getByRole('dialog', { name: 'Kategori filtresi' }).getByRole('button', { name: 'Tarih' }).click()
    await expect(titles).toHaveText(['Antik Yunan’ın Mirası'])
  })

  test('açılır menü Escape ile kapanır ve odak geri döner', async ({ page }) => {
    await page.goto('/koleksiyon')
    const trigger = page.getByRole('button', { name: 'Sıralama: Eklenme Tarihi' })
    await trigger.click()
    await expect(page.getByRole('menu', { name: 'Sıralama seçenekleri' })).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.getByRole('menu', { name: 'Sıralama seçenekleri' })).toHaveCount(0)
    await expect(trigger).toBeFocused()
  })
})

test.describe('Kısa Quiz', () => {
  test('cevap seçmeden doğru cevap gösterilmez; ilerleme ve sonuç hesaplanır', async ({ page }) => {
    await page.goto('/makale/mutluluk-bilimi')
    await page.getByRole('link', { name: /Teste başla/ }).click()
    await expect(page.getByRole('heading', { name: 'Kısa Quiz' })).toBeVisible()
    await expect(page.getByText('Soru 1 / 5')).toBeVisible()

    const next = page.getByRole('button', { name: 'Devam Et' })
    await expect(next).toBeDisabled()
    await expect(page.getByText(/Doğru cevap/)).toHaveCount(0)

    // 1: B (doğru), 2: A (doğru), 3: B (doğru), 4: A (yanlış), 5: D (doğru) → 4/5
    const picks = ['Olayların duygusal etkisinin zamanla azalmasını.', 'Yakın ilişkilerin kalitesi yaşam doyumuyla güçlü biçimde ilişkilidir.', 'Yeni bağlantılar oluşur.', 'Hiçbir etkisi olmadığını.', 'Çoğu kişide artar; en mutsuz grupta belli bir düzeyden sonra düzleşir.']
    for (let i = 0; i < picks.length; i++) {
      await expect(page.getByText(`Soru ${i + 1} / 5`)).toBeVisible()
      await page.getByText(picks[i]!, { exact: true }).click()
      await expect(page.getByRole('radio', { checked: true })).toHaveCount(1)
      await page.getByRole('button', { name: i === picks.length - 1 ? 'Sonucu Gör' : 'Devam Et' }).click()
    }
    await expect(page.getByRole('heading', { name: '5 sorudan 4 doğru' })).toBeVisible()
    await expect(page.getByText('Doğru cevap: C — Küçük ama ölçülebilir olumlu etkiler bulunduğunu.')).toBeVisible()

    await page.getByRole('button', { name: 'Testi yeniden çöz' }).click()
    await expect(page.getByText('Soru 1 / 5')).toBeVisible()
  })
})
