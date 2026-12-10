/**
 * Paylaşım için görsel bilgi kartı (1080×1350 PNG). Tamamen cihazda, canvas
 * ile üretilir; hiçbir sunucuya veri gönderilmez. Kişisel notlar ve profil
 * bilgileri karta eklenmez.
 */
import type { CatalogEntry } from '../../content/types'
import { getCategory, getImage } from '../../content/catalog'

const W = 1080
const H = 1350
const SERIF = '"Source Serif 4 Variable", Georgia, serif'
const SANS = '"Inter Variable", system-ui, sans-serif'

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.decoding = 'async'
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('Görsel yüklenemedi'))
    img.src = src
  })
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(/\s+/)
  const lines: string[] = []
  let line = ''
  for (const w of words) {
    const next = line ? `${line} ${w}` : w
    if (ctx.measureText(next).width > maxWidth && line) {
      lines.push(line)
      line = w
    } else line = next
  }
  if (line) lines.push(line)
  return lines
}

export async function renderShareCard(entry: CatalogEntry, highlight: string): Promise<Blob> {
  await Promise.all([document.fonts.load(`600 64px ${SERIF}`), document.fonts.load(`500 30px ${SANS}`)]).catch(() => undefined)
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas desteklenmiyor')

  // Zemin: sıcak porselen
  ctx.fillStyle = '#fbf5f0'
  ctx.fillRect(0, 0, W, H)

  // Kapak fotoğrafı (üst bölüm, yuvarlatılmış köşeler)
  const image = getImage(entry.cover, 'cover', entry.coverAlt)
  const largest = image.srcSet?.split(',').pop()?.trim().split(' ')[0] ?? image.src
  const photo = await loadImage(largest)
  const px = 60
  const py = 60
  const pw = W - 120
  const ph = 640
  ctx.save()
  ctx.beginPath()
  ctx.roundRect(px, py, pw, ph, 36)
  ctx.clip()
  const scale = Math.max(pw / photo.width, ph / photo.height)
  const dw = photo.width * scale
  const dh = photo.height * scale
  const [fx, fy] = (image.focus ?? '50% 50%').split(' ').map((v) => parseFloat(v) / 100) as [number, number]
  ctx.drawImage(photo, px + (pw - dw) * fx, py + (ph - dh) * fy, dw, dh)
  ctx.restore()

  // Kategori etiketi
  const cat = getCategory(entry.categoryId)
  ctx.font = `600 28px ${SANS}`
  const chipW = ctx.measureText(cat.name).width + 56
  ctx.fillStyle = '#f6e8da'
  ctx.beginPath()
  ctx.roundRect(px, 740, chipW, 56, 28)
  ctx.fill()
  ctx.fillStyle = '#8f663e'
  ctx.fillText(cat.name, px + 28, 778)

  // Başlık
  ctx.fillStyle = '#2e241e'
  ctx.font = `600 64px ${SERIF}`
  let y = 880
  for (const line of wrap(ctx, entry.title, pw).slice(0, 3)) {
    ctx.fillText(line, px, y)
    y += 76
  }

  // Öne çıkan bilgi
  ctx.fillStyle = '#4a3e37'
  ctx.font = `400 32px ${SANS}`
  y += 18
  const hl = wrap(ctx, highlight, pw).slice(0, 4)
  for (const [i, line] of hl.entries()) {
    const isLast = i === 3
    ctx.fillText(isLast ? `${line.replace(/[.,;:]?$/, '')}…` : line, px, y)
    y += 46
  }

  // Marka imzası
  ctx.strokeStyle = '#ebdccf'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(px, H - 130)
  ctx.lineTo(W - px, H - 130)
  ctx.stroke()
  ctx.fillStyle = '#2e241e'
  ctx.font = `500 52px ${SERIF}`
  ctx.fillText('Ufuk', px, H - 62)
  ctx.fillStyle = '#7a6c62'
  ctx.font = `italic 400 28px ${SERIF}`
  const slogan = 'Öğren, keşfet, derinleş.'
  ctx.fillText(slogan, W - px - ctx.measureText(slogan).width, H - 66)

  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('PNG üretilemedi'))), 'image/png'))
}

export { downloadBlob } from '../../lib/format'
