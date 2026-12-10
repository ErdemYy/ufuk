import { hash32, type OptionId } from '../../content/core'
import type { QuizQuestion } from '../../content/types'
import type { QuizMode } from '../../data/db'

export const SET_SIZE: Record<QuizMode, number> = { makale: 10, kategori: 10, gunluk: 5, karisik: 10, tekrar: 10 }

/** Tohumlu, tekrarlanabilir karıştırma (Fisher–Yates + mulberry32) */
export function seededShuffle<T>(items: readonly T[], seed: number): T[] {
  let s = seed >>> 0
  const rand = () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  const a = [...items]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[a[i], a[j]] = [a[j]!, a[i]!]
  }
  return a
}

export function randomSeed(): number {
  return crypto.getRandomValues(new Uint32Array(1))[0]!
}

/**
 * Bir test oturumu için soru listesini seçer.
 * - makale: makalenin tüm soruları, yazıldığı sırada
 * - kategori / karisik: rastgele 10 soru
 * - gunluk: o takvim günü için herkese aynı 5 soru (tarih tohumlu)
 * - tekrar: en son yanlış cevaplanan sorular
 */
export function selectQuestions(bank: QuizQuestion[], mode: QuizMode, scope: string, seed: number, reviewIds: string[] = []): QuizQuestion[] {
  switch (mode) {
    case 'makale':
      return bank.filter((q) => q.articleId === scope)
    case 'kategori':
      return seededShuffle(
        bank.filter((q) => q.categoryId === scope),
        seed,
      ).slice(0, SET_SIZE.kategori)
    case 'gunluk': {
      // Her makaleden en fazla bir soru: günlük test çeşitli kalır
      const picked: QuizQuestion[] = []
      const used = new Set<string>()
      for (const q of seededShuffle(bank, hash32(`gunluk:${scope}`))) {
        if (used.has(q.articleId)) continue
        used.add(q.articleId)
        picked.push(q)
        if (picked.length === SET_SIZE.gunluk) break
      }
      return picked
    }
    case 'karisik':
      return seededShuffle(bank, seed).slice(0, SET_SIZE.karisik)
    case 'tekrar': {
      const set = new Set(reviewIds)
      return seededShuffle(
        bank.filter((q) => set.has(q.id)),
        seed,
      ).slice(0, SET_SIZE.tekrar)
    }
  }
}

/**
 * Seçenek gösterim sırası. Doğruluk her zaman seçenek KİMLİĞİ ile
 * karşılaştırılır; görünen harf (A–D) yalnızca konuma göre verilir.
 * Bu yüzden karıştırma doğru cevabı bozmaz.
 */
export function shuffleOptions(questions: QuizQuestion[], seed: number, keepOrder = false): Record<string, OptionId[]> {
  const out: Record<string, OptionId[]> = {}
  for (const q of questions) {
    const ids = q.options.map((o) => o.id)
    out[q.id] = keepOrder ? ids : seededShuffle(ids, seed ^ hash32(q.id))
  }
  return out
}

export const DISPLAY_LETTERS = ['A', 'B', 'C', 'D'] as const

export function isCorrect(q: Pick<QuizQuestion, 'correctOptionId'>, selected: OptionId | undefined): boolean {
  return selected !== undefined && selected === q.correctOptionId
}

export interface QuizScore {
  correct: number
  total: number
  percent: number
}
export function score(correct: number, total: number): QuizScore {
  return { correct, total, percent: total === 0 ? 0 : Math.round((correct / total) * 100) }
}

export function resultMessage(s: QuizScore): string {
  const ratio = s.total === 0 ? 0 : s.correct / s.total
  if (ratio === 1) return 'Konuya hâkimsin. Bir sonraki okumada daha da derinleşebilirsin.'
  if (ratio >= 0.6) return 'Güzel bir sonuç. Kaçırdığın noktalara aşağıdan göz atabilirsin.'
  return 'Makaleye yeniden dönmek, bilgileri pekiştirmenin en iyi yolu.'
}

export function progressRatio(index: number, total: number): number {
  if (total <= 0) return 0
  return Math.min(1, Math.max(0, (index + 1) / total))
}
