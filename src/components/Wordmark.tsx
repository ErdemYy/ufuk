import symbolUrl from '../assets/brand/ufuk-symbol.svg'

/**
 * Ekrandaki marka yazısı gerçek metindir (erişilebilir, keskin);
 * Source Serif 4 ile referanstaki serif "Ufuk" karakterini taşır.
 */
export function Wordmark({ as: Tag = 'span', className = '' }: { as?: 'span' | 'h1' | 'p'; className?: string }) {
  return (
    <Tag className={`ufuk-serif font-[500] leading-none tracking-[-0.012em] text-ink ${className}`} style={{ fontVariationSettings: '"opsz" 48' }}>
      Ufuk
    </Tag>
  )
}

export function BrandSymbol({ className = '' }: { className?: string }) {
  return <img src={symbolUrl} alt="" aria-hidden="true" className={className} />
}
