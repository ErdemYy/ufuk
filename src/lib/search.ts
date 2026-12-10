import type { Article } from '../types/content'
import { getCategory } from '../data/categories'

/** Türkçe büyük/küçük harf ve aksan farklarını yok sayan normalleştirme. */
export function normalizeTr(value: string): string {
  return value
    .toLocaleLowerCase('tr-TR')
    .replace(/ı/g, 'i')
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c')
    .replace(/[âà]/g, 'a')
    .replace(/[îì]/g, 'i')
    .replace(/[ûù]/g, 'u')
    .replace(/[’'`]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

/**
 * Demo arama: başlık > kategori > özet > gövde sırasıyla puanlar.
 * Gerçek arama altyapısı sonraki fazlarda ele alınacaktır.
 */
export function searchArticles(list: Article[], query: string): Article[] {
  const q = normalizeTr(query)
  if (q.length < 2) return []
  const terms = q.split(' ')
  const scored = list
    .map((a) => {
      const title = normalizeTr(a.title)
      const cat = normalizeTr(getCategory(a.category).name)
      const summary = normalizeTr(a.summary)
      const body = normalizeTr(a.content.map((b) => b.text).join(' '))
      let score = 0
      for (const t of terms) {
        if (title.includes(t)) score += 6
        if (cat.includes(t)) score += 4
        if (summary.includes(t)) score += 2
        if (body.includes(t)) score += 1
      }
      const allMatch = terms.every((t) => title.includes(t) || cat.includes(t) || summary.includes(t) || body.includes(t))
      return { a, score: allMatch ? score : 0 }
    })
    .filter((x) => x.score > 0)
    .sort((x, y) => y.score - x.score)
  return scored.map((x) => x.a)
}
