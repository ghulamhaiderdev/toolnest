# Pakistan salary tax: source and verification

**Source used (official):** Federal Board of Revenue, *Withholding Income Tax Rate Card*, "updated up to June 30, 2026 as per Finance Act, 2026", Tax Year 2027, section 149 (Salary).
https://download1.fbr.gov.pk/Docs/202681113864992WithholdingTaxRatesCard2027.pdf
Read and compared with `shared/src/pkSalaryTax.ts` on **2026-10-12**.

| Taxable salary per year (PKR) | Tax |
|---|---|
| up to 600,000 | 0% |
| 600,001 – 1,200,000 | 1% of the amount above 600,000 |
| 1,200,001 – 2,200,000 | 6,000 + 11% of the amount above 1,200,000 |
| 2,200,001 – 3,200,000 | 116,000 + 20% of the amount above 2,200,000 |
| 3,200,001 – 4,100,000 | 316,000 + 25% of the amount above 3,200,000 |
| 4,100,001 – 5,600,000 | 541,000 + 29% of the amount above 4,100,000 |
| 5,600,001 – 7,000,000 | 976,000 + 32% of the amount above 5,600,000 |
| above 7,000,000 | 1,424,000 + 35% of the amount above 7,000,000 |

Unit tests check every boundary against these printed fixed amounts and check that each fixed amount equals the previous slab's total.

## What the calculator does not do

Deductions, tax credits, rebates, allowances, separately taxed bonuses, other income, super tax / surcharge, non-salary income. The salary section of the FBR card lists slab rates only, and the tool applies nothing else. Third-party blogs disagree on surcharges; they were **not** used.

## Maintenance

FBR states the card is a facilitation tool and that the Income Tax Ordinance, 2001 as amended prevails. After every Finance Act (usually effective 1 July): download the new card, update `PK_SALARY_SLABS`, `PK_SALARY_TAX_SOURCE` (tax year, URL, `verifiedOn`) and the numbers in `shared/src/tools.ts` examples/FAQs, then run the tests.
