import { NavLink } from 'react-router'
import { BookmarkIcon, HomeIcon, UserIcon } from './icons'
import type { ReactNode } from 'react'

interface Item {
  to: string
  label: string
  icon: (active: boolean) => ReactNode
  end?: boolean
}

export const NAV_ITEMS: Item[] = [
  { to: '/', label: 'Keşfet', end: true, icon: (a) => <HomeIcon filled={a} size={25} strokeWidth={1.6} /> },
  { to: '/koleksiyon', label: 'Koleksiyon', icon: (a) => <BookmarkIcon filled={a} size={25} strokeWidth={1.6} /> },
  { to: '/profil', label: 'Profil', icon: () => <UserIcon size={25} strokeWidth={1.6} /> },
]

/** Referanstaki üç sekmeli alt navigasyon. Yeni sekme eklemeyin. */
export function BottomNav() {
  return (
    <nav
      aria-label="Ana gezinme"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-line-soft bg-nav/95 shadow-nav backdrop-blur-md lg:hidden"
      style={{ paddingBottom: 'var(--ufuk-safe-bottom)' }}
    >
      <ul className="mx-auto flex h-[var(--ufuk-nav-height)] max-w-[560px] items-stretch justify-between px-[18px]">
        {NAV_ITEMS.map((item) => (
          <li key={item.to} className="flex w-[96px] justify-center">
            <NavLink
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `ufuk-pressable flex w-full flex-col items-center justify-center gap-[3px] rounded-md pt-[4px] text-[12px] tracking-[-0.005em] ${
                  isActive ? 'font-semibold text-bronze-text' : 'font-normal text-ink-soft hover:text-ink'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span className={isActive ? 'text-bronze' : ''}>{item.icon(isActive)}</span>
                  <span>{item.label}</span>
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}

/** ≥1024 px: aynı üç hedefe sahip sol kenar çubuğu (yeni sekme değil, yerleşim). */
export function SideNav() {
  return (
    <nav aria-label="Ana gezinme" className="hidden lg:block">
      <ul className="flex flex-col gap-1">
        {NAV_ITEMS.map((item) => (
          <li key={item.to}>
            <NavLink
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `ufuk-pressable flex h-12 items-center gap-3 rounded-sm px-4 text-[15px] ${
                  isActive ? 'bg-sand font-semibold text-bronze-text' : 'text-ink-soft hover:bg-sand/60 hover:text-ink'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span className={isActive ? 'text-bronze' : ''}>{item.icon(isActive)}</span>
                  <span>{item.label}</span>
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
