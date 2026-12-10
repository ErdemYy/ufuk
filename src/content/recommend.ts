import type { CatalogEntry, CategoryId } from './types'
import { catalog } from './catalog'

export interface RecommendInput {
  interests: CategoryId[]
  /** Tamamlanan veya okunmakta olan makaleler */
  readIds: Set<string>
  completedIds: Set<string>
  /** Kullanıcının ilgi gösterdiği makaleler (kaydedilen, okunan) */
  likedIds: Set<string>
}

/**
 * Basit, şeffaf yerel öneri kuralları (yapay zekâ yok, sunucu yok):
 * - tamamlanan makaleler önerilmez
 * - ilgi alanındaki kategoriler +3
 * - beğenilen makalelerle ortak her etiket +1 (en fazla +3)
 * - henüz hiç okunmamış bir kategoriden ise +1 (keşif)
 * - eşitlikte daha yeni yayın, sonra başlık
 */
export function recommend(input: RecommendInput, limit = 5): CatalogEntry[] {
  const likedTags = new Map<string, number>()
  const readCategories = new Set<CategoryId>()
  for (const a of catalog) {
    if (input.likedIds.has(a.id)) for (const t of a.tags) likedTags.set(t, (likedTags.get(t) ?? 0) + 1)
    if (input.readIds.has(a.id)) readCategories.add(a.categoryId)
  }
  const interests = new Set(input.interests)
  return catalog
    .filter((a) => !input.completedIds.has(a.id))
    .map((a) => {
      let s = 0
      if (interests.has(a.categoryId)) s += 3
      s += Math.min(3, a.tags.filter((t) => likedTags.has(t)).length)
      if (!readCategories.has(a.categoryId)) s += 1
      if (input.readIds.has(a.id)) s += 0.5 // yarım kalanı hatırlat
      return { a, s }
    })
    .sort((x, y) => y.s - x.s || y.a.publishedAt.localeCompare(x.a.publishedAt) || x.a.title.localeCompare(y.a.title, 'tr'))
    .slice(0, limit)
    .map((x) => x.a)
}
