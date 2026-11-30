# The Chemical Factory — Pre-Launch Audit

Date: 2026-11-30

Scope: static multi-page site in `D:\Web-Projects\The Chemical Factory\HTML`

Status: Blocker/High fixes applied; live redeploy verification still pending.

## 1. Findings table

| ID | Group | Severity | Finding | Status |
|---|---|---:|---|---|
| A1 | A · Launch blockers | Blocker | `/product-detail/<id>` returned 404; rewrite sent to `/product-detail.html?id=...` under `cleanUrls` | Fixed in `vercel.json`; live check pending redeploy |
| A2 | A · Launch blockers | High | Relative assets/nav broke on nested clean URLs | Fixed with `<base href="/">` and root-absolute links |
| A3 | A · Launch blockers | Medium | `robots.txt` claimed 301 redirects; actual observed redirect was 308 | Fixed |
| B1 | B · SEO/indexability | High | Product detail canonical/OG URL pointed to `/products` | Fixed per product |
| B2 | B · SEO/indexability | High | Sitemap had 14/22 products and no `<lastmod>` | Fixed: 30 URLs, 22 products |
| B3 | B · SEO/indexability | High | Product titles were too long; descriptions truncated with `…` | Fixed |
| B4 | B · SEO/indexability | Medium | No explicit AI crawler allow rules | Fixed |
| C1 | C · Structured data | High | `LocalBusiness` lacked phone, CEO, full offices, hours, price currency | Fixed from facts already on site |
| C2 | C · Structured data | High | No `Organization`, `WebSite`, `BreadcrumbList`, `FAQPage`, or `Product` JSON-LD | Fixed via `js/seo.js` |
| C3 | C · Structured data | High | Domain hardcoded across metadata/JSON-LD | DOM/schema normalized via central `TCF_SITE.url`; static XML/TXT still need manual swap |
| D1 | D · Performance | High | All main scripts were render-blocking | Fixed with `defer` |
| D2 | D · Performance | High | 50 client logos were `eager` + sync-decoded | Fixed to `lazy` + async |
| D3 | D · Performance | High | No cache headers for static assets | Fixed with 7-day cache + SWR |
| D4 | D · Performance | Medium | `intro.webm` 9.2 MB, `intro.mp4` 7.1 MB, `technician.webp` 5.6 MB; heavy datasheets | Not changed; needs decision |
| E1 | E · Accessibility | High | Missing/empty H1 on home and 7 inner pages | Fixed |
| E2 | E · Accessibility | High | Modals lacked dialog semantics and focus trap | Fixed |
| E3 | E · Accessibility | Medium | FAQ buttons lacked `aria-expanded` | Fixed |
| E4 | E · Accessibility | Medium | Project cards not keyboard reachable | Fixed with `role="button"`, `tabindex`, Enter/Space handler |
| E5 | E · Accessibility | Medium | Mobile toggle lacked `aria-controls` | Fixed |
| F1 | F · Content integrity | High | Product copy-paste errors: admixture text in injection resin, retarder data in SP Pro, wrong standards, mixed waterstop/grout copy, internal QC note | Needs confirmed datasheets |
| F2 | F · Content integrity | Medium | Counts conflict: 20 products visible, 22 in data, 9 categories visible, 12 in data, stale “14 products” comment | Comment fixed; visible counts need decision |
| F3 | F · Content integrity | Medium | 3 products use placeholder SVG images | Needs real assets |
| F4 | F · Content integrity | Low | Legal pages contain TODOs/mojibake (`â€”`) | Needs decision |
| G1 | G · Forms/security | Medium | Quote flow redirected with relative `contact.html` | Fixed to `/contact` |
| G2 | G · Forms/security | Medium | Quote estimator still uses USD | Needs decision |
| G3 | G · Forms/security | Low | Resend env/sender domain not verifiable from code | Unverifiable |
| H1 | H · Analytics/verification | Medium | No analytics/Search Console/analytics verification tags found | Needs decision |
| H2 | H · Analytics/verification | Medium | Social profile and real-project proof claims not verifiable from code | Needs evidence |
| I1 | I · Legal/operations | High | Privacy/terms/cookie pages are draft and `noindex` | Needs decision before launch |
| I2 | I · Legal/operations | Medium | Cookie policy storage-key disclosure does not fully match code | Needs legal review |
| J1 | J · AI/docs | High | No `llms.txt` | Fixed |
| J2 | J · AI/docs | Medium | Founding year and geo coordinates absent; only “9+ years” and map links exist | Needs decision |

## 2. Diff summary of every change made

- `vercel.json`: product rewrite changed to `/product-detail?id=:id`; added `Cache-Control: public, max-age=604800, stale-while-revalidate=86400` for static assets.
- `robots.txt`: corrected 301→308 note; added explicit allow rules for GPTBot, OAI-SearchBot, ChatGPT-User, ClaudeBot, PerplexityBot, Google-Extended.
- `sitemap.xml`: rewritten with 30 URLs, all 22 product IDs, `<lastmod>2026-11-30</lastmod>`.
- `llms.txt`: new factual site summary, product/datasheet/contact URLs, offices, phone, email.
- `js/site-config.js`: new central site URL/name/email/phone/logo config.
- `js/seo.js`: new canonical/OG normalization; enriched `LocalBusiness`; added `Organization`, `WebSite`, `BreadcrumbList`, `FAQPage`, `Product` JSON-LD.
- `js/products.js`: clean `/product-detail/<id>` links; product-specific title ≤60 and description ≤155 without ellipsis; canonical/OG URL; `TCF_CURRENT_PRODUCT`; no-product `noindex`; stale product-count comment fixed.
- `js/components.js`: nav/footer links changed to clean root URLs; mobile toggle `aria-controls`; quote modal dialog role/label.
- `js/main.js`: modal focus trap/focus restore; FAQ `aria-expanded`; project-card keyboard activation; quote redirect to `/contact`.
- `css/styles.css`: focus-visible outline for keyboard-focusable project cards.
- `index.html`: sr-only H1; FAQ aria states; project modal dialog role; project cards keyboard semantics; logo strip lazy/async; clean internal links; all scripts deferred; `site-config.js`/`seo.js` added.
- `product-detail.html`: added `<base href="/">`; static H1 fallback; clean links; all scripts deferred; `site-config.js`/`seo.js` added.
- `about.html`, `clients.html`, `contact.html`, `datasheets.html`, `products.html`, `projects.html`, `services.html`: meaningful H1; clean internal links; all scripts deferred; `site-config.js`/`seo.js` added.
- `projects.html`: media modal dialog role; project cards keyboard semantics.
- `privacy.html`, `terms.html`, `cookie.html`: clean internal links; all scripts deferred; `site-config.js`/`seo.js` added.
- `products/ToWebP.zip`: pre-existing untracked file left untouched.
- Verification passed: `node --check` on all non-vendor JS, `vercel.json` JSON parse, `sitemap.xml` XML parse, 0 legacy HTML links, 0 sync `js/*` scripts, 0 empty page H1s, 22/22 product IDs present in sitemap.

## 3. Needs my decision

- Exact founding year for `foundingDate`; “9+ years” is not enough to derive it safely.
- Latitude/longitude for the 3 offices; only map search URLs exist in code.
- Final legal copy/effective dates and whether privacy/terms/cookie stay `noindex`.
- Confirmed datasheets for the product copy-paste errors; do not invent standards or specifications.
- Quote estimator currency/rates; currently USD.
- Replace 3 placeholder SVG product images with real product photos.
- Whether to keep “Built to Dominate.” in the footer.
- Final custom domain; update `js/site-config.js`, `sitemap.xml`, `robots.txt`, and `llms.txt` together.
- Analytics/verification IDs if GA4/GSC/Bing/IndexNow are required.
- Whether to compress/remove the 9.2 MB intro video, 7.1 MB MP4, and 5.6 MB technician image.

## 4. Could not verify from code

- Whether the new rewrite works live until Vercel redeploys and the product URL is rechecked.
- Resend API key, verified sender domain, delivery, and actual form submissions.
- GTmetrix/Lighthouse scores after these changes.
- Product technical accuracy without authoritative datasheets.
- Founding year, geo coordinates, social profile ownership, and real-project proof.
- Legal approval and effective dates.
- Search Console indexing/canonical status and rich-result eligibility.

## 5. Before/after expected impact estimates

| Metric | Before | After estimate | Basis |
|---|---:|---:|---|
| Product detail URL | 404 | 200 after deploy | Rewrite changed to clean destination; not yet live-checked |
| TBT | 1.4 s | ~0.6–0.9 s | Deferred scripts, lazy/async logos; estimate only |
| Speed Index | 0/10 | ~3–6/10 | Less render-blocking work; estimate only |
| LCP | 1.4 s | ~1.1–1.3 s | Deferred JS may improve main-thread availability; estimate only |
| CLS | 0.02 | ~0.01–0.02 | Existing image dimensions retained; no CLS-specific change |
| Repeat asset loads | uncached policy | 7-day cache + SWR | Explicit `Cache-Control` added |
| Sitemap product coverage | 14/22 | 22/22 | Verified locally |
| Metadata/indexability | generic product canonical | product-specific canonical/OG + JSON-LD | Verified locally |
| Accessibility | missing H1/dialog semantics | H1 + dialog + focus trap + keyboard cards | Verified locally |
