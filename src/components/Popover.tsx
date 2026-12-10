import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useId, useRef, type ReactNode, type RefObject } from 'react'

interface Props {
  open: boolean
  onClose: () => void
  /** Kapanınca odağın döneceği tetikleyici */
  triggerRef: RefObject<HTMLElement | null>
  label: string
  align?: 'left' | 'right'
  role?: 'dialog' | 'menu'
  children: ReactNode
  className?: string
}

/**
 * Hafif açılır panel: açılınca odak içeri taşınır, Escape / dışarı tıklama
 * kapatır ve odak tetikleyiciye geri döner. Tab ile panel içinde döngü yapılır.
 */
export function Popover({ open, onClose, triggerRef, label, align = 'right', role = 'dialog', children, className = '' }: Props) {
  const panelRef = useRef<HTMLDivElement>(null)
  const id = useId()

  useEffect(() => {
    if (!open) return
    const panel = panelRef.current
    const focusables = () =>
      Array.from(panel?.querySelectorAll<HTMLElement>('button, [href], input, [tabindex]:not([tabindex="-1"])') ?? []).filter(
        (el) => !el.hasAttribute('disabled'),
      )
    const first = focusables()[0]
    ;(first ?? panel)?.focus()

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onClose()
        triggerRef.current?.focus()
      } else if (e.key === 'Tab') {
        const els = focusables()
        if (els.length === 0) return
        const firstEl = els[0]!
        const lastEl = els[els.length - 1]!
        if (e.shiftKey && document.activeElement === firstEl) {
          e.preventDefault()
          lastEl.focus()
        } else if (!e.shiftKey && document.activeElement === lastEl) {
          e.preventDefault()
          firstEl.focus()
        }
      }
    }
    const onPointer = (e: PointerEvent) => {
      const t = e.target as Node
      if (panel && !panel.contains(t) && !triggerRef.current?.contains(t)) onClose()
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onPointer)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onPointer)
    }
  }, [open, onClose, triggerRef])

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          ref={panelRef}
          id={id}
          role={role}
          aria-label={label}
          tabIndex={-1}
          initial={{ opacity: 0, y: -6, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -4, scale: 0.98 }}
          transition={{ duration: 0.16, ease: [0.22, 0.61, 0.36, 1] }}
          className={`absolute top-[calc(100%+8px)] z-40 min-w-[220px] origin-top rounded-md border border-line bg-surface p-2 shadow-card outline-none ${
            align === 'right' ? 'right-0' : 'left-0'
          } ${className}`}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  )
}
