/**
 * İçerik çekirdeği: sabitler ve saf yardımcılar (bağımlılık yok).
 * Uygulama paketine girer; Zod şeması ise yalnızca derleme betiğinde ve testlerde kullanılır.
 */
export const CATEGORY_IDS = [
  'bilim',
  'yapay-zeka',
  'psikoloji',
  'tarih',
  'uzay',
  'teknoloji',
  'biyoloji',
  'felsefe',
  'cografya',
  'sanat',
  'matematik',
  'doga',
] as const

export const DIFFICULTIES = ['baslangic', 'orta', 'ileri'] as const
export const EDITORIAL_STATUSES = ['ai-draft', 'ai-draft-sources-checked', 'human-reviewed'] as const

export type CategoryId = (typeof CATEGORY_IDS)[number]
export type Difficulty = (typeof DIFFICULTIES)[number]
export type EditorialStatus = (typeof EDITORIAL_STATUSES)[number]

/** Yazım biçimi (schema.ts ile aynı alanlar) — arrangeOptions için */
export interface QuestionLike {
  id: string
  options: string[]
  fixedCorrectIndex?: number
}

export const WORDS_PER_MINUTE = 180

export function countWords(text: string): number {
  const t = text.trim()
  return t ? t.split(/\s+/u).length : 0
}

/** Okunan metnin tamamı: özet + bölümler + öne çıkanlar (sözlük ve kaynaklar hariç) */
export function articleWordCount(a: {
  summary: string
  sections: { heading?: string; paragraphs: string[] }[]
  highlights: string[]
}): number {
  let n = countWords(a.summary)
  for (const s of a.sections) {
    if (s.heading) n += countWords(s.heading)
    for (const p of s.paragraphs) n += countWords(p)
  }
  for (const h of a.highlights) n += countWords(h)
  return n
}

export function readingMinutesFor(words: number): number {
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE))
}

/** Kararlı 32-bit karma (FNV-1a) — karıştırma ve günlük seçim için */
export function hash32(input: string): number {
  let h = 0x811c9dc5
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i)
    h = Math.imul(h, 0x01000193)
  }
  return h >>> 0
}

export const OPTION_IDS = ['A', 'B', 'C', 'D'] as const
export type OptionId = (typeof OPTION_IDS)[number]

/**
 * Yazımda doğru seçenek her zaman options[0]'dır. Doğru cevabın konumu soru
 * kimliğinden kararlı biçimde türetilir; böylece doğru harfler dengeli dağılır
 * ve içerik güncellemelerinde değişmez.
 */
export function arrangeOptions(q: QuestionLike): { options: { id: OptionId; text: string }[]; correctOptionId: OptionId } {
  if (q.fixedCorrectIndex !== undefined) {
    return {
      options: q.options.map((text, i) => ({ id: OPTION_IDS[i]!, text })),
      correctOptionId: OPTION_IDS[q.fixedCorrectIndex]!,
    }
  }
  const [correct, ...wrong] = q.options as [string, string, string, string]
  const pos = hash32(q.id) % 4
  const ordered = [...wrong]
  ordered.splice(pos, 0, correct)
  return { options: ordered.map((text, i) => ({ id: OPTION_IDS[i]!, text })), correctOptionId: OPTION_IDS[pos]! }
}

/**
 * Türkçe arama normalleştirmesi: önce tr-TR kurallarıyla küçük harfe çevrilir
 * (I → ı, İ → i), ardından aksan ve Türkçe harfler ASCII karşılıklarına katlanır.
 * Böylece "IŞIK", "ışık" ve "isik" aynı sonucu verir.
 */
export function normalizeTr(value: string): string {
  return value
    .toLocaleLowerCase('tr-TR')
    .normalize('NFC')
    .replace(/ı/g, 'i')
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c')
    .replace(/[âàá]/g, 'a')
    .replace(/[îìí]/g, 'i')
    .replace(/[ûùú]/g, 'u')
    .replace(/[éè]/g, 'e')
    .replace(/[’'`´]/g, '')
    .replace(/[^\p{L}\p{N} ]+/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}
