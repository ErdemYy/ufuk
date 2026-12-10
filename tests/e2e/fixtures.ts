import { test as base, expect } from '@playwright/test'

/**
 * Her testte konsol hatalarını ve yakalanmamış sayfa hatalarını toplar;
 * test sonunda hiç hata olmadığını doğrular.
 */
export const test = base.extend<{ consoleErrors: string[] }>({
  consoleErrors: [
    async ({ page }, use) => {
      const errors: string[] = []
      page.on('console', (msg) => {
        if (msg.type() === 'error') errors.push(msg.text())
      })
      page.on('pageerror', (err) => errors.push(String(err)))
      await use(errors)
      expect(errors, `Konsol/sayfa hataları:\n${errors.join('\n')}`).toEqual([])
    },
    { auto: true },
  ],
})

export { expect }
