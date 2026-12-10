import { AnimatePresence, motion } from 'motion/react'
import { useCallback, useEffect, useId, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useLocation, useNavigate } from 'react-router'
import { CloseIcon } from './icons'

/**
 * Alt sayfa durumu yönlendirici geçmişinde tutulur: açmak yeni bir geçmiş
 * kaydı ekler; Android sistem geri hareketi, tarayıcı geri düğmesi veya
 * kapat düğmesi aynı kaydı geri alır.
 */
export function useSheet(name: string) {
  const location = useLocation()
  const navigate = useNavigate()
  const state = location.state as { sheet?: string } | null
  const open = state?.sheet === name
  const show = useCallback(() => {
    navigate(`${location.pathname}${location.search}`, { state: { ...(state ?? {}), sheet: name } })
  }, [location.pathname, location.search, name, navigate, state])
  const close = useCallback(() => {
    if (open) navigate(-1)
  }, [navigate, open])
  return { open, show, close }
}

/** Geri hareketi olmadan alt sayfayı kapatıp başka bir alt sayfa açmak için */
export function useSwapSheet() {
  const location = useLocation()
  const navigate = useNavigate()
  return (name: string) => navigate(`${location.pathname}${location.search}`, { replace: true, state: { sheet: name } })
}

interface SheetProps {
  open: boolean
  onClose: () => void
  title: string
  description?: string
  children: ReactNode
  /** Kapatmayı geçici olarak engelle (ör. geri yükleme sürerken) */
  busy?: boolean
}

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'

export function Sheet({ open, onClose, title, description, children, busy = false }: SheetProps) {
  const titleId = useId()
  const descId = useId()
  const panelRef = useRef<HTMLDivElement>(null)
  const returnFocus = useRef<HTMLElement | null>(null)

  useEffect(() => {
    if (!open) return
    returnFocus.current = document.activeElement as HTMLElement | null
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const t = window.setTimeout(() => {
      const first = panelRef.current?.querySelector<HTMLElement>('[data-autofocus]') ?? panelRef.current?.querySelector<HTMLElement>(FOCUSABLE)
      ;(first ?? panelRef.current)?.focus()
    }, 40)
    return () => {
      window.clearTimeout(t)
      document.body.style.overflow = prevOverflow
      returnFocus.current?.focus?.()
    }
  }, [open])

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape' && !busy) {
      e.stopPropagation()
      onClose()
      return
    }
    if (e.key !== 'Tab' || !panelRef.current) return
    const items = [...panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => el.offsetParent !== null)
    if (items.length === 0) return
    const first = items[0]!
    const last = items[items.length - 1]!
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault()
      last.focus()
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault()
      first.focus()
    }
  }

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center lg:items-center" onKeyDown={onKeyDown}>
          <motion.button
            type="button"
            aria-label="Kapat"
            tabIndex={-1}
            disabled={busy}
            onClick={onClose}
            className="absolute inset-0 cursor-default bg-[rgb(46_36_30/0.32)]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          />
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            aria-describedby={description ? descId : undefined}
            tabIndex={-1}
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 30, opacity: 0 }}
            transition={{ duration: 0.26, ease: [0.22, 0.61, 0.36, 1] }}
            className="relative max-h-[88dvh] w-full overflow-y-auto rounded-t-[24px] bg-canvas px-[22px] pt-[10px] shadow-[0_-12px_40px_-16px_rgb(46_36_30/0.35)] outline-none lg:max-w-[520px] lg:rounded-[24px] lg:pt-5"
            style={{ paddingBottom: 'calc(22px + var(--ufuk-safe-bottom))' }}
          >
            <div aria-hidden="true" className="mx-auto mb-3 h-[5px] w-10 rounded-full bg-line lg:hidden" />
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 id={titleId} className="text-[22px] leading-tight font-[600] text-ink">
                  {title}
                </h2>
                {description ? (
                  <p id={descId} className="mt-1 text-[14px] leading-snug text-ink-soft">
                    {description}
                  </p>
                ) : null}
              </div>
              <button
                type="button"
                onClick={onClose}
                disabled={busy}
                aria-label="Kapat"
                className="ufuk-pressable -mr-2 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-ink-soft hover:bg-sand disabled:opacity-40"
              >
                <CloseIcon size={20} />
              </button>
            </div>
            <div className="mt-4">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  )
}

/** Alt sayfa içindeki sade satır düğmesi */
export function SheetAction({
  icon,
  label,
  hint,
  onClick,
  pressed,
  danger = false,
}: {
  icon: ReactNode
  label: string
  hint?: string
  onClick: () => void
  pressed?: boolean
  danger?: boolean
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={pressed}
      className={`ufuk-pressable flex min-h-[56px] w-full items-center gap-4 rounded-[14px] px-3 text-left hover:bg-sand ${danger ? 'text-[#9b3b2a]' : 'text-ink'}`}
    >
      <span className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${danger ? 'bg-[#f6e1da]' : 'bg-sand text-bronze'}`}>
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[15.5px] font-medium">{label}</span>
        {hint ? <span className="block text-[13px] text-ink-soft">{hint}</span> : null}
      </span>
    </button>
  )
}
