import type { ReactNode } from 'react';

const ICONS: Record<string, ReactNode> = {
  search: (<><circle cx="11" cy="11" r="7" /><path d="M21 21l-4.3-4.3" /></>),
  menu: (<path d="M4 6h16M4 12h16M4 18h16" />),
  x: (<path d="M18 6L6 18M6 6l12 12" />),
  sun: (<><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>),
  moon: (<path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z" />),
  lock: (<><rect x="4" y="10" width="16" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3" /></>),
  euro: (<><path d="M18 5a7 7 0 0 0-11 5H4m0 4h3a7 7 0 0 0 11 5M3 12h10" /></>),
  refresh: (<><path d="M20 7v5h-5M4 17v-5h5" /><path d="M5.6 9a7 7 0 0 1 11.6-2L20 12M4 12l2.8 5a7 7 0 0 0 11.6-2" /></>),
  check: (<path d="M20 6L9 17l-5-5" />),
  copy: (<><rect x="9" y="9" width="12" height="12" rx="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" /></>),
  download: (<><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><path d="M7 10l5 5 5-5M12 15V3" /></>),
  upload: (<><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><path d="M17 8l-5-5-5 5M12 3v12" /></>),
  arrow: (<path d="M5 12h14M13 6l6 6-6 6" />),
  chevron: (<path d="M9 6l6 6-6 6" />),
  up: (<path d="M18 15l-6-6-6 6" />),
  down: (<path d="M6 9l6 6 6-6" />),
  trash: (<><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" /><path d="M10 11v6M14 11v6" /></>),
  plus: (<path d="M12 5v14M5 12h14" />),
  shield: (<><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" /><path d="M9 12l2 2 4-4" /></>),
  bolt: (<path d="M13 2L4 14h7l-1 8 9-12h-7z" />),
  globe: (<><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" /></>),
  phone: (<><rect x="7" y="2" width="10" height="20" rx="2" /><path d="M11 18h2" /></>),
  info: (<><circle cx="12" cy="12" r="9" /><path d="M12 8h.01M11 12h1v5h1" /></>),
  alert: (<><path d="M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" /><path d="M12 9v4M12 17h.01" /></>),
  json: (<path d="M8 3H7a2 2 0 0 0-2 2v4a2 2 0 0 1-2 2 2 2 0 0 1 2 2v4a2 2 0 0 0 2 2h1M16 3h1a2 2 0 0 1 2 2v4a2 2 0 0 0 2 2 2 2 0 0 0-2 2v4a2 2 0 0 1-2 2h-1" />),
  text: (<path d="M4 7V5h16v2M12 5v14M9 19h6" />),
  image: (<><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="9" cy="10" r="1.5" /><path d="M21 16l-5-5-8 8" /></>),
  display: (<><rect x="3" y="4" width="18" height="14" rx="2" /><path d="M8 22h8M12 18v4" /></>),
  touch: (<><path d="M8 12V6a2 2 0 0 1 4 0v5-2a2 2 0 0 1 4 0v2-1a2 2 0 0 1 4 0v5a7 7 0 0 1-7 7h-1a7 7 0 0 1-5.7-2.9L4 15a2 2 0 0 1 3-2.5z" /><path d="M12 3V1M4.2 5.2 3 4M19.8 5.2 21 4" /></>),
  microphone: (<><rect x="9" y="2" width="6" height="12" rx="3" /><path d="M5 10a7 7 0 0 0 14 0M12 17v5M8 22h8" /></>),
  camera: (<><path d="M4 7h3l2-3h6l2 3h3a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2z" /><circle cx="12" cy="13" r="4" /></>),
  speaker: (<><path d="M4 10v4h4l5 4V6l-5 4z" /><path d="M17 9a5 5 0 0 1 0 6M19.5 6.5a9 9 0 0 1 0 11" /></>),
  percent: (<><circle cx="7" cy="7" r="2.2" /><circle cx="17" cy="17" r="2.2" /><path d="M19 5L5 19" /></>),
  link: (<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />),
  code: (<path d="M8 9l-4 3 4 3M16 9l4 3-4 3M13 6l-2 12" />),
  qr: (<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 14h2v6h-4M14 18h2" />),
  trend: (<path d="M3 17l6-6 4 4 8-8M15 7h6v6" />),
  receipt: (<path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6" />),
  pdf: (<path d="M7 3h7l5 5v13H7zM14 3v5h5M10 14h5M10 17h5" />),
  sparkles: (<><path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z" /><path d="m19 14 .9 2.1L22 17l-2.1.9L19 20l-.9-2.1L16 17l2.1-.9L19 14zM5 3l.7 1.8L7.5 5.5l-1.8.7L5 8l-.7-1.8-1.8-.7 1.8-.7L5 3z" /></>),
};

export const TOOL_ICONS: Record<string, string> = {
  'json-formatter': 'json',
  'word-counter': 'text',
  'image-compressor': 'image',
  'percentage-calculator': 'percent',
  'url-encoder-decoder': 'link',
  'base64-encoder-decoder': 'code',
  'qr-code-generator': 'qr',
  'compound-interest-calculator': 'trend',
  'pakistan-salary-tax-calculator': 'receipt',
  'image-to-pdf': 'pdf',
  'password-generator': 'lock',
  'eu-vat-calculator': 'euro',
  'cross-border-b2b-invoice': 'receipt',
  'pdf-compressor': 'pdf',
  'heic-to-jpg': 'image',
  'merge-split-pdf': 'pdf',
  'loan-mortgage-calculator': 'trend',
  'meta-tag-serp-preview': 'text',
  'background-remover-hd': 'image',
  'pakistan-electricity-bill-calculator': 'receipt',
  'passport-photo-resizer': 'image',
  'csv-cleaner': 'text',
  'system-information-checker': 'info',
  'ai-prompt-builder': 'sparkles',
  'ai-email-prompt-builder': 'text',
  'ai-product-description-prompt-builder': 'sparkles',
  'ai-study-helper-prompt-builder': 'sparkles',
  'grammar-style-checker': 'text',
  'gemini-quiz-game': 'sparkles',
};

export function Icon({ name, size = 20, className }: { name: string; size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {ICONS[name] ?? ICONS.info}
    </svg>
  );
}
