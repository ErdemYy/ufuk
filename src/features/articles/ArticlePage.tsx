import { motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router'
import { getCredit, getEntry, getEntryBySlug, getImage, loadArticle } from '../../content/catalog'
import type { FullArticle } from '../../content/types'
import { toggleBookmark } from '../../data/actions'
import { useBookmarkIds, useNotes, usePreferences, useProgress } from '../../data/hooks'
import { useToast } from '../../components/Toast'
import { BackButton } from '../../components/BackButton'
import { CategoryChip } from '../../components/CategoryChip'
import { IconButton } from '../../components/IconButton'
import { Photo } from '../../components/Photo'
import { ArticleListCard } from '../../components/ArticleListCard'
import { ArrowRightIcon, BoltIcon, BookmarkIcon, CheckCircleIcon, ClockIcon, MoreIcon, NoteIcon, ShareIcon, UserIcon } from '../../components/icons'
import { useSheet } from '../../components/Sheet'
import { NotFoundPage } from '../../app/NotFoundPage'
import { ArticleBody } from './ArticleBody'
import { scrollToPosition, useReadingTracker } from './useReadingTracker'
import {
  ArticleMoreSheet,
  CollectionPickerSheet,
  formatDate,
  NotesSheet,
  ReadingSettingsSheet,
  SHEETS,
  ShareSheet,
} from './ArticleSheets'

export const EDITORIAL_NOTE: Record<string, string> = {
  'ai-draft':
    'Bu makale yapay zekâ desteğiyle hazırlanmış bir taslaktır ve henüz bir insan uzman tarafından incelenmemiştir. Kaynakların erişilebilirliği ve konu eşleşmesi otomatik olarak denetlenmiştir; önemli kararlar için lütfen kaynakların kendisine başvur.',
  'ai-draft-sources-checked':
    'Bu makale yapay zekâ desteğiyle hazırlanmıştır; kaynakları ayrıca gözden geçirilmiştir ancak bir insan uzman onayı yoktur.',
  'human-reviewed': 'Bu makale bir insan editör tarafından incelenmiştir.',
}

export function ArticlePage() {
  const { slug } = useParams()
  const entry = getEntryBySlug(slug)
  const [article, setArticle] = useState<FullArticle | null | undefined>(undefined)
  const bookmarks = useBookmarkIds()
  const progress = useProgress(entry?.id)
  const notes = useNotes(entry?.id)
  const prefs = usePreferences()
  const toast = useToast()
  const bodyRef = useRef<HTMLDivElement>(null)
  const more = useSheet(SHEETS.more)
  const share = useSheet(SHEETS.share)
  const notesSheet = useSheet(SHEETS.notes)
  const [resumeOffered] = useState(() => true)

  useEffect(() => {
    let alive = true
    setArticle(undefined)
    if (entry) void loadArticle(entry.id).then((a) => alive && setArticle(a ?? null))
    return () => {
      alive = false
    }
  }, [entry])

  useEffect(() => {
    if (entry) document.title = `${entry.title} — Ufuk`
    return () => {
      document.title = 'Ufuk — Öğren, keşfet, derinleş.'
    }
  }, [entry])

  const position = useReadingTracker(article ? entry : undefined, bodyRef, progress)

  if (!entry) return <NotFoundPage />
  const saved = bookmarks.has(entry.id)
  const cover = getImage(entry.cover, 'cover', entry.coverAlt)
  const credit = getCredit(cover.creditId)
  const glow = cover.glow
  const completed = progress?.status === 'completed'
  const canResume = resumeOffered && progress && progress.status === 'reading' && progress.position > 0.08 && progress.position < 0.9 && position < 0.05
  const related = entry.relatedArticleIds.map(getEntry).filter((x) => x !== undefined)

  return (
    <article
      className="pb-[calc(40px+var(--ufuk-safe-bottom))] lg:pb-16"
      data-font-scale={prefs.fontScale}
      data-line-spacing={prefs.lineSpacing}
    >
      {/* İnce okuma ilerleme göstergesi */}
      <div
        aria-hidden="true"
        className="fixed inset-x-0 top-0 z-40 h-[3px] origin-left bg-accent/80 transition-transform duration-150"
        style={{ transform: `scaleX(${position})` }}
      />

      {/* — Kapak fotoğrafı — */}
      <div className="relative h-[272px] overflow-hidden bg-[#03050b] md:h-[420px] lg:h-[480px] lg:rounded-b-[28px]">
        <Photo image={cover} loading="eager" fetchPriority="high" />
        {glow && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 mix-blend-screen"
            style={{
              background: `radial-gradient(circle at ${glow.x} ${glow.y}, rgb(255 250 235 / 1) 0%, rgb(255 236 200 / 0.95) 4%, rgb(255 200 130 / 0.55) 12%, rgb(255 165 90 / 0.22) 26%, rgb(255 140 60 / 0) 46%), radial-gradient(ellipse 80% 9% at ${glow.x} ${glow.y}, rgb(255 225 180 / 0.7) 0%, rgb(255 200 140 / 0) 75%)`,
            }}
          />
        )}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-[linear-gradient(180deg,rgb(0_0_0/0.35),rgb(0_0_0/0))]" />
        <div
          className="absolute inset-x-0 top-0 mx-auto flex max-w-[1100px] items-center justify-between px-[8px] md:px-6"
          style={{ paddingTop: 'calc(var(--ufuk-safe-top) + 10px)' }}
        >
          <BackButton fallback="/" tone="photo" />
          <div className="flex items-center gap-[2px]">
            <IconButton
              tone="photo"
              label={saved ? 'Kaydedilenlerden çıkar' : 'Kaydet'}
              aria-pressed={saved}
              onClick={async () => {
                const now = await toggleBookmark(entry)
                toast.show(now ? 'Kaydedilenlere eklendi' : 'Kaydedilenlerden çıkarıldı')
              }}
            >
              <motion.span
                key={String(saved)}
                initial={{ scale: 0.7 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 520, damping: 18 }}
              >
                <BookmarkIcon filled={saved} size={26} strokeWidth={1.6} />
              </motion.span>
            </IconButton>
            <IconButton tone="photo" label="Paylaş" onClick={share.show}>
              <ShareIcon size={26} strokeWidth={1.6} />
            </IconButton>
            <IconButton tone="photo" label="Makale seçenekleri" onClick={more.show}>
              <MoreIcon size={26} strokeWidth={1.6} />
            </IconButton>
          </div>
        </div>
      </div>

      {/* — İçerik yüzeyi — */}
      <div className="relative -mt-[26px] rounded-t-[26px] bg-canvas px-[24px] pt-[24px] md:mx-auto md:-mt-16 md:max-w-[760px] md:rounded-[28px] md:px-14 md:pt-12 md:shadow-card">
        <CategoryChip category={entry.categoryId} />
        <h1 className="mt-[16px] text-[30px] leading-[1.24] font-[600] tracking-[-0.014em] md:text-[40px] md:leading-[1.15]">{entry.title}</h1>
        <p className="mt-[14px] text-[16px] leading-[1.62] text-ink-soft md:text-[18px]">{entry.summary}</p>

        <div className="mt-[18px] flex flex-wrap items-center gap-[10px] text-[13.5px] text-ink">
          <span className="inline-flex h-[34px] w-[34px] items-center justify-center rounded-full bg-sand text-ink-soft">
            <UserIcon size={19} strokeWidth={1.6} />
          </span>
          <span className="font-medium">Ufuk Kütüphanesi</span>
          <span aria-hidden="true" className="mx-[4px] h-[14px] w-px bg-line-strong/50" />
          <ClockIcon size={18} strokeWidth={1.5} className="text-ink-soft" />
          <span>{entry.readingMinutes} dk okuma</span>
          {completed && (
            <span className="inline-flex items-center gap-1 text-bronze-text">
              <CheckCircleIcon size={17} /> Okundu
            </span>
          )}
        </div>
        <p className="mt-3 text-[12.5px] leading-relaxed text-ink-muted">
          Yayın: {formatDate(entry.publishedAt)} · Son gözden geçirme: {formatDate(entry.lastReviewedAt)} · Sürüm {entry.contentVersion}
        </p>

        {canResume && (
          <button
            type="button"
            onClick={() => scrollToPosition(bodyRef.current, progress.position)}
            className="ufuk-pressable mt-5 inline-flex h-11 items-center gap-2 rounded-full border border-line bg-surface px-5 text-[14.5px] font-medium text-bronze-text shadow-card"
          >
            Kaldığın yerden devam et · %{Math.round(progress.position * 100)}
            <ArrowRightIcon size={17} />
          </button>
        )}

        {article === undefined ? (
          <div aria-busy="true" aria-live="polite" className="mt-10 space-y-3">
            <span className="ufuk-sr-only">Makale yükleniyor</span>
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-4 animate-pulse rounded-full bg-sand" style={{ width: `${92 - i * 9}%` }} />
            ))}
          </div>
        ) : article === null ? (
          <p className="mt-10 text-ink-soft">Makale metni yüklenemedi. İnternet bağlantını kontrol edip yeniden dene.</p>
        ) : (
          <>
            <aside aria-label="Öne çıkan" className="mt-[30px] -mx-[6px] rounded-[17px] bg-highlight px-[25px] pt-[20px] pb-[22px] md:mx-0 md:px-8">
              <p className="flex items-center gap-[10px]">
                <BoltIcon size={22} className="text-bronze" />
                <span className="ufuk-serif text-[20px] font-[600] tracking-[-0.01em] text-ink">Öne Çıkan</span>
              </p>
              <p className="mt-[10px] text-[16px] leading-[1.6] text-ink-body">{article.highlights[0]}</p>
            </aside>

            <div ref={bodyRef}>
              <ArticleBody sections={article.sections} />
            </div>

            {article.highlights.length > 1 && (
              <section aria-labelledby="cikarimlar" className="mt-10">
                <h2 id="cikarimlar" className="text-[22px] font-[600]">
                  Akılda kalsın
                </h2>
                <ul className="mt-4 space-y-3">
                  {article.highlights.slice(1).map((h) => (
                    <li key={h} className="flex gap-3 text-[15.5px] leading-relaxed text-ink-body">
                      <span aria-hidden="true" className="mt-[0.6em] h-[7px] w-[7px] shrink-0 rounded-full bg-accent" />
                      {h}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {article.glossary.length > 0 && (
              <section aria-labelledby="kavramlar" className="mt-10 rounded-[20px] border border-line-soft bg-surface px-6 py-5">
                <h2 id="kavramlar" className="text-[20px] font-[600]">
                  Kavramlar
                </h2>
                <dl className="mt-3 divide-y divide-line-soft">
                  {article.glossary.map((g) => (
                    <div key={g.term} className="py-3">
                      <dt className="ufuk-serif text-[16.5px] font-[600] text-ink">{g.term}</dt>
                      <dd className="mt-1 text-[14.5px] leading-relaxed text-ink-soft">{g.definition}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            )}

            <section aria-labelledby="notlarim" className="mt-8 flex items-center justify-between gap-4 rounded-[20px] bg-highlight/70 px-5 py-4">
              <div>
                <h2 id="notlarim" className="text-[17px] font-[600]">
                  Notlarım
                </h2>
                <p className="text-[13.5px] text-ink-soft">
                  {notes && notes.length > 0 ? `${notes.length} not · yalnızca bu cihazda` : 'Okurken aklına gelenleri kaydet.'}
                </p>
              </div>
              <button
                type="button"
                onClick={notesSheet.show}
                className="ufuk-pressable inline-flex h-11 shrink-0 items-center gap-2 rounded-full bg-canvas px-4 text-[14.5px] font-medium text-bronze-text shadow-card"
              >
                <NoteIcon size={18} /> {notes && notes.length > 0 ? 'Notları aç' : 'Not ekle'}
              </button>
            </section>

            {entry.questionCount > 0 && (
              <section aria-labelledby="test-baslik" className="mt-10 rounded-[20px] border border-line bg-surface px-6 py-6 shadow-card">
                <p className="font-sans text-[12.5px] font-semibold tracking-[0.08em] text-bronze-text uppercase">Kısa Test</p>
                <h2 id="test-baslik" className="mt-2 text-[22px] leading-tight font-[600]">
                  Bu konuyu ne kadar pekiştirdin?
                </h2>
                <p className="mt-2 text-[15px] leading-relaxed text-ink-soft">
                  {entry.questionCount} soruluk kısa testle okuduklarını hatırlamaya çalış. Her cevaptan sonra açıklaması gösterilir.
                </p>
                <Link
                  to={`/test/makale/${entry.slug}`}
                  className="ufuk-button-primary ufuk-pressable ufuk-serif mt-5 inline-flex h-[50px] items-center gap-3 rounded-full px-7 text-[18px] font-[500]"
                >
                  Teste başla <ArrowRightIcon size={20} strokeWidth={1.7} />
                </Link>
              </section>
            )}

            {related.length > 0 && (
              <section aria-labelledby="ilgili" className="mt-10">
                <h2 id="ilgili" className="text-[22px] font-[600]">
                  İlgili makaleler
                </h2>
                <ul className="mt-4 grid gap-[11px]">
                  {related.map((r) => (
                    <li key={r.id}>
                      <ArticleListCard
                        article={r}
                        saved={bookmarks.has(r.id)}
                        onToggleSave={async () => toast.show((await toggleBookmark(r)) ? 'Kaydedilenlere eklendi' : 'Kaydedilenlerden çıkarıldı')}
                      />
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <section aria-labelledby="kaynaklar-baslik" className="mt-10 border-t border-line pt-7">
              <h2 id="kaynaklar-baslik" className="text-[20px] font-[600]">
                Kaynaklar
              </h2>
              <ol className="mt-4 space-y-4 text-[14px] leading-[1.6] text-ink-soft">
                {article.sources.map((s, i) => (
                  <li key={s.id} className="flex gap-3">
                    <span className="ufuk-serif min-w-[1.2em] text-bronze-text">{i + 1}.</span>
                    <span>
                      {s.author ? `${s.author} ` : ''}
                      {s.publishedAt ? `(${s.publishedAt}). ` : ''}
                      {s.url ? (
                        <a
                          href={s.url}
                          target="_blank"
                          rel="noreferrer noopener"
                          className="text-ink underline decoration-line-strong/60 underline-offset-[3px] hover:decoration-bronze"
                        >
                          {s.title}
                          <span className="ufuk-sr-only"> (yeni sekmede açılır)</span>
                        </a>
                      ) : (
                        <span className="text-ink">{s.title}</span>
                      )}
                      {/[.?!…]$/.test(s.title) ? ' ' : '. '}
                      {s.publisher}.
                      <span className="mt-0.5 block text-[12.5px] text-ink-muted">
                        İlgili bölüm: {s.supports}
                        {s.url ? ` · Erişim: ${formatDate(s.accessedAt)}` : ''}
                      </span>
                    </span>
                  </li>
                ))}
              </ol>
              {credit && (
                <p className="mt-6 text-[12.5px] leading-relaxed text-ink-muted">
                  Kapak görseli{cover.kind === 'visualization' ? ' (bilgisayar görselleştirmesi)' : cover.kind === 'artwork' ? ' (sanat eseri)' : ''}: {credit.author} · {credit.license} ·{' '}
                  <a href={credit.sourceUrl} target="_blank" rel="noreferrer noopener" className="underline underline-offset-2 hover:text-ink">
                    {credit.source}
                  </a>
                </p>
              )}
              <p className="mt-3 rounded-[14px] bg-sand/60 px-4 py-3 text-[12.5px] leading-relaxed text-ink-soft">
                {EDITORIAL_NOTE[article.editorialStatus]}
              </p>
            </section>
          </>
        )}
      </div>

      <ArticleMoreSheet entry={entry} />
      <ReadingSettingsSheet />
      <ShareSheet entry={entry} highlight={article?.highlights[0] ?? entry.summary} />
      <CollectionPickerSheet entry={entry} />
      <NotesSheet entry={entry} />
    </article>
  )
}
