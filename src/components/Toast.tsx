import { AnimatePresence, motion } from 'motion/react'
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'

interface ToastData {
  id: number
  message: string
  actionLabel?: string
  onAction?: () => void
}

interface ToastApi {
  show: (message: string, action?: { label: string; onAction: () => void }) => void
}

const ToastContext = createContext<ToastApi | null>(null)

export function useToast(): ToastApi {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast, ToastProvider içinde kullanılmalıdır')
  return ctx
}

/** Sade, ekran okuyuculara duyurulan bildirim satırı (ör. “Geri al”). */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<ToastData | null>(null)
  const timer = useRef<number | undefined>(undefined)

  const show = useCallback<ToastApi['show']>((message, action) => {
    window.clearTimeout(timer.current)
    setToast({ id: Date.now(), message, actionLabel: action?.label, onAction: action?.onAction })
  }, [])

  useEffect(() => {
    if (!toast) return
    timer.current = window.setTimeout(() => setToast(null), 4200)
    return () => window.clearTimeout(timer.current)
  }, [toast])

  return (
    <ToastContext.Provider value={{ show }}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 z-50 flex justify-center px-4"
        style={{ bottom: 'calc(var(--ufuk-nav-height) + var(--ufuk-safe-bottom) + 14px)' }}
      >
        <AnimatePresence>
          {toast && (
            <motion.div
              key={toast.id}
              role="status"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
              transition={{ duration: 0.2 }}
              className="pointer-events-auto flex min-h-11 items-center gap-4 rounded-full bg-ink px-5 py-2 text-[14px] text-canvas shadow-photo"
            >
              <span>{toast.message}</span>
              {toast.actionLabel && (
                <button
                  type="button"
                  className="ufuk-pressable -my-1 rounded-full px-2 py-1 font-semibold text-cream underline-offset-4 hover:underline"
                  onClick={() => {
                    toast.onAction?.()
                    setToast(null)
                  }}
                >
                  {toast.actionLabel}
                </button>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  )
}
