// Ufuk — PWA / Apple ikonlarını marka SVG kaynaklarından üretir.
// Önce: python scripts/brand/build-brand.py   Sonra: npm run icons
import sharp from 'sharp'
import { mkdir } from 'node:fs/promises'

await mkdir('public/icons', { recursive: true })
const jobs = [
  ['public/brand/icon-source.svg', 'public/apple-touch-icon-180.png', 180],
  ['public/brand/icon-source.svg', 'public/icons/apple-touch-icon.png', 180],
  ['public/brand/icon-source.svg', 'public/icons/icon-192.png', 192],
  ['public/brand/icon-source.svg', 'public/icons/icon-512.png', 512],
  ['public/brand/icon-maskable-source.svg', 'public/icons/icon-maskable-512.png', 512],
  ['public/brand/icon-maskable-source.svg', 'public/icons/icon-maskable-192.png', 192],
  ['public/favicon.svg', 'public/icons/favicon-32.png', 32],
]
for (const [src, out, size] of jobs) {
  // Apple Touch Icon ve PWA ikonları opak olmalı: alfa kanalı kaldırılır (24-bit RGB)
  await sharp(src, { density: 300 })
    .resize(size, size)
    .flatten({ background: '#FBF5F0' })
    .removeAlpha()
    .png({ compressionLevel: 9, palette: false })
    .toFile(out)
  console.log('✓', out)
}
