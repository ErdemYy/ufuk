# Contributing

Thanks for helping improve Ufuk!

## Content corrections (most welcome)

1. Open an issue with the article slug (e.g. `dunya-neden-yasanabilir`), the sentence, and a reliable source.
2. Or edit `content/articles/<category>/<slug>.json` directly: keep the schema, cite sources in `content/sources.json`, bump `contentVersion` and `lastReviewedAt`.
3. Run `npm run content:validate` — it must pass. In questions the **correct answer is always the first option**; the build shuffles them deterministically.

## Code

```bash
npm install
npm run typecheck && npm run lint && npm test
npx playwright test --project=mobile
```

- Keep the approved visual design: use the `--ufuk-*` tokens in `src/styles/tokens.css`, the custom icons in `src/components/icons.tsx`, and local fonts. No icon libraries, CDNs, analytics or third-party requests.
- Accessibility and `prefers-reduced-motion` support must not regress.
- Never delete user data automatically; data-layer writes go through transactions in `src/data/actions.ts`.
- Do not commit personal data, real `.ufukbackup` files, secrets or `.env` files.

By contributing you agree that your code is released under the MIT licence and content contributions under the same terms as the repository.
