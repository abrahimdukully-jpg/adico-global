# ADICo Global

ADICo-owned global retailer marketplace.

## Business rules
- Retailer-only commercial network; no public-investor recruitment or investment-return features.
- Retailer enquiries are open to applicants in all countries. Submission is an expression of interest, not automatic approval.
- ADICo activates retailer operations country by country only after local legal, tax, product-safety, payment, logistics and fulfilment readiness is approved.
- **Local supplier rule:** each approved supplier may supply only retailers in the supplier's own registered country. Supplier submissions inherit the supplier's ADICo-verified ISO country code; cross-border supply and allocation are blocked.
- ADICo routes local supplier products to approved retailers in the same country through the ADICo platform.
- **Mutual identity confidentiality:** suppliers cannot view retailer names, contacts, applications or account details; retailers cannot view supplier names, contacts, supplier applications, wholesale terms or supplier account details. The public catalogue and retailer-facing product data must not disclose supplier identity or supplier commercial information.
- ADICo administrators can supervise all countries. Regional representatives can read supplier and retailer identity/operational records only in their assigned country. Suppliers and retailers can read only their own account records.
- Approved retailers may receive stock on consignment under an ADICo agreement.
- Retailers earn **10% commission on the final retail selling price** for eligible completed sales that have been verified by an ADICo administrator. The commission base is the final customer-facing sale total recorded for the sale, not the wholesale or procurement cost. Commission must not be payable on cancelled, refunded, disputed or unverified sales.
- ADICo's retail pricing policy is a 40% markup on wholesale cost (wholesale cost × 1.40), subject to local market and regulatory review.
- Supplier identities, wholesale costs, purchase invoices, supplier agreements and commercial terms are confidential and must never appear in public catalogues, customer pages or retailer-facing public content.
- Customers may purchase without retailer membership.
- Territories are non-exclusive by default.

## Stack
Next.js App Router, TypeScript, Supabase Auth/Postgres. This repository is the web/API foundation; native mobile clients can use the same backend later.

## Local setup
1. Copy `.env.example` to `.env.local` and fill in your Supabase project URL and publishable/anon key.
2. Run `npm install`, then `npm run dev`.
3. Review `supabase/migrations` against the connected Supabase schema before applying any pending migration.

Never put a Supabase service-role or secret key in browser code or commit secrets.

## Current application routes
- `/` — public ADICo Global landing page.
- `/retailer-interest` — global public retailer enquiry intake using ISO 3166-1 alpha-2 country codes.
- `/catalogue` — public read-only catalogue; only active products appear.
- `/sales-enquiry` — customer product and sales enquiry.
- `/supplier-partnership` — public supplier partnership enquiry.
- `/sign-in` and `/forgot-password` — administrator sign-in and password recovery.
- `/admin/retailer-interest` — authenticated administrator review of retailer enquiries.
- `/admin/inventory` — inventory receipt, consignment allocation, dispatch and retailer receipt records.
- `/admin/sales` — administrator verification of retailer-reported sales.
- `/admin/commissions` — commission review, approval, payable status and payment-reference recording.

## Operational safeguards
- A retailer enquiry is not an approved retailer account. Identity/business review, an ADICo agreement and account activation are required before stock allocation.
- Sales are reported by authenticated retailers and must be verified by an ADICo administrator before completion.
- Completing a verified sale records the 10% commission obligation against the final retail sale amount. Commission approval and payment-reference recording are separate administrative steps; the app does not initiate a bank transfer.
- Inventory receipt and consignment allocation are country-checked in Postgres: product market, retailer country and warehouse country must match. Products without an approved country assignment cannot be received or allocated.
- Regional access is restricted by the regional representative's verified country. Supplier and retailer identities are not visible to the other party.
- Public product queries must never select or expose `wholesale_cost` or confidential supplier information.

## Database changes
- Global retailer enquiry country validation accepts two-letter ISO country codes; operational availability remains subject to country-by-country readiness.
- Supplier product submissions are stamped with the supplier's verified country and restricted to that one country.
- The connected production Supabase project includes retailer enquiry, inventory/consignment, sales verification, commission workflow, local-market enforcement and cross-party identity privacy. Review the live migration history before applying any schema changes; do not blindly replay migrations.

## Validation
- `npm run typecheck` runs TypeScript validation.
- GitHub Actions workflow `.github/workflows/ci.yml` runs type checking and a Next.js production build on pushes and pull requests to main.
