# AdSense preparation

Ads are **off** by default. Nothing from Google loads until AdSense is configured and a visitor accepts the current consent flow.

To switch on, all of these are required:
1. Your own AdSense account that Google has approved for your domain (approval is Google's decision and is not guaranteed; follow the current AdSense program policies and make sure the site has enough useful original content).
2. `VITE_ADSENSE_ENABLED=true`, `VITE_ADSENSE_CLIENT=ca-pub-XXXXXXXXXXXXXXXX` (your real id) and `VITE_ADSENSE_SLOT_IN_CONTENT=<slot id>` in the frontend environment, then rebuild.
3. Consent: the build includes a basic consent banner (`ConsentBanner`) that appears only when ads are enabled. The ad script is loaded only after "Accept ads", and "Ad settings" in the footer lets people change their mind. **The built-in banner is not a Google-certified CMP. Before serving personalized ads to visitors in the EEA, UK or Switzerland, use a Google-certified CMP integrated with the IAB TCF and review Google's current consent requirements.** Do not treat this simple banner as sufficient for those regions.
4. Update the Privacy Policy with the AdSense details (the page already switches its wording when ads are enabled). Add an `ads.txt` file at the site root (`frontend/public/ads.txt`) containing the exact line shown in your AdSense account.
5. Do not click your own ads and do not ask others to.

Revenue depends on traffic, country mix, user intent, advertiser demand, consent choices and policy compliance. The PKR 100,000 monthly figure is a goal, not a forecast or expected outcome. SEO work cannot guarantee AdSense approval, rankings or earnings.

## Content and placement

- Keep the tools as the main content and make any ad clearly distinguishable from buttons, navigation, file downloads and calculator results. Never ask visitors to click or view ads.
- Do not show ads on empty, broken, misleading or ad-only pages. Review the rendered placement on phones and desktop after enabling the real slot.
- Keep regional guides useful and sourced. Do not make pages solely to attract search traffic or promise income, tax savings or regulatory outcomes.
- Recheck current AdSense program policies before enabling ads or changing placements.
