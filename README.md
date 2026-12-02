# ADICo Global

ADICo-owned global retailer marketplace.

## Business rules
- Retailer-only commercial network; no public-investor recruitment or investment-return features.
- Retailer enquiries are open to applicants in all countries. Submission is an expression of interest, not automatic approval.
- ADICo activates retailer operations country by country only after local legal, tax, product-safety, payment, logistics and fulfilment readiness is approved.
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
- Inventory and consignment actions are restricted to authorised administrators. Regional access is country-scoped where enabled.
- Public product queries must never select or expose `wholesale_cost` or confidential supplier information.

## Database changes
- Global retailer enquiry country validation accepts two-letter ISO country codes; operational availability remains subject to country-by-country readiness.
- The connected production Supabase project includes retailer enquiry, inventory/consignment, sales verification and commission workflow tables. Review the live migration history before applying any schema changes; do not blindly replay migrations.

## Validation
- `npm run typecheck` runs TypeScript validation.
- GitHub Actions workflow `.github/workflows/ci.yml` runs type checking and a Next.js production build on pushes and pull requests to main.
