import { useContext } from 'react'
import { SavedArticlesContext } from '../features/library/SavedArticlesProvider'

export function useSavedArticles() {
  const ctx = useContext(SavedArticlesContext)
  if (!ctx) throw new Error('useSavedArticles, SavedArticlesProvider içinde kullanılmalıdır')
  return ctx
}
