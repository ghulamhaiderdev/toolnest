# EU VAT standard rates

The EU VAT Calculator uses standard rates for the 27 EU member states. These are general estimates for standard rated supplies; reduced rates, exemptions, product classifications and special territories are outside the preset table.

**Official source:** European Commission, Your Europe, [VAT rules and rates](https://europa.eu/youreurope/business/finance-and-tax/vat/vat-rules-rates/index_en.htm). Its rate table was last checked on **13 July 2026**. Rates are provided by member states and can change; confirm the applicable rate with the national tax authority before relying on it for an invoice or filing.

The current values are maintained in `shared/src/euVat.ts`. Update `EU_VAT_COUNTRIES` and `EU_VAT_SOURCE.verifiedOn` after checking the official table. The tool also allows a custom rate for reduced rates and countries outside the EU presets.

The calculator only does the arithmetic to add VAT to a net price or extract VAT from a gross price. It does not decide which country's VAT applies, determine the right rate for a specific product or service, or provide tax advice.
