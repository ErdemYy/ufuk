import { Link } from 'react-router'

export function NotFoundPage() {
  return (
    <div className="flex min-h-[60dvh] flex-col items-center justify-center px-8 text-center">
      <p className="font-sans text-[12.5px] font-semibold tracking-[0.08em] text-bronze-text uppercase">Sayfa bulunamadı</p>
      <h1 className="mt-3 text-[28px] font-[600]">Bu ufukta bir şey yok</h1>
      <p className="mt-2 max-w-[320px] text-[15px] leading-relaxed text-ink-soft">Aradığın içerik taşınmış ya da hiç var olmamış olabilir.</p>
      <Link to="/" className="ufuk-button-primary ufuk-pressable mt-6 inline-flex h-[50px] items-center rounded-full px-7 ufuk-serif text-[18px]">
        Keşfet’e dön
      </Link>
    </div>
  )
}
