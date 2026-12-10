import { motion } from 'motion/react'
import { useEffect } from 'react'
import { Link, useParams } from 'react-router'
import { getArticleBySlug } from '../../data/articles'
import { credits } from '../../data/credits'
import { useSavedArticles } from '../../hooks/useSavedArticles'
import { useToast } from '../../components/Toast'
import { BackButton } from '../../components/BackButton'
import { CategoryChip } from '../../components/CategoryChip'
import { IconButton } from '../../components/IconButton'
import { Photo } from '../../components/Photo'
import { ArrowRightIcon, BoltIcon, BookmarkIcon, ClockIcon, ShareIcon, UserIcon } from '../../components/icons'
import { NotFoundPage } from '../../app/NotFoundPage'
import { ArticleBody } from './ArticleBody'

export function ArticlePage() {
  const { slug } = useParams()
  const article = getArticleBySlug(slug)
  const { isSaved, toggle } = useSavedArticles()
  const toast = useToast()

  useEffect(() => {
    if (article) document.title = `${article.title} — Ufuk`
    return () => {
      document.title = 'Ufuk — Öğren, keşfet, derinleş.'
    }
  }, [article])

  if (!article) return <NotFoundPage />
  const saved = isSaved(article.id)
  const credit = credits[article.coverImage.creditId]
  const glow = article.coverImage.glow

  const share = async () => {
    const url = window.location.href
    try {
      if (navigator.share) {
        await navigator.share({ title: article.title, text: article.summary, url })
        return
      }
      await navigator.clipboard.writeText(url)
      toast.show('Bağlantı kopyalandı')
    } catch (err) {
      if ((err as DOMException)?.name !== 'AbortError') toast.show('Paylaşım şu anda kullanılamıyor')
    }
  }

  return (
    <article className="pb-[calc(40px+var(--ufuk-safe-bottom))] lg:pb-16">
      {/* — Kapak fotoğrafı — */}
      <div className="relative h-[272px] overflow-hidden bg-[#03050b] md:h-[420px] lg:h-[480px] lg:rounded-b-[28px]">
        <Photo image={article.coverImage} loading="eager" />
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
          <div className="flex items-center gap-[6px]">
            <IconButton
              tone="photo"
              label={saved ? 'Koleksiyondan çıkar' : 'Koleksiyona kaydet'}
              aria-pressed={saved}
              onClick={() => toast.show(toggle(article.id) ? 'Koleksiyona eklendi' : 'Koleksiyondan çıkarıldı')}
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
            <IconButton tone="photo" label="Paylaş" onClick={share}>
              <ShareIcon size={26} strokeWidth={1.6} />
            </IconButton>
          </div>
        </div>
      </div>

      {/* — İçerik yüzeyi: fotoğrafın üzerine hafifçe biner — */}
      <div className="relative -mt-[26px] rounded-t-[26px] bg-canvas px-[24px] pt-[24px] md:mx-auto md:-mt-16 md:max-w-[760px] md:rounded-[28px] md:px-14 md:pt-12 md:shadow-card">
        <CategoryChip category={article.category} />
        <h1 className="mt-[16px] text-[30px] leading-[1.24] font-[600] tracking-[-0.014em] md:text-[40px] md:leading-[1.15]">
          {article.title}
        </h1>
        <p className="mt-[14px] text-[16px] leading-[1.62] text-ink-soft md:text-[18px]">{article.summary}</p>

        <div className="mt-[18px] flex items-center gap-[10px] text-[13.5px] text-ink">
          <span className="inline-flex h-[34px] w-[34px] items-center justify-center rounded-full bg-sand text-ink-soft">
            <UserIcon size={19} strokeWidth={1.6} />
          </span>
          <span className="font-medium">{article.author}</span>
          <span aria-hidden="true" className="mx-[4px] h-[14px] w-px bg-line-strong/50" />
          <ClockIcon size={18} strokeWidth={1.5} className="text-ink-soft" />
          <span>{article.readingMinutes} dk okuma</span>
        </div>

        {article.highlights.map((h) => (
          <aside
            key={h.title}
            aria-label={h.title}
            className="mt-[30px] -mx-[6px] rounded-[17px] bg-highlight px-[25px] pt-[20px] pb-[22px] md:mx-0 md:px-8"
          >
            <p className="flex items-center gap-[10px]">
              <BoltIcon size={22} className="text-bronze" />
              <span className="ufuk-serif text-[20px] font-[600] tracking-[-0.01em] text-ink">{h.title}</span>
            </p>
            <p className="mt-[10px] text-[16px] leading-[1.6] text-ink-body">{h.text}</p>
          </aside>
        ))}

        <ArticleBody blocks={article.content} />

        {article.optionalQuiz && (
          <section aria-labelledby="test-baslik" className="mt-10 rounded-[20px] border border-line bg-surface px-6 py-6 shadow-card">
            <p className="font-sans text-[12.5px] font-semibold tracking-[0.08em] text-bronze-text uppercase">Kısa Test</p>
            <h2 id="test-baslik" className="mt-2 text-[22px] leading-tight font-[600]">
              Bu konuyu ne kadar pekiştirdin?
            </h2>
            <p className="mt-2 text-[15px] leading-relaxed text-ink-soft">
              {article.optionalQuiz.questions.length} soruluk kısa testle okuduklarını hatırlamaya çalış. Cevaplar sonunda açıklamalarıyla gösterilir.
            </p>
            <Link
              to={`/test/${article.optionalQuiz.id}`}
              className="ufuk-button-primary ufuk-pressable mt-5 inline-flex h-[50px] items-center gap-3 rounded-full px-7 ufuk-serif text-[18px] font-[500]"
            >
              Teste başla <ArrowRightIcon size={20} strokeWidth={1.7} />
            </Link>
          </section>
        )}

        <section aria-labelledby="kaynaklar-baslik" className="mt-10 border-t border-line pt-7">
          <h2 id="kaynaklar-baslik" className="text-[20px] font-[600]">
            Kaynaklar
          </h2>
          <ol className="mt-4 space-y-3 text-[14px] leading-[1.6] text-ink-soft">
            {article.sources.map((s, i) => (
              <li key={s.label} className="flex gap-3">
                <span className="ufuk-serif min-w-[1.2em] text-bronze-text">{i + 1}.</span>
                <span>
                  {s.url ? (
                    <a href={s.url} target="_blank" rel="noreferrer noopener" className="underline decoration-line-strong/60 underline-offset-[3px] hover:text-ink">
                      {s.label}
                    </a>
                  ) : (
                    s.label
                  )}
                </span>
              </li>
            ))}
          </ol>
          {credit && (
            <p className="mt-6 text-[12.5px] leading-relaxed text-ink-muted">
              Kapak görseli: {credit.author} · {credit.license} ·{' '}
              <a href={credit.sourceUrl} target="_blank" rel="noreferrer noopener" className="underline underline-offset-2 hover:text-ink">
                {credit.source}
              </a>
            </p>
          )}
          <p className="mt-2 text-[12.5px] leading-relaxed text-ink-muted">
            Bu metin Ufuk Phase 01 prototip içeriğidir; yayın öncesinde editoryal doğrulamadan geçecektir.
          </p>
        </section>
      </div>
    </article>
  )
}
