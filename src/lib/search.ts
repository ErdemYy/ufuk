import type { CatalogEntry } from '../content/types'
import { normalizeTr } from '../content/core'

export { normalizeTr }

/**
 * Yerel bilgi kütüphanesi araması. Katalogdaki normalleştirilmiş alanlar
 * derleme sırasında hazırlanır; arama ana iş parçacığında milisaniyeler sürer.
 *
 * Puanlama: başlık (tam kelime 8, parça 6) > başlangıç eşleşmesi > etiket,
 * kategori, sözlük ve özet (2). Her terim en az bir alanda geçmelidir.
 */
export function searchCatalog(list: CatalogEntry[], query: string, limit = 60): CatalogEntry[] {
  const q = normalizeTr(query)
  if (q.length < 2) return []
  const terms = q.split(' ').filter((t) => t.length > 0)
  const scored: { a: CatalogEntry; score: number }[] = []
  for (const a of list) {
    const { title, text } = a.search
    let score = 0
    let all = true
    for (const t of terms) {
      const inTitle = title.includes(t)
      const inText = text.includes(t)
      if (!inTitle && !inText) {
        all = false
        break
      }
      if (inTitle) score += new RegExp(`(^| )${escapeRe(t)}( |$)`).test(title) ? 8 : 6
      if (title.startsWith(t)) score += 2
      if (inText) score += 2
    }
    if (all) scored.push({ a, score })
  }
  scored.sort((x, y) => y.score - x.score || x.a.title.localeCompare(y.a.title, 'tr'))
  return scored.slice(0, limit).map((x) => x.a)
}

function escapeRe(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}
