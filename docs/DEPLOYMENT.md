# Deployment guide

Nothing has been deployed from this repository. These are the steps to do it yourself.

## 1. Frontend on Cloudflare Pages (static, low cost)

1. Push the repository to GitHub/GitLab.
2. Cloudflare dashboard → Workers & Pages → Create → Pages → connect the repo.
3. Build settings: root directory `/` (monorepo root), build command `npm ci && npm run build -w frontend`, output directory `frontend/dist`. Node 20 or newer (set `NODE_VERSION=22` as an environment variable).
4. Environment variables (Production), see `frontend/.env.example`: `VITE_SITE_URL`, `VITE_OPERATOR_NAME`, `VITE_OPERATOR_ADDRESS`, `VITE_CONTACT_EMAIL`, optional `VITE_API_URL`, ads variables (leave off).
5. Custom domain: Pages project → Custom domains → add your domain and follow the DNS instructions. HTTPS certificates are issued automatically by Cloudflare; confirm the padlock and enable "Always use HTTPS" in the zone settings.
6. Other static hosts (Netlify, Vercel, GitHub Pages) also work: the output is plain files. Use the same build command and make sure unknown URLs return `404.html` with status 404. Check the host's current free-tier limits first.

Free-tier limits for Cloudflare Pages as documented on 2026-10-12: 500 builds per month, 20,000 files per site, 25 MiB per file. Providers change plans, so re-check before relying on them.

## 2. Backend (needed for the contact form API or Gemini quiz generation)

Most browser-based tools need no server. Deploy the backend for `POST /api/v1/contact` and Gemini quiz generation.

1. Create a Supabase project, run `backend/supabase/schema.sql` in the SQL editor (it enables row level security with no public policies).
2. Pick any host that runs Node 20+ (Render, Railway, Fly.io, a small VPS...). Check its current free-tier terms (sleeping, hours, regions) yourself.
3. Build `npm ci && npm run build -w backend`, start `npm run start -w backend`.
4. Environment variables: `NODE_ENV=production`, `PORT` (host usually sets it), `TRUST_PROXY=1` behind a proxy, `CORS_ORIGINS=https://your-domain` (exact origins, no wildcards), `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, and optionally `GEMINI_API_KEY` from Google AI Studio. **Keep both the service role key and Gemini key on the backend host; never use a `VITE_` variable for secrets.** Gemini requests use the site operator’s quota and may incur charges.
5. Put `VITE_API_URL=https://your-api-host` in the frontend environment and rebuild. Test `GET /api/v1/health` and `GET /api/v1/quiz/availability` over HTTPS. Include your site origin in backend `CORS_ORIGINS`.

If you skip the backend, set `VITE_CONTACT_EMAIL` and the contact page shows a mailto button.

## 3. Google Search Console

1. Add your domain as a Domain property (DNS TXT verification) or URL-prefix property.
2. Sitemaps → submit `https://your-domain/sitemap.xml`.
3. URL Inspection → test a tool page → Request indexing.
4. Check the Pages and Experience reports after a few days.

## 4. AdSense

Follow `docs/ADSENSE.md`. Only after Google approves your site and a consent setup is in place.

## 5. Checklist before announcing the site

- [ ] `npm install`, `npm run build`, `npm test`, `npm run lint`, `npm run test:e2e`, `npm run test:api` all pass on your machine
- [ ] Opened every tool on a real phone (Android and iPhone) and a desktop browser
- [ ] `VITE_SITE_URL`, operator details and contact email set; Privacy/Terms reviewed
- [ ] FBR slabs re-checked (`docs/TAX-SOURCES.md`)
- [ ] Unknown URL returns HTTP 404; `https://your-domain/sitemap.xml` and `/robots.txt` load
