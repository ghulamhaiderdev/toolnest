export interface EuVatCountry {
  code: string;
  name: string;
  standardRate: number;
}

/** Standard rates only; reduced rates depend on the type of supply. */
export const EU_VAT_COUNTRIES: EuVatCountry[] = [
  { code: 'AT', name: 'Austria', standardRate: 20 },
  { code: 'BE', name: 'Belgium', standardRate: 21 },
  { code: 'BG', name: 'Bulgaria', standardRate: 20 },
  { code: 'HR', name: 'Croatia', standardRate: 25 },
  { code: 'CY', name: 'Cyprus', standardRate: 19 },
  { code: 'CZ', name: 'Czechia', standardRate: 21 },
  { code: 'DK', name: 'Denmark', standardRate: 25 },
  { code: 'EE', name: 'Estonia', standardRate: 24 },
  { code: 'FI', name: 'Finland', standardRate: 25.5 },
  { code: 'FR', name: 'France', standardRate: 20 },
  { code: 'DE', name: 'Germany', standardRate: 19 },
  { code: 'GR', name: 'Greece', standardRate: 24 },
  { code: 'HU', name: 'Hungary', standardRate: 27 },
  { code: 'IE', name: 'Ireland', standardRate: 23 },
  { code: 'IT', name: 'Italy', standardRate: 22 },
  { code: 'LV', name: 'Latvia', standardRate: 21 },
  { code: 'LT', name: 'Lithuania', standardRate: 21 },
  { code: 'LU', name: 'Luxembourg', standardRate: 17 },
  { code: 'MT', name: 'Malta', standardRate: 18 },
  { code: 'NL', name: 'Netherlands', standardRate: 21 },
  { code: 'PL', name: 'Poland', standardRate: 23 },
  { code: 'PT', name: 'Portugal', standardRate: 23 },
  { code: 'RO', name: 'Romania', standardRate: 21 },
  { code: 'SK', name: 'Slovakia', standardRate: 23 },
  { code: 'SI', name: 'Slovenia', standardRate: 22 },
  { code: 'ES', name: 'Spain', standardRate: 21 },
  { code: 'SE', name: 'Sweden', standardRate: 25 },
];

export const EU_VAT_SOURCE = {
  url: 'https://europa.eu/youreurope/business/finance-and-tax/vat/vat-rules-rates/index_en.htm',
  verifiedOn: '2026-07-13',
} as const;
