import { test, expect } from './fixtures'

const ROUTES = ['/', '/makale/dunya-neden-yasanabilir', '/koleksiyon', '/test/q-psychology', '/profil', '/kategori/bilim', '/kategoriler', '/profil/veriler', '/ayarlar', '/hakkinda']

const VIEWPORTS = [
  [320, 640],
  [360, 800],
  [375, 812],
  [390, 844],
  [393, 852],
  [412, 915],
  [430, 932],
  [768, 1024],
  [820, 1180],
  [1024, 1366],
  [1180, 820],
  [1280, 800],
  [1440, 900],
  [1920, 1080],
] as const

test('yatay taşma yok (telefon, tablet, masaüstü)', async ({ page }) => {
  test.setTimeout(240_000)
  const failures: string[] = []
  for (const [w, h] of VIEWPORTS) {
    await page.setViewportSize({ width: w, height: h })
    for (const route of ROUTES) {
      await page.goto(route)
      await page.waitForLoadState('networkidle')
      const { sw, cw } = await page.evaluate(() => ({
        sw: document.documentElement.scrollWidth,
        cw: document.documentElement.clientWidth,
      }))
      if (sw > cw + 1) failures.push(`${w}×${h} ${route}: scrollWidth ${sw} > ${cw}`)
    }
  }
  expect(failures).toEqual([])
})

test('kırık görsel yok ve tüm görsellerin alternatif metni var', async ({ page }) => {
  const routes = ['/', '/koleksiyon', ...['dunya-neden-yasanabilir', 'evrenin-genisleme-hizi', 'kara-delikler-hakkinda-bilinenler', 'mutluluk-bilimi', 'yapay-zeka-nasil-ogreniyor', 'antik-yunanin-mirasi'].map((s) => `/makale/${s}`)]
  for (const route of routes) {
    await page.goto(route)
    await page.waitForLoadState('networkidle')
    // Lazy görselleri yüklemek için tüm carousel/listeyi görünür yap
    await page.evaluate(async () => {
      document.querySelectorAll('img').forEach((img) => (img.loading = 'eager'))
      await Promise.all(
        Array.from(document.images).map((img) =>
          img.complete ? Promise.resolve() : new Promise((r) => img.addEventListener('load', r, { once: true })),
        ),
      )
    })
    const broken = await page.evaluate(() =>
      Array.from(document.images)
        .filter((img) => !(img.complete && img.naturalWidth > 0))
        .map((img) => img.currentSrc || img.src),
    )
    expect(broken, `${route} kırık görseller`).toEqual([])
    const missingAlt = await page.evaluate(() => Array.from(document.images).filter((img) => !img.hasAttribute('alt')).length)
    expect(missingAlt, `${route} alt özniteliği olmayan görsel`).toBe(0)
  }
})

test('temel erişilebilirlik: adlandırılmış düğmeler, dokunma hedefleri, yakınlaştırma serbest', async ({ page }) => {
  await page.goto('/')
  const viewport = await page.locator('meta[name="viewport"]').getAttribute('content')
  expect(viewport ?? '').not.toMatch(/user-scalable=no|maximum-scale=1/)

  for (const route of ['/', '/koleksiyon', '/makale/dunya-neden-yasanabilir', '/test/q-psychology', '/profil']) {
    await page.goto(route)
    const issues = await page.evaluate(() => {
      const out: string[] = []
      document.querySelectorAll<HTMLElement>('button, a[href], input, [role="button"]').forEach((el) => {
        const style = getComputedStyle(el)
        if (style.display === 'none' || style.visibility === 'hidden') return
        if (el.classList.contains('sr-only')) return // yalnızca odakta görünen atlama bağlantısı
        const name = (el.getAttribute('aria-label') || el.textContent || (el as HTMLInputElement).labels?.[0]?.textContent || el.getAttribute('title') || '').trim()
        if (!name) out.push(`adsız: <${el.tagName.toLowerCase()} class="${el.className}">`)
        // Görsel olarak gizli yerel radio: dokunma hedefi onu saran etikettir
        const target = el.classList.contains('ufuk-sr-only') ? ((el as HTMLInputElement).labels?.[0] ?? el) : el
        const r = target.getBoundingClientRect()
        const isInline = el.tagName === 'A' && el.closest('p, li, ol') && !el.className.includes('inline-flex')
        if (!isInline && r.width > 0 && (r.width < 24 || r.height < 24)) out.push(`küçük hedef ${Math.round(r.width)}×${Math.round(r.height)}: ${name}`)
      })
      return out
    })
    expect(issues, route).toEqual([])
  }
})

test('PWA manifest ve ikonlar erişilebilir', async ({ page, request }) => {
  await page.goto('/')
  const href = await page.locator('link[rel="manifest"]').getAttribute('href')
  const res = await request.get(href!)
  expect(res.ok()).toBeTruthy()
  const manifest = await res.json()
  expect(manifest).toMatchObject({ id: '/', name: expect.stringContaining('Ufuk'), short_name: 'Ufuk', display: 'standalone', theme_color: '#FBF5F0', background_color: '#FBF5F0' })
  for (const icon of manifest.icons as { src: string; type?: string }[]) {
    expect(icon.type).toBe('image/png')
    expect((await request.get(icon.src)).ok(), icon.src).toBeTruthy()
  }
  expect(manifest.icons.some((i: { purpose?: string }) => i.purpose === 'maskable')).toBeTruthy()
  const apple = await page.locator('link[rel="apple-touch-icon"]').getAttribute('href')
  expect(apple).toMatch(/^data:image\/png;base64,[A-Za-z0-9+/=]+$/)
  const pngBytes = Buffer.from(apple!.slice('data:image/png;base64,'.length), 'base64')
  expect(pngBytes.subarray(0, 8)).toEqual(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
  expect(pngBytes.readUInt32BE(16)).toBe(180)
  expect(pngBytes.readUInt32BE(20)).toBe(180)
  expect(pngBytes[25]).toBe(2) // 24-bit RGB (alfa kanalı yok)
})

test('Türkçe karakterler serif ve sans fontlarla doğru görüntülenir', async ({ page }) => {
  await page.goto('/')
  await page.evaluate(() => document.fonts.ready)
  const ok = await page.evaluate(async () => {
    const sample = 'ğüşıöç ĞÜŞİÖÇ âî'
    const serif = await document.fonts.load(`600 24px "Source Serif 4 Variable"`, sample)
    const sans = await document.fonts.load(`400 16px "Inter Variable"`, sample)
    return serif.length > 0 && sans.length > 0
  })
  expect(ok).toBeTruthy()
})
