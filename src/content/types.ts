import type { CategoryId, Difficulty, EditorialStatus, OptionId } from './core'

export type { CategoryId, Difficulty, EditorialStatus, OptionId }

export interface Category {
  id: CategoryId
  name: string
  icon: string
  description: string
  coverImage: string
  homeOrder?: number
}

/** Katalog kaydı: ilk açılışta yüklenen hafif makale özeti (gövde metni içermez). */
export interface CatalogEntry {
  id: string
  slug: string
  title: string
  subtitle: string
  summary: string
  categoryId: CategoryId
  tags: string[]
  difficulty: Difficulty
  cover: string
  coverAlt?: string
  readingMinutes: number
  wordCount: number
  publishedAt: string
  lastReviewedAt: string
  contentVersion: number
  /** 0: öne çıkmaz; aksi hâlde ana sayfa sırası */
  featured: number
  editorialStatus: EditorialStatus
  relatedArticleIds: string[]
  quizId: string
  questionCount: number
  search: { title: string; text: string }
}

export interface ResolvedSource {
  id: string
  title: string
  publisher: string
  url?: string
  author?: string
  publishedAt?: string
  accessedAt: string
  kind: 'web' | 'book' | 'paper' | 'primary-text'
  supports: string
}

export interface ArticleSection {
  heading?: string
  paragraphs: string[]
}

/** Tam makale: makale sayfası açıldığında ayrı bir parça olarak yüklenir. */
export interface FullArticle {
  id: string
  slug: string
  title: string
  subtitle: string
  summary: string
  categoryId: CategoryId
  tags: string[]
  difficulty: Difficulty
  cover: string
  coverAlt?: string
  publishedAt: string
  lastReviewedAt: string
  contentVersion: number
  editorialStatus: EditorialStatus
  sections: ArticleSection[]
  highlights: string[]
  glossary: { term: string; definition: string }[]
  sources: ResolvedSource[]
  relatedArticleIds: string[]
}

export interface QuizQuestion {
  id: string
  articleId: string
  categoryId: CategoryId
  question: string
  options: { id: OptionId; text: string }[]
  correctOptionId: OptionId
  explanation: string
  difficulty: Difficulty
  sourceIds: string[]
}

export interface ResponsiveImage {
  src: string
  srcSet?: string
  alt: string
  focus?: string
  creditId: string
  glow?: { x: string; y: string }
  kind: 'photo' | 'visualization' | 'illustration' | 'artwork'
}

export interface Credit {
  id: string
  author: string
  license: string
  licenseUrl?: string
  source: string
  sourceUrl: string
  changes: string
}
