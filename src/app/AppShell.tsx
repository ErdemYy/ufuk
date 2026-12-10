import { motion } from 'motion/react'
import { Suspense, useEffect } from 'react'
import { Link, useLocation, useNavigate, useOutlet } from 'react-router'
import { getMeta, onDataEvent } from '../data/db'
import { useToast } from '../components/Toast'
import { BottomNav, SideNav } from '../components/BottomNav'
import { BrandSymbol, Wordmark } from '../components/Wordmark'

/** Navigasyonun gizlendiği tam ekran rotalar (referans: makale ve quiz ekranları) */
function isImmersive(pathname: string) {
  return pathname.startsWith('/makale/') || pathname.startsWith('/test/')
}

export function AppShell() {
  const location = useLocation()
  const outlet = useOutlet()
  const immersive = isImmersive(location.pathname)
  const navigate = useNavigate()
  const toast = useToast()

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }, [location.pathname])

  // İlk açılışta isteğe bağlı karşılama (yalnızca ana sayfadan, bir kez)
  useEffect(() => {
    if (location.pathname !== '/') return
    void getMeta<string | null>('onboarding', null).then((v) => {
      if (!v) navigate('/hosgeldin', { replace: true })
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Başka sekmede geri yükleme veya silme yapıldığında bilgilendir
  useEffect(
    () =>
      onDataEvent((e) => {
        if (e.type === 'replaced') toast.show('Veriler başka bir sekmede geri yüklendi')
        if (e.type === 'cleared') toast.show('Veriler başka bir sekmede silindi')
      }),
    [toast],
  )

  // Yalnızca giriş animasyonu: çıkış animasyonu rota bağlamı değiştiği için
  // eski sayfayı yeni verilerle yeniden çizebilir; bu yüzden kullanılmaz.
  const page = (
    <motion.div
      key={location.pathname}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: [0.22, 0.61, 0.36, 1] }}
    >
      <Suspense fallback={<div className="min-h-[60dvh]" aria-busy="true" />}>{outlet}</Suspense>
    </motion.div>
  )

  if (immersive) {
    return (
      <>
        <a href="#icerik" className="sr-only focus:not-sr-only">
          İçeriğe geç
        </a>
        <main id="icerik">{page}</main>
      </>
    )
  }

  return (
    <div className="lg:mx-auto lg:grid lg:max-w-[1280px] lg:grid-cols-[248px_1fr] lg:gap-10 lg:px-8">
      <a
        href="#icerik"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-canvas"
      >
        İçeriğe geç
      </a>
      <aside className="hidden lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col lg:py-8">
        <Link to="/" aria-label="Ufuk ana sayfa" className="mb-10 flex flex-col items-start gap-1 px-4">
          <BrandSymbol className="h-[30px] w-auto" />
          <Wordmark className="text-[44px]" />
          <span className="ufuk-serif mt-1 text-[15px] text-ink-soft italic">Öğren, keşfet, derinleş.</span>
        </Link>
        <SideNav />
      </aside>
      <main
        id="icerik"
        className="mx-auto w-full max-w-[1000px] md:max-w-[720px] md:px-8 lg:max-w-[1000px] lg:px-0 lg:py-8"
        style={{ paddingTop: 'var(--ufuk-safe-top)', paddingBottom: 'calc(var(--ufuk-nav-height) + var(--ufuk-safe-bottom) + 8px)' }}
      >
        {page}
      </main>
      <BottomNav />
    </div>
  )
}
