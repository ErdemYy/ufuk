import type { ArticleSection } from '../../content/types'

/**
 * Okunabilir editoryal gövde: sans-serif paragraflar, serif ara başlıklar.
 * İçerik her zaman düz metin olarak çizilir (HTML yorumlanmaz).
 */
export function ArticleBody({ sections }: { sections: ArticleSection[] }) {
  return (
    <div className="ufuk-prose mt-9 max-w-[68ch]">
      {sections.map((s, i) => (
        <section key={i} aria-label={s.heading}>
          {s.heading ? <h2>{s.heading}</h2> : null}
          {s.paragraphs.map((p, j) => (
            <p key={j} className={j > 0 || (i > 0 && !s.heading) ? 'mt-[1.05em]' : ''}>
              {p}
            </p>
          ))}
        </section>
      ))}
    </div>
  )
}
