# Search visibility: Europe and Pakistan

## What is implemented

- Each tool has an individual title, description, instructions, examples, limits and FAQs in `shared/src/tools.ts`.
- `/europe` and `/pakistan` are separate English-language audience guides, linked from the home page and footer. Each page links to relevant tools and primary regional sources. They contain distinct practical information instead of near-duplicate keyword landing pages.
- The Pakistan guide identifies the FBR tax year and links to the official rate card. Update the tool and regional guide when a new Finance Act changes the slabs.
- The Europe guide distinguishes EU presets from non-EU countries and links to official EU VAT and VIES resources. Never imply the calculator decides a transaction's legal VAT treatment.
- `frontend/scripts/postbuild.ts` generates pre-rendered HTML for every public route with page-specific title and description, canonical and Open Graph URLs when configured, JSON-LD where applicable, and readable body content before JavaScript runs.
- `robots.txt` allows crawling and points to `sitemap.xml` when `VITE_SITE_URL` is set. Search/filter variants under `/tools` are `noindex`.
- No reviews, ratings, authors, office locations, traffic figures or earnings are fabricated. FAQ answers remain visible on each page.

## Search targeting

Build useful, tool-specific information around the jobs visitors want to complete. Current page groups include:

| Audience | Useful pages and topics |
|---|---|
| Europe | EU VAT calculator; cross-border B2B invoice estimate; PDF and image conversion; loan payment estimate |
| Pakistan | FBR salary tax estimate for the published tax year; PKR loan estimate; Urdu text counter; PDF and image tools |
| Worldwide | JSON and encoding tools; password generation; image/WebP conversion; PDF merge/split; meta-tag preview |

Keep titles descriptive and distinct. Write original explanations, show formulas and examples, cite primary tax sources, and state limitations next to financial or tax calculations. Add editorial guides only when they answer real questions with reviewed, current information; do not generate many thin pages by swapping country names or keywords.

There are no `hreflang` tags: the regional guides are separate English pages with different content, not translated or alternate versions of every page. If complete language versions are added later, implement reciprocal language/region alternates and test them.

## Before launch

1. Set `VITE_SITE_URL` to the real HTTPS domain in the production build. This is required for canonical URLs, `og:url` and `sitemap.xml`; do not use a localhost or guessed domain.
2. Add the verified domain to Google Search Console. Submit `/sitemap.xml`, inspect the home page, regional guides and priority tool pages, then review indexing and search-performance reports over time.
3. Check deployed canonical URLs, rendered page text, metadata, internal links and real 404 status. Validate JSON-LD with Google's current testing tools; markup does not guarantee a rich result.
4. Make sure the public About, Contact, Privacy, Terms and Disclaimer pages identify the actual operator and working contact information before monetization.
5. Monitor query and country data in Search Console. Expand topics based on actual impressions and visitor needs rather than guessed CPC or RPM.

Search visibility, indexing, ranking and revenue are controlled by external systems and are not guaranteed.
