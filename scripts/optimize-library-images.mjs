// Ufuk — bilgi kütüphanesi görselleri (v1.0)
// Kaynak: assets-src/originals/<ad>.jpg (lisanslar: docs/ASSET_LICENSES.md, assets-src/commons-metadata.json)
// Çıktı: src/assets/images/<ad>-800.webp, <ad>-1280.webp, <ad>-square-480.webp
// Çalıştırma: npm run images:library
//
// Phase 01 görselleri (galaxy, earth, blackhole, statue, robot, parthenon) özel
// kırpımlarıyla scripts/optimize-images.mjs tarafından üretilir.
import sharp from 'sharp'
import { mkdir } from 'node:fs/promises'
import path from 'node:path'

const SRC = path.resolve('assets-src/originals')
const OUT = path.resolve('src/assets/images')
await mkdir(OUT, { recursive: true })

/** x/y: kırpma odağı (0–1). warm: çok hafif sıcak ton (0 = yok). */
const LIBRARY = {
  'athens-school': { x: 0.5, y: 0.42 },
  milkmaid: { x: 0.5, y: 0.32 },
  nautilus: { x: 0.45, y: 0.5 },
  circuit: { x: 0.5, y: 0.5 },
  pillars: { x: 0.5, y: 0.45 },
  saturn: { x: 0.5, y: 0.5 },
  cappadocia: { x: 0.5, y: 0.55 },
  'beech-forest': { x: 0.5, y: 0.6 },
  'gobekli-tepe': { x: 0.5, y: 0.5, warm: 0.15 },
  colosseum: { x: 0.35, y: 0.45 },
  prism: { x: 0.6, y: 0.5 },
  dna: { x: 0.5, y: 0.5 },
  thinker: { x: 0.5, y: 0.3 },
  antikythera: { x: 0.5, y: 0.5 },
}

function cropBox(W, H, ratio, fx, fy) {
  let w = W
  let h = Math.round(W / ratio)
  if (h > H) {
    h = H
    w = Math.round(H * ratio)
  }
  const left = Math.min(W - w, Math.max(0, Math.round(fx * W - w / 2)))
  const top = Math.min(H - h, Math.max(0, Math.round(fy * H - h / 2)))
  return { left, top, width: w, height: h }
}

function tone(p, warm) {
  if (!warm) return p
  return p.recomb([
    [1 + warm * 0.08, 0, 0],
    [0, 1 + warm * 0.01, 0],
    [0, 0, 1 - warm * 0.12],
  ])
}

for (const [name, { x, y, warm = 0 }] of Object.entries(LIBRARY)) {
  const file = path.join(SRC, `${name}.jpg`)
  const base = sharp(file).rotate()
  const { width: W = 0, height: H = 0 } = await base.metadata()
  const wide = await sharp(file).rotate().extract(cropBox(W, H, 1.6, x, y)).toBuffer()
  for (const w of [800, 1280]) {
    await tone(sharp(wide).resize({ width: w, withoutEnlargement: true }), warm)
      .webp({ quality: 74, effort: 6 })
      .toFile(path.join(OUT, `${name}-${w}.webp`))
  }
  const sq = await sharp(file).rotate().extract(cropBox(W, H, 1, x, y)).toBuffer()
  await tone(sharp(sq).resize(480, 480), warm).webp({ quality: 74, effort: 6 }).toFile(path.join(OUT, `${name}-square-480.webp`))
  console.log('✓', name)
}
