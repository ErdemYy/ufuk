import { useLiveQuery } from 'dexie-react-hooks'
import { useCallback, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import { dailyDiscovery, getImage, localDateKey } from '../../content/catalog'
import { db, getMeta, setMeta } from '../../data/db'
import { usePreferences } from '../../data/hooks'
import { applyUpdate, usePwa } from '../../app/pwa'
import { attemptLink } from '../quiz/links'
import { IconButton } from '../../components/IconButton'
import { Popover } from '../../components/Popover'
import { Photo } from '../../components/Photo'
import { BellIcon, DownloadIcon, ListIcon, RefreshIcon, SparkIcon } from '../../components/icons'

const DAY = 86_400_000

/**
 * Yalnızca gerçek, yerel durumlardan üretilen bildirimler. Sayaç yoktur;
 * okunmamış bir bildirim varsa zilde küçük bir nokta görünür.
 * Hiçbir bildirim cihazına (push) gönderilmez.
 */
export function NotificationCenter() {
  const [open, setOpen] = useState(false)
  const bellRef = useRef<HTMLButtonElement>(null)
  const close = useCallback(() => setOpen(false), [])
  const prefs = usePreferences()
  const { needRefresh } = usePwa()
  const today = localDateKey()
  const daily = dailyDiscovery()

  const state = useLiveQuery(
    async () => {
      const [dailySeen, lastBackup, attempts, queue, personalRows] = await Promise.all([
        getMeta<string | null>('daily-seen', null),
        getMeta<string | null>('last-backup', null),
        db.quizAttempts.where('status').equals('in-progress').toArray(),
        db.readingQueue.count(),
        Promise.all([db.bookmarks.count(), db.notes.count(), db.readingProgress.count(), db.collections.count()]).then((c) => c.reduce((a, b) => a + b, 0)),
      ])
      return { dailySeen, lastBackup, attempt: attempts.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0], queue, personalRows }
    },
    [],
    undefined,
  )

  const backupDue =
    state !== undefined &&
    prefs.backupReminderDays > 0 &&
    state.personalRows > 0 &&
    (!state.lastBackup || Date.now() - Date.parse(state.lastBackup) > prefs.backupReminderDays * DAY)
  const unseen = state !== undefined && (state.dailySeen !== today || backupDue || needRefresh)

  return (
    <div className="relative">
      <IconButton
        ref={bellRef}
        label={unseen ? 'Bildirimler (yeni)' : 'Bildirimler'}
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={() => {
          setOpen((o) => !o)
          if (state && state.dailySeen !== today) void setMeta('daily-seen', today)
        }}
      >
        <BellIcon size={25} strokeWidth={1.6} />
        {unseen && <span aria-hidden="true" className="absolute top-[9px] right-[10px] h-[8px] w-[8px] rounded-full border-2 border-canvas bg-accent" />}
      </IconButton>
      <Popover open={open} onClose={close} triggerRef={bellRef} label="Bildirimler" className="w-[min(340px,calc(100vw-24px))]">
        <div className="px-2 py-2">
          <p className="ufuk-serif px-2 text-[17px] font-[600] text-ink">Bildirimler</p>
          <ul className="mt-2 space-y-1">
            <li>
              <Link to={`/makale/${daily.slug}`} onClick={close} className="ufuk-pressable flex items-center gap-3 rounded-[12px] p-2 hover:bg-sand/70">
                <span className="h-12 w-12 shrink-0 overflow-hidden rounded-[10px] bg-sand">
                  <Photo image={getImage(daily.cover, 'thumb')} decorative />
                </span>
                <span className="min-w-0">
                  <span className="block text-[12px] font-semibold tracking-[0.04em] text-bronze-text uppercase">Günün keşfi</span>
                  <span className="block truncate text-[14.5px] text-ink">{daily.title}</span>
                </span>
              </Link>
            </li>
            <Item to="/test/gunun-testi" icon={<SparkIcon size={19} />} title="Günün testi" text="Bugün için 5 kısa soru" onClick={close} />
            {state?.attempt && (
              <Item
                to={attemptLink(state.attempt)}
                icon={<SparkIcon size={19} />}
                title="Yarım kalan test"
                text={`${state.attempt.title} · Soru ${state.attempt.currentIndex + 1} / ${state.attempt.questionIds.length}`}
                onClick={close}
              />
            )}
            {state && state.queue > 0 && (
              <Item to="/koleksiyon?bolum=okuma-listesi" icon={<ListIcon size={19} />} title="Okuma listen" text={`${state.queue} makale seni bekliyor`} onClick={close} />
            )}
            {backupDue && (
              <Item
                to="/profil/veriler"
                icon={<DownloadIcon size={19} />}
                title="Yedek hatırlatması"
                text={state?.lastBackup ? 'Son yedeğinin üzerinden epey zaman geçti.' : 'Verilerinin henüz bir yedeği yok.'}
                onClick={close}
              />
            )}
            {needRefresh && (
              <li>
                <button type="button" onClick={() => void applyUpdate()} className="ufuk-pressable flex w-full items-center gap-3 rounded-[12px] p-2 text-left hover:bg-sand/70">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sand text-bronze">
                    <RefreshIcon size={19} />
                  </span>
                  <span>
                    <span className="block text-[14.5px] font-medium text-ink">Yeni sürüm hazır</span>
                    <span className="block text-[13px] text-ink-soft">Güncellemek için dokun. Verilerin korunur.</span>
                  </span>
                </button>
              </li>
            )}
          </ul>
        </div>
      </Popover>
    </div>
  )
}

function Item({ to, icon, title, text, onClick }: { to: string; icon: ReactNode; title: string; text: string; onClick: () => void }) {
  return (
    <li>
      <Link to={to} onClick={onClick} className="ufuk-pressable flex items-center gap-3 rounded-[12px] p-2 hover:bg-sand/70">
        <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sand text-bronze">{icon}</span>
        <span className="min-w-0">
          <span className="block text-[14.5px] font-medium text-ink">{title}</span>
          <span className="block truncate text-[13px] text-ink-soft">{text}</span>
        </span>
      </Link>
    </li>
  )
}
