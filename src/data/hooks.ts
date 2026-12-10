import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect, useState } from 'react'
import { db, DEFAULT_PREFERENCES } from './db'

/** Tüm kancalar IndexedDB'yi canlı izler; başka sekmedeki değişiklikler de yansır. */
export const useProfile = () => useLiveQuery(() => db.profile.get('me'), [], undefined)
export const usePreferences = () => useLiveQuery(() => db.preferences.get('prefs'), [], undefined) ?? DEFAULT_PREFERENCES

export const useBookmarks = () => useLiveQuery(() => db.bookmarks.orderBy('addedAt').reverse().toArray(), [], undefined)
export const useBookmarkIds = () =>
  useLiveQuery(async () => new Set(await db.bookmarks.toCollection().primaryKeys()), [], new Set<string>())

export const useQueue = () => useLiveQuery(() => db.readingQueue.orderBy('addedAt').reverse().toArray(), [], undefined)
export const useInQueue = (id: string | undefined) =>
  useLiveQuery(async () => (id ? Boolean(await db.readingQueue.get(id)) : false), [id], false)

export const useCollections = () =>
  useLiveQuery(
    async () => {
      const [cols, links] = await Promise.all([db.collections.orderBy('updatedAt').reverse().toArray(), db.collectionArticles.toArray()])
      return cols.map((c) => ({ ...c, articleIds: links.filter((l) => l.collectionId === c.id).map((l) => l.articleId) }))
    },
    [],
    undefined,
  )
export const useCollection = (id: string | undefined) =>
  useLiveQuery(
    async () => {
      if (!id) return null
      const c = await db.collections.get(id)
      if (!c) return null
      const items = await db.collectionArticles.where('collectionId').equals(id).toArray()
      return { ...c, items: items.sort((a, b) => b.addedAt.localeCompare(a.addedAt)) }
    },
    [id],
    undefined,
  )

export const useProgress = (id: string | undefined) =>
  useLiveQuery(async () => (id ? ((await db.readingProgress.get(id)) ?? null) : null), [id], undefined)
export const useAllProgress = () => useLiveQuery(() => db.readingProgress.orderBy('updatedAt').reverse().toArray(), [], undefined)

export const useNotes = (articleId?: string) =>
  useLiveQuery(
    async () => {
      const list = articleId ? await db.notes.where('articleId').equals(articleId).toArray() : await db.notes.toArray()
      return list.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    },
    [articleId],
    undefined,
  )

export const useAttempts = () => useLiveQuery(() => db.quizAttempts.orderBy('startedAt').reverse().toArray(), [], undefined)
export const useAnswers = (attemptId: string | undefined) =>
  useLiveQuery(async () => (attemptId ? db.quizAnswers.where('attemptId').equals(attemptId).toArray() : []), [attemptId], undefined)

/**
 * Yerel bir medya kaydı için nesne URL'si üretir ve bileşen kaldırıldığında
 * ya da kayıt değiştiğinde serbest bırakır (bellek sızıntısını önler).
 */
export function useMediaUrl(mediaId: string | undefined): string | undefined {
  const media = useLiveQuery(async () => (mediaId ? db.media.get(mediaId) : undefined), [mediaId], undefined)
  const [url, setUrl] = useState<string>()
  useEffect(() => {
    if (!media) {
      setUrl(undefined)
      return
    }
    const u = URL.createObjectURL(media.blob)
    setUrl(u)
    return () => URL.revokeObjectURL(u)
  }, [media])
  return url
}
