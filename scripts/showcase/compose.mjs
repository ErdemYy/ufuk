/**
 * Ufuk — README ürün görselleri (telefon/tablet/tarayıcı çerçeveli kompozisyonlar).
 * Girdi: assets-src/showcase-raw/*.png (capture.mjs) · Çıktı: docs/showcase/*.jpg
 *   node scripts/showcase/compose.mjs
 * Çerçeveler CSS ile çizilir; gerçek cihaz fotoğrafı değildir. Ekranlar uygulamanın gerçek görüntüleridir.
 */
import { chromium } from 'playwright'
import sharp from 'sharp'
import { mkdir, writeFile, readFile, rm } from 'node:fs/promises'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const RAW = path.resolve('assets-src/showcase-raw')
const OUT = path.resolve('docs/showcase')
await mkdir(OUT, { recursive: true })
const url = (p) => pathToFileURL(path.resolve(p)).href
const raw = (n) => url(path.join(RAW, n + '.png'))
const FONT = (pkg, file) => url(`node_modules/@fontsource-variable/${pkg}/files/${file}`)

// Üst satırın rengine göre durum çubuğu zemini ve yazı rengi
const tops = {}
async function topOf(name) {
  if (tops[name]) return tops[name]
  const { data } = await sharp(path.join(RAW, name + '.png')).extract({ left: 0, top: 0, width: 1170, height: 12 }).resize(1, 1).raw().toBuffer({ resolveWithObject: true })
  const [r, g, b] = data
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255
  return (tops[name] = { bg: `rgb(${r},${g},${b})`, fg: lum > 0.55 ? '#2e241e' : '#fff' })
}

const logo = (await readFile('public/brand/ufuk-logo.svg', 'utf8')).replace(/<title>.*?<\/title>/, '')

const statusIcons = (c) => `
<svg width="18" height="12" viewBox="0 0 18 12" fill="${c}"><rect x="0" y="8" width="3" height="4" rx="1"/><rect x="5" y="5.5" width="3" height="6.5" rx="1"/><rect x="10" y="3" width="3" height="9" rx="1"/><rect x="15" y="0" width="3" height="12" rx="1"/></svg>
<svg width="16" height="12" viewBox="0 0 16 12" fill="none" stroke="${c}" stroke-width="1.8" stroke-linecap="round"><path d="M1.5 4.2a9.5 9.5 0 0 1 13 0"/><path d="M4 7a5.8 5.8 0 0 1 8 0"/><circle cx="8" cy="10" r="1.2" fill="${c}" stroke="none"/></svg>
<svg width="27" height="13" viewBox="0 0 27 13" fill="none"><rect x="0.6" y="0.6" width="22.8" height="11.8" rx="3.6" stroke="${c}" stroke-opacity=".45" stroke-width="1.2"/><rect x="2.4" y="2.4" width="19.2" height="8.2" rx="2.2" fill="${c}"/><path d="M25 4.5v4c.9-.3 1.5-1.1 1.5-2s-.6-1.7-1.5-2Z" fill="${c}" fill-opacity=".5"/></svg>`

async function phone(name, { w = 300, rot = 0, x = 0, y = 0, z = 1, shadow = 1 } = {}) {
  const t = await topOf(name)
  const s = w / 412 // 390 ekran + 2×11 çerçeve
  return `<div class="phone" style="left:${x}px;top:${y}px;z-index:${z};transform:rotate(${rot}deg) scale(${s});--sh:${shadow}">
    <div class="btn b1"></div><div class="btn b2"></div><div class="btn b3"></div><div class="btn b4"></div>
    <div class="screen">
      <div class="status" style="background:${t.bg};color:${t.fg}"><span class="time">9:41</span><span class="icons">${statusIcons(t.fg)}</span></div>
      <img src="${raw(name)}" />
      <div class="island"></div>
    </div></div>`
}

function tablet(name, { w = 520, x = 0, y = 0, z = 1 } = {}) {
  const s = w / (820 + 36)
  return `<div class="tablet" style="left:${x}px;top:${y}px;z-index:${z};transform:scale(${s})"><div class="tscreen"><img src="${raw(name)}"/></div></div>`
}
function browserWin(name, { w = 1000, x = 0, y = 0, z = 1 } = {}) {
  const s = w / 1440
  return `<div class="browser" style="left:${x}px;top:${y}px;z-index:${z};transform:scale(${s})">
    <div class="bar"><i style="background:#ec6a5e"></i><i style="background:#f4be4f"></i><i style="background:#61c554"></i>
    <div class="url"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#7a6c62" stroke-width="2"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>ufuk-app.iz-app.workers.dev</div></div>
    <img src="${raw(name)}"/></div>`
}

const css = `
@font-face{font-family:Serif;src:url(${FONT('source-serif-4', 'source-serif-4-latin-opsz-normal.woff2')}) format('woff2');unicode-range:U+0000-00FF,U+2000-206F;font-weight:200 900}
@font-face{font-family:Serif;src:url(${FONT('source-serif-4', 'source-serif-4-latin-ext-opsz-normal.woff2')}) format('woff2');unicode-range:U+0100-024F,U+1E00-1EFF;font-weight:200 900}
@font-face{font-family:Sans;src:url(${FONT('inter', 'inter-latin-opsz-normal.woff2')}) format('woff2');unicode-range:U+0000-00FF,U+2000-206F;font-weight:100 900}
@font-face{font-family:Sans;src:url(${FONT('inter', 'inter-latin-ext-opsz-normal.woff2')}) format('woff2');unicode-range:U+0100-024F,U+1E00-1EFF;font-weight:100 900}
*{box-sizing:border-box;margin:0}
body{width:var(--W);height:var(--H);overflow:hidden;font-family:Sans;color:#2e241e;position:relative;
 background:radial-gradient(ellipse 60% 70% at var(--gx,70%) var(--gy,42%),rgba(236,196,152,.55),transparent 70%),
 radial-gradient(ellipse 50% 50% at 10% 100%,rgba(246,230,210,.9),transparent 70%),
 linear-gradient(165deg,#fcf7f2 0%,#f7ece2 55%,#f0e0d0 100%)}
.arc{position:absolute;border-radius:50%;border:1.5px solid rgba(168,121,75,.16);pointer-events:none}
.grain{position:absolute;inset:0;opacity:.35;mix-blend-mode:multiply;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .55 0 0 0 0 .42 0 0 0 0 .3 0 0 0 .07 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")}
.phone{position:absolute;width:412px;height:${844 + 47 + 22}px;transform-origin:top left;border-radius:62px;padding:11px;
 background:linear-gradient(145deg,#4a423c,#1f1a17 40%,#2c2622 70%,#4b433d);
 box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.14),inset 0 0 0 4px #15110f,
  0 calc(60px*var(--sh)) calc(110px*var(--sh)) rgba(86,52,24,calc(.30*var(--sh))),0 calc(18px*var(--sh)) calc(36px*var(--sh)) rgba(86,52,24,calc(.22*var(--sh)))}
.btn{position:absolute;background:#2a2420;border-radius:3px;width:5px}
.b1{left:-4px;top:150px;height:36px}.b2{left:-4px;top:215px;height:66px}.b3{left:-4px;top:295px;height:66px}.b4{right:-4px;top:240px;height:100px}
.screen{position:relative;width:390px;height:${844 + 47}px;border-radius:52px;overflow:hidden;background:#fbf5f0}
.screen img{position:absolute;top:47px;left:0;width:390px;height:844px;display:block}
.status{position:absolute;inset:0 0 auto 0;height:47px;display:flex;align-items:center;justify-content:space-between;padding:6px 30px 0 44px;font:600 16px/1 Sans;letter-spacing:-.01em;z-index:2}
.status .icons{display:flex;gap:6px;align-items:center}
.island{position:absolute;top:11px;left:50%;transform:translateX(-50%);width:122px;height:35px;border-radius:20px;background:#000;z-index:3}
.home-ind{position:absolute;bottom:8px;left:50%;transform:translateX(-50%);width:134px;height:5px;border-radius:3px;opacity:.85;z-index:3}
.tablet{position:absolute;transform-origin:top left;padding:18px;border-radius:44px;background:linear-gradient(145deg,#4a423c,#1f1a17 45%,#3a332e);
 box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.12),0 60px 110px rgba(86,52,24,.28),0 18px 36px rgba(86,52,24,.2)}
.tscreen{width:820px;height:1180px;border-radius:28px;overflow:hidden}.tscreen img{width:820px;height:1180px;display:block}
.browser{position:absolute;transform-origin:top left;width:1440px;border-radius:18px;overflow:hidden;background:#fff;
 box-shadow:0 0 0 1px rgba(46,36,30,.08),0 70px 130px rgba(86,52,24,.26),0 20px 40px rgba(86,52,24,.16)}
.browser .bar{height:56px;background:#f3ebe3;display:flex;align-items:center;gap:10px;padding:0 22px;border-bottom:1px solid #e8dccf}
.browser .bar i{width:14px;height:14px;border-radius:50%;display:block}
.browser .url{margin:0 auto;display:flex;gap:8px;align-items:center;background:#fbf6f1;border:1px solid #e6d9cb;border-radius:10px;padding:8px 18px;font:500 16px Sans;color:#6b5d54;width:520px;justify-content:center}
.browser img{width:1440px;height:900px;display:block}
.eyebrow{font:600 15px/1 Sans;letter-spacing:.18em;text-transform:uppercase;color:#8f663e}
h1,h2{font-family:Serif;font-weight:560;letter-spacing:-.02em;color:#2e241e;font-variation-settings:"opsz" 60}
p.lead{font:400 21px/1.55 Sans;color:#6b5d54;letter-spacing:-.005em}
.logo svg{height:118px;width:auto}
.chips{display:flex;gap:10px;flex-wrap:wrap}
.chip{font:500 15px Sans;color:#6b5d54;background:rgba(255,255,255,.55);border:1px solid rgba(168,121,75,.22);padding:9px 15px;border-radius:999px;backdrop-filter:blur(4px)}
`

async function render(file, W, H, body, { gx, gy } = {}) {
  const html = `<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head>
  <body style="--W:${W}px;--H:${H}px;${gx ? `--gx:${gx};--gy:${gy};` : ''}"><div class="grain"></div>${body}</body></html>`
  const tmp = path.join(RAW, '_compose.html')
  await writeFile(tmp, html)
  const page = await ctx.newPage()
  await page.setViewportSize({ width: W, height: H })
  await page.goto(pathToFileURL(tmp).href)
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(300)
  const png = await page.screenshot({ type: 'png' })
  await page.close()
  await sharp(png).jpeg({ quality: 88, mozjpeg: true, chromaSubsampling: '4:4:4' }).toFile(path.join(OUT, file))
  console.log('  ✓', file)
}

const browser = await chromium.launch()
const ctx = await browser.newContext({ deviceScaleFactor: 1.5 })

// 1 — Hero (İngilizce ve Türkçe)
const hero = async (file, title, lead, chips) => render(file, 1600, 900, `
  <div class="arc" style="width:1300px;height:1300px;left:760px;top:170px"></div>
  <div class="arc" style="width:900px;height:900px;left:960px;top:370px"></div>
  <div style="position:absolute;left:110px;top:150px;width:560px">
    <div class="logo">${logo}</div>
    <h1 style="font-size:64px;line-height:1.04;margin-top:42px">${title}</h1>
    <p class="lead" style="margin-top:22px">${lead}</p>
    <div class="chips" style="margin-top:34px">${chips.map((c) => `<span class="chip">${c}</span>`).join('')}</div>
  </div>
  ${await phone('article', { w: 300, rot: -7, x: 760, y: 150, z: 1, shadow: .8 })}
  ${await phone('quiz-select', { w: 300, rot: 7, x: 1215, y: 128, z: 1, shadow: .8 })}
  ${await phone('home', { w: 336, x: 985, y: 64, z: 3 })}
`, { gx: '74%', gy: '45%' })
await hero('hero.jpg', 'Discover. Learn.<br/>Go deeper.',
  'Short, sourced readings across twelve subjects, quick quizzes that make ideas stick, and a private library that lives on your device.',
  ['No account', 'Works offline', 'No tracking', 'Türkçe'])
await hero('hero-tr.jpg', 'Öğren, keşfet,<br/>derinleş.',
  'On iki alanda kısa ve kaynaklı okumalar, bilgiyi kalıcı kılan kısa testler ve yalnızca cihazında duran kişisel bir kitaplık.',
  ['Hesap yok', 'Çevrimdışı', 'İzleme yok', '12 alan'])

// 2–5 — Özellik kompozisyonları (metinsiz; anlatım README’de)
const trio = async (file, a, b, c, gx = '50%') =>
  render(file, 1600, 1000, `
    <div class="arc" style="width:1500px;height:1500px;left:50px;top:300px"></div>
    ${await phone(a, { w: 330, rot: -6, x: 250, y: 150, z: 1, shadow: .8 })}
    ${await phone(c, { w: 330, rot: 6, x: 1020, y: 130, z: 1, shadow: .8 })}
    ${await phone(b, { w: 370, x: 615, y: 60, z: 3 })}
  `, { gx, gy: '40%' })
await trio('discover.jpg', 'categories', 'home', 'category')
await trio('read.jpg', 'article-body', 'article', 'reading-settings')
await trio('learn.jpg', 'quiz-select', 'quiz-feedback', 'quiz-result')
await trio('library.jpg', 'library', 'profile', 'data')

// 6 — Her ekranda
await render('devices.jpg', 1600, 1000, `
  <div class="arc" style="width:1400px;height:1400px;left:100px;top:280px"></div>
  ${browserWin('desktop-article', { w: 1000, x: 70, y: 120, z: 1 })}
  ${tablet('tablet-home', { w: 430, x: 1100, y: 200, z: 2 })}
  ${await phone('home', { w: 230, x: 900, y: 450, z: 3 })}
`, { gx: '55%', gy: '50%' })

// 7 — Ekran galerisi (şerit)
const strip = ['onboarding', 'home', 'article', 'quiz-feedback', 'library', 'profile']
let g = `<div class="arc" style="width:2200px;height:2200px;left:-300px;top:330px"></div>`
for (let i = 0; i < strip.length; i++) g += await phone(strip[i], { w: 228, x: 60 + i * 252, y: 95, z: 1, shadow: .7 })
await render('gallery.jpg', 1600, 680, g, { gx: '50%', gy: '30%' })

await browser.close()
await rm(path.join(RAW, '_compose.html'), { force: true })
// Eski Phase/QA vitrin PNG’leri
for (const f of ['home.png', 'article.png', 'quiz.png', 'categories.png']) await rm(path.join(OUT, f), { force: true })
