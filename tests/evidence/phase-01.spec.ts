import { test, type Page } from '@playwright/test'
import sharp from 'sharp'
import { mkdir } from 'node:fs/promises'
import path from 'node:path'

/**
 * Phase 01 görsel kanıtları → docs/reports/evidence/phase-01/
 * Çalıştırma: npm run evidence
 */
const OUT = path.resolve('docs/reports/evidence/phase-01')
const REF = path.resolve('References/Ufuk_ Bilgiye Açılan Zarif Yol.png')
const shot = (name: string) => path.join(OUT, name)

test.beforeAll(async () => {
  await mkdir(OUT, { recursive: true })
})

async function open(page: Page, url: string) {
  await page.goto(url)
  await page.waitForLoadState('networkidle')
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(450) // giriş animasyonu
}

async function answer(page: Page, text: string) {
  await page.getByText(text, { exact: true }).click()
}

test.describe('telefon 390×844', () => {
  test.use({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })

  test('ekranlar', async ({ page }) => {
    await open(page, '/')
    await page.screenshot({ path: shot('01-discovery-home.png') })

    await page.getByTestId('featured-track').evaluate((el) => el.scrollTo({ left: el.clientWidth, behavior: 'instant' }))
    await page.waitForTimeout(500)
    await page.screenshot({ path: shot('02-featured-carousel.png') })

    await open(page, '/makale/dunya-neden-yasanabilir')
    await page.screenshot({ path: shot('03-article-detail.png') })
    await page.evaluate(() => window.scrollTo(0, 980))
    await page.waitForTimeout(300)
    await page.screenshot({ path: shot('04-article-reading.png') })

    await open(page, '/koleksiyon')
    await page.screenshot({ path: shot('05-library.png') })

    await open(page, '/test/q-psychology')
    await answer(page, 'Olayların duygusal etkisinin zamanla azalmasını.')
    await page.getByRole('button', { name: 'Devam Et' }).click()
    await answer(page, 'Yakın ilişkilerin kalitesi yaşam doyumuyla güçlü biçimde ilişkilidir.')
    await page.getByRole('button', { name: 'Devam Et' }).click()
    await page.waitForTimeout(500)
    await page.screenshot({ path: shot('06-quiz.png') })
    await answer(page, 'Yeni bağlantılar oluşur.')
    await page.waitForTimeout(400)
    await page.screenshot({ path: shot('07-quiz-selected.png') })
    await page.getByRole('button', { name: 'Devam Et' }).click()
    await answer(page, 'Küçük ama ölçülebilir olumlu etkiler bulunduğunu.')
    await page.getByRole('button', { name: 'Devam Et' }).click()
    await answer(page, 'Çoğu kişide artar; en mutsuz grupta belli bir düzeyden sonra düzleşir.')
    await page.getByRole('button', { name: 'Sonucu Gör' }).click()
    await page.waitForTimeout(900)
    await page.screenshot({ path: shot('08-quiz-result.png') })

    await open(page, '/profil')
    await page.screenshot({ path: shot('09-profile.png') })

    await open(page, '/')
    await page.getByPlaceholder('Konu ara...').fill('bilim')
    await page.waitForTimeout(450)
    await page.screenshot({ path: shot('10-search.png') })
  })
})

test.describe('tablet 820×1180', () => {
  test.use({ viewport: { width: 820, height: 1180 }, deviceScaleFactor: 2, hasTouch: true })
  test('ekranlar', async ({ page }) => {
    await open(page, '/')
    await page.screenshot({ path: shot('11-tablet-home.png') })
    await open(page, '/makale/dunya-neden-yasanabilir')
    await page.evaluate(() => window.scrollTo(0, 260))
    await page.waitForTimeout(300)
    await page.screenshot({ path: shot('12-tablet-reading.png') })
    await open(page, '/koleksiyon')
    await page.screenshot({ path: shot('13-tablet-library.png') })
  })
})

test.describe('masaüstü 1440×900', () => {
  test.use({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 })
  test('ana sayfa', async ({ page }) => {
    await open(page, '/')
    await page.screenshot({ path: shot('14-desktop.png') })
  })
})

test('referans karşılaştırması', async () => {
  // Referanstaki telefon ekranları (telefon çerçevesinin içi, durum çubuğu hariç)
  const crops = [
    { left: 27, top: 290, width: 338, height: 735 },
    { left: 387, top: 290, width: 330, height: 735 },
    { left: 734, top: 290, width: 332, height: 735 },
    { left: 1088, top: 290, width: 336, height: 735 },
  ]
  const ours = ['01-discovery-home.png', '03-article-detail.png', '05-library.png', '07-quiz-selected.png']
  const H = 1100
  const tiles: sharp.OverlayOptions[] = []
  let x = 30
  for (let i = 0; i < 4; i++) {
    const ref = await sharp(REF).extract(crops[i]!).resize({ height: H }).png().toBuffer()
    const refMeta = await sharp(ref).metadata()
    const app = await sharp(shot(ours[i]!)).resize({ height: H }).png().toBuffer()
    const appMeta = await sharp(app).metadata()
    tiles.push({ input: ref, left: x, top: 90 }, { input: app, left: x + refMeta.width! + 12, top: 90 })
    x += refMeta.width! + appMeta.width! + 12 + 50
  }
  const label = (t: string, lx: number) =>
    `<text x="${lx}" y="58" font-family="Georgia, serif" font-size="30" fill="#2e241e">${t}</text>`
  const header = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${x}" height="80">${label('Sol: referans görsel (kırpılmış, durum çubuğu hariç)  ·  Sağ: Ufuk uygulaması 390×844', 30)}</svg>`,
  )
  await sharp({ create: { width: x, height: H + 130, channels: 3, background: '#f4ece5' } })
    .composite([{ input: header, left: 0, top: 0 }, ...tiles])
    .png()
    .toFile(shot('15-reference-comparison.png'))
})

test('marka varlıkları', async () => {
  const W = 1600
  const H = 760
  const item = async (file: string, w: number, h: number, left: number, top: number) => ({
    input: await sharp(file, { density: 400 }).resize(w, h, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer(),
    left,
    top,
  })
  const circle = (s: number) => Buffer.from(`<svg width="${s}" height="${s}"><circle cx="${s / 2}" cy="${s / 2}" r="${s / 2}"/></svg>`)
  const squircle = (s: number) => Buffer.from(`<svg width="${s}" height="${s}"><rect width="${s}" height="${s}" rx="${s * 0.225}"/></svg>`)
  const masked = async (file: string, s: number, mask: Buffer, left: number, top: number) => ({
    input: await sharp(file).resize(s, s).composite([{ input: mask, blend: 'dest-in' }]).png().toBuffer(),
    left,
    top,
  })
  const text = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" font-family="Segoe UI, sans-serif" font-size="20" fill="#5f524a">
    <text x="60" y="60" font-family="Georgia, serif" font-size="34" fill="#2e241e">Ufuk — marka varlıkları (Phase 01)</text>
    <text x="60" y="470">SVG logo · public/brand/ufuk-logo.svg</text>
    <text x="560" y="470">512 PWA ikon</text>
    <text x="820" y="470">Maskable (daire maskesi önizlemesi)</text>
    <text x="1180" y="470">Apple Touch 180 (iOS köşe önizlemesi)</text>
    <text x="560" y="700">192 · 32 · 16 px favicon</text>
    <text x="1000" y="700">Sembol ve wordmark (SVG)</text>
    <text x="60" y="740" font-size="16" fill="#7a6c62">Not: köşe/daire maskeleri yalnızca simülasyondur; gerçek iOS/Android cihazda doğrulanmamıştır.</text>
  </svg>`)
  await sharp({ create: { width: W, height: H, channels: 3, background: '#efe6de' } })
    .composite([
      { input: text, left: 0, top: 0 },
      await item('public/brand/ufuk-logo.svg', 440, 300, 60, 120),
      await item('public/icons/icon-512.png', 220, 220, 560, 200),
      await masked('public/icons/icon-maskable-512.png', 220, circle(220), 840, 200),
      await masked('public/icons/apple-touch-icon.png', 180, squircle(180), 1240, 220),
      await item('public/icons/icon-192.png', 120, 120, 560, 540),
      await item('public/icons/favicon-32.png', 32, 32, 720, 584),
      await item('public/favicon.svg', 16, 16, 780, 592),
      await item('public/brand/ufuk-symbol.svg', 160, 70, 1000, 560),
      await item('public/brand/ufuk-wordmark.svg', 200, 80, 1190, 555),
    ])
    .png()
    .toFile(shot('16-brand-assets.png'))
})
