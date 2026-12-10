import type { Article, ArticleDraft, CategoryId } from '../../types/content'
import { readingMinutes } from '../../lib/readingTime'
import { expansion } from './expansion'
import { earth } from './earth'
import { blackholes } from './blackholes'
import { happiness } from './happiness'
import { aiLearning } from './ai-learning'
import { ancientGreece } from './ancient-greece'

/**
 * Phase 01 prototip içerikleri. Metinler genel kabul görmüş bilimsel
 * bilgilere dayanır; kaynaklar her makalede listelenir.
 * Kapsamlı içerik kütüphanesi Phase 02'de geliştirilecektir.
 */
const drafts: ArticleDraft[] = [expansion, earth, blackholes, happiness, aiLearning, ancientGreece]

export const articles: Article[] = drafts.map((d) => ({
  ...d,
  readingMinutes: readingMinutes(d.summary, d.content, d.highlights),
}))

const bySlug = new Map(articles.map((a) => [a.slug, a]))
const byId = new Map(articles.map((a) => [a.id, a]))

export function getArticleBySlug(slug: string | undefined): Article | undefined {
  return slug ? bySlug.get(slug) : undefined
}

export function getArticleById(id: string): Article | undefined {
  return byId.get(id)
}

export function getArticlesByCategory(category: CategoryId): Article[] {
  return articles.filter((a) => a.category === category)
}

/** Ana sayfa carousel'i: referanstaki ilk kart "Evrenin Genişleme Hızı" */
export const featuredArticles: Article[] = articles.filter((a) => a.featured)

export function getArticleByQuizId(quizId: string | undefined): Article | undefined {
  return articles.find((a) => a.optionalQuiz?.id === quizId)
}

/**
 * Koleksiyonun başlangıç durumu: referans görseldeki dört kayıt, aynı sırayla
 * (en yeni eklenen en üstte). Tarihler örnek veridir.
 */
export const initialSavedEntries: { articleId: string; addedAt: string }[] = [
  { articleId: 'a-black-holes', addedAt: '2026-12-09T19:20:00.000Z' },
  { articleId: 'a-science-of-happiness', addedAt: '2026-12-08T08:45:00.000Z' },
  { articleId: 'a-how-ai-learns', addedAt: '2026-12-06T21:10:00.000Z' },
  { articleId: 'a-ancient-greece', addedAt: '2026-12-03T17:30:00.000Z' },
]
