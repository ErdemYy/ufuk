import type { ContentBlock } from '../../types/content'

/** Okunabilir editoryal gövde: sans-serif paragraflar, serif ara başlıklar. */
export function ArticleBody({ blocks }: { blocks: ContentBlock[] }) {
  return (
    <div className="ufuk-prose mt-9 md:text-[17.5px]">
      {blocks.map((b, i) => {
        switch (b.type) {
          case 'heading':
            return <h2 key={i}>{b.text}</h2>
          case 'quote':
            return (
              <blockquote key={i} className="ufuk-serif my-6 border-l-2 border-accent pl-5 text-[20px] leading-snug text-ink">
                {b.text}
              </blockquote>
            )
          case 'paragraph':
            return <p key={i}>{b.text}</p>
        }
      })}
    </div>
  )
}
