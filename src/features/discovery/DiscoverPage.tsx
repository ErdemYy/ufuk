import { AnimatePresence, motion } from 'motion/react'
import { useCallback, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { articles, featuredArticles } from '../../data/articles'
import { searchArticles } from '../../lib/search'
import { useSavedArticles } from '../../hooks/useSavedArticles'
import { useToast } from '../../components/Toast'
import { IconButton } from '../../components/IconButton'
import { Popover } from '../../components/Popover'
import { Wordmark } from '../../components/Wordmark'
import { ArticleListCard } from '../../components/ArticleListCard'
import { BellIcon, UserIcon } from '../../components/icons'
import { FeaturedCarousel } from './FeaturedCarousel'
import { CategoryGrid } from './CategoryGrid'
import { SearchField } from './SearchField'

export function DiscoverPage() {
  const [params, setParams] = useSearchParams()
  const query = params.get('q') ?? ''
  const setQuery = (q: string) => setParams(q ? { q } : {}, { replace: true })
  const results = useMemo(() => searchArticles(articles, query), [query])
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
            <FeaturedCarousel items={featuredArticles} />
            <CategoryGrid />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function DiscoverHeader() {
  const [open, setOpen] = useState(false)
  const bellRef = useRef<HTMLButtonElement>(null)
  const close = useCallback(() => setOpen(false), [])
  return (
    <header className="flex items-center justify-between pt-[14px] pr-[16px] pl-[24px] md:px-0 lg:pt-2">
      <Wordmark as="p" className="text-[49px] lg:invisible" />
      <div className="flex items-center gap-[6px]">
        <div className="relative">
          <IconButton
            ref={bellRef}
            label="Bildirimler"
            aria-expanded={open}
            aria-haspopup="dialog"
            onClick={() => setOpen((o) => !o)}
          >
            <BellIcon size={25} strokeWidth={1.6} />
          </IconButton>
          <Popover open={open} onClose={close} triggerRef={bellRef} label="Bildirimler">
            <div className="px-3 py-3">
              <p className="ufuk-serif text-[17px] font-[600] text-ink">Bildirimler</p>
              <p className="mt-1 text-[14px] leading-snug text-ink-soft">Henüz yeni bir bildirimin yok.</p>
              <button
                type="button"
                onClick={() => {
                  close()
                  bellRef.current?.focus()
                }}
                className="ufuk-pressable mt-3 h-10 rounded-full px-4 text-[14px] font-medium text-bronze-text hover:bg-sand"
              >
                Kapat
              </button>
            </div>
          </Popover>
        </div>
        <Link
          to="/profil"
          aria-label="Profil"
          className="ufuk-pressable inline-flex h-[40px] w-[40px] items-center justify-center rounded-full bg-sand text-ink hover:bg-selected"
        >
          <UserIcon size={21} strokeWidth={1.6} />
        </Link>
      </div>
    </header>
  )
}

function SearchResults({ query, results }: { query: string; results: typeof articles }) {
  const { isSaved, toggle } = useSavedArticles()
  const toast = useToast()
  return (
    <section aria-labelledby="arama-sonuclari" className="mt-[22px] px-[11px] md:px-0">
      <h2 id="arama-sonuclari" className="px-[11px] font-sans text-[13px] font-medium tracking-[0.01em] text-ink-muted md:px-0">
        {results.length > 0 ? `“${query.trim()}” için ${results.length} sonuç` : `“${query.trim()}” için sonuç bulunamadı`}
      </h2>
      {results.length === 0 ? (
        <p className="mt-3 px-[11px] text-[15px] leading-relaxed text-ink-soft md:px-0">
          Farklı bir kelime deneyebilir ya da aşağıdaki kategorilere göz atabilirsin: Bilim, Yapay Zekâ, Psikoloji, Tarih.
        </p>
      ) : (
        <ul className="mt-[12px] grid gap-[11px] md:grid-cols-2 md:gap-4">
          {results.map((a) => (
            <li key={a.id}>
              <ArticleListCard
                article={a}
                saved={isSaved(a.id)}
                onToggleSave={() => {
                  const now = toggle(a.id)
                  toast.show(now ? 'Koleksiyona eklendi' : 'Koleksiyondan çıkarıldı')
                }}
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
