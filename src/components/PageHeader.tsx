import type { ReactNode } from 'react'
import { BackButton } from './BackButton'

/** Alt sayfalar için sade başlık: geri düğmesi, serif başlık, isteğe bağlı açıklama. */
export function PageHeader({ title, description, fallback, action }: { title: string; description?: ReactNode; fallback: string; action?: ReactNode }) {
  return (
    <>
      <div className="flex items-center justify-between pt-[10px] pr-[10px] pl-[10px] md:px-0">
        <BackButton fallback={fallback} />
        {action}
      </div>
      <header className="mt-[4px] px-[22px] md:px-0">
        <h1 className="text-[30px] leading-[1.12] font-[600] tracking-[-0.015em]">{title}</h1>
        {description ? <p className="mt-2 max-w-[560px] text-[15px] leading-relaxed text-ink-soft">{description}</p> : null}
      </header>
    </>
  )
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`mx-[17px] rounded-[17px] border border-line-soft bg-surface shadow-card md:mx-0 ${className}`}>{children}</div>
}

/** Onay gerektiren ikincil bir eylem için düğme stilleri */
export const btn = {
  primary: 'ufuk-button-primary ufuk-pressable inline-flex h-12 items-center justify-center gap-2 rounded-full px-6 text-[15.5px] font-medium disabled:opacity-50',
  secondary: 'ufuk-pressable inline-flex h-12 items-center justify-center gap-2 rounded-full bg-sand px-6 text-[15.5px] font-medium text-ink hover:bg-selected disabled:opacity-50',
  danger: 'ufuk-pressable inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#9b3b2a] px-6 text-[15.5px] font-medium text-white disabled:opacity-50',
  ghost: 'ufuk-pressable inline-flex h-11 items-center justify-center gap-2 rounded-full px-4 text-[14.5px] font-medium text-bronze-text hover:bg-sand',
} as const
