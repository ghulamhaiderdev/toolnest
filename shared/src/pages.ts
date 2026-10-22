export interface StaticPageMeta {
  path: string;
  title: string;
  description: string;
}

export const STATIC_PAGES: StaticPageMeta[] = [
  { path: '/', title: 'ToolNest – Free Online Tools for Pakistan & Europe', description: 'Free online tools for Pakistan, Europe and beyond: AI prompt builders, salary tax, EU VAT, loan, PDF, image, WebP and developer utilities that run in your browser.' },
  { path: '/tools', title: 'All Tools | ToolNest', description: 'Browse browser-based AI prompt builders, PDF and image tools, loan calculators, SEO previews, EU VAT calculators, text utilities and more.' },
  { path: '/about', title: 'About ToolNest', description: 'What ToolNest is, how its tools work and how we handle your data.' },
  { path: '/contact', title: 'Contact ToolNest', description: 'Get in touch with ToolNest to report a bug, suggest a tool or ask a question.' },
  { path: '/privacy-policy', title: 'Privacy Policy | ToolNest', description: 'How ToolNest handles data, cookies, analytics and advertising.' },
  { path: '/terms', title: 'Terms of Use | ToolNest', description: 'The terms for using ToolNest tools and website.' },
  { path: '/disclaimer', title: 'Disclaimer | ToolNest', description: 'ToolNest tools give estimates and general information, not professional advice.' },
  { path: '/europe', title: 'Free Online Tools for Europe | ToolNest', description: 'Free browser tools for people in Europe: EU VAT estimates, cross-border invoice drafts, PDF and image tools, WebP conversion and loan calculations.' },
  { path: '/pakistan', title: 'Free Online Tools for Pakistan | ToolNest', description: 'Free browser tools for Pakistan: a PKR salary tax estimate using official FBR slabs, loan calculations, Urdu text counts, and private image and PDF tools.' },
];
