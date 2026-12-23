# ToolNest

Free online tools that mostly run in the browser. The Grammar & Style Checker sends text to LanguageTool only after the visitor consents and starts a check. Monorepo:

```
toolnest/
├── frontend/   React 19 + TypeScript + Vite + Tailwind CSS (the website, all 29 tools)
├── backend/    Express + TypeScript + Zod API (health, contact, analytics/admin and optional Gemini quiz)
├── shared/     Code used by both the site and the build script (tool registry, FBR slabs, SEO helpers)
└── docs/       Deployment, SEO, AdSense, tax sources, costs, project status
```

## The twenty-nine tools

| Route | Tool |
|---|---|
| `/tools/json-formatter` | JSON Formatter & Validator |
| `/tools/word-counter` | Word & Character Counter |
| `/tools/image-compressor` | Image Compressor + WebP Converter |
| `/tools/percentage-calculator` | Percentage Calculator |
| `/tools/url-encoder-decoder` | URL Encoder / Decoder |
| `/tools/base64-encoder-decoder` | Base64 Encoder / Decoder (Unicode) |
| `/tools/qr-code-generator` | QR Code Generator |
| `/tools/compound-interest-calculator` | Compound Interest Calculator |
| `/tools/pakistan-salary-tax-calculator` | Pakistan Salary Tax Calculator (FBR slabs, Tax Year 2027) |
| `/tools/image-to-pdf` | Image to PDF Converter |
| `/tools/password-generator` | Password Generator |
| `/tools/eu-vat-calculator` | EU VAT Calculator |
| `/tools/cross-border-b2b-invoice` | Cross-Border B2B Invoicing & VAT Calculator |
| `/tools/pdf-compressor` | PDF Compressor |
| `/tools/heic-to-jpg` | HEIC to JPG Converter |
| `/tools/merge-split-pdf` | Merge PDF + Split PDF |
| `/tools/loan-mortgage-calculator` | Loan & Mortgage Calculator |
| `/tools/meta-tag-serp-preview` | Meta Tag & SERP Preview Tool |
| `/tools/background-remover-hd` | HD Background Remover |
| `/tools/pakistan-electricity-bill-calculator` | Pakistan Electricity Bill Calculator |
| `/tools/passport-photo-resizer` | Passport Photo Resizer |
| `/tools/csv-cleaner` | CSV Cleaner |
| `/tools/system-information-checker` | System Information Checker |
| `/tools/ai-prompt-builder` | AI Prompt Builder |
| `/tools/ai-email-prompt-builder` | AI Email & Reply Prompt Builder |
| `/tools/ai-product-description-prompt-builder` | AI Product Description Prompt Builder |
| `/tools/ai-study-helper-prompt-builder` | AI Study Helper Prompt Builder |
| `/tools/grammar-style-checker` | Grammar & Style Checker |
| `/tools/gemini-quiz-game` | Gemini AI Quiz Game |

The Grammar & Style Checker sends text directly to the LanguageTool public API only after consent and a button click. The Gemini AI Quiz Game sends a topic and quiz settings through the backend to Google only after consent; set `GEMINI_API_KEY` on the backend to enable generation. See the [privacy policy](frontend/src/pages/Info.tsx) and tool pages for details.

Other pages: `/` home, `/tools` searchable directory, `/category/:id`, `/europe`, `/pakistan`, `/about`, `/contact`, `/privacy-policy`, `/terms`, `/disclaimer`, `/admin` (private), 404.

## Quick start

```bash
npm install                 # installs all workspaces
cp frontend/.env.example frontend/.env
npm run dev                 # site at http://localhost:5173
npm test                    # unit tests (vitest)
npm run typecheck && npm run lint
npm run build               # type-check + vite build + pre-render pages, sitemap, robots
npm run test:e2e            # Playwright (builds and previews the site first; run `npx playwright install` once)

# optional API
cp backend/.env.example backend/.env
npm run dev:api             # http://localhost:4000/api/v1/health
npm run test:api
```

The System Information Checker exports its current report as a PDF. The private admin dashboard is at `/admin`; it requires Supabase and backend-only `ADMIN_PASSWORD` and `ADMIN_SESSION_SECRET` values. See [the deployment guide](docs/DEPLOYMENT.md) for Vercel/GitHub setup and secret generation. Analytics stores daily tool views and referrer hostnames only—no visitor IDs or raw referrer URLs.

Requires Node 20+ (22 recommended).

## Design

Distinctive, mobile-first workbench styling with light and dark themes (light by default, switchable in the header), large tap targets, a hamburger menu on phones and tables that scroll sideways instead of breaking the page. Fonts are bundled with the site (Inter via `@fontsource-variable/inter`) so no request goes to a third-party font server, which matters for European visitors. Colours are defined once as CSS variables in `frontend/src/index.css`.

## Where things are

- `shared/src/tools.ts` – metadata and written content (intro, steps, examples, limits, FAQs, related tools) for every tool. Used by the pages, the pre-render script and the sitemap.
- `shared/src/pkSalaryTax.ts` – the FBR slabs with their source and verification date. **Update this file when a new Finance Act changes the slabs.** See `docs/TAX-SOURCES.md`.
- `docs/THIRD-PARTY-MODELS.md` – AI model/runtime licensing and first-use download details for the background remover.
- `frontend/src/tools/<tool>/logic.ts` – pure logic, unit-tested. `Tool.tsx` is the interface. Each tool is a separate lazy-loaded chunk.
- `frontend/scripts/postbuild.ts` – writes one HTML file per route with its own title, description, canonical, Open Graph, JSON-LD and plain-HTML content, plus `sitemap.xml`, `robots.txt` and `404.html`.
- `frontend/src/config/ads.ts` – AdSense switches (off by default).

## Docs

- `docs/STATUS.md` – what is done, what was actually tested, what is not, launch blockers
- `docs/DEPLOYMENT.md` – hosting, domain, HTTPS, environment variables, Search Console, AdSense steps
- `docs/SEO.md`, `docs/ADSENSE.md`, `docs/TAX-SOURCES.md`, `docs/COSTS.md`
