import { useLiveQuery } from 'dexie-react-hooks'
import { Link } from 'react-router'
import { clearLearningHistory, questionsToReview } from '../../data/actions'
import { db } from '../../data/db'
import { useAttempts } from '../../data/hooks'
import { PageHeader, btn } from '../../components/PageHeader'
import { Sheet, useSheet } from '../../components/Sheet'
import { useToast } from '../../components/Toast'
import { ArrowRightIcon, RefreshIcon, SparkIcon } from '../../components/icons'
import { formatDateTime } from '../articles/ArticleSheets'
import { getCategory, isCategoryId } from '../../content/catalog'
import { attemptLink } from '../quiz/links'

export function LearningHistoryPage() {
  const attempts = useAttempts()
  const review = useLiveQuery(() => questionsToReview(), [], undefined)
  const answered = useLiveQuery(() => db.quizAnswers.count(), [], 0)
  const confirm = useSheet('ogrenme-gecmisi-temizle')
  const toast = useToast()
  const done = (attempts ?? []).filter((a) => a.status === 'completed')
  const open = (attempts ?? []).filter((a) => a.status === 'in-progress')

  return (
    <div className="pb-10">
      <PageHeader title="Öğrenme Geçmişim" description="Testlerin ve cevapların yalnızca bu cihazda saklanır." fallback="/profil" />

      <section aria-labelledby="testler" className="mx-[17px] mt-6 md:mx-0">
        <h2 id="testler" className="text-[19px] font-[600]">
          Test başlat
        </h2>
        <ul className="mt-3 grid gap-[10px] sm:grid-cols-3">
          <ModeLink to="/test/gunun-testi" title="Günün testi" hint="Her gün yeni 5 soru" />
          <ModeLink to="/test/karisik" title="Karışık test" hint="Tüm alanlardan 10 soru" />
          <ModeLink
            to="/test/tekrar"
            title="Tekrar testi"
            hint={review === undefined ? ' ' : review.length > 0 ? `${review.length} soru tekrar bekliyor` : 'Bekleyen soru yok'}
            icon={<RefreshIcon size={18} />}
          />
        </ul>
      </section>

      {open.length > 0 && (
        <section aria-labelledby="yarim" className="mx-[17px] mt-8 md:mx-0">
          <h2 id="yarim" className="text-[19px] font-[600]">
            Yarım kalan testler
          </h2>
          <ul className="mt-3 space-y-2">
            {open.map((a) => (
              <li key={a.id}>
                <Link to={attemptLink(a)} className="ufuk-pressable flex items-center justify-between rounded-[15px] border border-line-soft bg-surface px-4 py-3 shadow-card">
                  <span>
                    <span className="block text-[15.5px] font-medium text-ink">{a.title}</span>
                    <span className="text-[13px] text-ink-muted">
                      Soru {a.currentIndex + 1} / {a.questionIds.length} · {formatDateTime(a.updatedAt)}
                    </span>
                  </span>
                  <span className="text-[14px] font-medium text-bronze-text">Devam et</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="tamamlanan" className="mx-[17px] mt-8 md:mx-0">
        <h2 id="tamamlanan" className="text-[19px] font-[600]">
          Tamamlanan testler
        </h2>
        <p className="text-[13px] text-ink-muted">{answered} cevap kaydı</p>
        {attempts === undefined ? null : done.length === 0 ? (
          <p className="mt-3 text-[15px] text-ink-soft">Henüz tamamlanmış bir testin yok.</p>
        ) : (
          <ul className="mt-3 divide-y divide-line-soft overflow-hidden rounded-[17px] border border-line-soft bg-surface shadow-card">
            {done.map((a) => (
              <li key={a.id} className="flex items-center justify-between gap-3 px-4 py-3">
                <span className="min-w-0">
                  <span className="block truncate text-[15.5px] font-medium text-ink">{a.title}</span>
                  <span className="text-[13px] text-ink-muted">
                    {a.mode === 'kategori' && isCategoryId(a.scope) ? `${getCategory(a.scope).name} · ` : ''}
                    {formatDateTime(a.finishedAt ?? a.updatedAt)}
                  </span>
                </span>
                <span className="ufuk-serif shrink-0 text-[17px] font-[600] text-ink">
                  {a.correctCount ?? 0}/{a.questionIds.length}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {attempts && attempts.length > 0 && (
        <div className="mt-8 flex justify-center">
          <button type="button" onClick={confirm.show} className={btn.ghost}>
            Öğrenme geçmişini temizle
          </button>
        </div>
      )}
      <Sheet open={confirm.open} onClose={confirm.close} title="Öğrenme geçmişi silinsin mi?" description="Tüm test denemeleri ve cevaplar kalıcı olarak silinecek. Tekrar listesi de sıfırlanır.">
        <div className="flex gap-2">
          <button type="button" onClick={confirm.close} className={`${btn.secondary} flex-1`}>
            Vazgeç
          </button>
          <button
            type="button"
            onClick={async () => {
              await clearLearningHistory()
              confirm.close()
              toast.show('Öğrenme geçmişi temizlendi')
            }}
            className={`${btn.danger} flex-1`}
          >
            Temizle
          </button>
        </div>
      </Sheet>
    </div>
  )
}

function ModeLink({ to, title, hint, icon }: { to: string; title: string; hint: string; icon?: React.ReactNode }) {
  return (
    <li>
      <Link to={to} className="ufuk-pressable flex h-full items-center justify-between gap-3 rounded-[15px] bg-highlight px-4 py-3">
        <span>
          <span className="flex items-center gap-2 text-[15.5px] font-[600] text-ink">
            <span className="text-bronze">{icon ?? <SparkIcon size={18} />}</span>
            {title}
          </span>
          <span className="text-[13px] text-ink-soft">{hint}</span>
        </span>
        <ArrowRightIcon size={18} className="shrink-0 text-bronze" />
      </Link>
    </li>
  )
}
