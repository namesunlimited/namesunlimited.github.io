# Names Unlimited: Phase 2 technical and functionality update

## Scope
Based on namesunlimited-updated.zip (Phase 1). No new blogs, no changes to existing editorial/main text, no page URL removals. Existing phase-1 blogs retained. Page titles and social metadata are technical changes. New UI labels and breadcrumbs are not editorial content.

## Implemented
- 40 non-home indexable pages now have visible breadcrumb navigation aligned with one BreadcrumbList JSON-LD object each. Country pages and guide articles include their parent directory.
- Audited 41 indexable pages: no duplicate titles or descriptions; shortened four lengthy guide title tags and synchronized sharing title tags. Filled missing Open Graph/Twitter image and other social metadata.
- All 41 indexable pages are reachable via static internal links from homepage; 404 remains noindex and outside sitemap. Added site search to the existing header and responsive mobile menu. Search index is generated from the 41 existing page headings/descriptions. Update js/site-index.js when adding pages.
- Added shared controls to 23 standard result-list generators: per-name copy/save, starts-with, contains and maximum-character result filters, copy/share displayed names, TXT/CSV exports, saved shortlist and recent batch history. Existing gender/type/origin/style selectors retained, where provided. These new filters operate on results, not the underlying name database. Shortlists (up to 500) and history (10 batches, up to 100 names per batch) stay in the browser; clear controls included. Existing fake identity shortlist and CSV/JSON exports retained. Fake identity profile data is not added to the generic share/history controls. Wheel and home quick roll remain specialized tools.
- Shared clipboard helper with fallback and error handling; existing copy actions retained; improved shared CSV quoting and formula protection. Share uses native browser share when available, otherwise clipboard.
- Wheel now selects a random slice before animating, prevents editing during a spin, respects reduced-motion preference and exposes winner/sound state to assistive technology. Preserves local wheel list behavior.
- Added keyboard-visible focus, aria-pressed on toggle buttons, live status feedback, accessible copy/save labels, responsive sizing, table overflow handling, mobile menu and search. These are targeted accessibility improvements, not a complete WCAG certification.
- Retained externalized shared CSS from phase 1, deferred new shared scripts, no new runtime third-party dependency. Charset appears before scripts. Existing Google Tag Manager, verification, ads.txt, and sitemap URLs retained.

## Verified
- `python3 tools/check_site.py`: 42 HTML pages, 41 sitemap URLs, 45 inline JavaScript scripts, zero errors; external scripts checked with Node. Google verification HTML excluded from page count.
- Compared original phase-1 main text to final main text after excluding navigation breadcrumbs and scripts/styles: no changes across 42 pages.
- 40 breadcrumb schemas checked for exact visible label agreement, no duplicate breadcrumb schema objects.
- Local Chromium document rendering at 360px with local CSS/JS inlined and third-party GTM blocked: no reported horizontal overflow or JS errors, basic generator, shortlist and starts-with filter checks reported no failures. This is not a full navigation/deployment test. Extended 320px/1280px test timed out; no full cross-device certification.

## Deployment limitations
No live GitHub repository edits or deployment were made. Browser URL navigation is blocked in this execution environment, so inlined local rendering is not equivalent to hosted behavior. Live clipboard/share permissions, localStorage persistence, download behavior, full wheel and every filter combination require post-deployment QA. Google Search Console indexing, PageSpeed/Core Web Vitals field data, Google Rich Results Test, GTM consent, ads.txt account verification, and HTTP security headers are not verified. No changes to consent/legal text or hosting settings were made. No guarantee of rankings or AdSense approval. The existing content and datasets were deliberately not expanded. Do not rerun older shell-generation tools without reviewing whether they overwrite the new shared assets and markup.
