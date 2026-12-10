import { Link, useParams } from 'react-router'
import { getCategory, isCategoryId } from '../../data/categories'
import { getArticlesByCategory } from '../../data/articles'
import { useSavedArticles } from '../../hooks/useSavedArticles'
import { useToast } from '../../components/Toast'
import { ArticleListCard } from '../../components/ArticleListCard'
import { BackButton } from '../../components/BackButton'
import { CategoryIcon } from '../../components/icons'
import { NotFoundPage } from '../../app/NotFoundPage'

export function CategoryPage() {
  const { categoryId } = useParams()
  const { isSaved, toggle } = useSavedArticles()
  const toast = useToast()
  if (!isCategoryId(categoryId)) return <NotFoundPage />
  const category = getCategory(categoryId)
  const list = getArticlesByCategory(categoryId)

  return (
    <div className="pb-8">
      <div className="flex items-center pt-[10px] pl-[10px] md:pl-0">
        <BackButton fallback="/" />
      </div>
      <header className="mt-[6px] px-[22px] md:px-0">
        <CategoryIcon name={category.icon} size={34} strokeWidth={1.35} className="text-bronze" />
        <h1 className="mt-3 text-[32px] leading-[1.1] font-[600] tracking-[-0.015em]">{category.name}</h1>
        <p className="mt-2 max-w-[520px] text-[15.5px] leading-relaxed text-ink-soft">{category.description}</p>
      </header>
      {list.length === 0 ? (
        <div className="mx-[22px] mt-8 rounded-[16px] border border-line-soft bg-surface px-5 py-6 md:mx-0">
          <p className="ufuk-serif text-[19px] font-[600]">Bu kategori yakında dolacak</p>
          <p className="mt-2 text-[15px] leading-relaxed text-ink-soft">
            {category.name} içerikleri sonraki içerik fazında eklenecek. Şimdilik diğer kategorilere göz atabilirsin.
          </p>
          <Link to="/" className="ufuk-pressable mt-4 inline-flex h-11 items-center rounded-full bg-sand px-5 text-[14.5px] font-medium text-bronze-text">
            Keşfet’e dön
          </Link>
        </div>
      ) : (
        <ul className="mt-6 grid gap-[11px] px-[11px] md:grid-cols-2 md:gap-4 md:px-0">
          {list.map((a) => (
            <li key={a.id}>
              <ArticleListCard
                article={a}
                saved={isSaved(a.id)}
                onToggleSave={() => toast.show(toggle(a.id) ? 'Koleksiyona eklendi' : 'Koleksiyondan çıkarıldı')}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
