// @vitest-environment node
import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import { zipSync } from 'fflate'
import { db, PERSONAL_TABLES } from '../../src/data/db'
import {
  addNote,
  createCollection,
  deleteCollection,
  LIMITS,
  markCompleted,
  questionsToReview,
  recordAnswer,
  recordProgress,
  saveAttempt,
  setInCollection,
  shouldAutoComplete,
  toggleBookmark,
  cleanText,
} from '../../src/data/actions'
import { applyRestore, BackupError, createBackup, deleteAllPersonalData, readBackup, safeUnzip, sha256Hex } from '../../src/data/backup'
import { sniffImageType } from '../../src/data/photo'

const A = { id: 'a-earth', title: 'Dünya' }
const B = { id: 'a-blackholes', title: 'Kara delikler' }

async function reset() {
  await db.transaction('rw', PERSONAL_TABLES.map((t) => db.table(t)), async () => {
    for (const t of PERSONAL_TABLES) await db.table(t).clear()
  })
}

// Küçük, geçerli bir WebP (RIFF....WEBP imzası)
const WEBP = new Uint8Array([0x52, 0x49, 0x46, 0x46, 0x1a, 0, 0, 0, 0x57, 0x45, 0x42, 0x50, 0x56, 0x50, 0x38, 0x4c, 0x0d, 0, 0, 0, 0x2f, 0, 0, 0, 0x10, 0x07, 0x10, 0x11, 0x11, 0x88, 0x88, 0xfe, 0x07, 0])

async function seed() {
  await toggleBookmark(A)
  const col = await createCollection('Hafta sonu')
  await setInCollection(col, A, true)
  await setInCollection(col, B, true)
  await addNote(A, 'İlk notum <b>kalın değil</b>')
  await recordProgress(A, 0.5, 60_000)
  await db.media.put({ id: 'media-1', blob: new Blob([WEBP], { type: 'image/webp' }), type: 'image/webp', size: WEBP.length, width: 16, height: 16, createdAt: new Date().toISOString() })
  await db.profile.put({ key: 'me', name: 'Deneme', bio: '', avatarMediaId: 'media-1', interests: ['uzay'], createdAt: '2026-12-10T00:00:00.000Z', updatedAt: '2026-12-10T00:00:00.000Z' })
  await saveAttempt({
    id: 'quiz-1',
    mode: 'makale',
    scope: A.id,
    title: 'Dünya',
    questionIds: ['q-1', 'q-2'],
    optionOrder: { 'q-1': ['A', 'B', 'C', 'D'] },
    status: 'in-progress',
    currentIndex: 0,
    startedAt: '2026-12-10T00:00:00.000Z',
    updatedAt: '2026-12-10T00:00:00.000Z',
  })
  await recordAnswer({ attemptId: 'quiz-1', questionId: 'q-1', articleId: A.id, categoryId: 'bilim', selectedOptionId: 'B', correct: false, answeredAt: '2026-12-10T00:01:00.000Z' }, {})
  return col
}

beforeEach(reset)

describe('kişisel veri işlemleri', () => {
  it('koleksiyon silmek makaleleri ve diğer koleksiyonları etkilemez', async () => {
    const c1 = await createCollection('Bir')
    const c2 = await createCollection('İki')
    await setInCollection(c1, A, true)
    await setInCollection(c2, A, true)
    await toggleBookmark(A)
    await deleteCollection(c1)
    expect(await db.collections.count()).toBe(1)
    expect(await db.collectionArticles.where('collectionId').equals(c2).count()).toBe(1)
    expect(await db.bookmarks.get(A.id)).toBeDefined()
  })
  it('boş koleksiyon adı reddedilir', async () => {
    await expect(createCollection('   ')).rejects.toThrow()
  })
  it('not uzunluğu sınırlanır ve kontrol karakterleri temizlenir', async () => {
    const id = await addNote(A, 'x'.repeat(5000) + '\u0007')
    const n = await db.notes.get(id)
    expect(n!.text.length).toBe(LIMITS.noteChars)
    expect(cleanText('a\u0000b\r\nc', 100)).toBe('ab\nc')
  })
  it('açmak tamamlanma sayılmaz; sona ulaşmak ve yeterli süre gerekir', async () => {
    await recordProgress(A, 0.1, 5_000)
    expect((await db.readingProgress.get(A.id))!.status).toBe('reading')
    expect(shouldAutoComplete(0.95, 10_000, 5)).toBe(false)
    expect(shouldAutoComplete(0.5, 10 * 60_000, 5)).toBe(false)
    expect(shouldAutoComplete(0.95, 2 * 60_000, 5)).toBe(true)
    await markCompleted(A, true)
    const p = await db.readingProgress.get(A.id)
    expect(p!.status).toBe('completed')
    expect(p!.markedManually).toBe(true)
  })
  it('tekrar listesi: son cevap yanlışsa listede, doğruysa değil', async () => {
    await seed()
    expect(await questionsToReview()).toEqual(['q-1'])
    await recordAnswer({ attemptId: 'quiz-1', questionId: 'q-2', articleId: A.id, categoryId: 'bilim', selectedOptionId: 'A', correct: true, answeredAt: '2026-12-10T00:02:00.000Z' }, {})
    await saveAttempt({ ...(await db.quizAttempts.get('quiz-1'))!, id: 'quiz-2' })
    await recordAnswer({ attemptId: 'quiz-2', questionId: 'q-1', articleId: A.id, categoryId: 'bilim', selectedOptionId: 'A', correct: true, answeredAt: '2026-12-10T00:03:00.000Z' }, {})
    expect(await questionsToReview()).toEqual([])
  })
})

describe('yedekleme ve geri yükleme', () => {
  it('şifresiz yedek: oluştur → doğrula → geri yükle, veriler aynen döner', async () => {
    await seed()
    const before = await db.notes.toArray()
    const blob = await createBackup()
    await deleteAllPersonalData()
    expect(await db.notes.count()).toBe(0)
    const plan = await readBackup(blob)
    expect(plan.manifest.counts.notes).toBe(1)
    await applyRestore(plan)
    expect(await db.notes.toArray()).toEqual(before)
    expect(await db.collectionArticles.count()).toBe(2)
    const media = await db.media.get('media-1')
    expect(new Uint8Array(await media!.blob.arrayBuffer())).toEqual(WEBP)
  })
  it('şifreli yedek: doğru parola açar, yanlış parola açamaz, başlıkta kişisel veri yok', async () => {
    await seed()
    const blob = await createBackup('cok-gizli-parola')
    const bytes = new Uint8Array(await blob.arrayBuffer())
    const head = new TextDecoder().decode(bytes.subarray(0, 400))
    expect(head.startsWith('UFUKENC1')).toBe(true)
    expect(head).not.toContain('Deneme')
    expect(head).not.toContain('cok-gizli-parola')
    await expect(readBackup(blob)).rejects.toThrow('PAROLA_GEREKLI')
    await expect(readBackup(blob, 'yanlis-parola')).rejects.toThrow(/Parola yanlış/)
    const plan = await readBackup(blob, 'cok-gizli-parola')
    expect(plan.data.profile[0]!.name).toBe('Deneme')
  }, 30_000)
  it('değiştirilmiş şifreli veri reddedilir', async () => {
    await seed()
    const bytes = new Uint8Array(await (await createBackup('cok-gizli-parola')).arrayBuffer())
    bytes[bytes.length - 5]! ^= 0xff
    await expect(readBackup(new Blob([bytes]), 'cok-gizli-parola')).rejects.toBeInstanceOf(BackupError)
  }, 30_000)
  it('SHA-256 uyuşmazlığı reddedilir', async () => {
    await seed()
    const files = safeUnzip(new Uint8Array(await (await createBackup()).arrayBuffer()))
    const data = JSON.parse(new TextDecoder().decode(files['data.json']))
    data.notes[0].text = 'değiştirildi'
    const zip = zipSync({ 'manifest.json': files['manifest.json']!, 'data.json': new TextEncoder().encode(JSON.stringify(data)), ...Object.fromEntries(Object.entries(files).filter(([k]) => k.startsWith('media/'))) })
    await expect(readBackup(new Blob([zip]))).rejects.toThrow(/Bütünlük/)
  })
  it('yol geçişi (path traversal) ve beklenmeyen dosyalar reddedilir', () => {
    const zip = zipSync({ '../evil.txt': new Uint8Array([1]) })
    expect(() => safeUnzip(zip)).toThrow(/Beklenmeyen dosya yolu/)
    const zip2 = zipSync({ 'media/../../x.webp': new Uint8Array([1]) })
    expect(() => safeUnzip(zip2)).toThrow(/Beklenmeyen/)
  })
  it('sıkıştırma bombası gerçek açılmış bayt sayısıyla durdurulur', () => {
    const big = new Uint8Array(70 * 1024 * 1024) // sıfırlar: çok iyi sıkışır
    const zip = zipSync({ 'data.json': [big, { level: 9 }] })
    expect(zip.length).toBeLessThan(1024 * 1024)
    expect(() => safeUnzip(zip)).toThrow(/boyutu aşıyor/)
  })
  it('ilişki hatası (var olmayan koleksiyon) reddedilir', async () => {
    await seed()
    const files = safeUnzip(new Uint8Array(await (await createBackup()).arrayBuffer()))
    const data = JSON.parse(new TextDecoder().decode(files['data.json']))
    data.collections = []
    const dataBytes = new TextEncoder().encode(JSON.stringify(data))
    const manifest = JSON.parse(new TextDecoder().decode(files['manifest.json']))
    manifest.files = await Promise.all(
      manifest.files.map(async (f: { path: string }) => (f.path === 'data.json' ? { path: 'data.json', size: dataBytes.length, sha256: await sha256Hex(dataBytes) } : f)),
    )
    const zip = zipSync({
      'manifest.json': new TextEncoder().encode(JSON.stringify(manifest)),
      'data.json': dataBytes,
      ...Object.fromEntries(Object.entries(files).filter(([k]) => k.startsWith('media/'))),
    })
    await expect(readBackup(new Blob([zip]))).rejects.toThrow(/Koleksiyon bağlantısı/)
  })
  it('Ufuk yedeği olmayan dosya reddedilir', async () => {
    await expect(readBackup(new Blob(['merhaba']))).rejects.toThrow(/Ufuk yedeği değil/)
    await expect(readBackup(new Blob([]))).rejects.toThrow(/boş/)
  })
  it('geri yükleme başarısız olursa önceki veriler aynen kalır (atomik)', async () => {
    await seed()
    const plan = await readBackup(await createBackup())
    await toggleBookmark(B)
    const before = (await db.bookmarks.toArray()).length
    // Medya baytını silerek işlem ortasında hata oluştur
    plan.media.clear()
    await expect(applyRestore(plan)).rejects.toBeTruthy()
    expect((await db.bookmarks.toArray()).length).toBe(before)
    expect(await db.notes.count()).toBe(1)
  })
})

describe('medya imzası', () => {
  it('JPEG/PNG/WebP tanınır, diğerleri reddedilir', () => {
    expect(sniffImageType(new Uint8Array([0xff, 0xd8, 0xff, 0xe0]))).toBe('image/jpeg')
    expect(sniffImageType(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))).toBe('image/png')
    expect(sniffImageType(WEBP)).toBe('image/webp')
    expect(sniffImageType(new TextEncoder().encode('<svg onload=alert(1)>'))).toBeNull()
  })
})
