import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../../data/db'
import { usePreferences, useProfile } from '../../data/hooks'
import { recommend } from '../../content/recommend'
import { getCategory } from '../../content/catalog'
import { Avatar } from '../../components/Avatar'
import { ArticleListCard } from '../../components/ArticleListCard'
import {
  BookOpenIcon,
  ChevronRightIcon,
  DownloadIcon,
  EditIcon,
  HeartIcon,
  HistoryIcon,
  InfoIcon,
  NoteIcon,
  SettingsIcon,
  SparkIcon,
} from '../../components/icons'

/** Gerçek, yerel sayılar. Hiçbir sayı tahmin veya örnek değildir. */
function useCounts() {
  return useLiveQuery(
    async () => {
      const [progress, bookmarks, notes, attempts] = await Promise.all([
        db.readingProgress.toArray(),
        db.bookmarks.count(),
        db.notes.count(),
        db.quizAttempts.where('startedAt').above('').filter((a) => a.status === 'completed').count(),
      ])
      return {
        completed: progress.filter((p) => p.status === 'completed').length,
        reading: progress.filter((p) => p.status === 'reading').length,
        progress,
        bookmarks,
        notes,
        quizzes: attempts,
      }
    },
    [],
    undefined,
  )
}

export function ProfilePage() {
  const profile = useProfile()
  const prefs = usePreferences()
  const counts = useCounts()
  const bookmarkIds = useLiveQuery(async () => new Set(await db.bookmarks.toCollection().primaryKeys()), [], new Set<string>())

  const recs =
    counts && prefs.personalize
      ? recommend(
          {
            interests: profile?.interests ?? [],
            readIds: new Set(counts.progress.map((p) => p.articleId)),
            completedIds: new Set(counts.progress.filter((p) => p.status === 'completed').map((p) => p.articleId)),
            likedIds: new Set([...counts.progress.map((p) => p.articleId), ...bookmarkIds]),
          },
          3,
        )
      : []

  const name = profile?.name?.trim()
  return (
    <div className="pb-8">
      <header className="flex flex-col items-center px-[22px] pt-[30px] text-center md:px-0 lg:pt-6">
        <Avatar name={name} mediaId={profile?.avatarMediaId} />
        <h1 className="mt-4 text-[30px] leading-none font-[500] tracking-[-0.015em]">{name || 'Profil'}</h1>
        <p className="mt-2 max-w-[320px] text-[14.5px] leading-relaxed text-ink-soft">
          {profile?.bio?.trim() || 'Okumaların, notların ve testlerin yalnızca bu cihazda saklanır. Hesap gerekmez.'}
        </p>
        <Link to="/profil/duzenle" className="ufuk-pressable mt-3 inline-flex h-10 items-center gap-2 rounded-full bg-sand px-4 text-[14px] font-medium text-bronze-text">
          <EditIcon size={16} /> Profili düzenle
        </Link>
        {profile?.interests && profile.interests.length > 0 && (
          <p className="mt-3 text-[13px] text-ink-muted">İlgi alanları: {profile.interests.map((c) => getCategory(c).name).join(', ')}</p>
        )}
      </header>

      {counts && (
        <dl className="mx-[17px] mt-6 grid grid-cols-4 divide-x divide-line-soft rounded-[17px] border border-line-soft bg-surface py-3 text-center shadow-card md:mx-auto md:max-w-[560px]">
          <Stat label="Okunan" value={counts.completed} />
          <Stat label="Kaydedilen" value={counts.bookmarks} />
          <Stat label="Not" value={counts.notes} />
          <Stat label="Test" value={counts.quizzes} />
        </dl>
      )}

      <nav aria-label="Profil menüsü" className="mx-[17px] mt-5 overflow-hidden rounded-[17px] border border-line-soft bg-surface shadow-card md:mx-auto md:max-w-[560px]">
        <ul className="divide-y divide-line-soft">
          <Row icon={<HistoryIcon size={22} />} title="Okuma Geçmişim" hint={counts ? `${counts.reading} okunuyor · ${counts.completed} tamamlandı` : ' '} to="/profil/okuma" />
          <Row icon={<SparkIcon size={22} />} title="Öğrenme Geçmişim" hint="Testler ve tekrar" to="/profil/ogrenme" />
          <Row icon={<NoteIcon size={22} />} title="Notlarım" hint={counts ? `${counts.notes} not` : ' '} to="/profil/notlar" />
          <Row icon={<HeartIcon size={22} />} title="İlgi Alanlarım" hint="Önerileri kişiselleştir" to="/profil/ilgi-alanlari" />
          <Row icon={<DownloadIcon size={22} />} title="Verilerim" hint="Yedekle, geri yükle, sil" to="/profil/veriler" />
          <Row icon={<SettingsIcon size={22} />} title="Ayarlar" hint="Okuma ve tercihler" to="/ayarlar" />
          <Row icon={<InfoIcon size={22} />} title="Ufuk Hakkında" hint="Sürüm, içerik ilkeleri, kurulum" to="/hakkinda" />
        </ul>
      </nav>

      {recs.length > 0 && (
        <section aria-labelledby="oneriler" className="mx-[10px] mt-8 md:mx-auto md:max-w-[560px]">
          <h2 id="oneriler" className="flex items-center gap-2 px-[7px] text-[20px] font-[600]">
            <BookOpenIcon size={20} className="text-bronze" /> Sıradaki okumaların
          </h2>
          <p className="px-[7px] text-[13px] text-ink-muted">İlgi alanlarına ve okumalarına göre, cihazında seçildi.</p>
          <ul className="mt-3 grid gap-[11px]">
            {recs.map((a) => (
              <li key={a.id}>
                <ArticleListCard article={a} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex flex-col-reverse">
      <dt className="text-[12px] text-ink-muted">{label}</dt>
      <dd className="ufuk-serif text-[22px] font-[600] text-ink">{value}</dd>
    </div>
  )
}

export function Row({ icon, title, hint, to, onClick }: { icon: ReactNode; title: string; hint?: string; to?: string; onClick?: () => void }) {
  const body = (
    <>
      <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sand text-bronze">{icon}</span>
      <span className="flex min-w-0 flex-1 flex-col text-left">
        <span className="ufuk-serif text-[17.5px] leading-tight font-[600] text-ink">{title}</span>
        {hint ? <span className="mt-[2px] text-[13px] text-ink-muted">{hint}</span> : null}
      </span>
      <ChevronRightIcon size={19} className="text-ink-muted" />
    </>
  )
  const cls = 'ufuk-pressable flex min-h-[68px] w-full items-center gap-4 px-4 py-3 hover:bg-sand/40'
  return <li>{to ? <Link to={to} className={cls}>{body}</Link> : <button type="button" onClick={onClick} className={cls}>{body}</button>}</li>
}
