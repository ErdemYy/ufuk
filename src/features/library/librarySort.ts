import type { Article } from '../../types/content'
import type { SavedEntry } from './SavedArticlesProvider'

export type SortKey = 'added' | 'shortest' | 'title'

export const SORT_LABELS: Record<SortKey, string> = {
  added: 'Eklenme Tarihi',
  shortest: 'Okuma Süresi',
  title: 'Başlık (A–Z)',
}

interface Item {
  entry: SavedEntry
  article: Article
}

const collator = new Intl.Collator('tr-TR', { sensitivity: 'base' })

export function sortEntries<T extends Item>(items: T[], key: SortKey): T[] {
  const copy = [...items]
  switch (key) {
    case 'added':
      return copy.sort((a, b) => b.entry.addedAt.localeCompare(a.entry.addedAt))
    case 'shortest':
      return copy.sort((a, b) => a.article.readingMinutes - b.article.readingMinutes || collator.compare(a.article.title, b.article.title))
    case 'title':
      return copy.sort((a, b) => collator.compare(a.article.title, b.article.title))
  }
}
