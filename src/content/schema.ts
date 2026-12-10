/**
 * Ufuk içerik şeması — tek doğruluk kaynağı.
 * Hem içerik derleme betiği (scripts/content/build.ts) hem testler bu dosyayı kullanır.
 * Yalnızca silinebilir TypeScript sözdizimi kullanılır (Node tip ayıklaması ile çalışır).
 */
import { z } from 'zod'

import { CATEGORY_IDS, DIFFICULTIES, EDITORIAL_STATUSES } from './core.ts'

export * from './core.ts'

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'YYYY-MM-DD biçiminde tarih bekleniyor')
const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'slug yalnızca küçük harf, rakam ve tire içerebilir')
const id = z.string().regex(/^[a-z][a-z0-9-]{2,80}$/)
/** Düz metin: HTML etiketi, script veya kontrol karakteri yok */
const plain = (min: number, max: number) =>
  z
    .string()
    .min(min)
    .max(max)
    .refine((s) => !/[<>]/.test(s), 'Metin HTML işareti (< >) içeremez')
    .refine((s) => !/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/.test(s), 'Kontrol karakteri içeremez')
    .refine((s) => s === s.trim(), 'Baştaki/sondaki boşluk kaldırılmalı')

export const categorySchema = z.strictObject({
  id: z.enum(CATEGORY_IDS),
  name: plain(2, 30),
  icon: z.string().regex(/^[a-z-]+$/),
  description: plain(10, 160),
  coverImage: id,
  homeOrder: z.number().int().min(1).max(4).optional(),
})

export const imageSchema = z.strictObject({
  id,
  /** src/assets/images/ içindeki dosya ön eki: <base>-<genişlik>.webp, <base>-square-480.webp */
  base: z.string().regex(/^[a-z0-9-]+$/),
  alt: plain(10, 220),
  focus: z.string().regex(/^\d{1,3}% \d{1,3}%$/).optional(),
  creditId: id,
  glow: z.strictObject({ x: z.string(), y: z.string() }).optional(),
  /** Bilimsel görselleştirme / sanatçı çizimi mi? Fotoğraf gibi sunulmaz. */
  kind: z.enum(['photo', 'visualization', 'illustration', 'artwork']),
})

export const creditSchema = z.strictObject({
  id,
  author: plain(2, 160),
  license: plain(2, 60),
  licenseUrl: z.url({ protocol: /^https$/ }).optional(),
  source: plain(2, 200),
  sourceUrl: z.url({ protocol: /^https$/ }),
  changes: plain(2, 300),
})

export const sourceSchema = z.strictObject({
  id,
  title: plain(3, 260),
  publisher: plain(2, 160),
  url: z.url({ protocol: /^https$/ }).optional(),
  author: plain(2, 200).optional(),
  publishedAt: z.string().regex(/^\d{4}(-\d{2}(-\d{2})?)?$/).optional(),
  accessedAt: isoDate,
  /** Ağ denetiminde sayfa metninde aranacak terimler (en az biri bulunmalı) */
  verifyTerms: z.array(z.string().min(2)).min(1).max(6).optional(),
  kind: z.enum(['web', 'book', 'paper', 'primary-text']),
})

export const questionInputSchema = z.strictObject({
  id: z.string().regex(/^[a-z0-9-]{3,90}$/),
  question: plain(10, 260),
  /** Yazımda doğru cevap her zaman ilk seçenektir; derleme kararlı biçimde karıştırır. */
  options: z.array(plain(1, 160)).length(4),
  /** Yalnızca sabit sıralı sorular için (ör. referans ekrandaki soru) */
  fixedCorrectIndex: z.number().int().min(0).max(3).optional(),
  explanation: plain(10, 400),
  difficulty: z.enum(DIFFICULTIES),
})

export const articleInputSchema = z.strictObject({
  id,
  slug,
  title: plain(5, 90),
  subtitle: plain(5, 140),
  summary: plain(30, 320),
  categoryId: z.enum(CATEGORY_IDS),
  tags: z.array(z.string().regex(/^[a-zçğıöşüâîû0-9 -]{2,40}$/)).min(2).max(8),
  difficulty: z.enum(DIFFICULTIES),
  cover: id,
  coverAlt: plain(10, 220).optional(),
  publishedAt: isoDate,
  lastReviewedAt: isoDate,
  contentVersion: z.number().int().min(1),
  /** Ana sayfa öne çıkanlar sırası (1, 2, 3…); yoksa öne çıkmaz */
  featured: z.number().int().min(1).max(20).optional(),
  editorialStatus: z.enum(EDITORIAL_STATUSES),
  sections: z
    .array(
      z.strictObject({
        heading: plain(3, 90).optional(),
        paragraphs: z.array(plain(40, 1400)).min(1).max(6),
      }),
    )
    .min(2)
    .max(10),
  highlights: z.array(plain(20, 300)).min(3).max(5),
  glossary: z.array(z.strictObject({ term: plain(2, 60), definition: plain(10, 300) })).max(8),
  sources: z.array(z.strictObject({ sourceId: id, supports: plain(5, 200) })).min(1).max(8),
  relatedArticleIds: z.array(id).max(6),
  questions: z.array(questionInputSchema).min(3).max(6),
})

export type CategoryInput = z.infer<typeof categorySchema>
export type ImageInput = z.infer<typeof imageSchema>
export type CreditInput = z.infer<typeof creditSchema>
export type SourceInput = z.infer<typeof sourceSchema>
export type ArticleInput = z.infer<typeof articleInputSchema>
export type QuestionInput = z.infer<typeof questionInputSchema>

