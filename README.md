<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/showcase/logo-dark.svg" />
  <img src="public/brand/ufuk-logo.svg" width="150" alt="Ufuk" />
</picture>

### Discover. Learn. Go deeper.

A calm, Turkish-language learning app: short sourced readings, quick quizzes and a private library that lives on your device.

[**Open Ufuk →**](https://ufuk-app.iz-app.workers.dev)

[![CI](https://github.com/ErdemYy/ufuk/actions/workflows/ci.yml/badge.svg)](https://github.com/ErdemYy/ufuk/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/ErdemYy/ufuk?color=a8794b&label=release)](https://github.com/ErdemYy/ufuk/releases/latest)
[![License: MIT](https://img.shields.io/badge/license-MIT-8f663e)](LICENSE)
[![PWA](https://img.shields.io/badge/PWA-works%20offline-82603f)](#install-it-like-an-app)

English · [Türkçe](README_TR.md)

</div>

<br />

<p align="center">
  <img src="docs/showcase/hero.jpg" width="100%" alt="Three phones showing Ufuk: an article page, the Discover screen with a featured galaxy story, and a quiz question" />
</p>

<br />

<table>
<tr>
<td width="25%" valign="top"><b>12 subjects</b><br /><sub>Space, history, science, psychology, AI, philosophy and more</sub></td>
<td width="25%" valign="top"><b>Sourced readings</b><br /><sub>83 sources: journals with DOIs, museums, UNESCO, NASA</sub></td>
<td width="25%" valign="top"><b>No account</b><br /><sub>No sign-up, no cookies, no analytics, no ads</sub></td>
<td width="25%" valign="top"><b>Works offline</b><br /><sub>Install it once, keep reading without a connection</sub></td>
</tr>
</table>

---

## Discover something new every day

Start from the daily pick, swipe through featured stories or browse twelve categories. Filter by level, change the sort order, and search in Turkish the way you type it: *isik* finds *Işık*, *INTERNET* finds *İnternet*.

<p align="center">
  <img src="docs/showcase/discover.jpg" width="100%" alt="Category grid, Discover home screen and the Space category with level filters" />
</p>

## Reading that respects your attention

Each article takes a few minutes to read and comes with a highlight box, a short glossary and the sources it relies on. Ufuk remembers where you stopped, and you choose the text size and line spacing. Every image shows its credit and licence.

<p align="center">
  <img src="docs/showcase/read.jpg" width="100%" alt="Article body text, an article header with cover photo, and the reading settings sheet" />
</p>

## Learn it, then check it

Every article ends with a short quiz. Wrong answers are explained, not just marked, and they come back later in a *review* round. There are also category quizzes, a daily quiz and a mixed quiz. Right and wrong are shown with icons and words, never by colour alone.

<p align="center">
  <img src="docs/showcase/learn.jpg" width="100%" alt="A quiz question with an answer selected, feedback explaining the correct answer, and the result summary" />
</p>

## Your library, on your device

Save articles, keep a reading list, group articles into collections and write notes. Everything is stored in your browser's own database (IndexedDB) and nothing is sent anywhere. Export a `.ufukbackup` file whenever you like, optionally locked with a password (AES-256-GCM), and restore it on another device.

<p align="center">
  <img src="docs/showcase/library.jpg" width="100%" alt="Saved articles list, the profile screen with reading stats, and the data and backup screen" />
</p>

## Install it like an app

Ufuk is a Progressive Web App. Add it to your home screen and it opens full-screen and keeps working without a connection. Updates wait until you have finished your quiz, note or restore.

<p align="center">
  <img src="docs/showcase/devices.jpg" width="100%" alt="Ufuk in a desktop browser, on a tablet and on a phone" />
</p>

<p align="center">
  <img src="docs/showcase/gallery.jpg" width="100%" alt="Six screens side by side: welcome, Discover, article, quiz feedback, library and profile" />
</p>

---

## About the content

The library currently holds **48 articles and 161 questions** across 12 categories, backed by **83 sources**. The articles were **drafted with AI assistance** and checked against the sources they cite; no subject-matter expert has reviewed them yet. Each article shows its editorial status, publication date and last review date. Corrections are very welcome: see [CONTENT_POLICY.md](CONTENT_POLICY.md) and [CONTRIBUTING.md](CONTRIBUTING.md).

## Privacy by design

|  |  |
|---|---|
| **Accounts** | None. There is nothing to sign up for. |
| **Your data** | Stays in your browser. Ufuk has no backend. |
| **Tracking** | No analytics, cookies, ads or third-party requests. |
| **Backups** | Created and read on your device; password encryption is optional. |
| **Delivery** | Strict Content-Security-Policy, HSTS and other security headers ([`public/_headers`](public/_headers)). |

Found a vulnerability? Please follow [SECURITY.md](SECURITY.md).

## For developers

<details>
<summary><b>Run it locally</b></summary>

<br />

Requires Node.js 24 or newer.

```bash
git clone https://github.com/ErdemYy/ufuk.git
cd ufuk
npm install
npm run dev          # http://127.0.0.1:5173
```

| Command | What it does |
|---|---|
| `npm run build` | Compiles content, type-checks and bundles to `dist/` |
| `npm run typecheck` · `npm run lint` | Strict TypeScript · oxlint |
| `npm test` | Unit tests: content, quiz engine, data layer, backup and restore |
| `npx playwright test --project=mobile` | End-to-end tests on a 390×844 viewport |
| `npm run content:validate` | Checks every article, question, source and image against the schema |
| `npm run content:check-sources` | Checks source URLs and DOIs over the network (not run in CI) |
| `npm run deploy` | Builds and deploys to Cloudflare Workers |

Articles live in [`content/`](content/), one JSON file each, and are compiled into `src/generated/` at build time. Architecture notes: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

The product images in this README are made by [`scripts/showcase/`](scripts/showcase/) from real screenshots of the app. The device frames are drawn in CSS, not photographed.

</details>

<details>
<summary><b>Tech stack</b></summary>

<br />

React 19 · TypeScript (strict) · Vite · Tailwind CSS 4 · Motion · React Router · Dexie (IndexedDB) · Zod · fflate · vite-plugin-pwa (Workbox) · Vitest · Playwright · Cloudflare Workers Static Assets

</details>

## License

The code is released under the [MIT License](LICENSE) © erdem (ErdemYy). Images and fonts keep their own licences, listed in [docs/ASSET_LICENSES.md](docs/ASSET_LICENSES.md).
