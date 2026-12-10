import { afterEach } from 'vitest'

// Bazı testler (IndexedDB, yedekleme) node ortamında çalışır; DOM yardımcıları yalnızca jsdom'da kurulur.
if (typeof window !== 'undefined') {
  const { cleanup } = await import('@testing-library/react')
  afterEach(() => {
    cleanup()
    window.localStorage.clear()
  })
  // jsdom'da bulunmayan tarayıcı API'leri için minimal yer tutucular
  if (!window.matchMedia) {
    window.matchMedia = (query: string) =>
      ({
        matches: false,
        media: query,
        onchange: null,
        addListener: () => {},
        removeListener: () => {},
        addEventListener: () => {},
        removeEventListener: () => {},
        dispatchEvent: () => false,
      }) as MediaQueryList
  }
  window.scrollTo = (() => {}) as typeof window.scrollTo
}
