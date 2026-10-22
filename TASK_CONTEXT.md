# ToolNest — project context for task requests

Use this file as a quick handoff when asking for changes to this repository. It describes the project layout and conventions; check the source and current docs before relying on details that can change.

## Project at a glance

ToolNest is a monorepo for free browser-based utilities. The frontend is React 19, TypeScript, Vite, and Tailwind. An Express API provides health, contact-form and optional Gemini quiz endpoints. Shared metadata and Pakistan salary-tax logic live in a workspace used by the site and build script.

Most tools run locally in the browser; the frontend tools do not depend on the API. The backend is needed for contact-message submission and Gemini quiz generation. Ads are disabled by default.

## Layout and likely edit locations

| Area | Location | Purpose |
|---|---|---|
| Tool metadata and page copy | `shared/src/tools.ts` | Routes, descriptions, instructions, examples, FAQs, limitations, related tools |
| Static pages metadata | `shared/src/pages.ts` | About, contact, legal and other informational pages |
| Shared search/SEO helpers | `shared/src/seo.ts`, `shared/src/index.ts` | Reusable shared exports |
| Pakistan salary-tax slabs | `shared/src/pkSalaryTax.ts` | Slabs, source citation and verification date; tax updates also affect examples and tests |
| Tool interfaces | `frontend/src/tools/<tool>/Tool.tsx` | Individual interactive tool UI |
| Tool calculations | `frontend/src/tools/<tool>/logic.ts` | Pure tool logic, generally paired with `logic.test.ts` |
| Tool route registration | `frontend/src/tools/registry.ts` | Lazy-loaded tool component mapping |
| Site pages | `frontend/src/pages/` | Home, directory, categories, tool route, contact, informational pages and 404 |
| Shared layout and UI | `frontend/src/components/` | Header, footer, consent, cards, fields, buttons and tool page shell |
| Site configuration | `frontend/src/config/site.ts`, `frontend/src/config/ads.ts` | Public environment values and ad gating |
| SEO and prerendering | `frontend/src/lib/seo.ts`, `frontend/scripts/postbuild.ts` | Browser SEO helpers; generated route HTML, sitemap, robots and 404 |
| Backend routes/config | `backend/src/` | Express app, health/contact routes, validation/configuration and message storage |
| Backend database setup | `backend/supabase/schema.sql` | Optional Supabase contact-message table setup |
| Browser end-to-end checks | `frontend/e2e/` | Playwright site flows |
| Project operations and status | `docs/` | Deployment, SEO, ads, costs, tax sources and recorded project status |

Tool directory IDs and tool component keys must stay in sync with the shared tool metadata and `frontend/src/tools/registry.ts`.

## Current tools

The catalog currently has 29 tools across Developer, Image & PDF, Calculators, Text & utilities and AI tools. Read `README.md` and `shared/src/tools.ts` for the current complete list; do not rely on a duplicated list here.

Tool routes are documented in `README.md` and defined with their written content in `shared/src/tools.ts`.

## Project conventions

- Keep calculation and transformation code in pure `logic.ts` modules where practical, with focused unit tests alongside them.
- Keep tool UI in its own `Tool.tsx`; tools are lazy-loaded individually through the registry.
- Keep user-facing tool copy and metadata in the shared source so the app and prerendered pages agree.
- Keep CSS colors in the variables in `frontend/src/index.css`; the site supports light and dark themes.
- The frontend environment variables are public build-time values (`VITE_*`). Never put server secrets in the frontend. The Supabase service-role key belongs only in the backend environment.
- Preserve browser-local behavior for tools unless a task explicitly calls for a backend dependency.
- Use the existing tests as the expected behavior contract when changing tool logic. Update tax source details and boundary cases when tax slabs change.

## Useful commands

Run these from the repository root:

```sh
npm install
npm run dev                 # frontend at http://localhost:5173
npm run build               # frontend typecheck, Vite build and postbuild generation
npm run typecheck           # frontend TypeScript check
npm run lint                # frontend lint
npm test                    # frontend unit tests
npm run test:e2e            # Playwright browser checks
npm run dev:api             # optional API at http://localhost:4000
npm run build:api           # backend build
npm run test:api            # backend tests
```

The root scripts for typecheck, lint, test and build target the frontend. Backend checks have separate scripts. See each workspace `package.json` for the exact commands.

## Configuration and external services

- Frontend example configuration: `frontend/.env.example` (`VITE_SITE_URL`, operator details, contact email, optional API URL and ads settings).
- Backend example configuration: `backend/.env.example` (port, CORS, proxy and optional Supabase settings).
- The backend can be omitted for most tools. Contact submissions need an API or a configured contact email; Gemini quiz generation needs a backend with `GEMINI_API_KEY` set server-side.
- AdSense is opt-in and requires valid publisher/slot configuration and appropriate consent setup. See `docs/ADSENSE.md`.
- Deployment instructions and open launch tasks are in `docs/DEPLOYMENT.md` and `docs/STATUS.md`.

## Known project status and caveats

`docs/STATUS.md` records a review dated **2026-10-12**. It says the project was not deployed and that full npm/Vite checks, real Vitest runs, backend tests, Playwright, real-device/browser review, and accessibility/performance audits had not been completed in that review environment. Treat that as a dated report, not a fresh verification; rerun relevant checks before making claims about current status.

The Pakistan salary tax source in `docs/TAX-SOURCES.md` and `shared/src/pkSalaryTax.ts` was recorded as checked against the FBR Tax Year 2027 rate card on 2026-10-12. Tax rules are time-sensitive; re-verify the official source before changing or presenting them as current.

Other documented launch dependencies include the production domain and site URL, operator/legal details, selecting a contact submission method, and reviewing legal pages. Ads remain off by default.

## How to give a task

You can refer to a specific feature or file and state the outcome you want. If you do not name files, I can trace the relevant implementation from this map. Include any constraints such as visual behavior, supported browsers, or whether you want tests run. I should inspect the current code and relevant docs before editing, and report what changed plus checks actually performed.
