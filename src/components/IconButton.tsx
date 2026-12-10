import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react'

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string
  children: ReactNode
  /** 'plain': şeffaf · 'soft': krem daire (profil) · 'photo': fotoğraf üstü */
  tone?: 'plain' | 'soft' | 'photo'
}

/** En az 44×44 dokunma hedefi olan ikon düğmesi. */
export const IconButton = forwardRef<HTMLButtonElement, Props>(function IconButton(
  { label, children, tone = 'plain', className = '', type = 'button', ...rest },
  ref,
) {
  const toneClass =
    tone === 'soft'
      ? 'bg-sand text-ink hover:bg-selected'
      : tone === 'photo'
        ? 'text-on-photo hover:bg-white/10 [filter:drop-shadow(0_1px_2px_rgb(0_0_0/0.45))]'
        : 'text-ink hover:bg-sand/70'
  return (
    <button
      ref={ref}
      type={type}
      aria-label={label}
      title={label}
      className={`ufuk-pressable relative inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${toneClass} ${className}`}
      {...rest}
    >
      {children}
    </button>
  )
})
