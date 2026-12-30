import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { STATIC_PAGES, TOOLS } from '@toolnest/shared';
import { SITE } from '@/config/site';
import { ADS } from '@/config/ads';
import { useSeo } from '@/lib/seo';
import { InfoSidebar } from '@/components/layout/InfoSidebar';

function Page({ path, h1, children }: { path: string; h1: string; children: ReactNode }) {
  const meta = STATIC_PAGES.find((p) => p.path === path);
  useSeo({ title: meta?.title ?? h1, description: meta?.description ?? '', path });
  return (
    <div className="container-page py-8 sm:py-10">
      <div className="grid gap-6 lg:grid-cols-[210px_minmax(0,1fr)]">
        <InfoSidebar />
        <div className="max-w-3xl">
        <h1 className="text-3xl font-extrabold text-ink sm:text-4xl">{h1}</h1>
        <div className="prose-page mt-6">{children}</div>
        </div>
      </div>
    </div>
  );
}

function Operator() {
  if (!SITE.operatorName && !SITE.operatorAddress && !SITE.contactEmail) return null;
  return (
    <>
      <h2>Who runs ToolNest</h2>
      <p>
        {SITE.operatorName && <>{SITE.operatorName}<br /></>}
        {SITE.operatorAddress && <>{SITE.operatorAddress}<br /></>}
        {SITE.contactEmail && <>Email: <a href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a></>}
      </p>
    </>
  );
}

export function About() {
  return (
    <Page path="/about" h1="About ToolNest">
      <p>
        ToolNest is a small collection of free online tools: {TOOLS.length} of them today, covering JSON, text, images, PDFs, QR codes, URL and Base64 conversion, percentages, savings growth and Pakistan salary tax.
      </p>
      <h2>How the tools work</h2>
      <p>
        Most tools run entirely in your web browser. The Grammar & Style Checker sends text to LanguageTool only after consent. Gemini quiz generation sends the topic and quiz settings through our server to Google only after consent. Both tools explain this before sending.
      </p>
      <h2>Who it is for</h2>
      <p>
        ToolNest is written for people in Pakistan and Europe, and anyone else who wants a quick, clear tool without creating an account. Pages are designed to work on phones, with readable text and large tap targets.
      </p>
      <p><Link to="/pakistan">Pakistan tools</Link> explain the current salary tax estimate and local currency support. <Link to="/europe">Europe tools</Link> collect EU VAT estimates, invoice drafts and document utilities with relevant limitations and official references.</p>
      <h2>Being honest about limits</h2>
      <p>
        Each tool page lists what the tool cannot do. Calculators give estimates, not professional advice. The salary tax calculator shows the official source of its slabs and the date they were last checked, so you can verify them yourself.
      </p>
      <Operator />
      <p>Found a bug or want a new tool? <Link to="/contact">Contact us</Link>.</p>
    </Page>
  );
}

export function Disclaimer() {
  return (
    <Page path="/disclaimer" h1="Disclaimer">
      <p>The tools and information on ToolNest are provided for general information only.</p>
      <h2>Not professional advice</h2>
      <p>
        Results from the calculators (including loan payments, compound interest, VAT, invoice estimates and Pakistan salary tax) are estimates. They are not financial, tax, investment or legal advice. Your real result can differ because of deductions, credits, fees, rate changes, local rules and other factors the tool does not know about.
      </p>
      <h2>Tax information</h2>
      <p>
        The Pakistan salary tax calculator uses the salary slabs published by the Federal Board of Revenue (FBR) in its Withholding Income Tax Rate Card for Tax Year 2027. FBR describes that card as a facilitation document; the Income Tax Ordinance, 2001 as amended is what applies. Tax rules change with each Finance Act. Check with FBR or a qualified tax adviser before you rely on a figure. ToolNest is not affiliated with, or endorsed by, FBR or any government body.
      </p>
      <h2>No warranty</h2>
      <p>
        We try to make the tools correct, but we do not promise that they are free from errors or always available. Use them at your own risk and check important results yourself. Please keep your own copy of any file you convert or compress.
      </p>
      <h2>External links</h2>
      <p>We link to official sources where we can. We are not responsible for the content of other websites.</p>
    </Page>
  );
}

export function Terms() {
  return (
    <Page path="/terms" h1="Terms of Use">
      <p>By using ToolNest you agree to these terms. If you do not agree, please do not use the site.</p>
      <h2>Using the tools</h2>
      <p>The tools are free to use for personal and business purposes. Do not use them to break the law, to harm others, or to try to disrupt the site.</p>
      <h2>Your content</h2>
      <p>
        Most text and files you use in the tools are processed in your browser. The Grammar &amp; Style Checker sends text directly to LanguageTool only after consent. If you consent to generate a quiz, its topic and settings are sent by our server to Google Gemini. ToolNest does not save quiz requests, but Google’s handling depends on your API service tier; see the <a href="https://ai.google.dev/gemini-api/terms" target="_blank" rel="noopener noreferrer">Gemini API terms</a>. You keep all rights to your content, and you are responsible for having the right to use it. If you send us a message through the contact form, we use it only to reply and to improve the site.
      </p>
      <h2>No warranty and limited liability</h2>
      <p>
        The tools are provided "as is". To the extent the law allows, we are not liable for any loss that comes from using the tools or relying on their results. Nothing in these terms limits rights you have under consumer law that cannot be excluded.
      </p>
      <h2>Changes</h2>
      <p>We may update the tools and these terms. The current version is always on this page.</p>
      <Operator />
      <p>See also the <Link to="/disclaimer">Disclaimer</Link> and the <Link to="/privacy-policy">Privacy Policy</Link>.</p>
    </Page>
  );
}

export function Privacy() {
  return (
    <Page path="/privacy-policy" h1="Privacy Policy">
      <p>This page explains what data ToolNest handles. We try to keep it to a minimum.</p>
      <h2>What stays on your device</h2>
      <p>
        Most text, images, JSON, numbers and files that you enter into a tool are processed in your browser and are not sent to our servers.
      </p>
      <p>The Grammar &amp; Style Checker sends text directly to the <a href="https://languagetool.org/" target="_blank" rel="noopener noreferrer">LanguageTool public API</a> only after you check the consent box and press its check button. LanguageTool receives the text and standard request information such as your IP address. LanguageTool says text submitted to its API is not stored; review its <a href="https://languagetool.org/legal/privacy" target="_blank" rel="noopener noreferrer">privacy policy</a> before using it. Do not submit confidential or sensitive text.</p>
      <p>The Gemini AI Quiz Game sends the topic and quiz settings to Google through the ToolNest server only after you check the consent box and generate a quiz. We do not store quiz requests in a database. Google’s data use depends on whether the API project uses free or paid services; on the free tier, prompts and responses may be used to improve Google products. Review the <a href="https://ai.google.dev/gemini-api/terms" target="_blank" rel="noopener noreferrer">Gemini API terms</a>. Do not submit personal or confidential information. The site operator’s API quota may be used and charges may apply.</p>
      <p>The HD Background Remover downloads its AI model from Hugging Face on first use (about 42 MB). The selected photo is processed in your browser and is not uploaded. Your browser requests the model files from Hugging Face, which may receive standard connection information such as your IP address.</p>
      <h2>What the site stores in your browser</h2>
      <ul>
        <li>Your light or dark theme choice (a first-party cookie named "toolnest-theme", kept for one year).</li>
        <li>Your advertising choice, only if ads are switched on (a first-party cookie named "toolnest-ads-consent-v1", kept for one year). Ads load only if you accept.</li>
      </ul>
      <p>These preference cookies use SameSite=Lax. They are not used to track you. Older saved choices are moved from local storage when you next visit; you can clear the cookies in your browser settings.</p>
      <h2>Server logs</h2>
      <p>
        Our web host may keep standard access logs (for example IP address, page requested, time and browser type) for security and to run the service. We do not combine them with other data to identify you.
      </p>
      <h2>Contact form</h2>
      <p>
        If you use the contact form we receive the name, email address and message you enter. We use them only to answer you and keep them only as long as needed for that. Please do not include sensitive personal data.
      </p>
      <h2>Analytics</h2>
      <p>
        We count tool-page opens by tool and day, and record the referring website's hostname when the browser provides one (otherwise it is marked "Direct / unknown"). Only the hostname is sent; full referrer URLs, paths and query strings are not stored. These are aggregate page views, not unique-visitor counts. We do not store IP addresses, browser fingerprints, visitor IDs or analytics cookies in this analytics database. The aggregate counts are stored server-side in Supabase so the site operator can see which tools people visit and where visits come from.
      </p>
      <h2>Advertising</h2>
      {ADS.enabled ? (
        <p>
          ToolNest shows ads from Google AdSense, but only after you choose "Accept ads". Google and its partners may use cookies or similar technologies to show and measure ads. If you reject ads, no ad script is loaded. You can change your choice at any time with "Ad settings" in the footer. See Google's own information about how it uses data from sites that use its services.
        </p>
      ) : (
        <p>
          ToolNest does not show ads at the moment. If we add advertising (for example Google AdSense), we will ask for your consent before loading any ad script, and update this page.
        </p>
      )}
      <h2>Your rights</h2>
      <p>
        Depending on where you live (for example in the European Economic Area or the UK), you may have rights to access, correct or delete personal data we hold about you, and to complain to your local data protection authority. Contact us using the details below to make a request.
      </p>
      <Operator />
      <p>We may update this policy. Material changes will be shown on this page.</p>
    </Page>
  );
}
