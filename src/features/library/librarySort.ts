import type { CatalogEntry } from '../../content/types'
import { getCategory } from '../../content/catalog'

export type SortKey = 'added' | 'title' | 'shortest' | 'category'

export const SORT_LABELS: Record<SortKey, string> = {
  added: 'Eklenme Tarihi',
  title: 'Başlık (A–Z)',
  shortest: 'Okuma Süresi',
  category: 'Kategori',
}

export const collator = new Intl.Collator('tr-TR', { sensitivity: 'base' })

/** Sıralama kararlıdır: eşitlikte başlık ve kimlik kullanılır. */
export function sortItems<T extends { addedAt: string; article: CatalogEntry }>(items: T[], key: SortKey): T[] {
  const byTitle = (a: T, b: T) => collator.compare(a.article.title, b.article.title) || a.article.id.localeCompare(b.article.id)
  const copy = [...items]
  switch (key) {
    case 'added':
      return copy.sort((a, b) => b.addedAt.localeCompare(a.addedAt) || byTitle(a, b))
    case 'title':
      return copy.sort(byTitle)
    case 'shortest':
      return copy.sort((a, b) => a.article.readingMinutes - b.article.readingMinutes || byTitle(a, b))
    case 'category':
      return copy.sort(
        (a, b) => collator.compare(getCategory(a.article.categoryId).name, getCategory(b.article.categoryId).name) || byTitle(a, b),
      )
  }
}
