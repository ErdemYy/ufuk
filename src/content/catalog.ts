/**
 * Statik bilgi kütüphanesine çalışma zamanı erişimi.
 *
 * - catalog.json ilk açılışta yüklenir (başlık, özet, etiketler; gövde yok).
 * - Tam makaleler ve soru bankası ayrı parçalardır; gerektiğinde yüklenir ve
 *   service worker tarafından önbelleğe alınır.
 * - Veriler `npm run content:build` ile content/ klasöründen üretilir.
 */
import catalogJson from '../generated/catalog.json'
import registryJson from '../generated/registry.json'
import manifestJson from '../generated/content-manifest.json'
import type { CatalogEntry, Category, CategoryId, Credit, FullArticle, QuizQuestion, ResponsiveImage } from './types'
import { hash32 } from './core'

export const catalog = catalogJson as CatalogEntry[]
export const contentManifest = manifestJson as {
  contentHash: string
  articleCount: number
  questionCount: number
  sourceCount: number
  perCategory: Record<CategoryId, number>
  imageBytes: number
  imageFiles: number
  editorialStatus: Record<string, number>
}

interface ImageRecord {
  id: string
  base: string
  alt: string
  focus?: string
  creditId: string
  glow?: { x: string; y: string }
  kind: ResponsiveImage['kind']
}
const registry = registryJson as { categories: Category[]; images: ImageRecord[]; credits: Credit[] }

export const categories: Category[] = registry.categories
export const homeCategories = categories
  .filter((c) => c.homeOrder)
  .sort((a, b) => (a.homeOrder ?? 0) - (b.homeOrder ?? 0))

const categoryById = new Map(categories.map((c) => [c.id, c]))
export function getCategory(id: CategoryId): Category {
  const c = categoryById.get(id)
  if (!c) throw new Error(`Bilinmeyen kategori: ${id}`)
  return c
}
export function isCategoryId(value: string | undefined): value is CategoryId {
  return value !== undefined && categoryById.has(value as CategoryId)
}

const creditById = new Map(registry.credits.map((c) => [c.id, c]))
export function getCredit(id: string): Credit | undefined {
  return creditById.get(id)
}

// ---------- Görseller ----------
const imageUrls = import.meta.glob('../assets/images/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<
  string,
  string
>
const filesByBase = new Map<string, { width: number; url: string }[]>()
const squareByBase = new Map<string, string>()
for (const [path, url] of Object.entries(imageUrls)) {
  const name = path.split('/').pop()!.replace('.webp', '')
  const sq = name.match(/^(.+)-square-\d+$/)
  if (sq) {
    squareByBase.set(sq[1]!, url)
    continue
  }
  const m = name.match(/^(.+)-(\d+)$/)
  if (!m) continue
  const list = filesByBase.get(m[1]!) ?? []
  list.push({ width: Number(m[2]), url })
  filesByBase.set(m[1]!, list)
}
for (const list of filesByBase.values()) list.sort((a, b) => a.width - b.width)

const imageById = new Map(registry.images.map((i) => [i.id, i]))

/** Tüm yerel kütüphane görsellerinin adresleri (çevrimdışı hazırlık için) */
export function allImageUrls(): string[] {
  return Object.values(imageUrls)
}

export function getImage(id: string, variant: 'cover' | 'thumb' = 'cover', alt?: string): ResponsiveImage {
  const rec = imageById.get(id) ?? registry.images[0]!
  const files = filesByBase.get(rec.base) ?? []
  const base = {
    alt: alt ?? rec.alt,
    focus: rec.focus,
    creditId: rec.creditId,
    kind: rec.kind,
    ...(rec.glow ? { glow: rec.glow } : {}),
  }
  if (variant === 'thumb') {
    const sq = squareByBase.get(rec.base)
    if (sq) return { ...base, src: sq }
    return { ...base, src: files[0]?.url ?? '' }
  }
  return {
    ...base,
    src: files[0]?.url ?? '',
    srcSet: files.map((f) => `${f.url} ${f.width}w`).join(', '),
  }
}

// ---------- Makaleler ----------
const bySlug = new Map(catalog.map((a) => [a.slug, a]))
const byId = new Map(catalog.map((a) => [a.id, a]))

export function getEntryBySlug(slug: string | undefined): CatalogEntry | undefined {
  return slug ? bySlug.get(slug) : undefined
}
export function getEntry(id: string): CatalogEntry | undefined {
  return byId.get(id)
}
export function entriesByCategory(id: CategoryId): CatalogEntry[] {
  return catalog.filter((a) => a.categoryId === id)
}
export const featuredEntries: CatalogEntry[] = catalog.filter((a) => a.featured > 0).sort((a, b) => a.featured - b.featured)

const articleLoaders = import.meta.glob('../generated/articles/*.json', { import: 'default' }) as Record<
  string,
  () => Promise<FullArticle>
>
const articleCache = new Map<string, FullArticle>()

export async function loadArticle(id: string): Promise<FullArticle | undefined> {
  const cached = articleCache.get(id)
  if (cached) return cached
  const loader = articleLoaders[`../generated/articles/${id}.json`]
  if (!loader) return undefined
  const article = await loader()
  articleCache.set(id, article)
  return article
}

let bankPromise: Promise<QuizQuestion[]> | null = null
export function loadQuestionBank(): Promise<QuizQuestion[]> {
  bankPromise ??= import('../generated/quiz-bank.json').then((m) => m.default as QuizQuestion[])
  return bankPromise
}

// ---------- Günün keşfi ----------
/** Yerel takvim gününe göre gün sayısı (saat dilimine duyarlı) */
export function localDayNumber(date = new Date()): number {
  return Math.floor((date.getTime() - date.getTimezoneOffset() * 60000) / 86400000)
}
export function localDateKey(date = new Date()): string {
  const d = new Date(date.getTime() - date.getTimezoneOffset() * 60000)
  return d.toISOString().slice(0, 10)
}

/**
 * Her takvim günü için kararlı bir makale seçer. Makaleler, döngü numarasıyla
 * tohumlanmış bir sıralamada dolaşılır: bir döngü boyunca hiçbir makale
 * tekrarlanmaz, döngüler arasında sıra değişir. İnternet gerektirmez.
 */
export function dailyDiscovery(date = new Date()): CatalogEntry {
  const day = localDayNumber(date)
  const n = catalog.length
  const cycle = Math.floor(day / n)
  const ordered = [...catalog].sort((a, b) => hash32(`${cycle}:${a.id}`) - hash32(`${cycle}:${b.id}`))
  return ordered[((day % n) + n) % n]!
}
