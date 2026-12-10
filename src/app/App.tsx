import { MotionConfig } from 'motion/react'
import { BrowserRouter, Route, Routes } from 'react-router'
import { SavedArticlesProvider } from '../features/library/SavedArticlesProvider'
import { ToastProvider } from '../components/Toast'
import { AppShell } from './AppShell'
import { NotFoundPage } from './NotFoundPage'
import { DiscoverPage } from '../features/discovery/DiscoverPage'
import { CategoryPage } from '../features/discovery/CategoryPage'
import { ArticlePage } from '../features/articles/ArticlePage'
import { LibraryPage } from '../features/library/LibraryPage'
import { QuizPage } from '../features/quiz/QuizPage'
import { ProfilePage } from '../features/profile/ProfilePage'

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<DiscoverPage />} />
        <Route path="kategori/:categoryId" element={<CategoryPage />} />
        <Route path="makale/:slug" element={<ArticlePage />} />
        <Route path="koleksiyon" element={<LibraryPage />} />
        <Route path="test/:quizId" element={<QuizPage />} />
        <Route path="profil" element={<ProfilePage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}

export function App() {
  return (
    // reducedMotion="user": işletim sistemindeki “hareketi azalt” tercihine uyar
    <MotionConfig reducedMotion="user">
      <SavedArticlesProvider>
        <ToastProvider>
          <BrowserRouter>
            <AppRoutes />
          </BrowserRouter>
        </ToastProvider>
      </SavedArticlesProvider>
    </MotionConfig>
  )
}
