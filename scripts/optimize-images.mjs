// Ufuk — görsel optimizasyon betiği
// Kaynak: assets-src/originals/ (lisans bilgileri docs/ASSET_LICENSES.md)
// Çıktı: src/assets/images/*.webp
// Çalıştırma: npm run images
import sharp from 'sharp'
import { mkdir } from 'node:fs/promises'
import path from 'node:path'

const SRC = path.resolve('assets-src/originals')
const OUT = path.resolve('src/assets/images')
await mkdir(OUT, { recursive: true })

/** Oranlar kaynağın genişlik/yüksekliğine göre 0–1 arası verilir. */
async function crop(file, { left, top, width, height }) {
  const img = sharp(path.join(SRC, file))
  const meta = await img.metadata()
  const W = meta.width
  const H = meta.height
  return img.extract({
    left: Math.round(left * W),
    top: Math.round(top * H),
    width: Math.round(width * W),
    height: Math.round(height * H),
  })
}

async function emit(pipeline, name, widths, { warm = 0, quality = 76 } = {}) {
  const buf = await pipeline.toBuffer()
  for (const w of widths) {
    let p = sharp(buf).resize({ width: w, withoutEnlargement: true })
    if (warm) {
      // Referanstaki sıcak, hafif bronz atmosfer için çok düşük dozda ton ayarı
      p = p.recomb([
        [1 + warm * 0.08, 0, 0],
        [0, 1 + warm * 0.01, 0],
        [0, 0, 1 - warm * 0.12],
      ])
    }
    const out = path.join(OUT, `${name}-${w}.webp`)
    await p.webp({ quality, effort: 6 }).toFile(out)
    console.log('✓', path.relative(process.cwd(), out))
  }
}

// 1) Spiral galaksi (M81) — carousel kartı ve makale kapağı.
// Referanstaki gibi galaksi kadrajda daha küçük ve sağ üstte dursun diye
// fotoğraf koyu bir uzay zemini üzerine, kenarları yumuşakça kaybolacak
// şekilde yerleştirilir (fotoğrafın içeriği değiştirilmez).
{
  const src = path.join(SRC, 'galaxy.jpg')
  const { width: W = 0, height: H = 0 } = await sharp(src).metadata()
  const cw = Math.round(W * 1.22)
  const ch = Math.round(cw / 1.6)
  const iw = Math.round(W * 0.95)
  const ih = Math.round(H * 0.95)
  const left = Math.round(cw - iw)
  const top = Math.round(-H * 0.08)
  const mask = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${iw}" height="${ih}"><defs><radialGradient id="g" cx="0.5" cy="0.5" r="0.6"><stop offset="0.62" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs><rect width="${iw}" height="${ih}" fill="url(#g)"/></svg>`,
  )
  const faded = await sharp(src)
    .resize(iw, ih)
    .ensureAlpha()
    .composite([{ input: mask, blend: 'dest-in' }])
    .png()
    .toBuffer()
  const placed = await sharp(faded)
    .extract({ left: 0, top: Math.max(0, -top), width: iw, height: ih - Math.max(0, -top) })
    .toBuffer()
  const canvas = sharp({ create: { width: cw, height: ch, channels: 3, background: { r: 6, g: 7, b: 14 } } })
    .composite([{ input: placed, left, top: Math.max(0, top) }])
  await emit(sharp(await canvas.png().toBuffer()), 'galaxy', [720, 1280])
}

// 2) Uzaydan Dünya — üstte koyu uzay boşluğu bırakılarak ufuk ortalanır
{
  const src = sharp(path.join(SRC, 'earth.jpg'))
  const { width: W = 0, height: H = 0 } = await src.metadata()
  const pad = Math.round(H * 0.42)
  const extended = await src
    .extend({ top: pad, background: { r: 3, g: 5, b: 11 } })
    .toBuffer()
  const p = sharp(extended).extract({ left: Math.round(W * 0.08), top: 0, width: Math.round(W * 0.84), height: Math.round((H + pad) * 0.62) })
  await emit(p, 'earth', [800, 1600])
}

// 3) Kara delik ve birikim diski (NASA SVS görselleştirmesi)
await emit(await crop('blackhole.png', { left: 0.205, top: 0, width: 0.5625 * 1.05, height: 1 }), 'blackhole-square', [480])
await emit(sharp(path.join(SRC, 'blackhole.png')), 'blackhole', [800, 1600])

// 4) Mermer Apollon başı — Psikoloji / Mutluluk Bilimi
await emit(await crop('statue.jpg', { left: 0.12, top: 0.02, width: 0.62, height: 0.93 }), 'statue-square', [480], { warm: 0.3 })
await emit(sharp(path.join(SRC, 'statue.jpg')), 'statue', [800, 1600], { warm: 0.3 })

// 5) İnsansı robot (Sophia) — Yapay Zekâ
await emit(await crop('robot_sophia.jpg', { left: 0.22, top: 0.07, width: 0.41, height: 0.615 }), 'robot-square', [480])
await emit(sharp(path.join(SRC, 'robot_sophia.jpg')), 'robot', [800, 1600])

// 6) Parthenon — Antik Yunan
await emit(await crop('parthenon.jpg', { left: 0, top: 0.12, width: 1, height: 0.695 }), 'parthenon-square', [480], { warm: 0.25 })
await emit(await crop('parthenon.jpg', { left: 0, top: 0.02, width: 1, height: 0.8 }), 'parthenon', [800, 1600], { warm: 0.25 })
