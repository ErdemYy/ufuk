import { Link } from 'react-router'
import { categories } from '../../data/categories'
import { CategoryIcon } from '../../components/icons'

/** Referanstaki iki sütunlu, dört kartlı kategori ızgarası. */
export function CategoryGrid() {
  const items = categories.filter((c) => c.featuredOnHome)
  return (
    <section aria-labelledby="kategoriler-baslik" className="mt-[17px] px-[var(--ufuk-gutter-card)] md:px-0">
      <h2 id="kategoriler-baslik" className="ufuk-sr-only">
        Kategoriler
      </h2>
      <ul className="grid grid-cols-2 gap-[12px] lg:grid-cols-4 lg:gap-4">
        {items.map((c) => (
          <li key={c.id}>
            <Link
              to={`/kategori/${c.id}`}
              className="ufuk-raised ufuk-pressable flex h-[112px] flex-col justify-between rounded-[16px] border border-line-soft px-[22px] pt-[19px] pb-[17px] shadow-card hover:border-line md:h-[124px]"
            >
              <CategoryIcon name={c.icon} size={34} strokeWidth={1.35} className="text-bronze" />
              <span className="ufuk-serif text-[19.5px] leading-none font-[600] tracking-[-0.01em] text-ink">{c.name}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
