import { Link } from 'react-router'
import { useSavedArticles } from '../../hooks/useSavedArticles'
import { useToast } from '../../components/Toast'
import { BookmarkIcon, ChevronRightIcon, HistoryIcon, SettingsIcon, SparkIcon, UserIcon } from '../../components/icons'
import type { ReactNode } from 'react'

/**
 * Profil — referansta ayrıntılı yer almadığından mevcut tasarım dilinden
 * türetilmiş sade prototip. İstatistik veya üyelik yoktur (Phase 01).
 */
export function ProfilePage() {
  const { entries } = useSavedArticles()
  const toast = useToast()
  const soon = (label: string) => () => toast.show(`${label} sonraki fazda eklenecek`)

  return (
    <div className="pb-8">
      <header className="flex flex-col items-center px-[22px] pt-[34px] text-center md:px-0 lg:pt-6">
        <span className="inline-flex h-[92px] w-[92px] items-center justify-center rounded-full border border-line bg-sand text-bronze">
          <UserIcon size={44} strokeWidth={1.3} />
        </span>
        <h1 className="mt-4 text-[30px] leading-none font-[500] tracking-[-0.015em]">Profil</h1>
        <p className="mt-2 max-w-[300px] text-[14.5px] leading-relaxed text-ink-soft">
          Okumaların ve öğrenme geçmişin bu cihazda saklanır. Üyelik sonraki fazlarda gelecek.
        </p>
      </header>

      <nav aria-label="Profil bağlantıları" className="mx-[17px] mt-8 overflow-hidden rounded-[17px] border border-line-soft bg-surface shadow-card md:mx-auto md:max-w-[560px]">
        <ul className="divide-y divide-line-soft">
          <Row icon={<HistoryIcon size={22} />} title="Okuma geçmişi" hint="Son açtığın makaleler" onClick={soon('Okuma geçmişi')} />
          <Row
            icon={<BookmarkIcon size={22} />}
            title="Kaydedilen içerikler"
            hint={`${entries.length} içerik`}
            to="/koleksiyon"
          />
          <Row icon={<SparkIcon size={22} />} title="Öğrenme geçmişi" hint="Çözdüğün kısa testler" onClick={soon('Öğrenme geçmişi')} />
          <Row icon={<SettingsIcon size={22} />} title="Ayarlar" hint="Görünüm ve okuma tercihleri" onClick={soon('Ayarlar')} />
        </ul>
      </nav>
    </div>
  )
}

function Row({ icon, title, hint, to, onClick }: { icon: ReactNode; title: string; hint: string; to?: string; onClick?: () => void }) {
  const body = (
    <>
      <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sand text-bronze">{icon}</span>
      <span className="flex min-w-0 flex-1 flex-col text-left">
        <span className="ufuk-serif text-[17.5px] leading-tight font-[600] text-ink">{title}</span>
        <span className="mt-[2px] text-[13px] text-ink-muted">{hint}</span>
      </span>
      <ChevronRightIcon size={19} className="text-ink-muted" />
    </>
  )
  const cls = 'ufuk-pressable flex min-h-[68px] w-full items-center gap-4 px-4 py-3 hover:bg-sand/40'
  return (
    <li>
      {to ? (
        <Link to={to} className={cls}>
          {body}
        </Link>
      ) : (
        <button type="button" onClick={onClick} className={cls}>
          {body}
        </button>
      )}
    </li>
  )
}
