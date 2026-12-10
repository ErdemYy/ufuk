/**
 * Ufuk — README ürün görselleri için ham ekran görüntüleri.
 * Üretim derlemesine (vite preview, 127.0.0.1:4173) karşı çalışır; kişisel veri kullanmaz.
 * Çıktı: assets-src/showcase-raw/*.png (yerel, depoya girmez) → compose.mjs çerçeveler.
 *   npx vite preview --port 4173 --host 127.0.0.1   (ayrı terminalde)
 *   node scripts/showcase/capture.mjs
 */
import { chromium } from 'playwright'
import { mkdir } from 'node:fs/promises'
import path from 'node:path'

const BASE = process.env.UFUK_URL ?? 'http://127.0.0.1:4173'
const OUT = path.resolve('assets-src/showcase-raw')
await mkdir(OUT, { recursive: true })

const browser = await chromium.launch()

async function settle(page) {
  await page.waitForLoadState('networkidle')
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(700)
}
async function go(page, url) {
  await page.goto(BASE + url)
  await settle(page)
}
const shot = (page, name) => page.screenshot({ path: path.join(OUT, name + '.png') })

// ---------- Telefon (390×844 @3x) ----------
const phone = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, locale: 'tr-TR' })
const p = await phone.newPage()
await go(p, '/hosgeldin')
await shot(p, 'onboarding')
await p.getByRole('button', { name: 'Devam' }).click()
for (const c of ['Uzay', 'Bilim', 'Tarih']) await p.getByRole('button', { name: new RegExp(c) }).click()
await settle(p)
await shot(p, 'interests')
await p.getByRole('button', { name: 'Başla' }).click()
await settle(p)

// Örnek kitaplık: birkaç makale kaydet, birini okuma listesine al
for (const slug of ['kara-delikler-hakkinda-bilinenler', 'antik-yunanin-mirasi', 'yapay-zeka-nasil-ogreniyor', 'mutluluk-bilimi']) {
  await go(p, '/makale/' + slug)
  await p.getByRole('button', { name: 'Kaydet', exact: true }).click()
  await p.getByRole('button', { name: 'Kaydedilenlerden çıkar' }).waitFor()
  await p.waitForTimeout(300)
}
await go(p, '/')
await shot(p, 'home')

await go(p, '/kategoriler')
await shot(p, 'categories')
await go(p, '/kategori/uzay')
await shot(p, 'category')

await go(p, '/makale/dunya-neden-yasanabilir')
await shot(p, 'article')
await p.evaluate(() => window.scrollBy(0, 760))
await settle(p)
await shot(p, 'article-body')
await go(p, '/')
await go(p, '/makale/kara-delikler-hakkinda-bilinenler')
await p.getByRole('button', { name: 'Makale seçenekleri' }).click()
await p.getByRole('button', { name: /Okuma ayarları/ }).click()
await settle(p)
await shot(p, 'reading-settings')

await go(p, '/')
await go(p, '/test/makale/mutluluk-bilimi')
await p.getByText('Olayların duygusal etkisinin zamanla azalmasını.', { exact: true }).click()
await settle(p)
await shot(p, 'quiz-select')
await p.getByRole('button', { name: 'Devam Et' }).click()
await p.waitForTimeout(900)
await p.evaluate(() => window.scrollTo(0, 0))
await settle(p)
await shot(p, 'quiz-correct')
await p.getByRole('button', { name: 'Sonraki soru' }).click()
await p.getByText('Kişilik yetişkinlikte hiç değişmez.', { exact: true }).click()
await p.getByRole('button', { name: 'Devam Et' }).click()
await p.waitForTimeout(900)
await settle(p)
await shot(p, 'quiz-feedback')
for (const answer of ['Yeni bağlantılar oluşur.', 'Küçük ama ölçülebilir olumlu etkiler bulunduğunu.', 'Çoğu kişide artar; en mutsuz grupta belli bir düzeyden sonra düzleşir.']) {
  await p.getByRole('button', { name: 'Sonraki soru' }).click()
  await p.getByText(answer, { exact: true }).click()
  await p.getByRole('button', { name: 'Devam Et' }).click()
}
await p.getByRole('button', { name: 'Sonucu Gör' }).click()
await settle(p)
await shot(p, 'quiz-result')

await go(p, '/koleksiyon')
await shot(p, 'library')
await go(p, '/profil')
await shot(p, 'profile')
await go(p, '/profil/veriler')
await shot(p, 'data')

// ---------- Tablet (820×1180 @2x) ve masaüstü (1440×900 @2x) ----------
for (const [name, w, h] of [['tablet', 820, 1180], ['desktop', 1440, 900]]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, locale: 'tr-TR' })
  const t = await ctx.newPage()
  await go(t, '/hosgeldin')
  await t.getByRole('button', { name: 'Atla' }).click()
  await settle(t)
  await shot(t, name + '-home')
  await go(t, '/makale/kara-delikler-hakkinda-bilinenler')
  await shot(t, name + '-article')
  await ctx.close()
}
await browser.close()
console.log('ok →', OUT)
