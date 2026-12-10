# Ufuk

**Discover. Learn. Go deeper.** — *Öğren, keşfet, derinleş.*

Ufuk is a calm, Turkish-language learning app: short, sourced readings across 12 subjects, quick quizzes that strengthen recall, and a personal library — all running locally in your browser. No account, no server-side user data, no analytics.

**Live:** https://ufuk-app.iz-app.workers.dev · [Türkçe README](README_TR.md)

<p align="center">
  <img src="docs/showcase/home.png" width="230" alt="Ufuk home screen: wordmark, search, featured article carousel and category cards" />
  <img src="docs/showcase/article.png" width="230" alt="Article page with cover image, reading time and highlight box" />
  <img src="docs/showcase/quiz.png" width="230" alt="Quiz question with answer feedback shown by icon and text" />
</p>

## Features

- **Discover** — daily pick, featured carousel, 12 categories with real counts, difficulty filter and sorting, Turkish-aware search (I/İ, ı/i, â/a).
- **Read** — reading position and progress, adjustable text size and line spacing, highlights, glossary, sources with links, image credits on every article.
- **Library** — saved articles, reading list and named collections (deleting a collection never deletes articles), plain-text notes per article.
- **Learn** — quizzes per article, per category, daily, mixed and a *review* mode built from your wrong answers; feedback is shown with icons and text, never colour alone.
- **Your data stays yours** — everything is stored in IndexedDB on your device. Export a `.ufukbackup` file (optionally AES-256-GCM encrypted with a password), restore it safely (validated, atomic, with a safety backup), or delete everything.
- **Installable PWA** — works offline after the first visit; updates are never applied in the middle of a quiz, a note or a restore.

## About the content

The current library contains **48 articles and 161 questions** across 12 categories, with **83 sources** (journal articles with DOIs, encyclopedias, museums, UNESCO, NASA, NobelPrize.org). Articles were **drafted with AI assistance** and checked against the cited sources; each article is labelled with its editorial status, publication and review dates. Source links are checked by `npm run content:check-sources`. See [CONTENT_POLICY.md](CONTENT_POLICY.md).

## Tech stack

React 19 · TypeScript (strict) · Vite · Tailwind CSS 4 · Motion · React Router · Dexie (IndexedDB) · Zod · fflate · vite-plugin-pwa (Workbox) · Vitest · Playwright · Cloudflare Workers Static Assets.

## Getting started

```bash
npm install
npm run dev          # http://127.0.0.1:5173
```

| Command | What it does |
|---|---|
| `npm run build` | Builds content, type-checks and bundles to `dist/` |
| `npm run typecheck` / `npm run lint` | Strict TypeScript / oxlint |
| `npm test` | Unit tests (content, quiz engine, data layer, backup/restore) |
| `npx playwright test --project=mobile` | End-to-end tests on a 390×844 mobile viewport |
| `npm run content:validate` | Validates every article, question, source and image against the schema |
| `npm run content:check-sources` | Network check of source URLs/DOIs (not part of CI) |
| `npm run deploy` | Builds and deploys to Cloudflare Workers (`wrangler.jsonc`) |

Content lives in `content/` as JSON (one file per article) and is compiled into `src/generated/` at build time. Architecture notes: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Privacy & security

No accounts, cookies, trackers, ads or third-party requests. The site is served with a strict Content-Security-Policy and security headers (`public/_headers`). Backups are processed entirely on-device. Please report vulnerabilities as described in [SECURITY.md](SECURITY.md).

## Contributing

Corrections to content are especially welcome — see [CONTRIBUTING.md](CONTRIBUTING.md).

## License

Code: [MIT](LICENSE) © erdem (ErdemYy). Images and fonts keep their own licences — see [docs/ASSET_LICENSES.md](docs/ASSET_LICENSES.md).
