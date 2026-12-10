import { getEntry, isCategoryId } from '../../content/catalog'

/** Bir test denemesine geri dönmek için rota */
export function attemptLink(a: { mode: string; scope: string }): string {
  switch (a.mode) {
    case 'makale':
      return `/test/makale/${getEntry(a.scope)?.slug ?? ''}`
    case 'kategori':
      return isCategoryId(a.scope) ? `/test/kategori/${a.scope}` : '/'
    case 'gunluk':
      return '/test/gunun-testi'
    case 'tekrar':
      return '/test/tekrar'
    default:
      return '/test/karisik'
  }
}
