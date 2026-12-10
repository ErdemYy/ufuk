import { test as base, expect } from '@playwright/test'

/**
 * - Her testte konsol hatalarını ve yakalanmamış sayfa hatalarını toplar;
 *   test sonunda hiç hata olmadığını doğrular.
 * - `onboarded` (varsayılan: true): isteğe bağlı karşılama ekranını "Atla" ile
 *   geçerek uygulamayı gerçek bir kullanıcı gibi hazırlar (demo veri yoktur).
 */
export const test = base.extend<{ consoleErrors: string[]; onboarded: boolean }>({
  onboarded: [true, { option: true }],
  consoleErrors: [
    async ({ page }, provide) => {
      const errors: string[] = []
      page.on('console', (msg) => {
        if (msg.type() === 'error') errors.push(msg.text())
      })
      page.on('pageerror', (err) => errors.push(String(err)))
      await provide(errors)
      expect(errors, `Konsol/sayfa hataları:\n${errors.join('\n')}`).toEqual([])
    },
    { auto: true },
  ],
  page: async ({ page, onboarded }, provide) => {
    if (onboarded) {
      await page.goto('/hosgeldin')
      await page.getByRole('button', { name: 'Atla' }).click()
      await expect(page.getByRole('heading', { level: 1, name: 'Bugün ne keşfetmek istersin?' })).toBeVisible()
    }
    await provide(page)
  },
})

export { expect }
