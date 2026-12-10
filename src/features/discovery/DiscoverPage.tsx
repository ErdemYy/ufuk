import { AnimatePresence, motion } from 'motion/react'
import { useMemo } from 'react'
import { Link, useSearchParams } from 'react-router'
import { catalog, featuredEntries, homeCategories } from '../../content/catalog'
import type { CatalogEntry } from '../../content/types'
import { searchCatalog } from '../../lib/search'
import { toggleBookmark } from '../../data/actions'
import { useBookmarkIds, useProfile } from '../../data/hooks'
import { useToast } from '../../components/Toast'
import { Wordmark } from '../../components/Wordmark'
import { ArticleListCard } from '../../components/ArticleListCard'
import { Avatar } from '../../components/Avatar'
import { UserIcon } from '../../components/icons'
import { FeaturedCarousel } from './FeaturedCarousel'
import { CategoryGrid } from './CategoryGrid'
import { SearchField } from './SearchField'
import { NotificationCenter } from './NotificationCenter'

export function DiscoverPage() {
  const [params, setParams] = useSearchParams()
  const query = params.get('q') ?? ''
  const setQuery = (q: string) => setParams(q ? { q } : {}, { replace: true })
  const results = useMemo(() => searchCatalog(catalog, query), [query])
  const searching = query.trim().length >= 2

  return (
    <div className="pb-6">
      <DiscoverHeader />
      <h1 className="mt-[20px] px-[24px] text-[25.5px] leading-[1.25] font-[600] tracking-[-0.012em] md:px-0 md:text-[30px]">
        Bugün ne keşfetmek istersin?
      </h1>
      <SearchField value={query} onChange={setQuery} />

      <AnimatePresence mode="wait" initial={false}>
        {searching ? (
          <motion.div key="results" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>
            <SearchResults query={query} results={results} />
          </motion.div>
        ) : (
          <motion.div key="home" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>
            <FeaturedCarousel items={featuredEntries} />
            <CategoryGrid />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function DiscoverHeader() {
  const profile = useProfile()
  return (
    <header className="flex items-center justify-between pt-[14px] pr-[16px] pl-[24px] md:px-0 lg:pt-2">
      <Wordmark as="p" className="text-[49px] lg:invisible" />
      <div className="flex items-center gap-[6px]">
        <NotificationCenter />
        <Link
          to="/profil"
          aria-label="Profil"
          className="ufuk-pressable inline-flex h-[40px] w-[40px] items-center justify-center rounded-full bg-sand text-ink hover:bg-selected"
        >
          {profile?.avatarMediaId || profile?.name ? (
            <Avatar name={profile.name} mediaId={profile.avatarMediaId} size={40} />
          ) : (
            <UserIcon size={21} strokeWidth={1.6} />
          )}
        </Link>
      </div>
    </header>
  )
}

function SearchResults({ query, results }: { query: string; results: CatalogEntry[] }) {
  const bookmarks = useBookmarkIds()
  const toast = useToast()
  return (
    <section aria-labelledby="arama-sonuclari" className="mt-[22px] px-[11px] md:px-0">
      <h2 id="arama-sonuclari" aria-live="polite" className="px-[11px] font-sans text-[13px] font-medium tracking-[0.01em] text-ink-muted md:px-0">
        {results.length > 0 ? `“${query.trim()}” için ${results.length} sonuç` : `“${query.trim()}” için sonuç bulunamadı`}
      </h2>
      {results.length === 0 ? (
        <div className="mt-3 px-[11px] md:px-0">
          <p className="text-[15px] leading-relaxed text-ink-soft">Farklı ya da daha kısa bir kelime deneyebilir veya bir kategoriye göz atabilirsin:</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {homeCategories.map((c) => (
              <Link key={c.id} to={`/kategori/${c.id}`} className="ufuk-pressable inline-flex h-10 items-center rounded-full bg-sand px-4 text-[14px] text-ink">
                {c.name}
              </Link>
            ))}
            <Link to="/kategoriler" className="ufuk-pressable inline-flex h-10 items-center rounded-full px-4 text-[14px] text-bronze-text underline underline-offset-2">
              Tüm kategoriler
            </Link>
          </div>
        </div>
      ) : (
        <ul className="mt-[12px] grid gap-[11px] md:grid-cols-2 md:gap-4">
          {results.map((a) => (
            <li key={a.id}>
              <ArticleListCard
                article={a}
                saved={bookmarks.has(a.id)}
                onToggleSave={async () => toast.show((await toggleBookmark(a)) ? 'Kaydedilenlere eklendi' : 'Kaydedilenlerden çıkarıldı')}
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
