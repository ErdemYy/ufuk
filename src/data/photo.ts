/**
 * Profil fotoğrafı işleme — tamamen cihazda.
 *
 * 1. Boyut sınırı (ham dosya ≤ 15 MB)
 * 2. Sihirli bayt kontrolü (JPEG / PNG / WebP); uzantıya veya MIME'a güvenilmez
 * 3. Çözme kontrolü (createImageBitmap); çözülemeyen dosya reddedilir
 * 4. Çözünürlük sınırı (≤ 50 megapiksel, kenar ≤ 12000 px)
 * 5. EXIF yönü uygulanır (imageOrientation: 'from-image')
 * 6. 512×512 kare kırpılır ve WebP olarak yeniden kodlanır; yeniden kodlama
 *    EXIF/GPS dahil tüm meta verileri kaldırır
 * 7. Sonuç Blob olarak IndexedDB'de saklanır (localStorage veya base64 yok)
 */
import { db, newId, nowIso, withWriteLock, type MediaRecord } from './db'

export const PHOTO_LIMITS = { maxBytes: 15 * 1024 * 1024, maxPixels: 50_000_000, maxEdge: 12_000, output: 512 } as const

export class PhotoError extends Error {}

export function sniffImageType(bytes: Uint8Array): 'image/jpeg' | 'image/png' | 'image/webp' | null {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return 'image/jpeg'
  if (bytes.length >= 8 && [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a].every((b, i) => bytes[i] === b)) return 'image/png'
  if (
    bytes.length >= 12 &&
    String.fromCharCode(...bytes.subarray(0, 4)) === 'RIFF' &&
    String.fromCharCode(...bytes.subarray(8, 12)) === 'WEBP'
  )
    return 'image/webp'
  return null
}

export async function processProfilePhoto(file: Blob): Promise<{ blob: Blob; size: number }> {
  if (file.size === 0) throw new PhotoError('Dosya boş.')
  if (file.size > PHOTO_LIMITS.maxBytes) throw new PhotoError('Fotoğraf en fazla 15 MB olabilir.')
  const head = new Uint8Array(await file.slice(0, 16).arrayBuffer())
  const type = sniffImageType(head)
  if (!type) throw new PhotoError('Yalnızca JPEG, PNG veya WebP fotoğraflar desteklenir.')

  let bitmap: ImageBitmap
  try {
    bitmap = await createImageBitmap(new Blob([file], { type }), { imageOrientation: 'from-image' })
  } catch {
    throw new PhotoError('Fotoğraf açılamadı. Dosya bozuk olabilir.')
  }
  try {
    const { width, height } = bitmap
    if (width < 16 || height < 16) throw new PhotoError('Fotoğraf çok küçük.')
    if (width * height > PHOTO_LIMITS.maxPixels || Math.max(width, height) > PHOTO_LIMITS.maxEdge)
      throw new PhotoError('Fotoğrafın çözünürlüğü çok yüksek.')
    const side = Math.min(width, height)
    const size = Math.min(PHOTO_LIMITS.output, side)
    const canvas = document.createElement('canvas')
    canvas.width = size
    canvas.height = size
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new PhotoError('Bu tarayıcı fotoğraf işlemeyi desteklemiyor.')
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(bitmap, (width - side) / 2, (height - side) / 2, side, side, 0, 0, size, size)
    const out = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/webp', 0.86))
    // Bazı eski Safari sürümleri WebP kodlayamaz: JPEG'e düş
    const blob = out && out.type === 'image/webp' ? out : await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/jpeg', 0.88))
    if (!blob) throw new PhotoError('Fotoğraf kaydedilemedi.')
    return { blob, size }
  } finally {
    bitmap.close()
  }
}

/** İşlenmiş fotoğrafı medya tablosuna yazar; kimliğini döndürür. */
export async function storeProfilePhoto({ blob, size }: { blob: Blob; size: number }): Promise<string> {
  const id = newId('media')
  const rec: MediaRecord = {
    id,
    blob,
    type: blob.type === 'image/jpeg' ? 'image/jpeg' : 'image/webp',
    size: blob.size,
    width: size,
    height: size,
    createdAt: nowIso(),
  }
  await withWriteLock(() => db.media.put(rec))
  return id
}
