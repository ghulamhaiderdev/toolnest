export interface RegionalSection {
  heading: string;
  paragraphs: string[];
  toolSlugs: string[];
}

export interface RegionalFaq { q: string; a: string; }
export interface RegionalReference { label: string; url: string; }

export interface RegionPage {
  path: string;
  audience: string;
  title: string;
  description: string;
  intro: string;
  sections: RegionalSection[];
  faqs: RegionalFaq[];
  references: RegionalReference[];
}

/** Distinct use cases and source links; these are English pages, not alternate translations. */
export const REGION_PAGES: RegionPage[] = [
  {
    path: '/europe',
    audience: 'Europe',
    title: 'Free Online Tools for Europe | ToolNest',
    description: 'Free browser tools for people in Europe: EU VAT estimates, cross-border invoice drafts, PDF and image tools, WebP conversion and loan calculations.',
    intro: 'Use practical browser-based tools for everyday work in Europe. Estimate VAT, prepare a cross-border invoice draft, convert files and calculate loan payments without creating an account.',
    sections: [
      {
        heading: 'VAT and invoicing estimates for EU businesses',
        paragraphs: [
          'The EU VAT Calculator helps separate net, VAT and gross amounts using a country’s standard rate or a rate you enter. The Cross-Border B2B Invoice tool creates a printable estimate and shows a potential reverse-charge line only after you confirm that you checked the buyer’s VAT ID and verified that the transaction qualifies.',
          'These tools do not determine the VAT treatment for your transaction. Country presets cover EU standard rates; the UK, Norway, Switzerland and other non-EU countries need separate local rates and rules. Reduced rates and special territories also need checking. Confirm current rules with the European Commission or your national tax authority before issuing an invoice.',
        ],
        toolSlugs: ['eu-vat-calculator', 'cross-border-b2b-invoice'],
      },
      {
        heading: 'Prepare documents and images on your device',
        paragraphs: [
          'Merge or split PDFs, turn photos into PDFs, compress common image formats or convert HEIC photos to JPG when your browser supports that format. File processing takes place in the browser, so your documents are not sent to ToolNest.',
          'PDF compression is best-effort structural optimization and may not reduce scanned files. HEIC decoding depends on browser and operating-system support.',
        ],
        toolSlugs: ['merge-split-pdf', 'pdf-compressor', 'image-to-pdf', 'image-compressor', 'heic-to-jpg', 'background-remover-hd', 'passport-photo-resizer', 'csv-cleaner', 'system-information-checker'],
      },
      {
        heading: 'Estimate a fixed-rate loan payment',
        paragraphs: [
          'The Loan & Mortgage Calculator estimates regular principal and interest payments from the amount financed, rate and term. Choose a display currency such as EUR or GBP; the currency setting only changes how amounts are displayed and does not convert money.',
          'The estimate excludes taxes, insurance, fees and variable-rate changes. Compare it with a lender’s European Standardised Information Sheet and offer before making a borrowing decision.',
        ],
        toolSlugs: ['loan-mortgage-calculator', 'percentage-calculator', 'compound-interest-calculator'],
      },
    ],
    faqs: [
      { q: 'Are these tools free to use in Europe?', a: 'Yes. The listed tools are available without an account. Any future advertising does not change the calculator results.' },
      { q: 'Does the VAT calculator give tax advice?', a: 'No. It provides arithmetic estimates. Place-of-supply rules, reduced rates, exemptions and special territories may change the VAT treatment.' },
      { q: 'Are uploaded files stored?', a: 'Files used in the image and PDF tools are processed in your browser and are not uploaded to ToolNest.' },
    ],
    references: [
      { label: 'European Commission VAT rates', url: 'https://europa.eu/youreurope/business/finance-and-tax/vat/vat-rules-rates/index_en.htm' },
      { label: 'European Commission cross-border VAT guidance', url: 'https://europa.eu/youreurope/business/finance-and-tax/vat/cross-border-vat/' },
      { label: 'VIES VAT number validation', url: 'https://ec.europa.eu/taxation_customs/vies/?locale=en' },
    ],
  },
  {
    path: '/pakistan',
    audience: 'Pakistan',
    title: 'Free Online Tools for Pakistan | ToolNest',
    description: 'Free browser tools for Pakistan: salary tax and electricity bill estimates, loan calculations, passport photo resizing, CSV cleanup and private file tools.',
    intro: 'Find useful tools for everyday work in Pakistan: estimate salary tax and electricity costs, resize a passport photo, clean CSV files, calculate loan payments and prepare documents in your browser.',
    sections: [
      {
        heading: 'Estimate salaried income tax in Pakistan',
        paragraphs: [
          'Enter a monthly or annual taxable salary in PKR to see an estimated yearly and monthly income tax calculation using the published Federal Board of Revenue salary slabs for Tax Year 2027 (1 July 2026 to 30 June 2027). The slab source and its verification date are shown on the calculator page.',
          'This estimate does not account for deductions, tax credits, non-salary income or individual circumstances. The FBR rate card is a facilitation document; the Income Tax Ordinance, 2001 as amended prevails. Verify the current rules with FBR or a qualified tax professional.',
        ],
        toolSlugs: ['pakistan-salary-tax-calculator'],
      },
      {
        heading: 'Estimate an electricity bill in PKR',
        paragraphs: [
          'Enter units, the applicable per-unit rate, fixed charges, fuel adjustment and any other charges from your current bill to get an itemized estimate. Rates can vary by provider, tariff category and month.',
          'The calculator does not automatically update tariffs or reproduce every slab, subsidy, tax and adjustment. Use the latest NEPRA schedule and your provider bill to confirm the figures.',
        ],
        toolSlugs: ['pakistan-electricity-bill-calculator'],
      },
      {
        heading: 'Work with PKR amounts and everyday documents',
        paragraphs: [
          'Use the Loan & Mortgage Calculator with PKR display formatting for an estimate of fixed-rate monthly payments. It does not include bank fees, takaful or insurance, taxes, changing rates or lender-specific terms.',
          'Resize a passport photo to a custom print size, clean CSV data, compress images, convert formats, combine PDF pages or create a PDF from photos. Files are processed locally in your browser. The Word Counter also supports Unicode text, including Urdu; counting can differ slightly from word-processing apps.',
        ],
        toolSlugs: ['loan-mortgage-calculator', 'image-compressor', 'image-to-pdf', 'merge-split-pdf', 'background-remover-hd', 'passport-photo-resizer', 'csv-cleaner', 'word-counter'],
      },
      {
        heading: 'Use developer and small-business utilities',
        paragraphs: [
          'Format JSON, encode URLs, create QR codes or draft an invoice estimate for an EU cross-border B2B transaction. The invoice tool is designed for EU VAT scenarios; it does not calculate Pakistan sales tax or determine Pakistani tax obligations.',
          'ToolNest is an independent site and is not affiliated with FBR or a government body. Its calculators are for estimates and general information, not professional advice.',
        ],
        toolSlugs: ['json-formatter', 'url-encoder-decoder', 'qr-code-generator', 'csv-cleaner', 'system-information-checker', 'cross-border-b2b-invoice'],
      },
    ],
    faqs: [
      { q: 'Which tax year does the salary calculator cover?', a: 'Tax Year 2027, covering 1 July 2026 through 30 June 2027. The calculator links to the FBR rate card and identifies its verification date.' },
      { q: 'Can I enter salary in PKR?', a: 'Yes. The Pakistan salary tax calculator displays amounts in PKR. The loan calculator can also format estimates as PKR.' },
      { q: 'Can I count Urdu text?', a: 'Yes. The Word Counter uses browser Unicode word segmentation and can process Urdu text locally.' },
      { q: 'Are electricity rates automatically kept current?', a: 'No. Enter the latest rates and charges for your provider from a recent bill or NEPRA schedule.' },
    ],
    references: [
      { label: 'FBR Withholding Income Tax Rate Card · Tax Year 2027', url: 'https://download1.fbr.gov.pk/Docs/202681113864992WithholdingTaxRatesCard2027.pdf' },
      { label: 'Federal Board of Revenue', url: 'https://www.fbr.gov.pk/' },
      { label: 'NEPRA electricity tariff schedule', url: 'https://www.nepra.org.pk/tariff/Tariff/Ex-WAPDA%20DISCOS/2026/TRF-100%20XWDISCOS%20AND%20KE%20RATIONALIZATION%20OF%20TARIFF%2011-02-2026%202935-57.pdf' },
    ],
  },
];

export function getRegionPage(path: string): RegionPage | undefined {
  return REGION_PAGES.find((page) => page.path === path);
}
