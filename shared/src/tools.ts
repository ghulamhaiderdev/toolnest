export type CategoryId = 'developer' | 'image-pdf' | 'calculators' | 'text-utilities' | 'ai-tools';

export interface Category {
  id: CategoryId;
  name: string;
  description: string;
}

export interface Faq {
  q: string;
  a: string;
}

export interface Example {
  title: string;
  input: string;
  output: string;
}

export interface ToolMeta {
  slug: string;
  name: string;
  category: CategoryId;
  /** One line used on cards and lists. */
  short: string;
  metaTitle: string;
  metaDescription: string;
  intro: string;
  howTo: string[];
  examples: Example[];
  limitations: string[];
  faqs: Faq[];
  related: string[];
  /** True when files never leave the browser. */
  localOnly: boolean;
}

export const CATEGORIES: Category[] = [
  { id: 'developer', name: 'Developer', description: 'Format, encode and decode data used in web development.' },
  { id: 'image-pdf', name: 'Image & PDF', description: 'Compress images and build PDFs on your own device.' },
  { id: 'calculators', name: 'Calculators', description: 'Percentages, loans, savings growth, VAT, Pakistan salary tax and utility bills.' },
  { id: 'text-utilities', name: 'Text & utilities', description: 'Check device and browser information, clean CSV files, count text, create QR codes and more.' },
  { id: 'ai-tools', name: 'AI tools', description: 'Check writing, build useful prompts and play topic-based quizzes.' },
];

export const TOOLS: ToolMeta[] = [
  {
    slug: 'json-formatter',
    name: 'JSON Formatter & Validator',
    category: 'developer',
    short: 'Format, validate and minify JSON with clear error messages.',
    metaTitle: 'JSON Formatter & Validator – Free Online | ToolNest',
    metaDescription:
      'Paste JSON to validate it, pretty-print it with 2 or 4 spaces, sort keys or minify it. Runs in your browser; your data is not sent anywhere.',
    intro:
      'Paste JSON to check that it is valid, make it easy to read, or shrink it into one line. If the JSON is broken, the tool points to the line and column where parsing failed.',
    howTo: [
      'Paste or type your JSON in the input box.',
      'Choose an indent size, and tick "Sort keys" if you want keys in alphabetical order.',
      'Press Format to pretty-print it, or Minify to remove all extra spaces.',
      'Copy the result with the Copy button.',
    ],
    examples: [
      { title: 'Format', input: '{"name":"Ali","skills":["js","css"]}', output: '{\n  "name": "Ali",\n  "skills": [\n    "js",\n    "css"\n  ]\n}' },
      { title: 'Invalid JSON', input: "{'name': 'Ali'}", output: 'Error: JSON uses double quotes for keys and strings.' },
    ],
    limitations: [
      'Only strict JSON is accepted. Comments, trailing commas and single quotes are errors.',
      'Very large inputs (many megabytes) can make the page slow because everything runs in your browser.',
      'Numbers larger than 9,007,199,254,740,991 lose precision when parsed by JavaScript.',
    ],
    faqs: [
      { q: 'Is my JSON uploaded to a server?', a: 'No. Parsing and formatting happen in your browser tab.' },
      { q: 'Why does it say my JSON is invalid?', a: 'Common causes are single quotes, trailing commas, unquoted keys and missing brackets. The error message shows the position.' },
      { q: 'What does "Sort keys" do?', a: 'It sorts object keys alphabetically at every level. Array order is never changed.' },
    ],
    related: ['base64-encoder-decoder', 'url-encoder-decoder', 'word-counter'],
    localOnly: true,
  },
  {
    slug: 'word-counter',
    name: 'Word & Character Counter',
    category: 'text-utilities',
    short: 'Count words, characters, sentences and reading time.',
    metaTitle: 'Word & Character Counter – Free Online | ToolNest',
    metaDescription:
      'Count words, characters with and without spaces, sentences, paragraphs and estimated reading time. Works with English and Urdu text in your browser.',
    intro:
      'Type or paste text to see live counts for words, characters, sentences and paragraphs, plus an estimated reading and speaking time.',
    howTo: [
      'Type or paste your text into the box.',
      'The counts update as you type.',
      'Use the Clear button to start again.',
    ],
    examples: [
      { title: 'Short sentence', input: 'Hello world. How are you?', output: '5 words, 25 characters, 2 sentences' },
    ],
    limitations: [
      'Word counting follows the browser’s Unicode word rules. Other programs (Word, Google Docs) may differ by a few words.',
      'Reading time assumes 200 words per minute and speaking time 130 words per minute. These are rough averages.',
      'Sentence counting looks for . ! ? and the Urdu full stop (۔); abbreviations like "Dr." can add extra sentences.',
    ],
    faqs: [
      { q: 'Does it work with Urdu?', a: 'Yes. Words are split using the browser’s Unicode text segmentation, which supports Urdu and many other languages.' },
      { q: 'Is my text saved?', a: 'No. The text stays in the page and is gone when you close or refresh it.' },
      { q: 'How is reading time worked out?', a: 'Word count divided by 200 words per minute, rounded up to the next minute for anything over zero.' },
    ],
    related: ['json-formatter', 'base64-encoder-decoder', 'qr-code-generator'],
    localOnly: true,
  },
  {
    slug: 'image-compressor',
    name: 'Image Compressor + WebP Converter',
    category: 'image-pdf',
    short: 'Compress images and convert JPG, PNG or WebP formats in your browser.',
    metaTitle: 'Image Compressor & WebP Converter – Free Online | ToolNest',
    metaDescription:
      'Compress JPG, PNG and WebP images or convert between formats in your browser. Choose quality and maximum width, compare file size and download. Files are not uploaded.',
    intro:
      'Compress or convert photos and graphics to JPG, PNG or WebP. Images are processed on your device with the browser’s canvas, so they are never uploaded.',
    howTo: [
      'Add up to 10 images (JPG, PNG or WebP, each up to 20 MB).',
      'Pick an output format and a quality level. Lower quality gives a smaller file.',
      'Optionally set a maximum width to scale large photos down.',
      'Press Compress, then download each image.',
    ],
    examples: [
      { title: 'Typical photo', input: 'photo.jpg, 3.2 MB', output: 'Quality 75%, max width 1920 px: a much smaller JPG (exact size depends on the photo)' },
    ],
    limitations: [
      'PNG output is lossless, so quality does not change PNG size. Use JPG or WebP for bigger savings.',
      'Re-compressing an already compressed JPG can lower quality and sometimes makes the file larger.',
      'Transparent areas become white when you choose JPG.',
      'Metadata such as EXIF data is removed. Animated GIFs are not supported.',
    ],
    faqs: [
      { q: 'Are my images uploaded?', a: 'No. Compression runs locally in your browser.' },
      { q: 'Can I convert an image to WebP?', a: 'Yes. Choose WebP as the output format, then compress and download the converted image.' },
      { q: 'Which quality should I use?', a: 'For web photos, 70–85% is a common balance between size and looks. Check the file size before you download.' },
      { q: 'Why is my result bigger than the original?', a: 'The original may already be well compressed. Try a lower quality, a smaller maximum width or WebP.' },
    ],
    related: ['image-to-pdf', 'qr-code-generator', 'percentage-calculator'],
    localOnly: true,
  },
  {
    slug: 'percentage-calculator',
    name: 'Percentage Calculator',
    category: 'calculators',
    short: 'Find a percentage, a percentage change or a total in one step.',
    metaTitle: 'Percentage Calculator – Free Online | ToolNest',
    metaDescription:
      'Calculate X% of a number, what percent one number is of another, percentage increase or decrease, and add or subtract a percentage. Free and instant.',
    intro:
      'Choose the question you want answered, enter two numbers and get the result with the formula used.',
    howTo: [
      'Pick a mode, such as "X% of Y" or "Percentage change".',
      'Enter the two numbers. Commas are allowed (for example 2,400).',
      'Press Calculate to see the answer and the working.',
    ],
    examples: [
      { title: '15% of 2,400', input: 'X = 15, Y = 2400', output: '360' },
      { title: 'Change from 80 to 100', input: 'From 80 to 100', output: '+25%' },
    ],
    limitations: [
      'Results are rounded to at most 6 decimal places.',
      'Percentage change from 0 is undefined, so the tool shows an error instead of a number.',
      'This is a general-purpose calculator, not financial or tax advice.',
    ],
    faqs: [
      { q: 'How do I find 15% of a number?', a: 'Multiply the number by 0.15. For 2,400 that is 360.' },
      { q: 'How is percentage change calculated?', a: '(new − old) ÷ |old| × 100. A positive result is an increase and a negative result a decrease.' },
      { q: 'Is anything stored?', a: 'No. Numbers stay in your browser.' },
    ],
    related: ['compound-interest-calculator', 'pakistan-salary-tax-calculator', 'word-counter'],
    localOnly: true,
  },
  {
    slug: 'url-encoder-decoder',
    name: 'URL Encoder / Decoder',
    category: 'developer',
    short: 'Encode or decode links and query strings safely.',
    metaTitle: 'URL Encoder / Decoder – Free Online | ToolNest',
    metaDescription:
      'Percent-encode or decode URLs and query-string values. Choose full-URL or component mode and handle Unicode text such as Urdu. Runs in your browser.',
    intro:
      'Turn text into a URL-safe form (percent-encoding) or turn encoded text back into readable text. Choose "Component" for query values or "Full URL" to keep the URL structure.',
    howTo: [
      'Paste your text or URL.',
      'Choose Encode or Decode, and Component or Full URL mode.',
      'Copy the result.',
    ],
    examples: [
      { title: 'Encode a query value', input: 'tea & biscuits', output: 'tea%20%26%20biscuits' },
      { title: 'Decode', input: 'caf%C3%A9', output: 'café' },
    ],
    limitations: [
      'Malformed sequences such as "%E0%A4%A" cannot be decoded and show an error.',
      'Full URL mode keeps characters like : / ? & = # unchanged, so it will not make a value safe inside a query string. Use Component mode for that.',
    ],
    faqs: [
      { q: 'Component or Full URL?', a: 'Use Component for a single value (like a search term). Use Full URL when you want to keep the address structure.' },
      { q: 'Does "+" mean a space?', a: 'In HTML form data it does. Tick "Treat + as space" when decoding that kind of data.' },
      { q: 'Is my text sent anywhere?', a: 'No. Encoding and decoding run in your browser.' },
    ],
    related: ['base64-encoder-decoder', 'json-formatter', 'qr-code-generator'],
    localOnly: true,
  },
  {
    slug: 'base64-encoder-decoder',
    name: 'Base64 Encoder / Decoder',
    category: 'developer',
    short: 'Convert text to Base64 and back, with full Unicode support.',
    metaTitle: 'Base64 Encoder / Decoder with Unicode – Free Online | ToolNest',
    metaDescription:
      'Encode text to Base64 or decode Base64 back to text. Supports Unicode (such as Urdu and emoji) and URL-safe Base64. Runs in your browser.',
    intro:
      'Encode text as Base64 or decode Base64 back into text. Text is converted using UTF-8, so non-English characters work correctly.',
    howTo: [
      'Paste text to encode, or Base64 to decode.',
      'Choose Encode or Decode. Tick "URL-safe" if the Base64 uses - and _ instead of + and /.',
      'Copy the result.',
    ],
    examples: [
      { title: 'Encode', input: 'Hello', output: 'SGVsbG8=' },
      { title: 'Unicode', input: 'پاکستان', output: '2b7Yp9qp2LPYqtin2YY=' },
    ],
    limitations: [
      'Base64 is an encoding, not encryption. Anyone can decode it.',
      'Decoding only works when the bytes are valid UTF-8 text. Binary data (like images) is not shown as text.',
      'Whitespace and line breaks inside Base64 input are ignored.',
    ],
    faqs: [
      { q: 'Why does normal btoa() fail on Urdu text?', a: 'btoa() only accepts Latin-1 characters. This tool converts text to UTF-8 bytes first.' },
      { q: 'What is URL-safe Base64?', a: 'A variant that uses - and _ instead of + and /, and often drops the = padding, so it fits inside URLs.' },
      { q: 'Is Base64 secure?', a: 'No. It only changes the format of the data. Never use it to hide passwords.' },
    ],
    related: ['url-encoder-decoder', 'json-formatter', 'qr-code-generator'],
    localOnly: true,
  },
  {
    slug: 'qr-code-generator',
    name: 'QR Code Generator',
    category: 'text-utilities',
    short: 'Turn a link or text into a QR code you can download.',
    metaTitle: 'QR Code Generator – Free PNG & SVG Download | ToolNest',
    metaDescription:
      'Create a QR code from a link or text. Choose size, colours and error correction, then download it as PNG or SVG. Generated in your browser.',
    intro:
      'Create a QR code for a link, phone number, Wi-Fi details or any text. The code is generated in your browser and you can download it as PNG or SVG.',
    howTo: [
      'Enter the text or link you want in the QR code.',
      'Adjust size, colours and error correction if needed.',
      'Scan the preview with your phone to test it, then download.',
    ],
    examples: [
      { title: 'Link', input: 'https://example.com', output: 'A QR code that opens the link when scanned' },
    ],
    limitations: [
      'Keep strong contrast: a dark code on a light background scans best. The tool warns if contrast is low.',
      'Long text makes a denser code that is harder to scan. The limit here is 1,000 characters.',
      'Always test the code with a real phone before printing.',
    ],
    faqs: [
      { q: 'Do these QR codes expire?', a: 'No. The data is stored inside the image itself, not on a server.' },
      { q: 'What is error correction?', a: 'It lets a code still scan when part of it is dirty or covered. Higher levels make the code denser.' },
      { q: 'Is my text uploaded?', a: 'No. The QR code is drawn in your browser.' },
    ],
    related: ['url-encoder-decoder', 'image-compressor', 'base64-encoder-decoder'],
    localOnly: true,
  },
  {
    slug: 'compound-interest-calculator',
    name: 'Compound Interest Calculator',
    category: 'calculators',
    short: 'See how savings grow over time with regular deposits.',
    metaTitle: 'Compound Interest Calculator – Free Online | ToolNest',
    metaDescription:
      'Calculate compound interest with monthly deposits. See the final balance, total deposits, interest earned and a year-by-year table. Works in any currency.',
    intro:
      'Enter a starting amount, an annual rate, a time period and an optional monthly deposit to see how your balance can grow with compounding.',
    howTo: [
      'Enter the starting amount and the yearly interest rate.',
      'Enter the number of years and how often interest compounds.',
      'Optionally add a monthly deposit.',
      'Press Calculate to see the final balance and a yearly breakdown.',
    ],
    examples: [
      { title: 'No deposits', input: '100,000 at 10% for 5 years, compounded yearly', output: '161,051' },
    ],
    limitations: [
      'Assumes a fixed rate for the whole period. Real rates change.',
      'Monthly deposits are added at the end of each month.',
      'Does not include tax, fees or inflation. It is an estimate, not financial advice.',
      'For Islamic or profit-based products, check the provider’s own profit calculation method.',
    ],
    faqs: [
      { q: 'What does compounding frequency mean?', a: 'How often earned interest is added to the balance. More frequent compounding gives slightly more growth.' },
      { q: 'Does it work in PKR?', a: 'Yes. The calculator uses plain numbers, so any currency works.' },
      { q: 'Why does my bank show a different number?', a: 'Banks may use different compounding dates, fees, taxes or rate changes.' },
    ],
    related: ['percentage-calculator', 'pakistan-salary-tax-calculator', 'word-counter'],
    localOnly: true,
  },
  {
    slug: 'pakistan-salary-tax-calculator',
    name: 'Pakistan Salary Tax Calculator',
    category: 'calculators',
    short: 'Estimate income tax on salary using the official FBR slabs, in PKR.',
    metaTitle: 'Pakistan Salary Tax Calculator – Tax Year 2027 (FBR) | ToolNest',
    metaDescription:
      'Estimate salary income tax in Pakistan for Tax Year 2027 (1 July 2026 – 30 June 2027) using slabs from the FBR withholding rate card. Shows a slab-by-slab breakdown.',
    intro:
      'Enter your monthly or yearly salary to estimate income tax for Tax Year 2027 (1 July 2026 to 30 June 2027). The slabs come from the FBR Withholding Income Tax Rate Card, section 149 (Salary).',
    howTo: [
      'Choose whether you are entering a monthly or yearly amount.',
      'Enter your taxable salary in PKR.',
      'Press Calculate to see yearly and monthly tax, take-home pay and a slab-by-slab breakdown.',
    ],
    examples: [
      { title: 'Rs 100,000 per month', input: 'Annual taxable salary Rs 1,200,000', output: 'Annual tax Rs 6,000 (Rs 500 per month)' },
      { title: 'Rs 50,000 per month', input: 'Annual taxable salary Rs 600,000', output: 'Rs 0 tax' },
    ],
    limitations: [
      'This is an estimate. It uses only the salary slabs and does not include deductions, tax credits, rebates, allowances, bonuses taxed separately, other income or any surcharge.',
      'The slabs are for Tax Year 2027 only. Rates change with each Finance Act, so check FBR or a tax professional for your own case.',
      'The FBR card is a facilitation document. The Income Tax Ordinance, 2001, as amended, prevails.',
      'Enter your taxable salary, not necessarily your gross salary. Exempt allowances are not worked out here.',
    ],
    faqs: [
      { q: 'Where do the slabs come from?', a: 'From the official FBR Withholding Income Tax Rate Card (updated up to 30 June 2026 as per Finance Act, 2026), section 149 Salary. The link is shown under the calculator.' },
      { q: 'Is income up to Rs 600,000 a year taxed?', a: 'Under these slabs, taxable salary up to Rs 600,000 a year (Rs 50,000 a month) has a 0% rate.' },
      { q: 'Does this replace a tax adviser?', a: 'No. It gives a quick estimate only. Your actual tax can differ.' },
      { q: 'Is a surcharge included?', a: 'No. The salary section of the FBR card used here lists slab rates only, and this tool applies nothing else.' },
    ],
    related: ['percentage-calculator', 'compound-interest-calculator', 'word-counter'],
    localOnly: true,
  },
  {
    slug: 'image-to-pdf',
    name: 'Image to PDF Converter',
    category: 'image-pdf',
    short: 'Combine photos into one PDF directly on your device.',
    metaTitle: 'Image to PDF Converter – Free, No Upload | ToolNest',
    metaDescription:
      'Combine JPG, PNG and WebP images into one PDF. Choose A4, Letter or image size, reorder pages and download. Processed in your browser, nothing is uploaded.',
    intro:
      'Add images, put them in the order you want and download a single PDF. Everything is built in your browser, so your images are never uploaded.',
    howTo: [
      'Add up to 30 images (JPG, PNG or WebP, each up to 20 MB).',
      'Move images up or down to set the page order, or remove ones you do not need.',
      'Choose page size and margin.',
      'Press Create PDF and download the file.',
    ],
    examples: [
      { title: 'Scanned pages', input: 'page1.jpg, page2.jpg, page3.jpg', output: 'One 3-page PDF in A4 size' },
    ],
    limitations: [
      'Each image becomes one page. Text is not recognised (no OCR).',
      'Very large images make big PDFs and can use a lot of memory on older phones.',
      'WebP images are converted to PNG before they are added.',
    ],
    faqs: [
      { q: 'Are my images uploaded?', a: 'No. The PDF is created locally in your browser.' },
      { q: 'Can I change page order?', a: 'Yes. Use the up and down buttons next to each image.' },
      { q: 'Will quality drop?', a: 'JPG and PNG images are embedded as they are. Only WebP images are re-encoded.' },
    ],
    related: ['image-compressor', 'qr-code-generator', 'word-counter'],
    localOnly: true,
  },
  {
    slug: 'password-generator',
    name: 'Password Generator',
    category: 'text-utilities',
    short: 'Create a random password with the length and characters you choose.',
    metaTitle: 'Password Generator – Secure Random Passwords | ToolNest',
    metaDescription: 'Generate a random password in your browser. Choose its length, character types and whether to avoid confusing characters. Nothing is uploaded or stored.',
    intro: 'Create a unique random password for an account. Choose its length and character types, then copy it into a trusted password manager. Generation happens on your device.',
    howTo: [
      'Choose a password length. Longer random passwords are generally harder to guess.',
      'Select the character types the service accepts. Add symbols when the service allows them.',
      'Choose whether to avoid characters that can be hard to tell apart, such as O and 0.',
      'Select Generate password, then copy it into your password manager.',
    ],
    examples: [
      { title: 'A strong starting point', input: '20 characters · uppercase · lowercase · numbers · symbols', output: 'A newly generated random password appears in the tool.' },
      { title: 'Easy to read aloud', input: '16 characters · letters and numbers · avoid confusing characters', output: 'A newly generated password using the selected character sets.' },
    ],
    limitations: [
      'The password is shown on your screen. Anyone who can see the screen can read it.',
      'The tool does not save or recover generated passwords. Save one in a trusted password manager before closing the page.',
      'The strength label is a rough guide based on length and character choices, not a security audit of the account or service.',
      'Some websites restrict symbols or password length. Follow the requirements of the service where you use it.',
    ],
    faqs: [
      { q: 'Is the generated password sent to ToolNest?', a: 'No. Password generation uses your browser’s secure random number generator. The password is not uploaded or saved by this tool.' },
      { q: 'What password length should I choose?', a: 'Longer random passwords are generally harder to guess. Choose the longest length accepted by the service, and store it in a password manager.' },
      { q: 'Should I use the same password on multiple websites?', a: 'No. Use a different password for each account. A password manager can create and remember unique passwords for you.' },
      { q: 'Why avoid confusing characters?', a: 'Characters such as O and 0 can be difficult to distinguish when reading or typing. Excluding them can make a password easier to transcribe, while slightly reducing the available character set.' },
    ],
    related: ['word-counter', 'base64-encoder-decoder', 'qr-code-generator'],
    localOnly: true,
  },
  {
    slug: 'eu-vat-calculator',
    name: 'EU VAT Calculator',
    category: 'calculators',
    short: 'Add VAT to a net price or find the VAT portion in a gross price.',
    metaTitle: 'EU VAT Calculator – Add or Remove VAT by Country | ToolNest',
    metaDescription: 'Calculate net price, VAT amount and gross total. Choose an EU country standard VAT rate or enter a custom rate for reduced rates and other countries.',
    intro: 'Work out how much VAT to add to a net price, or separate the VAT included in a gross price. Choose an EU country’s standard rate or enter a custom rate.',
    howTo: [
      'Choose whether you are adding VAT to a net price or removing VAT from a gross price.',
      'Select an EU country to use its standard VAT rate, or choose Custom rate for a reduced rate or a country outside the EU presets.',
      'Enter the price in your own currency. Decimal commas and decimal points are accepted.',
      'Read the net amount, VAT portion and gross total. Copy the breakdown if you need it elsewhere.',
    ],
    examples: [
      { title: 'Add standard VAT', input: 'Net price 100 · Germany standard rate 19%', output: 'VAT 19 · Gross total 119' },
      { title: 'Extract VAT from a gross price', input: 'Gross price 119 · Germany standard rate 19%', output: 'Net price 100 · VAT portion 19' },
    ],
    limitations: [
      'Country presets use standard rates only. Reduced and zero rates depend on the type of product or service.',
      'Some countries have territories with different VAT rules. Check the relevant tax authority for your location and transaction.',
      'This calculator does not determine which country’s VAT applies to a transaction or provide tax advice.',
      'EU standard-rate presets were last checked on 13 July 2026. Rates and rules can change.',
    ],
    faqs: [
      { q: 'What is the difference between net and gross price?', a: 'Net is the price before VAT. Gross is the price after VAT has been added. When removing VAT, the calculator separates the included VAT from the gross amount.' },
      { q: 'Why does a country have more than one VAT rate?', a: 'EU countries set their own rates within the EU framework. Reduced rates or exemptions may apply to particular goods and services; the preset is the standard rate for general estimates.' },
      { q: 'Can I use a reduced VAT rate or a rate outside the EU?', a: 'Yes. Choose Custom rate and enter the rate that applies to your item and transaction.' },
      { q: 'Does this tell me which country’s VAT I should charge?', a: 'No. Place-of-supply rules, the type of transaction, customer status and special territories can affect which rules apply. Confirm your case with the relevant tax authority or an adviser.' },
    ],
    related: ['percentage-calculator', 'compound-interest-calculator', 'pakistan-salary-tax-calculator'],
    localOnly: true,
  },
  {
    slug: 'cross-border-b2b-invoice',
    name: 'Cross-Border B2B Invoicing & VAT Calculator',
    category: 'calculators',
    short: 'Prepare a printable EU B2B invoice estimate with a VAT breakdown.',
    metaTitle: 'Cross-Border B2B Invoice & VAT Calculator | ToolNest',
    metaDescription: 'Create a printable EU business invoice estimate with domestic VAT or a user-confirmed reverse-charge scenario. Check VAT IDs in VIES; no details are uploaded.',
    intro: 'Draft a simple EU business invoice estimate, calculate domestic standard-rate VAT, or show a reverse-charge line after you confirm the buyer’s VAT number and eligibility.',
    howTo: [
      'Enter invoice, seller, buyer and service or goods details. The information stays in this browser tab.',
      'Choose domestic VAT or the potential intra-EU B2B reverse-charge estimate.',
      'For reverse charge, confirm that you checked the buyer’s VAT ID in VIES and that you have verified the transaction qualifies.',
      'Review the invoice preview and use Print / Save PDF to create a copy.',
    ],
    examples: [
      { title: 'Domestic estimate', input: 'Germany · net €1,000 · standard rate 19%', output: 'VAT €190 · total €1,190' },
      { title: 'Potential reverse-charge estimate', input: 'Germany seller · France business buyer · net €1,000 · eligibility and VIES check confirmed by user', output: 'VAT €0 shown · total €1,000 · invoice note: Reverse charge' },
    ],
    limitations: [
      'This is an invoice estimate, not a compliant accounting or e-invoicing system. It does not assign invoice numbers or determine legally required invoice fields.',
      'Reverse charge is only shown after you confirm a valid VIES check and that the specific supply qualifies. This tool does not validate VAT IDs or assess eligibility.',
      'EU cross-border VAT treatment has exceptions, including special rules for some goods, services, territories and customer types. Confirm the rules with the relevant tax authority or an adviser.',
      'Domestic VAT uses the seller country’s standard rate. Reduced rates and exemptions depend on the supply and are not selected automatically.',
      'Enter one currency for the invoice. This tool does not convert currencies or calculate exchange rates.',
    ],
    faqs: [
      { q: 'Does this tool check VAT IDs in VIES?', a: 'No. Use the official VIES service to check the customer’s VAT ID yourself, then confirm that check in the form. The tool does not send your invoice details or VAT IDs anywhere.' },
      { q: 'When can I use the reverse-charge estimate?', a: 'Only when you have independently confirmed the customer is a taxable business, the VAT ID is valid, and the particular supply qualifies under the applicable rules. Cross-border goods and services can have exceptions.' },
      { q: 'Does this create a legally compliant invoice?', a: 'No. It creates a printable estimate with common invoice details. Local requirements may require additional details, numbering, language, reporting or approved e-invoicing formats.' },
      { q: 'Which VAT rate is used for domestic invoices?', a: 'The seller country’s current standard-rate preset is used. Reduced, zero and exempt supplies need case-specific treatment and are not inferred.' },
    ],
    related: ['eu-vat-calculator', 'pakistan-salary-tax-calculator', 'percentage-calculator'],
    localOnly: true,
  },
  {
    slug: 'pdf-compressor',
    name: 'PDF Compressor',
    category: 'image-pdf',
    short: 'Optimize PDF structure locally and compare the output size.',
    metaTitle: 'PDF Compressor – Optimize PDF Files in Your Browser | ToolNest',
    metaDescription: 'Rewrite and optimize PDF structure locally, then compare and download the result. Scanned image data may not shrink; no file uploads.',
    intro: 'Try a privacy-friendly structural optimization for a PDF, compare the new size with the original and download the result if it helps.',
    howTo: ['Choose one PDF up to 50 MB.', 'Select Optimize PDF and wait while the browser rewrites the file.', 'Compare the original and output sizes. If the new file is larger, you can keep the original instead.', 'Download the optimized PDF if it is useful.'],
    examples: [{ title: 'Text-based PDF', input: 'A PDF with repetitive object structure', output: 'May become smaller after object-stream optimization.' }, { title: 'Scanned document', input: 'A PDF made from large page images', output: 'Usually stays similar in size because image data is not downsampled.' }],
    limitations: ['This is best-effort structural optimization, not image recompression. Embedded photos and scans are not downsampled.', 'The output can be the same size or larger than the input. Compare before using it.', 'Password-protected or damaged PDFs may not open. Forms, signatures and advanced PDF features may not be preserved.', 'Files are processed in your browser and are limited to 50 MB.'],
    faqs: [{ q: 'Will it always make my PDF smaller?', a: 'No. Results depend on the file. Scans and photos often cannot be reduced by structural optimization alone.' }, { q: 'Are PDFs uploaded?', a: 'No. The file is read and rewritten in your browser.' }, { q: 'Can I compress scanned PDFs?', a: 'This tool does not downsample page images. Use a trusted PDF app with image-quality controls for scanned documents.' }],
    related: ['merge-split-pdf', 'image-to-pdf', 'image-compressor'], localOnly: true,
  },
  {
    slug: 'heic-to-jpg',
    name: 'HEIC to JPG Converter',
    category: 'image-pdf',
    short: 'Convert HEIC photos to JPG locally when your browser supports HEIC.',
    metaTitle: 'HEIC to JPG Converter – Convert Photos Privately | ToolNest',
    metaDescription: 'Convert a HEIC or HEIF photo to JPG in your browser. Choose output quality and download without uploading the image.',
    intro: 'Turn a HEIC or HEIF photo into a widely supported JPG file. Conversion happens on your device when the browser and operating system can decode HEIC.',
    howTo: ['Choose one HEIC or HEIF image up to 40 MB.', 'Choose a JPG quality level.', 'Select Convert to JPG and download the result.'],
    examples: [{ title: 'iPhone photo', input: 'IMG_1234.HEIC', output: 'IMG_1234.jpg · JPG image' }],
    limitations: ['HEIC decoding depends on browser and operating-system support. Some browsers cannot open HEIC files.', 'JPG does not support transparency; transparent areas are filled white.', 'Conversion removes metadata such as location and camera details.', 'Very large images may exceed available browser memory.'],
    faqs: [{ q: 'Why can’t my browser open this HEIC file?', a: 'HEIC decoding is supplied by the browser or operating system and is not available everywhere. Try Safari on a device with HEIC support or export a JPG from your Photos app.' }, { q: 'Are photos uploaded?', a: 'No. Supported photos are converted on your device.' }, { q: 'Will the converted JPG look exactly the same?', a: 'JPG is a lossy format. Higher quality settings preserve more visual detail but may create larger files.' }],
    related: ['image-compressor', 'image-to-pdf', 'qr-code-generator'], localOnly: true,
  },
  {
    slug: 'merge-split-pdf',
    name: 'Merge PDF + Split PDF',
    category: 'image-pdf',
    short: 'Combine PDFs or split selected page ranges into separate files.',
    metaTitle: 'Merge PDF & Split PDF – Free, Private Browser Tool | ToolNest',
    metaDescription: 'Merge multiple PDFs in a chosen order or split page ranges into separate PDF files. Runs locally in your browser.',
    intro: 'Combine PDFs in the order you choose, or split one PDF into separate files by page range. Your documents stay on your device.',
    howTo: ['Choose Merge PDFs or Split PDF.', 'For merging, add at least two files and arrange their order. For splitting, add one file and enter ranges such as 1-3, 4-6.', 'Run the action and download each finished PDF.'],
    examples: [{ title: 'Merge', input: 'cover.pdf, report.pdf, appendix.pdf', output: 'One PDF with pages in that order.' }, { title: 'Split', input: '1-4, 5-8, 9', output: 'Three separate PDF files.' }],
    limitations: ['Files are limited to 50 MB each; merge supports up to 20 PDFs.', 'Encrypted and damaged files may not open. Some forms, bookmarks, annotations and digital signatures may not carry over.', 'Split creates one file per range; it does not package files in a ZIP.'],
    faqs: [{ q: 'Can I choose the merge order?', a: 'Yes. Move files up or down before merging; the list order becomes the page order.' }, { q: 'How do I split every page into a separate file?', a: 'Enter each page number separated by commas, such as 1, 2, 3. Each comma-separated item becomes its own PDF.' }, { q: 'Are my documents uploaded?', a: 'No. PDF processing happens locally in your browser.' }],
    related: ['pdf-compressor', 'image-to-pdf', 'image-compressor'], localOnly: true,
  },
  {
    slug: 'loan-mortgage-calculator',
    name: 'Loan & Mortgage Calculator',
    category: 'calculators',
    short: 'Estimate monthly loan payments, total interest and repayment amount.',
    metaTitle: 'Loan & Mortgage Calculator – Monthly Payment Estimate | ToolNest',
    metaDescription: 'Estimate monthly principal and interest, total interest and loan repayment. Add a down payment or extra monthly payment.',
    intro: 'Estimate a fixed-rate loan payment from the amount borrowed, annual interest rate and term. Add a down payment or optional monthly overpayment.',
    howTo: ['Enter the purchase price or loan amount and down payment.', 'Add the annual interest rate and loan term.', 'Optionally add an extra monthly principal payment and choose a display currency.', 'Review the monthly payment, total interest and total paid estimates.'],
    examples: [{ title: '30-year mortgage estimate', input: 'Price $300,000 · down payment $60,000 · 6.5% · 30 years', output: 'Estimated principal and interest payment: about $1,517 per month.' }],
    limitations: ['Assumes a fixed annual interest rate and equal monthly payments.', 'Does not include property tax, home insurance, mortgage insurance, lender fees, closing costs or variable-rate changes.', 'Currency selection formats the display only; no exchange rate is applied.', 'This is an estimate, not a loan offer, financial advice or a statement of local lending rules.'],
    faqs: [{ q: 'What does the monthly payment include?', a: 'Principal and interest, plus any optional extra monthly payment entered. It excludes tax, insurance and fees.' }, { q: 'Does a down payment change the interest rate?', a: 'No. The calculator uses the rate you enter and subtracts the down payment from the amount financed.' }, { q: 'Does it include taxes and insurance?', a: 'No. Add those costs separately when comparing real loan offers.' }],
    related: ['compound-interest-calculator', 'percentage-calculator', 'eu-vat-calculator'], localOnly: true,
  },
  {
    slug: 'meta-tag-serp-preview',
    name: 'Meta Tag & SERP Preview Tool',
    category: 'text-utilities',
    short: 'Draft title and description tags and preview a search snippet.',
    metaTitle: 'Meta Tag & SERP Preview Tool – Preview Search Snippets | ToolNest',
    metaDescription: 'Write page title and description tags, preview an approximate search result and copy HTML metadata. Runs in your browser.',
    intro: 'Draft a page title and meta description, see character counts, preview an approximate search result and copy the HTML tags for your page.',
    howTo: ['Enter a page title, description, URL and site name.', 'Review the approximate search result preview and character counts.', 'Copy the generated title, description and canonical link tags into your page head.'],
    examples: [{ title: 'Page metadata', input: 'Title: EU VAT Calculator · Description: Estimate VAT by country.', output: 'A search-style snippet and copyable HTML tags.' }],
    limitations: ['Search engines can rewrite or truncate titles and descriptions depending on the query, device and available space.', 'The preview is illustrative and cannot guarantee the final search result appearance or ranking.', 'The tool creates basic HTML metadata only; it does not check your live page or run an SEO audit.'],
    faqs: [{ q: 'Will Google show this exact title and description?', a: 'Not always. Search engines can generate a different title or snippet for each search.' }, { q: 'Does this tool publish the tags to my website?', a: 'No. Copy the generated HTML and add it to your site yourself.' }, { q: 'Is there a perfect character limit?', a: 'There is no fixed display width based only on character count. Counts are a writing aid; preview appearance can vary.' }],
    related: ['word-counter', 'json-formatter', 'url-encoder-decoder'], localOnly: true,
  },
  {
    slug: 'background-remover-hd',
    name: 'HD Background Remover',
    category: 'image-pdf',
    short: 'Cut out a photo subject and download a full-resolution transparent PNG.',
    metaTitle: 'HD Background Remover – Transparent PNG in Your Browser | ToolNest',
    metaDescription: 'Remove a photo background with an AI model that runs in your browser. Keep the original image dimensions and download a transparent PNG.',
    intro: 'Create a transparent PNG cutout from a photo. AI inference runs on your device, and the export keeps the input dimensions up to 25 megapixels.',
    howTo: ['Choose one JPG, PNG or WebP image up to 25 MB.', 'On first use, let your browser download the AI model (about 42 MB). A browser without WebGPU may also download a larger processing runtime; these files may be cached for later visits.', 'Select Remove background and wait for the local AI processing to finish.', 'Review the transparent preview and download the PNG.'],
    examples: [{ title: 'Product photo', input: 'product-photo.jpg · 2400 × 1600 px', output: 'product-photo-background-removed.png · transparent background at 2400 × 1600 px' }],
    limitations: ['First use downloads model files from Hugging Face and may also download the WebAssembly runtime. This requires an internet connection; the image itself is processed locally and is not uploaded.', 'AI masks can miss fine hair, transparent glass, shadows or similarly colored foreground/background areas. Inspect the result before publishing.', 'Input images are limited to 25 MB and 25 megapixels to protect browser memory. Older devices may take longer or run out of memory.', 'The model predicts a foreground mask at a lower working resolution and scales it to the original image size. The PNG retains the source dimensions, but this does not add detail missing from the model mask.', 'EXIF metadata is not retained in the output PNG.'],
    faqs: [{ q: 'Is the photo uploaded to a server?', a: 'No. The AI runs in your browser. The model weights are downloaded from Hugging Face on first use, but your selected photo is not sent there.' }, { q: 'Why is the first use slower?', a: 'Your browser downloads and initializes about 42 MB of model weights, and browsers without WebGPU may need a larger WebAssembly runtime too. These files may be cached for later use.' }, { q: 'Will the cutout have the same dimensions as my photo?', a: 'Yes, up to the 25-megapixel input limit. The AI mask is estimated at a lower working resolution and scaled to the original size, so very fine edges may need touch-up.' }, { q: 'Can I use it for professional product photos?', a: 'You can export a full-size transparent PNG, but inspect edges and shadows carefully. The AI can make mistakes and may need manual refinement.' }],
    related: ['image-compressor', 'heic-to-jpg', 'image-to-pdf'], localOnly: true,
  },
  {
    slug: 'pakistan-electricity-bill-calculator',
    name: 'Pakistan Electricity Bill Calculator',
    category: 'calculators',
    short: 'Estimate a Pakistan electricity bill from units, tariff and other charges.',
    metaTitle: 'Pakistan Electricity Bill Calculator in PKR | ToolNest',
    metaDescription: 'Estimate an electricity bill in Pakistan using units consumed, per-unit rate, fixed charges, fuel adjustment and an optional tax percentage. Customize rates for your current bill.',
    intro: 'Estimate a household electricity bill in Pakistan. Enter your unit consumption and current charges to build a transparent PKR estimate; tariffs and adjustments vary by provider and consumer category.',
    howTo: ['Enter the billed units (kWh).', 'Use the applicable per-unit rate shown by your provider; the sample value is only a starting point.', 'Add fixed charges, per-unit adjustments and other charges from your tariff or recent bill.', 'Optionally enter a tax percentage if you know it, then review the itemized estimate.'],
    examples: [{ title: 'Simple estimate', input: '200 units × PKR 35 per unit', output: 'PKR 7,000 energy charge before fixed charges, adjustments or taxes' }],
    limitations: ['This calculator uses a single user-entered per-unit rate; it does not apply protected status, lifeline or progressive unit slabs.', 'It does not automatically fetch current tariffs or calculate all taxes, duties, FCA/QTA, subsidies, meter rent, or provider-specific charges.', 'DISCO and K-Electric rates and adjustments can change. Verify every input against your current bill or an official NEPRA schedule before budgeting or payment.'],
    faqs: [{ q: 'Are the electricity rates automatically updated?', a: 'No. Tariffs and monthly adjustments change. Enter the figures from your current provider bill or the latest official tariff schedule.' }, { q: 'Does this calculate protected and non-protected slabs?', a: 'No. It applies the one per-unit rate you enter, so it cannot model slab benefits or progressive tariff calculations.' }, { q: 'Can I use it for K-Electric?', a: 'You can enter K-Electric charges manually, but verify the applicable rates and adjustments for your consumer category.' }],
    related: ['pakistan-salary-tax-calculator', 'loan-mortgage-calculator', 'percentage-calculator'], localOnly: true,
  },
  {
    slug: 'passport-photo-resizer',
    name: 'Passport Photo Resizer',
    category: 'image-pdf',
    short: 'Resize a portrait to custom passport dimensions and print resolution.',
    metaTitle: 'Passport Photo Resizer – Custom Size & DPI | ToolNest',
    metaDescription: 'Resize a portrait to custom passport photo dimensions in millimetres, choose print DPI and background colour, and download a JPEG. Processed in your browser.',
    intro: 'Prepare a portrait image at a chosen physical size and print resolution. Set the dimensions and background color, then download a JPEG processed on your device.',
    howTo: ['Choose a portrait image up to 15 MB.', 'Enter the width and height in millimetres, or use the sample 35 × 45 mm size.', 'Choose output DPI and a plain background color.', 'Resize and download the JPEG, then check it against the issuing authority’s photo rules.'],
    examples: [{ title: 'Common print size', input: '35 × 45 mm at 300 DPI', output: 'Approximately 413 × 531 pixel JPEG' }],
    limitations: ['Passport and visa photo dimensions, background colors, head position, expression and quality rules vary by country and application.', 'This tool fits the full image within the selected canvas; it does not detect or crop a face or verify official photo rules.', 'The background is a solid color and does not remove the original background automatically.'],
    faqs: [{ q: 'Does this guarantee my passport photo will be accepted?', a: 'No. Requirements vary by authority, and this tool only resizes and adds a solid canvas background. Check the official photo specification.' }, { q: 'Can I choose a country-specific size?', a: 'Enter the required width and height in millimetres from the official application instructions.' }, { q: 'Is my photo uploaded?', a: 'No. The image is resized locally in your browser.' }],
    related: ['background-remover-hd', 'image-compressor', 'heic-to-jpg'], localOnly: true,
  },
  {
    slug: 'csv-cleaner',
    name: 'CSV Cleaner',
    category: 'text-utilities',
    short: 'Trim CSV cells, remove blank or duplicate rows and download a cleaned file.',
    metaTitle: 'CSV Cleaner – Clean CSV Files in Your Browser | ToolNest',
    metaDescription: 'Clean CSV data by trimming cell spaces and removing blank or duplicate rows. Paste data or choose a file up to 10 MB; processing stays in your browser.',
    intro: 'Tidy CSV data before importing it into a spreadsheet or application. Trim surrounding spaces, remove blank rows and optionally remove duplicate rows.',
    howTo: ['Paste CSV text or choose a CSV file up to 10 MB.', 'Select the cleanup options you want; duplicate removal is off by default.', 'Choose Clean CSV to preview the result and row count.', 'Copy the cleaned data or download it as a CSV file.'],
    examples: [{ title: 'Trim and remove blank row', input: 'name, email  [blank row]  Ali, ali@example.com', output: 'name,email  [blank row removed]  Ali,ali@example.com' }],
    limitations: ['The cleaner supports common comma, semicolon and tab separated files and converts output to comma-separated CSV.', 'Duplicate removal compares complete rows, including the header; repeated records may be meaningful, so the option is off by default.', 'Files larger than 10 MB and malformed CSV with unmatched quotation marks are not supported.'],
    faqs: [{ q: 'Is my CSV uploaded?', a: 'No. The file or pasted data is processed in your browser.' }, { q: 'Will it delete duplicate records automatically?', a: 'No. Duplicate row removal is optional and off by default. It compares every cell, including header rows.' }, { q: 'Does it preserve commas inside quoted fields?', a: 'Yes. Quoted commas and line breaks are parsed and safely quoted in the cleaned output.' }],
    related: ['json-formatter', 'word-counter', 'base64-encoder-decoder'], localOnly: true,
  },
  {
    slug: 'system-information-checker',
    name: 'System Information Checker',
    category: 'text-utilities',
    short: 'Check device information, fullscreen screen colors, touch edges, camera, microphone, speaker and public IP.',
    metaTitle: 'System Information Checker for Any Device | ToolNest',
    metaDescription: 'Check browser and device details, fullscreen screen colors, touch-screen edges, microphone, front and back cameras, low- and higher-volume speaker sounds and optional public IP on phones, tablets and computers.',
    intro: 'Review browser-accessible device and screen details, then optionally test fullscreen screen colors, touch edges and center-cross gestures, microphone input, front/back camera previews and speaker sounds. An optional public IP lookup is available.',
    howTo: ['Open this page on the device you want to check.', 'Review the device, display, hardware capability and browser-reported connection sections.', 'Start the color or touch test to check the display fullscreen; swipe along all four edges and across the center cross for the touch test.', 'Start the camera test to check the front and back cameras, or run the microphone and speaker tests; grant media permission when prompted.', 'Start with the low speaker sound and lower device volume before trying the higher sound.', 'Refresh the report after changing orientation, window size or network, then download or copy the report if needed.'],
    examples: [{ title: 'Typical checks', input: 'Open the checker on a phone, tablet or computer', output: 'Browser and screen information · fullscreen color/pixel check · edge and cross touch test · optional local camera, microphone and speaker tests · optional public IP' }],
    limitations: ['The short screen color test can help you spot visible pixel issues but cannot diagnose or repair screen damage. It stops automatically after 30 seconds.', 'The touch test detects pointer swipes in the browser and cannot certify the entire digitizer or diagnose hardware faults. Fullscreen availability depends on browser support and permissions.', 'Camera, microphone and audio tests depend on browser support, device permissions and a secure HTTPS or localhost connection.', 'Websites cannot read private IP configuration, gateway, DNS, MAC address, exact device RAM or total/free disk space.'],
    faqs: [{ q: 'Does this work on phones, tablets and computers?', a: 'Yes. It reads information and runs tests supported by the browser on the device where the page is open. Some browser or device features may be unavailable.' }, { q: 'How do I check touch response?', a: 'Start the touch check, then swipe along the top, right, bottom and left edges. Draw one line through the horizontal center and another through the vertical center; the page marks each area as it is detected.' }, { q: 'Can the screen test damage my display?', a: 'It only shows brief solid colors in the browser, advances automatically and exits after 30 seconds. It does not alter display settings or repair hardware. Stop early if you are concerned or uncomfortable.' }, { q: 'Are my camera or microphone recordings uploaded?', a: 'No. The camera preview and microphone level meter run locally, do not record and do not upload media. You can stop either test at any time.' }, { q: 'Can it show my local IP configuration or MAC address?', a: 'No. Browsers do not expose private IP configuration, gateway, DNS or MAC addresses to ordinary websites. The public IP lookup is optional and uses ipify.org.' }, { q: 'Can it show RAM and storage?', a: 'It may show an approximate RAM estimate and the browser storage quota used by this website. It cannot read exact installed RAM or total/free device storage; check your operating system settings for those.' }, { q: 'Is system information sent to ToolNest?', a: 'No. Device information and media checks run in your browser. A public IP is requested from ipify.org only if you choose that lookup.' }],
    related: ['csv-cleaner', 'word-counter', 'meta-tag-serp-preview'], localOnly: false,
  },
  {
    slug: 'ai-prompt-builder',
    name: 'AI Prompt Builder',
    category: 'ai-tools',
    short: 'Turn a rough task into a clear, structured prompt for an AI assistant.',
    metaTitle: 'AI Prompt Builder – Create Clear Prompts | ToolNest',
    metaDescription: 'Build a reusable AI prompt by adding your task, context, audience, tone, format and constraints. Copy it into ChatGPT, Gemini, Claude or another assistant.',
    intro: 'Describe what you need and add the context, audience and output format. The builder creates a structured prompt you can copy into an AI assistant.',
    howTo: ['Describe the job you want an AI assistant to do.', 'Add context, audience, tone, format and any requirements.', 'Review the ready-to-copy prompt.', 'Copy it into an AI service you choose and check the response for accuracy.'],
    examples: [{ title: 'Plan a budget', input: 'Create a monthly budget for a student earning PKR 60,000.', output: 'A structured prompt that asks for a practical budget, states the audience and requests clear assumptions.' }],
    limitations: ['This creates a prompt only; it does not connect to an AI model or generate the answer.', 'The AI service you paste the prompt into may have its own privacy, accuracy, cost and usage rules.', 'Do not include passwords, financial account details or other sensitive information in a prompt unless you trust the service.'],
    faqs: [{ q: 'Does this tool write the answer with AI?', a: 'No. It organizes your instructions into a prompt for an AI service you choose.' }, { q: 'Which AI services can I use?', a: 'You can paste the prompt into ChatGPT, Gemini, Claude or another service that accepts text prompts.' }, { q: 'Are my entries uploaded?', a: 'No. The prompt is assembled in your browser and is not sent to an AI provider by ToolNest.' }],
    related: ['ai-email-prompt-builder', 'ai-product-description-prompt-builder', 'ai-study-helper-prompt-builder'], localOnly: true,
  },
  {
    slug: 'ai-email-prompt-builder',
    name: 'AI Email & Reply Prompt Builder',
    category: 'ai-tools',
    short: 'Prepare a prompt for a polite, clear email or reply in your preferred tone.',
    metaTitle: 'AI Email & Reply Prompt Builder | ToolNest',
    metaDescription: 'Create a ready-to-copy prompt for drafting an email or reply. Set the purpose, recipient, key facts, tone and language without sending your message to ToolNest.',
    intro: 'Give an AI assistant the purpose, recipient and facts for a message. Build a prompt that asks for a clear email draft without adding unsupported details.',
    howTo: ['Explain the goal of your email or reply.', 'Add the recipient and the facts that must be included.', 'Choose a tone, language and length.', 'Copy the prompt into an AI service and review the draft before sending.'],
    examples: [{ title: 'Follow up on an order', input: 'Ask customer support for an update about a late delivery.', output: 'A prompt requesting a concise, polite follow-up with a subject line and no invented details.' }],
    limitations: ['This builds a prompt and does not generate or send the email.', 'Review names, dates, order numbers and other facts in the AI response before sending.', 'The AI service you choose may store or process the prompt under its own policies.'],
    faqs: [{ q: 'Can it send my email?', a: 'No. It creates a prompt for a separate AI service and never sends messages.' }, { q: 'Does it work for Urdu?', a: 'Yes. You can request Urdu or another language in the language field.' }, { q: 'Will the AI invent facts?', a: 'The prompt tells it to use only the facts provided, but review the draft because AI output can still be wrong.' }],
    related: ['ai-prompt-builder', 'ai-study-helper-prompt-builder', 'word-counter'], localOnly: true,
  },
  {
    slug: 'ai-product-description-prompt-builder',
    name: 'AI Product Description Prompt Builder',
    category: 'ai-tools',
    short: 'Create a prompt for accurate product titles, descriptions and feature bullets.',
    metaTitle: 'AI Product Description Prompt Builder | ToolNest',
    metaDescription: 'Build an AI prompt for product listings using verified features, target customers and marketplace. Helps avoid invented specifications and unsupported claims.',
    intro: 'Prepare a prompt for a product listing using the features you provide. It reminds the AI assistant not to invent specifications, guarantees or product claims.',
    howTo: ['Enter the product name and category.', 'List verified features and specifications.', 'Add your audience, sales channel and relevant search terms.', 'Copy the prompt into an AI service and fact-check the listing before publishing.'],
    examples: [{ title: 'Write a marketplace listing', input: 'Insulated bottle · 750 ml · stainless steel · reusable', output: 'A prompt for an accurate title, concise description and scannable bullets based only on those verified details.' }],
    limitations: ['This builds a prompt only; it does not generate the product listing.', 'The resulting AI text may still include incorrect or unsupported statements. Verify every product claim before publishing.', 'Do not add confidential supplier, customer or business information unless you trust the AI service.'],
    faqs: [{ q: 'Does it create the product description?', a: 'It creates a prompt for another AI service to draft one.' }, { q: 'Can I use it for Amazon, Shopify or Daraz?', a: 'Yes. Enter your marketplace or store in the sales channel field and tell the AI what format you need.' }, { q: 'How does it reduce made-up claims?', a: 'The prompt asks the AI to use only the features you provide and to avoid guessing. Always check the generated copy yourself.' }],
    related: ['ai-prompt-builder', 'ai-email-prompt-builder', 'meta-tag-serp-preview'], localOnly: true,
  },
  {
    slug: 'ai-study-helper-prompt-builder',
    name: 'AI Study Helper Prompt Builder',
    category: 'ai-tools',
    short: 'Build a learning prompt for step-by-step explanations, examples and practice.',
    metaTitle: 'AI Study Helper Prompt Builder | ToolNest',
    metaDescription: 'Create a personalized study prompt with your topic, level, learning goal and preferred language. Ask an AI assistant for an explanation, example and practice question.',
    intro: 'Tell an AI tutor what you are learning, your current level and what feels difficult. Get a prompt that requests a step-by-step explanation and practice question.',
    howTo: ['Enter the topic or question you are studying.', 'Choose your level and learning goal.', 'Describe what you already know or find confusing.', 'Copy the prompt to an AI assistant and verify important facts with course materials.'],
    examples: [{ title: 'Understand percentages', input: 'Topic: percentage change · level: beginner · goal: solve discount problems', output: 'A prompt requesting a simple explanation, worked example and short practice question.' }],
    limitations: ['This builds a study prompt but does not teach or verify the answer itself.', 'AI explanations can be incorrect; check important material against your textbook, teacher or trusted sources.', 'Do not enter personal school account credentials or private student records.'],
    faqs: [{ q: 'Does this tool answer my study question?', a: 'No. Copy the generated prompt into the AI service you choose to get an explanation.' }, { q: 'Can I ask for an explanation in Urdu?', a: 'Yes. Set the language field to Urdu or another language.' }, { q: 'Can it help with any subject?', a: 'It can structure prompts for many subjects, but the AI response should be checked against reliable course material.' }],
    related: ['ai-prompt-builder', 'ai-email-prompt-builder', 'word-counter'], localOnly: true,
  },
  {
    slug: 'grammar-style-checker',
    name: 'Grammar & Style Checker',
    category: 'ai-tools',
    short: 'Check spelling, grammar and writing style, then review and apply suggestions.',
    metaTitle: 'Grammar & Style Checker – Check Writing Online | ToolNest',
    metaDescription: 'Check spelling, grammar and style in English and other languages. Review individual suggestions and apply corrections. Text is sent to LanguageTool only after you consent and press check.',
    intro: 'Review spelling, grammar and style suggestions for a short piece of writing. Choose a language, check your text, and apply corrections one at a time.',
    howTo: ['Paste or type up to 20 KB of text.', 'Choose a language or use auto detect.', 'Read the data notice, check the consent box and press Check grammar and style.', 'Review each suggestion and apply only the corrections you want.'],
    examples: [{ title: 'Grammar and spelling', input: 'She dont like recieveing emails late.', output: 'Suggestions may include “doesn’t” and “receiving”; review the context before applying.' }],
    limitations: ['Text is sent to the LanguageTool public proofreading API after you consent and press the check button. LanguageTool handles the request under its own privacy terms.', 'The free public API has per-request and per-IP limits and no availability guarantee. It may change or reject requests.', 'Suggestions can be incorrect or miss issues. Review every change; this is not a substitute for careful proofreading.', 'The tool does not provide Grammarly’s browser-wide writing assistant, plagiarism checks, or premium rewriting features.'],
    faqs: [{ q: 'Does the checker use an AI model?', a: 'It uses LanguageTool’s proofreading service to identify possible spelling, grammar and style issues. It does not use ToolNest’s AI prompt builders.' }, { q: 'Is my text uploaded?', a: 'Yes, only when you tick the consent box and press Check. The browser sends it directly to LanguageTool. LanguageTool says its API does not store submitted text; read its policy before sending sensitive content.' }, { q: 'Can I use it without sending text to a service?', a: 'No. Checking requires sending the text to LanguageTool. You can leave the consent box unchecked and use ToolNest’s other local tools.' }, { q: 'Does it correct every issue automatically?', a: 'No. It displays suggestions and lets you apply them one at a time. Review every change.' }],
    related: ['ai-prompt-builder', 'ai-email-prompt-builder', 'word-counter'], localOnly: false,
  },
  {
    slug: 'gemini-quiz-game',
    name: 'Gemini AI Quiz Game',
    category: 'ai-tools',
    short: 'Generate topic-based quizzes with Gemini or play a sample quiz offline.',
    metaTitle: 'AI Quiz Game – Generate Quizzes with Gemini | ToolNest',
    metaDescription: 'Create an interactive quiz on a topic of your choice, select difficulty and language, and see explanations. Play a sample quiz without AI.',
    intro: 'Choose a subject, difficulty, question count and language. With your consent, ToolNest sends those quiz settings to Gemini and turns the response into an interactive quiz. A sample quiz is available without an AI service.',
    howTo: ['Enter a topic without personal or confidential details.', 'Choose difficulty, question count and English or Urdu.', 'Read the data notice and consent before asking Gemini to generate questions.', 'Choose an answer, review the explanation and continue to your final score.'],
    examples: [{ title: 'Try a topic', input: 'Topic: basic astronomy · easy · 5 questions · English', output: 'A five-question interactive quiz with answer explanations.' }],
    limitations: ['Gemini generation requires the site operator to configure a server-side API key and may use a limited quota or incur charges.', 'Your topic and quiz settings are sent to Google Gemini after you consent. Google data handling depends on the service tier; do not send sensitive information.', 'AI questions and answers can be wrong or ambiguous. Check important facts with a trusted source.', 'Generation is limited to 5 requests per network address per hour. The built-in sample quiz works without Gemini.'],
    faqs: [{ q: 'Can I play without Gemini?', a: 'Yes. Choose Play sample quiz. It runs in the browser and sends no topic to an AI service.' }, { q: 'What is sent when I generate a quiz?', a: 'The topic, difficulty, question count and language are sent through the ToolNest server to Gemini after you check the consent box.' }, { q: 'Is my topic stored?', a: 'ToolNest does not save quiz requests in a database. Google’s handling depends on the Gemini API tier; review its terms before using the generator.' }, { q: 'Can AI answers be incorrect?', a: 'Yes. Review the explanations and verify facts with a reliable source.' }],
    related: ['ai-study-helper-prompt-builder', 'grammar-style-checker', 'word-counter'], localOnly: false,
  },
];

export function getTool(slug: string): ToolMeta | undefined {
  return TOOLS.find((t) => t.slug === slug);
}

export function getToolsByCategory(id: CategoryId): ToolMeta[] {
  return TOOLS.filter((t) => t.category === id);
}

export function getCategory(id: string): Category | undefined {
  return CATEGORIES.find((c) => c.id === id);
}

export function searchTools(query: string): ToolMeta[] {
  const q = query.trim().toLowerCase();
  if (!q) return TOOLS;
  const words = q.split(/\s+/);
  return TOOLS.filter((t) => {
    const hay = `${t.name} ${t.short} ${t.category}`.toLowerCase();
    return words.every((w) => hay.includes(w));
  });
}
