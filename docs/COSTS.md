# Cost estimate

Only items marked "verified" were checked against provider documentation on 2026-10-12. Everything else must be checked on the provider's pricing page on the day you buy.

| Item | Estimate | Status |
|---|---|---|
| Frontend hosting (Cloudflare Pages Free) | 0 | Verified limits: 500 builds/month, 20,000 files per site, 25 MiB max file, 100 custom domains per project (docs: developers.cloudflare.com/pages/platform/limits) |
| Domain name | one yearly fee, depends on the extension and registrar | Not verified |
| Backend (only if you want the contact form API) | free tiers exist on several hosts, may sleep when idle or change | Not verified. Alternative: skip the backend and use `VITE_CONTACT_EMAIL` (cost 0) |
| Supabase (only for contact messages) | free plan exists | Not verified (limits and pausing rules change) |
| Email address on your domain | provider dependent | Not verified |
| Legal review of Privacy/Terms | optional but recommended for Europe | n/a |

Realistic minimum to launch: a domain. Everything else can be free at the start.
