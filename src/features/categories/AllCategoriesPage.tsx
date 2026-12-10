import { Link } from 'react-router'
import { categories, entriesByCategory, getImage } from '../../content/catalog'
import { BackButton } from '../../components/BackButton'
import { CategoryIcon } from '../../components/icons'
import { Photo } from '../../components/Photo'

/** Tüm kategoriler: iki sütunlu sade kartlar ve gerçek makale sayıları. */
export function AllCategoriesPage() {
  return (
    <div className="pb-8">
      <div className="flex items-center pt-[10px] pl-[10px] md:pl-0">
        <BackButton fallback="/" />
      </div>
      <header className="mt-[6px] px-[22px] md:px-0">
        <h1 className="text-[32px] leading-[1.1] font-[600] tracking-[-0.015em]">Tüm Kategoriler</h1>
        <p className="mt-2 text-[15.5px] leading-relaxed text-ink-soft">{categories.length} alanda kısa, kaynaklı okumalar.</p>
      </header>
      <ul className="mt-6 grid grid-cols-2 gap-[12px] px-[var(--ufuk-gutter-card)] md:grid-cols-3 md:px-0 lg:grid-cols-4 lg:gap-4">
        {categories.map((c) => {
          const count = entriesByCategory(c.id).length
          return (
            <li key={c.id}>
              <Link
                to={`/kategori/${c.id}`}
                className="ufuk-raised ufuk-pressable group flex h-full flex-col overflow-hidden rounded-[16px] border border-line-soft shadow-card hover:border-line"
              >
                <div className="h-[84px] overflow-hidden bg-sand md:h-[104px]">
                  <Photo image={getImage(c.coverImage, 'thumb')} decorative className="transition-transform duration-700 group-hover:scale-[1.03]" />
                </div>
                <div className="flex flex-1 flex-col gap-2 px-[16px] pt-[12px] pb-[14px]">
                  <CategoryIcon name={c.icon} size={26} strokeWidth={1.4} className="text-bronze" />
                  <span className="ufuk-serif text-[18px] leading-tight font-[600] text-ink">{c.name}</span>
                  <span className="text-[12.5px] text-ink-muted">{count} makale</span>
                </div>
              </Link>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
