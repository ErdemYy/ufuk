import { describe, expect, it } from 'vitest'
import { arrangeOptions, normalizeTr, readingMinutesFor, countWords, hash32 } from '../../src/content/core'
import { catalog, categories, dailyDiscovery, getEntryBySlug, homeCategories, loadArticle, loadQuestionBank } from '../../src/content/catalog'
import { searchCatalog } from '../../src/lib/search'

describe('Türkçe normalleştirme', () => {
  it('I/İ/ı/i dönüşümünü tr-TR kurallarıyla yapar', () => {
    expect(normalizeTr('IŞIK')).toBe('isik')
    expect(normalizeTr('İSTANBUL')).toBe('istanbul')
    expect(normalizeTr('ılık')).toBe('ilik')
    expect(normalizeTr('Yapay Zekâ’nın')).toBe('yapay zekanin')
  })
  it('noktalamayı boşluğa çevirir', () => {
    expect(normalizeTr('kara-delik, evren!')).toBe('kara delik evren')
  })
})

describe('okuma süresi', () => {
  it('dakikada 180 kelime ile en az 1 dakika verir', () => {
    expect(readingMinutesFor(0)).toBe(1)
    expect(readingMinutesFor(180)).toBe(1)
    expect(readingMinutesFor(900)).toBe(5)
    expect(countWords('  bir  iki\nüç ')).toBe(3)
  })
  it('katalogdaki her makalenin süresi kelime sayısıyla tutarlı', () => {
    for (const a of catalog) expect(a.readingMinutes).toBe(readingMinutesFor(a.wordCount))
  })
})

describe('şık düzenleme', () => {
  it('doğru cevap her zaman doğru kimlikte kalır', () => {
    for (let i = 0; i < 200; i++) {
      const id = `q-test-${i}`
      const r = arrangeOptions({ id, options: ['DOĞRU', 'y1', 'y2', 'y3'] })
      expect(r.options.find((o) => o.id === r.correctOptionId)?.text).toBe('DOĞRU')
      expect(new Set(r.options.map((o) => o.id)).size).toBe(4)
    }
  })
  it('sabit sıra (fixedCorrectIndex) korunur', () => {
    const r = arrangeOptions({ id: 'x', options: ['a', 'b', 'c', 'd'], fixedCorrectIndex: 1 })
    expect(r.correctOptionId).toBe('B')
    expect(r.options.map((o) => o.text)).toEqual(['a', 'b', 'c', 'd'])
  })
  it('hash32 kararlıdır', () => {
    expect(hash32('ufuk')).toBe(hash32('ufuk'))
  })
})

describe('katalog bütünlüğü', () => {
  it('12 kategori ve 4 ana sayfa kategorisi', () => {
    expect(categories).toHaveLength(12)
    expect(homeCategories.map((c) => c.id)).toEqual(['bilim', 'yapay-zeka', 'psikoloji', 'tarih'])
  })
  it('kimlikler ve slug’lar benzersiz, ilişkiler geçerli', () => {
    const ids = new Set(catalog.map((a) => a.id))
    expect(ids.size).toBe(catalog.length)
    expect(new Set(catalog.map((a) => a.slug)).size).toBe(catalog.length)
    for (const a of catalog) for (const r of a.relatedArticleIds) expect(ids.has(r)).toBe(true)
  })
  it('soru bankası: tek doğru cevap, makaleye bağlı, her makalede ≥3 soru', async () => {
    const bank = await loadQuestionBank()
    const ids = new Set(catalog.map((a) => a.id))
    for (const q of bank) {
      expect(ids.has(q.articleId)).toBe(true)
      expect(q.options.filter((o) => o.id === q.correctOptionId)).toHaveLength(1)
      expect(new Set(q.options.map((o) => o.text)).size).toBe(q.options.length)
    }
    for (const a of catalog) expect(bank.filter((q) => q.articleId === a.id).length).toBeGreaterThanOrEqual(3)
  })
  it('tam makale yüklenir ve HTML içermez', async () => {
    const a = await loadArticle(catalog[0]!.id)
    expect(a).toBeDefined()
    const text = JSON.stringify(a)
    expect(text).not.toMatch(/<\s*script|<\s*[a-z]+[\s>]/i)
    expect(a!.highlights.length).toBeGreaterThanOrEqual(3)
    expect(a!.sources.length).toBeGreaterThan(0)
  })
})

describe('arama', () => {
  it('Türkçe harf farklarına duyarsızdır', () => {
    const r1 = searchCatalog(catalog, 'KARA DELIK')
    const r2 = searchCatalog(catalog, 'kara delik')
    expect(r1.length).toBeGreaterThan(0)
    expect(r1.map((a) => a.id)).toEqual(r2.map((a) => a.id))
  })
  it('başlık eşleşmesini öne alır', () => {
    const r = searchCatalog(catalog, 'mutluluk')
    expect(r[0]?.slug).toBe('mutluluk-bilimi')
  })
  it('kısa veya eşleşmeyen sorgu boş döner', () => {
    expect(searchCatalog(catalog, 'k')).toEqual([])
    expect(searchCatalog(catalog, 'zzzxqv')).toEqual([])
  })
})

describe('günün keşfi', () => {
  it('aynı gün aynı makale, bir döngüde tekrar yok', () => {
    const d = new Date(2026, 11, 10, 9)
    expect(dailyDiscovery(d).id).toBe(dailyDiscovery(new Date(2026, 11, 10, 22)).id)
    const n = catalog.length
    const seen = new Set<string>()
    const start = Math.ceil(new Date(2026, 0, 1).getTime() / 86400000 / n) * n
    for (let i = 0; i < n; i++) seen.add(dailyDiscovery(new Date((start + i) * 86400000 + 12 * 3600000)).id)
    expect(seen.size).toBeGreaterThan(n * 0.6)
  })
  it('slug ile bulunur', () => {
    expect(getEntryBySlug('kara-delikler-hakkinda-bilinenler')).toBeDefined()
    expect(getEntryBySlug('yok')).toBeUndefined()
  })
})
