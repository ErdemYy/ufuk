import { describe, expect, it } from 'vitest'
import { countWords, readingMinutes } from './readingTime'
import { normalizeTr, searchArticles } from './search'
import { articles } from '../data/articles'
import { categories } from '../data/categories'
import { progressRatio, scoreQuiz } from '../features/quiz/quizLogic'
import { sortEntries } from '../features/library/librarySort'

describe('okuma süresi', () => {
  it('kelimeleri sayar ve en az 1 dakika döndürür', () => {
    expect(countWords('  Öğren,  keşfet, derinleş. ')).toBe(3)
    expect(readingMinutes('kısa', [])).toBe(1)
    const long = Array.from({ length: 360 }, () => 'kelime').join(' ')
    expect(readingMinutes('', [{ type: 'paragraph', text: long }])).toBe(2)
  })
  it('makale okuma süreleri metinden hesaplanır', () => {
    for (const a of articles) expect(a.readingMinutes).toBe(readingMinutes(a.summary, a.content, a.highlights))
  })
})

describe('arama', () => {
  it('Türkçe karakterleri normalleştirir', () => {
    expect(normalizeTr('Yapay Zekâ IŞIK Ğüşöç')).toBe('yapay zeka isik gusoc')
  })
  it('başlık eşleşmesini önce getirir, anlamsız sorguda boş döner', () => {
    expect(searchArticles(articles, 'kara delik')[0]?.slug).toBe('kara-delikler-hakkinda-bilinenler')
    expect(searchArticles(articles, 'psikoloji').map((a) => a.category)).toContain('psikoloji')
    expect(searchArticles(articles, 'zzqx')).toEqual([])
    expect(searchArticles(articles, 'a')).toEqual([])
  })
})

describe('quiz', () => {
  const quiz = articles.find((a) => a.optionalQuiz?.id === 'q-psychology')!.optionalQuiz!
  it('puanı doğru hesaplar', () => {
    const all = Object.fromEntries(quiz.questions.map((q) => [q.id, q.correctOptionId]))
    expect(scoreQuiz(quiz, all)).toEqual({ correct: 5, total: 5, percent: 100 })
    expect(scoreQuiz(quiz, {})).toEqual({ correct: 0, total: 5, percent: 0 })
  })
  it('referanstaki 3. soru ve doğru cevabı (B) korunur', () => {
    const q3 = quiz.questions[2]!
    expect(q3.prompt).toBe('Beynimiz yeni bir beceriyi öğrenirken, sinir hücreleri arasında ne olur?')
    expect(q3.options.map((o) => o.text)).toEqual([
      'Sinir hücreleri küçülür.',
      'Yeni bağlantılar oluşur.',
      'Mevcut bağlantılar tamamen silinir.',
      'Sadece hafıza ile ilgili bölgeler çalışır.',
    ])
    expect(q3.correctOptionId).toBe('B')
    expect(progressRatio(2, 5)).toBeCloseTo(0.6)
  })
})

describe('içerik bütünlüğü', () => {
  it('her makale geçerli kategori, görsel, kaynak ve tutarlı quiz içerir', () => {
    const ids = new Set(categories.map((c) => c.id))
    const slugs = new Set<string>()
    for (const a of articles) {
      expect(ids.has(a.category)).toBe(true)
      expect(slugs.has(a.slug)).toBe(false)
      slugs.add(a.slug)
      expect(a.coverImage.alt.length).toBeGreaterThan(10)
      expect(a.sources.length).toBeGreaterThan(0)
      for (const s of a.sources) if (s.url) expect(s.url).toMatch(/^https:\/\//)
      for (const q of a.optionalQuiz?.questions ?? []) {
        expect(q.options).toHaveLength(4)
        expect(q.options.some((o) => o.id === q.correctOptionId)).toBe(true)
      }
    }
  })
})

describe('koleksiyon sıralama', () => {
  const items = articles.slice(0, 3).map((article, i) => ({ article, entry: { articleId: article.id, addedAt: `2026-12-0${i + 1}T00:00:00Z` } }))
  it('eklenme tarihine göre en yeni önce', () => {
    expect(sortEntries(items, 'added')[0]!.entry.addedAt).toBe('2026-12-03T00:00:00Z')
  })
  it('başlığa göre Türkçe alfabetik', () => {
    const titles = sortEntries(items, 'title').map((x) => x.article.title)
    expect(titles).toEqual([...titles].sort((a, b) => a.localeCompare(b, 'tr-TR')))
  })
})
