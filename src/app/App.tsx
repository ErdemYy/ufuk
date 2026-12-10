import { MotionConfig } from 'motion/react'
import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import { ToastProvider } from '../components/Toast'
import { AppShell } from './AppShell'
import { NotFoundPage } from './NotFoundPage'
import { UpdatePrompt } from './UpdatePrompt'
import { DiscoverPage } from '../features/discovery/DiscoverPage'

// Ana sayfa dışındaki ekranlar ayrı parçalar hâlinde, ihtiyaç olunca yüklenir.
const named = <K extends string>(p: Promise<Record<K, React.ComponentType>>, k: K) => p.then((m) => ({ default: m[k] }))
const ArticlePage = lazy(() => named(import('../features/articles/ArticlePage'), 'ArticlePage'))
const CategoryPage = lazy(() => named(import('../features/discovery/CategoryPage'), 'CategoryPage'))
const AllCategoriesPage = lazy(() => named(import('../features/categories/AllCategoriesPage'), 'AllCategoriesPage'))
const LibraryPage = lazy(() => named(import('../features/library/LibraryPage'), 'LibraryPage'))
const CollectionPage = lazy(() => named(import('../features/library/CollectionPage'), 'CollectionPage'))
const QuizPage = lazy(() => named(import('../features/quiz/QuizPage'), 'QuizPage'))
const ProfilePage = lazy(() => named(import('../features/profile/ProfilePage'), 'ProfilePage'))
const EditProfilePage = lazy(() => named(import('../features/profile/EditProfilePage'), 'EditProfilePage'))
const InterestsPage = lazy(() => named(import('../features/profile/InterestsPage'), 'InterestsPage'))
const ReadingHistoryPage = lazy(() => named(import('../features/profile/ReadingHistoryPage'), 'ReadingHistoryPage'))
const LearningHistoryPage = lazy(() => named(import('../features/profile/LearningHistoryPage'), 'LearningHistoryPage'))
const NotesPage = lazy(() => named(import('../features/profile/NotesPage'), 'NotesPage'))
const DataPage = lazy(() => named(import('../features/settings/DataPage'), 'DataPage'))
const SettingsPage = lazy(() => named(import('../features/settings/SettingsPage'), 'SettingsPage'))
const AboutPage = lazy(() => named(import('../features/settings/AboutPage'), 'AboutPage'))
const OnboardingPage = lazy(() => named(import('../features/onboarding/OnboardingPage'), 'OnboardingPage'))

export function AppRoutes() {
  return (
    <Suspense fallback={<div className="min-h-[60dvh]" aria-busy="true" />}>
      <Routes>
        <Route path="hosgeldin" element={<OnboardingPage />} />
        <Route element={<AppShell />}>
          <Route index element={<DiscoverPage />} />
          <Route path="kategoriler" element={<AllCategoriesPage />} />
          <Route path="kategori/:categoryId" element={<CategoryPage />} />
          <Route path="makale/:slug" element={<ArticlePage />} />
          <Route path="koleksiyon" element={<LibraryPage />} />
          <Route path="koleksiyon/:collectionId" element={<CollectionPage />} />
          <Route path="test/makale/:slug" element={<QuizPage />} />
          <Route path="test/kategori/:categoryId" element={<QuizPage />} />
          <Route path="test/gunun-testi" element={<QuizPage />} />
          <Route path="test/karisik" element={<QuizPage />} />
          <Route path="test/tekrar" element={<QuizPage />} />
          {/* Phase 01 bağlantısı: psikoloji kısa testi */}
          <Route path="test/q-psychology" element={<Navigate to="/test/makale/mutluluk-bilimi" replace />} />
          <Route path="profil" element={<ProfilePage />} />
          <Route path="profil/duzenle" element={<EditProfilePage />} />
          <Route path="profil/ilgi-alanlari" element={<InterestsPage />} />
          <Route path="profil/okuma" element={<ReadingHistoryPage />} />
          <Route path="profil/ogrenme" element={<LearningHistoryPage />} />
          <Route path="profil/notlar" element={<NotesPage />} />
          <Route path="profil/veriler" element={<DataPage />} />
          <Route path="ayarlar" element={<SettingsPage />} />
          <Route path="hakkinda" element={<AboutPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </Suspense>
  )
}

export function App() {
  return (
    // reducedMotion="user": işletim sistemindeki “hareketi azalt” tercihine uyar
    <MotionConfig reducedMotion="user">
      <ToastProvider>
        <BrowserRouter>
          <AppRoutes />
          <UpdatePrompt />
        </BrowserRouter>
      </ToastProvider>
    </MotionConfig>
  )
}
