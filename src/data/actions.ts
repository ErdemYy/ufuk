/**
 * Kişisel veri işlemleri. Her yazma işlemi tek bir IndexedDB işlemi
 * (transaction) içinde yapılır ve sekmeler arası kilit altında çalışır.
 */
import { db, newId, nowIso, withWriteLock, DEFAULT_PREFERENCES, type Preferences, type Profile, type QuizAnswer, type QuizAttempt } from './db'
import type { CatalogEntry, CategoryId } from '../content/types'

export const LIMITS = {
  noteChars: 2000,
  notesPerArticle: 50,
  collectionName: 60,
  collections: 100,
  profileName: 40,
  profileBio: 160,
} as const

export function cleanText(input: string, max: number): string {
  // Kontrol karakterlerini kaldır; metin her zaman düz metin olarak gösterilir.
  return input
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/\r\n?/g, '\n')
    .slice(0, max)
}

type ArticleRef = Pick<CatalogEntry, 'id' | 'title'>

// ---------- Kaydedilenler ----------
export function toggleBookmark(a: ArticleRef): Promise<boolean> {
  return withWriteLock(() =>
    db.transaction('rw', db.bookmarks, async () => {
      if (await db.bookmarks.get(a.id)) {
        await db.bookmarks.delete(a.id)
        return false
      }
      await db.bookmarks.put({ articleId: a.id, articleTitle: a.title, addedAt: nowIso() })
      return true
    }),
  )
}
export function restoreBookmark(b: { articleId: string; articleTitle: string; addedAt: string }) {
  return withWriteLock(() => db.bookmarks.put(b))
}

// ---------- Okuma listesi ----------
export function toggleQueue(a: ArticleRef): Promise<boolean> {
  return withWriteLock(() =>
    db.transaction('rw', db.readingQueue, async () => {
      if (await db.readingQueue.get(a.id)) {
        await db.readingQueue.delete(a.id)
        return false
      }
      await db.readingQueue.put({ articleId: a.id, articleTitle: a.title, addedAt: nowIso() })
      return true
    }),
  )
}

// ---------- Koleksiyonlar ----------
export async function createCollection(name: string): Promise<string> {
  const clean = cleanText(name, LIMITS.collectionName).trim()
  if (!clean) throw new Error('Koleksiyon adı boş olamaz.')
  return withWriteLock(() =>
    db.transaction('rw', db.collections, async () => {
      if ((await db.collections.count()) >= LIMITS.collections) throw new Error('En fazla 100 koleksiyon oluşturabilirsin.')
      const id = newId('col')
      const t = nowIso()
      await db.collections.add({ id, name: clean, createdAt: t, updatedAt: t })
      return id
    }),
  )
}
export function renameCollection(id: string, name: string) {
  const clean = cleanText(name, LIMITS.collectionName).trim()
  if (!clean) throw new Error('Koleksiyon adı boş olamaz.')
  return withWriteLock(() => db.collections.update(id, { name: clean, updatedAt: nowIso() }))
}
/** Yalnızca koleksiyonu ve içindeki bağlantıları siler; makaleleri ve diğer koleksiyonları etkilemez. */
export function deleteCollection(id: string) {
  return withWriteLock(() =>
    db.transaction('rw', db.collections, db.collectionArticles, async () => {
      await db.collectionArticles.where('collectionId').equals(id).delete()
      await db.collections.delete(id)
    }),
  )
}
export function setInCollection(collectionId: string, a: ArticleRef, include: boolean) {
  return withWriteLock(() =>
    db.transaction('rw', db.collections, db.collectionArticles, async () => {
      if (include) await db.collectionArticles.put({ collectionId, articleId: a.id, articleTitle: a.title, addedAt: nowIso() })
      else await db.collectionArticles.delete([collectionId, a.id])
      await db.collections.update(collectionId, { updatedAt: nowIso() })
    }),
  )
}

// ---------- Okuma ilerlemesi ----------
export const COMPLETE_POSITION = 0.92

export function recordProgress(a: ArticleRef, position: number, addActiveMs: number) {
  const p = Math.min(1, Math.max(0, position))
  return withWriteLock(() =>
    db.transaction('rw', db.readingProgress, async () => {
      const t = nowIso()
      const prev = await db.readingProgress.get(a.id)
      if (!prev) {
        await db.readingProgress.put({
          articleId: a.id,
          articleTitle: a.title,
          status: 'reading',
          position: p,
          maxPosition: p,
          activeMs: addActiveMs,
          startedAt: t,
          updatedAt: t,
        })
        return
      }
      await db.readingProgress.update(a.id, {
        position: p,
        maxPosition: Math.max(prev.maxPosition, p),
        activeMs: prev.activeMs + addActiveMs,
        articleTitle: a.title,
        updatedAt: t,
      })
    }),
  )
}

/**
 * Otomatik tamamlanma: metnin sonuna ulaşılmış OLMALI ve tahmini okuma
 * süresinin en az %40'ı kadar etkin süre geçmiş olmalı. Yalnızca açmak
 * tamamlanma sayılmaz.
 */
export function shouldAutoComplete(maxPosition: number, activeMs: number, readingMinutes: number): boolean {
  return maxPosition >= COMPLETE_POSITION && activeMs >= readingMinutes * 60000 * 0.4
}

export function markCompleted(a: ArticleRef, manual: boolean) {
  return withWriteLock(() =>
    db.transaction('rw', db.readingProgress, async () => {
      const t = nowIso()
      const prev = await db.readingProgress.get(a.id)
      await db.readingProgress.put({
        articleId: a.id,
        articleTitle: a.title,
        position: prev?.position ?? 0,
        maxPosition: prev?.maxPosition ?? 0,
        activeMs: prev?.activeMs ?? 0,
        startedAt: prev?.startedAt ?? t,
        updatedAt: t,
        status: 'completed',
        completedAt: t,
        markedManually: manual || prev?.markedManually || undefined,
      })
    }),
  )
}
export function markUnread(articleId: string) {
  return withWriteLock(() => db.readingProgress.delete(articleId))
}
export function clearReadingHistory() {
  return withWriteLock(() => db.readingProgress.clear())
}

// ---------- Notlar ----------
export async function addNote(a: ArticleRef, text: string): Promise<string> {
  const clean = cleanText(text, LIMITS.noteChars).trim()
  if (!clean) throw new Error('Not boş olamaz.')
  return withWriteLock(() =>
    db.transaction('rw', db.notes, async () => {
      if ((await db.notes.where('articleId').equals(a.id).count()) >= LIMITS.notesPerArticle)
        throw new Error('Bu makale için not sınırına ulaştın.')
      const id = newId('note')
      const t = nowIso()
      await db.notes.add({ id, articleId: a.id, articleTitle: a.title, text: clean, createdAt: t, updatedAt: t })
      return id
    }),
  )
}
export function updateNote(id: string, text: string) {
  const clean = cleanText(text, LIMITS.noteChars).trim()
  if (!clean) throw new Error('Not boş olamaz.')
  return withWriteLock(() => db.notes.update(id, { text: clean, updatedAt: nowIso() }))
}
export function deleteNote(id: string) {
  return withWriteLock(() => db.notes.delete(id))
}

// ---------- Profil ve tercihler ----------
export async function getPreferences(): Promise<Preferences> {
  return (await db.preferences.get('prefs')) ?? DEFAULT_PREFERENCES
}
export function savePreferences(patch: Partial<Omit<Preferences, 'key'>>) {
  return withWriteLock(() =>
    db.transaction('rw', db.preferences, async () => {
      const prev = (await db.preferences.get('prefs')) ?? DEFAULT_PREFERENCES
      await db.preferences.put({ ...prev, ...patch, key: 'prefs' })
    }),
  )
}

export function saveProfile(input: { name: string; bio: string; interests: CategoryId[]; avatarMediaId?: string | null }) {
  return withWriteLock(() =>
    db.transaction('rw', db.profile, db.media, async () => {
      const prev = await db.profile.get('me')
      const t = nowIso()
      const next: Profile = {
        key: 'me',
        name: cleanText(input.name, LIMITS.profileName).trim(),
        bio: cleanText(input.bio, LIMITS.profileBio).trim(),
        interests: [...new Set(input.interests)],
        createdAt: prev?.createdAt ?? t,
        updatedAt: t,
      }
      const avatar = input.avatarMediaId === undefined ? prev?.avatarMediaId : input.avatarMediaId ?? undefined
      if (avatar) next.avatarMediaId = avatar
      await db.profile.put(next)
      // Artık kullanılmayan eski fotoğrafı temizle
      if (prev?.avatarMediaId && prev.avatarMediaId !== avatar) await db.media.delete(prev.avatarMediaId)
    }),
  )
}

export function setInterests(interests: CategoryId[]) {
  return withWriteLock(() =>
    db.transaction('rw', db.profile, async () => {
      const prev = await db.profile.get('me')
      const t = nowIso()
      await db.profile.put({
        key: 'me',
        name: prev?.name ?? '',
        bio: prev?.bio ?? '',
        interests: [...new Set(interests)],
        createdAt: prev?.createdAt ?? t,
        updatedAt: t,
        ...(prev?.avatarMediaId ? { avatarMediaId: prev.avatarMediaId } : {}),
      })
    }),
  )
}

// ---------- Quiz ----------
export function saveAttempt(a: QuizAttempt) {
  return withWriteLock(() => db.quizAttempts.put(a))
}
export function recordAnswer(answer: QuizAnswer, attemptPatch: Partial<QuizAttempt>) {
  return withWriteLock(() =>
    db.transaction('rw', db.quizAnswers, db.quizAttempts, async () => {
      await db.quizAnswers.put(answer)
      await db.quizAttempts.update(answer.attemptId, { ...attemptPatch, updatedAt: nowIso() })
    }),
  )
}
export function updateAttempt(id: string, patch: Partial<QuizAttempt>) {
  return withWriteLock(() => db.quizAttempts.update(id, { ...patch, updatedAt: nowIso() }))
}
export function clearLearningHistory() {
  return withWriteLock(() =>
    db.transaction('rw', db.quizAttempts, db.quizAnswers, async () => {
      await db.quizAnswers.clear()
      await db.quizAttempts.clear()
    }),
  )
}

/**
 * Tekrar edilmesi gereken sorular: her sorunun EN SON verilen cevabı yanlışsa
 * soru tekrar listesine girer; sonradan doğru cevaplanınca çıkar.
 */
export async function questionsToReview(): Promise<string[]> {
  const answers = await db.quizAnswers.orderBy('answeredAt').toArray()
  const last = new Map<string, boolean>()
  for (const a of answers) last.set(a.questionId, a.correct)
  return [...last.entries()].filter(([, ok]) => !ok).map(([id]) => id)
}
