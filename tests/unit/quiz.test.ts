import { describe, expect, it } from 'vitest'
import { loadQuestionBank } from '../../src/content/catalog'
import { isCorrect, score, seededShuffle, selectQuestions, shuffleOptions } from '../../src/features/quiz/quizEngine'

describe('quiz motoru', () => {
  it('seçenek karıştırma doğru cevabı bozmaz', async () => {
    const bank = await loadQuestionBank()
    for (let seed = 1; seed < 50; seed++) {
      const order = shuffleOptions(bank, seed)
      for (const q of bank) {
        const ids = order[q.id]!
        expect([...ids].sort()).toEqual(q.options.map((o) => o.id).sort())
        expect(isCorrect(q, q.correctOptionId)).toBe(true)
        for (const id of ids) if (id !== q.correctOptionId) expect(isCorrect(q, id)).toBe(false)
      }
    }
  })
  it('cevapsız soru yanlış sayılır', () => {
    expect(isCorrect({ correctOptionId: 'A' }, undefined)).toBe(false)
  })
  it('makale modu tüm makale sorularını sırayla verir', async () => {
    const bank = await loadQuestionBank()
    const art = bank[0]!.articleId
    const qs = selectQuestions(bank, 'makale', art, 1)
    expect(qs.map((q) => q.id)).toEqual(bank.filter((q) => q.articleId === art).map((q) => q.id))
  })
  it('günlük test tarih tohumludur ve makale başına en fazla bir soru içerir', async () => {
    const bank = await loadQuestionBank()
    const a = selectQuestions(bank, 'gunluk', '2026-12-10', 1)
    const b = selectQuestions(bank, 'gunluk', '2026-12-10', 999)
    expect(a.map((q) => q.id)).toEqual(b.map((q) => q.id))
    expect(new Set(a.map((q) => q.articleId)).size).toBe(a.length)
  })
  it('kategori ve tekrar modları doğru kümeden seçer', async () => {
    const bank = await loadQuestionBank()
    const cat = bank[0]!.categoryId
    for (const q of selectQuestions(bank, 'kategori', cat, 7)) expect(q.categoryId).toBe(cat)
    const review = [bank[1]!.id, bank[2]!.id]
    expect(selectQuestions(bank, 'tekrar', 'tekrar', 3, review).map((q) => q.id).sort()).toEqual([...review].sort())
    expect(selectQuestions(bank, 'tekrar', 'tekrar', 3, [])).toEqual([])
  })
  it('karıştırma tohumla tekrarlanabilir ve öğe kaybetmez', () => {
    const items = Array.from({ length: 30 }, (_, i) => i)
    expect(seededShuffle(items, 5)).toEqual(seededShuffle(items, 5))
    expect([...seededShuffle(items, 5)].sort((x, y) => x - y)).toEqual(items)
  })
  it('puan yüzdesi', () => {
    expect(score(3, 5)).toEqual({ correct: 3, total: 5, percent: 60 })
    expect(score(0, 0).percent).toBe(0)
  })
})
