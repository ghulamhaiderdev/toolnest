# Deployment guide

The repository is configured for a Vercel deployment from the GitHub monorepo. The frontend is built as static files, and the Express API is exposed as a Vercel serverless function at the same origin.

## 1. Prepare Supabase

1. Create a Supabase project.
2. Run `backend/supabase/schema.sql` and then `backend/supabase/analytics.sql` in the SQL editor.
3. Copy the project URL and service-role key from Supabase settings. The service-role key is server-only; never add it to a `VITE_` variable or commit it.

## 2. Connect GitHub to Vercel

1. Push this repository to your personal GitHub account.
2. In Vercel, choose **Add New → Project**, import `ghulamhaiderdev/toolnest`, and keep the repository root as the project root.
3. The committed `vercel.json` sets `npm ci`, `npm run build`, and `frontend/dist`. Select Node.js 20 or newer if Vercel asks for a runtime version.
4. Add the environment variables below to Vercel's Production environment (and Preview if you want protected preview dashboards).
5. Deploy. Vercel will automatically build new deployments when commits are pushed to the connected branch.

### Vercel environment variables

Frontend build variables (see `frontend/.env.example`):

- `VITE_SITE_URL=https://your-domain.example`
- `VITE_OPERATOR_NAME`, `VITE_OPERATOR_ADDRESS`, and `VITE_CONTACT_EMAIL`
- Leave `VITE_API_URL` empty: the API runs on the same Vercel origin.

Backend runtime variables:

- `NODE_ENV=production`
- `TRUST_PROXY=1`
- `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`
- `ADMIN_USERNAME=admin` (or choose another username)
- `ADMIN_PASSWORD` — set a unique password of at least 16 characters.
- `ADMIN_SESSION_SECRET` — set a separate random secret of at least 32 characters.
- `CORS_ORIGINS` may list exact allowed origins; same-origin requests are also supported.

Generate secrets locally with:

```bash
openssl rand -base64 24
openssl rand -hex 32
```

Use the first value for `ADMIN_PASSWORD` and the second for `ADMIN_SESSION_SECRET`. Set them directly in Vercel's environment-variable settings; do not put them in frontend variables, source code, or GitHub. The admin login is at `/admin`; there is no built-in password. Its username is the configured `ADMIN_USERNAME` (defaults to `admin`).

The analytics API stores daily counts by tool and referrer hostname only. It does not store raw URLs, IP addresses, unique visitor IDs, or analytics cookies. New deployments begin collecting views after the Supabase SQL setup and environment variables are in place.

## 3. Local backend and dashboard

```bash
cp backend/.env.example backend/.env
# Fill in Supabase and admin environment variables in backend/.env.
npm run dev:api
npm run dev
```

The Vite development proxy sends `/api/v1` requests to `http://localhost:4000`. Open `http://localhost:5173/admin` and sign in with the configured backend username and password.

## 4. Other backend hosts

The Express server can also run on a Node 20+ host:

```bash
npm ci
npm run build -w backend
npm run start -w backend
```

Set the same backend variables above, plus `PORT` and the exact frontend origin in `CORS_ORIGINS`. Set `VITE_API_URL` to the HTTPS API origin and rebuild the frontend. Keep the backend and frontend on the same site when possible so the secure admin session cookie works reliably.

## 5. Google Search Console

1. Add your domain as a Domain property (DNS TXT verification) or URL-prefix property.
2. In Sitemaps, submit `https://your-domain.example/sitemap.xml`.
3. In URL Inspection, test a tool page and request indexing.
4. Check the Pages and Experience reports after a few days.

## 6. AdSense

Follow `docs/ADSENSE.md`. Only after Google approves your site and a consent setup is in place.

## 7. Checklist before announcing the site

- [ ] `npm ci`, `npm run build`, `npm test`, `npm run lint`, `npm run test:e2e`, `npm run test:api` all pass on your machine
- [ ] Opened every tool on a real phone (Android and iPhone) and a desktop browser
- [ ] `VITE_SITE_URL`, operator details and contact email set; Privacy/Terms reviewed
- [ ] FBR slabs re-checked (`docs/TAX-SOURCES.md`)
- [ ] Unknown URL returns HTTP 404; `https://your-domain/sitemap.xml` and `/robots.txt` load
- [ ] Confirm `/admin`, `/api/v1/health`, and `/api/v1/admin/session` behave as expected; unauthenticated requests cannot read `/api/v1/admin/analytics`
- [ ] Review the privacy policy and tool output on desktop and mobile
- [ ] Follow `docs/ADSENSE.md` before enabling ads
