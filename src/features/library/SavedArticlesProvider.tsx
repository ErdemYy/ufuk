import { createContext, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { initialSavedEntries } from '../../data/articles'

export interface SavedEntry {
  articleId: string
  addedAt: string
}

interface SavedArticlesValue {
  entries: SavedEntry[]
  isSaved: (articleId: string) => boolean
  toggle: (articleId: string) => boolean
  remove: (articleId: string) => void
  restore: (entry: SavedEntry) => void
}

const STORAGE_KEY = 'ufuk.saved.v1'

export const SavedArticlesContext = createContext<SavedArticlesValue | null>(null)

function readStorage(): SavedEntry[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return initialSavedEntries
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return initialSavedEntries
    return parsed.filter(
      (e): e is SavedEntry =>
        typeof e === 'object' && e !== null && typeof (e as SavedEntry).articleId === 'string' && typeof (e as SavedEntry).addedAt === 'string',
    )
  } catch {
    return initialSavedEntries
  }
}

export function SavedArticlesProvider({ children, initial }: { children: ReactNode; initial?: SavedEntry[] }) {
  const [entries, setEntries] = useState<SavedEntry[]>(() => initial ?? readStorage())

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries))
    } catch {
      /* gizli mod vb. — kalıcılık isteğe bağlı */
    }
  }, [entries])

  const isSaved = useCallback((id: string) => entries.some((e) => e.articleId === id), [entries])

  const toggle = useCallback(
    (id: string) => {
      const saved = entries.some((e) => e.articleId === id)
      setEntries((prev) =>
        saved ? prev.filter((e) => e.articleId !== id) : [{ articleId: id, addedAt: new Date().toISOString() }, ...prev],
      )
      return !saved
    },
    [entries],
  )

  const remove = useCallback((id: string) => setEntries((prev) => prev.filter((e) => e.articleId !== id)), [])

  const restore = useCallback(
    (entry: SavedEntry) =>
      setEntries((prev) => (prev.some((e) => e.articleId === entry.articleId) ? prev : [...prev, entry])),
    [],
  )

  const value = useMemo(() => ({ entries, isSaved, toggle, remove, restore }), [entries, isSaved, toggle, remove, restore])
  return <SavedArticlesContext.Provider value={value}>{children}</SavedArticlesContext.Provider>
}
