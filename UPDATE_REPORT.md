# Names Unlimited update | 2026-12-23

## Findings and changes
- Existing source: 37 indexable pages; no missing internal file references, duplicate titles, broken same-page anchors or malformed JSON-LD detected in initial static inspection.
- 38 pages repeated the same 25,973-byte inline stylesheet. Extracted it to a shared cacheable CSS file at the original cascade position. Approximately 960 KB less duplicated CSS across HTML documents; actual network performance depends on caching and compression.
- Contact form intentionally never transmitted messages. Removed misleading data entry controls, retained existing GitHub issue route and added public-issue privacy warning and privacy policy link. No new email or backend invented.
- npm audit script pointed to an absent audit directory. Replaced with dependency-free static checker and updated README; expanded external JavaScript syntax check to all JS files.
- Added reduced-motion preference for smooth scrolling only. Wheel animation remains unmodified.
- Added four original guides (roughly 600–675 body words each), article metadata, Article JSON-LD, guide hub cards, related generator links and generator-to-guide links. Kept existing URLs. New articles do not load GTM; existing tracking unchanged.
- Updated sitemap with four new URLs and substantive edited page dates; retained existing dates elsewhere.

## Research references
https://www.spinxo.com/blog
https://genname.io/blog
https://nameforit.com/blog
https://www.ocidol.com/blogs/oc-name-ideas
https://myrandomverse.com/blog/random-name-ideas-for-writers
Competitor content was used to identify editorial formats and gaps, not copied. No keyword volume or ranking claims.

## Verification and limitations
Static checker: 42 HTML pages (including 404, excluding verification file), 41 sitemap URLs, 45 inline JS scripts, zero errors. External JS syntax checks passed. No live deployment, full browser interaction, accessibility conformance, field Core Web Vitals, external link status, Search Console or rich-result validation performed. Existing GTM consent, ads.txt placeholders, contact inbox ownership, and GitHub Pages HTTP headers require owner review. Historical audit results are not new test results.
