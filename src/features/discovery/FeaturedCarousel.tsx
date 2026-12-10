import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { Link } from 'react-router'
import type { CatalogEntry } from '../../content/types'
import { getImage } from '../../content/catalog'
import { Photo } from '../../components/Photo'
import { ArrowRightIcon } from '../../components/icons'

/**
 * Öne çıkan içerik carousel'i. Dokunmatik kaydırma tarayıcının yerel
 * scroll-snap davranışıyla yapılır (iOS/Android'de doğal his, ek kütüphane yok).
 */
export function FeaturedCarousel({ items }: { items: CatalogEntry[] }) {
  const trackRef = useRef<HTMLDivElement>(null)
  const [index, setIndex] = useState(0)

  const onScroll = useCallback(() => {
    const el = trackRef.current
    if (!el) return
    const i = Math.round(el.scrollLeft / el.clientWidth)
    setIndex(Math.max(0, Math.min(items.length - 1, i)))
  }, [items.length])

  useEffect(() => {
    const el = trackRef.current
    if (!el) return
    el.addEventListener('scroll', onScroll, { passive: true })
    return () => el.removeEventListener('scroll', onScroll)
  }, [onScroll])

  const goTo = (i: number) => {
    const el = trackRef.current
    if (!el) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    el.scrollTo({ left: i * el.clientWidth, behavior: reduce ? 'auto' : 'smooth' })
  }

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault()
      goTo(Math.min(items.length - 1, index + 1))
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault()
      goTo(Math.max(0, index - 1))
    }
  }

  return (
    <section aria-roledescription="carousel" aria-label="Öne çıkan içerikler" className="mt-[28px]">
      <div
        ref={trackRef}
        onKeyDown={onKeyDown}
        className="ufuk-no-scrollbar flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain"
        data-testid="featured-track"
      >
        {items.map((a, i) => (
          <div
            key={a.id}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} / ${items.length}`}
            className="w-full shrink-0 snap-center px-[var(--ufuk-gutter-card)] md:px-0"
          >
            <Link
              to={`/makale/${a.slug}`}
              aria-label={a.title}
              className="ufuk-pressable group relative block h-[227px] overflow-hidden rounded-[20px] bg-[#0d0b12] shadow-photo md:h-[300px] lg:h-[340px]"
            >
              <Photo image={getImage(a.cover, 'cover', a.coverAlt)} loading={i === 0 ? 'eager' : 'lazy'} className="transition-transform duration-700 ease-out group-hover:scale-[1.025]" />
              {/* Başlığın okunabilirliği için alt kısımda yumuşak koyu geçiş */}
              <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgb(10_8_14/0)_38%,rgb(10_8_14/0.45)_70%,rgb(10_8_14/0.72)_100%)]" />
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 pr-[16px] pb-[18px] pl-[21px] md:pr-6 md:pb-7 md:pl-8">
                <h2
                  className="max-w-[260px] text-[25.5px] leading-[1.16] font-[500] tracking-[-0.01em] text-on-photo [text-shadow:0_1px_12px_rgb(0_0_0/0.35)] md:max-w-[420px] md:text-[32px]"
                  style={{ color: 'var(--ufuk-on-photo)' }}
                >
                  {a.title}
                </h2>
                <span
                  aria-hidden="true"
                  className="mb-[1px] inline-flex h-[41px] w-[41px] shrink-0 items-center justify-center rounded-full bg-cream text-ink shadow-[0_4px_14px_-4px_rgb(0_0_0/0.5)] transition-transform group-hover:translate-x-0.5 md:h-12 md:w-12"
                >
                  <ArrowRightIcon size={20} strokeWidth={1.7} />
                </span>
              </div>
            </Link>
          </div>
        ))}
      </div>
      <div className="mt-[11px] flex justify-center gap-0" role="group" aria-label="Carousel sayfaları">
        {items.map((a, i) => (
          <button
            key={a.id}
            type="button"
            onClick={() => goTo(i)}
            aria-label={`${i + 1}. öne çıkan içerik: ${a.title}`}
            aria-current={i === index ? 'true' : undefined}
            className="group inline-flex h-6 w-6 items-center justify-center"
          >
            <span
              className={`block h-[7px] w-[7px] rounded-full transition-colors duration-300 ${
                i === index ? 'bg-accent' : 'bg-[#ecdccd] group-hover:bg-line-strong/50'
              }`}
            />
          </button>
        ))}
      </div>
    </section>
  )
}
