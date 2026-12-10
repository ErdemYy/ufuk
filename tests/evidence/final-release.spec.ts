import { test, expect, type Page } from '@playwright/test'
import sharp from 'sharp'
import { mkdir, copyFile, writeFile, access } from 'node:fs/promises'
import path from 'node:path'

/**
 * v1.0.0 son sürüm kanıtları → docs/reports/evidence/final-release/ (yerel, depoya girmez)
 * Seçilen ürün görselleri → docs/showcase/ (README için, depoya girer; kişisel veri içermez)
 * Çalıştırma: npx playwright test --project=evidence tests/evidence/final-release.spec.ts
 */
const OUT = path.resolve('docs/reports/evidence/final-release')
const SHOW = path.resolve('docs/showcase')
const P01 = path.resolve('docs/reports/evidence/phase-01/01-discovery-home.png')
const shot = (name: string) => path.join(OUT, name)
const log: string[] = []

test.beforeAll(async () => {
  await mkdir(OUT, { recursive: true })
  await mkdir(SHOW, { recursive: true })
})

async function settle(page: Page) {
  await page.waitForLoadState('networkidle')
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(500)
}
async function open(page: Page, url: string) {
  await page.goto(url)
  await settle(page)
}
async function snap(page: Page, name: string, fullPage = false) {
  await settle(page)
  await page.screenshot({ path: shot(name), fullPage })
  log.push(name)
}

test.describe('telefon 390×844', () => {
  test.use({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: 'tr-TR' })

  test('son sürüm ekranları', async ({ page }) => {
    test.setTimeout(240_000)
    await open(page, '/')
    await expect(page).toHaveURL(/hosgeldin/)
    await snap(page, '01-onboarding-welcome.png')
    await page.getByRole('button', { name: 'Devam' }).click()
    await page.getByRole('button', { name: /Uzay/ }).click()
    await page.getByRole('button', { name: /Tarih/ }).click()
    await snap(page, '02-onboarding-interests.png')
    await page.getByRole('button', { name: 'Başla' }).click()
    await expect(page.getByRole('heading', { name: 'Bugün ne keşfetmek istersin?' })).toBeVisible()
    await snap(page, '03-discovery-home.png')
    await page.getByTestId('featured-track').evaluate((el) => el.scrollTo({ left: el.clientWidth, behavior: 'instant' }))
    await snap(page, '04-featured-carousel.png')
    await page.getByTestId('featured-track').evaluate((el) => el.scrollTo({ left: 0, behavior: 'instant' }))

    await page.getByRole('button', { name: /Bildirimler/ }).click()
    await snap(page, '05-notification-center.png')
    await page.keyboard.press('Escape')

    await page.getByPlaceholder('Konu ara...').fill('ışık')
    await snap(page, '06-search-turkish.png')
    await page.getByRole('button', { name: 'Aramayı temizle' }).click()

    await open(page, '/kategoriler')
    await snap(page, '07-all-categories.png')
    await open(page, '/kategori/uzay')
    await snap(page, '08-category-detail.png')

    await open(page, '/makale/dunya-neden-yasanabilir')
    await snap(page, '09-article-top.png')
    await page.getByRole('heading', { name: 'Kaynaklar' }).scrollIntoViewIfNeeded()
    await snap(page, '10-article-sources.png')
    await page.evaluate(() => window.scrollTo(0, 0))
    await page.getByRole('button', { name: 'Makale seçenekleri' }).click()
    await snap(page, '11-article-more-sheet.png')
    await page.getByRole('button', { name: /Okuma ayarları/ }).click()
    await snap(page, '12-reading-settings.png')
    await page.keyboard.press('Escape')
    await page.getByRole('button', { name: 'Paylaş' }).click()
    await snap(page, '13-share-sheet.png')
    await page.keyboard.press('Escape')
    await page.getByRole('button', { name: 'Makale seçenekleri' }).click()
    await page.getByRole('button', { name: /Notlarım/ }).click()
    await page.getByRole('dialog', { name: 'Notlarım' }).getByRole('textbox').first().fill('Sera etkisi olmasa ortalama sıcaklık yaklaşık −18 °C olurdu.')
    await page.getByRole('dialog', { name: 'Notlarım' }).getByRole('button', { name: 'Not ekle' }).click()
    await snap(page, '14-notes.png')
    await open(page, '/')
    await open(page, '/makale/dunya-neden-yasanabilir')
    await page.getByRole('button', { name: 'Kaydet', exact: true }).click()

    await open(page, '/makale/kara-delikler-hakkinda-bilinenler')
    await page.getByRole('button', { name: 'Kaydet', exact: true }).click()
    await open(page, '/koleksiyon')
    await snap(page, '15-library-saved.png')
    await open(page, '/koleksiyon?bolum=koleksiyonlar')
    await page.getByRole('button', { name: 'Yeni koleksiyon oluştur' }).click()
    await page.getByRole('dialog', { name: 'Yeni koleksiyon' }).getByRole('textbox').fill('Gökyüzü')
    await page.getByRole('dialog', { name: 'Yeni koleksiyon' }).getByRole('button', { name: 'Oluştur' }).click()
    await snap(page, '16-library-collections.png')

    await open(page, '/test/makale/mutluluk-bilimi')
    await page.getByText('Olayların duygusal etkisinin zamanla azalmasını.', { exact: true }).click()
    await snap(page, '17-quiz-question.png')
    await page.getByRole('button', { name: 'Devam Et' }).click()
    await page.getByRole('button', { name: 'Sonraki soru' }).click()
    await page.getByText('Kişilik yetişkinlikte hiç değişmez.', { exact: true }).click()
    await page.getByRole('button', { name: 'Devam Et' }).click()
    await page.waitForTimeout(700)
    await snap(page, '18-quiz-feedback.png')
    for (let i = 2; i < 5; i++) {
      await page.getByRole('button', { name: 'Sonraki soru' }).click()
      await page.getByRole('radiogroup', { name: 'Cevap seçenekleri' }).locator('label').first().click()
      await page.getByRole('button', { name: 'Devam Et' }).click()
    }
    await page.getByRole('button', { name: 'Sonucu Gör' }).click()
    await snap(page, '19-quiz-result.png')

    await open(page, '/profil')
    await snap(page, '20-profile.png')
    await open(page, '/profil/ogrenme')
    await snap(page, '21-learning-history.png')
    await open(page, '/profil/veriler')
    await snap(page, '22-data-backup.png')
    await open(page, '/ayarlar')
    await snap(page, '23-settings.png')
    await open(page, '/hakkinda')
    await snap(page, '24-about-transparency.png')

    // README vitrin görselleri (kişisel veri yok: varsayılan profil, örnek not yok)
    await open(page, '/')
    await page.screenshot({ path: path.join(SHOW, 'home.png') })
    await open(page, '/makale/dunya-neden-yasanabilir')
    await page.screenshot({ path: path.join(SHOW, 'article.png') })
    await open(page, '/kategoriler')
    await page.screenshot({ path: path.join(SHOW, 'categories.png') })
    await copyFile(shot('18-quiz-feedback.png'), path.join(SHOW, 'quiz.png'))
  })

  test('320×640 en küçük ekran', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    await open(page, '/hosgeldin')
    await page.getByRole('button', { name: 'Atla' }).click()
    await snap(page, '27-small-320x640.png')
  })
})

test.describe('geniş ekranlar', () => {
  test('tablet ve masaüstü', async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 1024 })
    await open(page, '/hosgeldin')
    await page.getByRole('button', { name: 'Atla' }).click()
    await snap(page, '25-tablet-768x1024.png')
    await page.setViewportSize({ width: 1440, height: 900 })
    await open(page, '/makale/kara-delikler-hakkinda-bilinenler')
    await snap(page, '26-desktop-1440x900.png')
  })
})

test.afterAll(async () => {
  // 28: Phase 01 onaylı ana sayfa ile son sürüm ana sayfasının yan yana karşılaştırması ve piksel farkı
  const finalHome = shot('03-discovery-home.png')
  let note = 'Phase 01 görüntüsü bulunamadı; karşılaştırma yapılamadı.'
  try {
    await access(P01)
    const W = 780, H = 1688
    const a = await sharp(P01).resize(W, H, { fit: 'contain', background: '#FBF5F0' }).raw().toBuffer()
    const b = await sharp(finalHome).resize(W, H, { fit: 'contain', background: '#FBF5F0' }).raw().toBuffer()
    let diff = 0
    for (let i = 0; i < a.length; i += 3) {
      if (Math.abs(a[i]! - b[i]!) + Math.abs(a[i + 1]! - b[i + 1]!) + Math.abs(a[i + 2]! - b[i + 2]!) > 48) diff++
    }
    const pct = ((diff / (W * H)) * 100).toFixed(2)
    await sharp({ create: { width: W * 2 + 40, height: H, channels: 3, background: '#FBF5F0' } })
      .composite([
        { input: await sharp(P01).resize(W, H, { fit: 'contain', background: '#FBF5F0' }).png().toBuffer(), left: 0, top: 0 },
        { input: await sharp(finalHome).resize(W, H, { fit: 'contain', background: '#FBF5F0' }).png().toBuffer(), left: W + 40, top: 0 },
      ])
      .png()
      .toFile(shot('28-visual-regression-phase01-vs-final.png'))
    log.push('28-visual-regression-phase01-vs-final.png')
    note = `Phase 01 ana sayfa ↔ son sürüm ana sayfa: farklı piksel oranı %${pct} (eşik: RGB toplam farkı > 48).`
  } catch (e) {
    note += ` (${String(e)})`
  }
  await writeFile(path.join(OUT, 'INDEX.txt'), [...log.sort(), '', note, ''].join('\n'))
})
