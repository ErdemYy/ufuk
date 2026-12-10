/**
 * Ufuk içerik modeli (bkz. docs/CONTENT_MODEL.md).
 * Phase 01'de veriler yerel TypeScript dosyalarından gelir; ileride bir CMS
 * veya API aynı şekli döndürecek biçimde tasarlanmıştır.
 */

export type CategoryId = 'bilim' | 'yapay-zeka' | 'psikoloji' | 'tarih' | 'teknoloji'

export type CategoryIconName = 'atom' | 'chip' | 'brain' | 'columns' | 'circuit'

export interface Category {
  id: CategoryId
  name: string
  icon: CategoryIconName
  description: string
  /** Ana sayfadaki dört kartlı ızgarada görünür mü? */
  featuredOnHome: boolean
}

export interface ResponsiveImage {
  /** En küçük (mobil) dosya */
  src: string
  /** `srcset` için genişlik → URL eşlemesi */
  srcSet?: string
  alt: string
  /** CSS object-position, kırpma odağı */
  focus?: string
  /** docs/ASSET_LICENSES.md içindeki kayıt kimliği */
  creditId: string
  /**
   * İsteğe bağlı dekoratif ışık (CSS radyal geçiş). Fotoğrafın kendisini
   * değiştirmeden, ör. Dünya ufkundaki gün doğumunu vurgular.
   */
  glow?: { x: string; y: string }
}

export type ContentBlock =
  | { type: 'paragraph'; text: string }
  | { type: 'heading'; text: string }
  | { type: 'quote'; text: string }

export interface Highlight {
  title: string
  text: string
}

export interface Source {
  /** Okuyucuya gösterilen kaynak künyesi */
  label: string
  /** Yalnızca doğrulanmış, kalıcı adresler */
  url?: string
}

export interface QuizOption {
  id: 'A' | 'B' | 'C' | 'D'
  text: string
}

export interface QuizQuestion {
  id: string
  category: CategoryId
  prompt: string
  options: QuizOption[]
  correctOptionId: QuizOption['id']
  explanation: string
}

export interface Quiz {
  id: string
  title: string
  questions: QuizQuestion[]
}

export interface Article {
  id: string
  title: string
  slug: string
  category: CategoryId
  summary: string
  coverImage: ResponsiveImage
  thumbImage: ResponsiveImage
  /** Metin uzunluğundan hesaplanır (lib/readingTime.ts) */
  readingMinutes: number
  author: string
  content: ContentBlock[]
  highlights: Highlight[]
  sources: Source[]
  optionalQuiz?: Quiz
  /** Ana sayfa carousel'i için kısa başlık kırılımı (isteğe bağlı) */
  featured?: boolean
}

/** Editoryal metin; okuma süresi buradan hesaplanır. */
export type ArticleDraft = Omit<Article, 'readingMinutes'>
