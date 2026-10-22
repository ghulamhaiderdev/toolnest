# Project status (updated 2026-10-22)

## What is built

- 29 browser tools with individual routes. The catalog is in `shared/src/tools.ts`; full route list is in `README.md`.
- Responsive home, tool directory, category, about, contact, legal and regional pages; light/dark mode and mobile navigation.
- Regional SEO pages for Europe and Pakistan with distinct content, official references and links to relevant tools.
- Per-route titles, descriptions, canonical/Open Graph metadata, JSON-LD and pre-rendered HTML. Production `sitemap.xml` and canonical URLs require `VITE_SITE_URL` to be set to the real domain.
- AdSense code remains disabled unless configured and accepted. The built-in consent banner is not a certified CMP for personalized ads in the EEA, UK or Switzerland.
- HD Background Remover uses Transformers.js with a quantized ISNet model downloaded from Hugging Face on first use; the selected image stays in the browser. See `docs/THIRD-PARTY-MODELS.md`.
- Passport Photo Resizer, CSV Cleaner and a customizable Pakistan electricity bill estimate are available as local browser tools. Electricity tariffs are user-entered and must be checked against current provider rates.
- System Information Checker reports browser-exposed device details locally, approximate RAM and this site’s storage quota. Public IP lookup is optional and contacts ipify.org; MAC address and local IP are not exposed by browsers.
- AI Tools category includes four local prompt builders, a Grammar & Style Checker and a Gemini AI Quiz Game. The checker sends text to LanguageTool and quiz generation sends topic/settings through the backend to Gemini only after explicit visitor consent.
- Express health/contact/quiz API with validation, rate limits, security headers and optional Supabase storage. Tool files are not sent to that API; quiz topics are forwarded to Gemini only after consent.

## Checks run for the 2026-10-22 SEO and tool update

| Check | Result |
|---|---|
| `npm run typecheck` | Passed |
| `npm run lint` | Passed with no warnings |
| `npm run build` | Passed; 42 pre-rendered pages plus `404.html` were generated. Sitemap/canonical output was skipped because `VITE_SITE_URL` is empty. The WebAssembly runtime asset is large (about 27 MB before compression). |
| Dependency install audit | npm reported 15 findings (7 moderate, 6 high, 2 critical); they were not auto-fixed. Review with `npm audit` before deployment. |
| Unit and browser tests | Not run in this update. |

Older test notes in git history refer to a previous 10-tool version and should not be used as verification of the current tools.

## Before launch

1. Configure the real HTTPS domain as `VITE_SITE_URL`, rebuild, and verify canonical URLs, sitemap and robots.txt.
2. Add the domain to Google Search Console, submit `/sitemap.xml`, inspect regional and priority tool pages, and review indexing and search queries after launch.
3. Set the real operator name, address and working contact details. Review privacy and legal pages for the markets served.
4. Recheck FBR salary slabs after each Finance Act and keep the year, source and verification date in sync on the calculator and Pakistan guide.
5. Keep AdSense off until the account is approved, the publisher and slot IDs are real, privacy disclosures are correct, and regional consent is handled with a Google-certified CMP where required.
6. Rankings, AdSense approval and revenue are not guaranteed. Use Search Console data and genuine user feedback to decide what content to expand.

## Known limitations

- HEIC decoding depends on browser and operating-system support.
- PDF compression is best-effort structural optimization and cannot downsample embedded images.
- Pages use pre-rendered HTML shells followed by a client-rendered React app; this is not full server-side rendering.
