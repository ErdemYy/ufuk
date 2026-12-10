# Content policy / İçerik politikası

## How articles are made

- Articles are **drafted with AI assistance** and then checked against the sources they cite. Every article carries `editorialStatus` (`ai-draft` today), `publishedAt`, `lastReviewedAt` and `contentVersion`, and the app shows this on the article page.
- Every factual article cites at least one source. Each citation states **what it supports**. Sources are journal articles (with DOIs), reference works, museum and heritage pages, space agencies and primary texts.
- `npm run content:check-sources` resolves DOIs via Crossref and fetches URLs, checking that expected terms appear. Sites that block automated clients are verified manually in a browser and recorded as `verified-manual` in `content/source-check.json`. Books and ancient texts without URLs are recorded as `offline-only`.
- No invented sources, authors, DOIs or quotes. When evidence is contested (e.g. the age of Saturn’s rings, “wood-wide web” claims, golden-ratio myths) the article says so.
- Questions are written from the article text; the explanation for each answer is shown after the user answers.

## Images

Only openly licensed or public-domain images with recorded attribution are used ([docs/ASSET_LICENSES.md](docs/ASSET_LICENSES.md)). Scientific visualisations are labelled as such. **No AI-generated image is presented as a photograph.**

## Corrections

If you find an error, open an issue with the article slug, the problematic sentence and a reliable source. Corrections bump `contentVersion` and `lastReviewedAt`.

## Türkçe özet

Makaleler yapay zekâ yardımıyla taslak olarak yazılır ve kaynaklarla karşılaştırılır; her makalede bu durum açıkça gösterilir. Uydurma kaynak, yazar veya DOI eklenmez; tartışmalı konular tartışmalı olarak sunulur. Görseller yalnızca açık lisanslı veya kamu malıdır ve künyeleri gösterilir. Hata bildirimleri için GitHub issue açabilirsiniz.
