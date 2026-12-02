# ADICo Global

ADICo-owned global retailer marketplace.

## Business rules
- Retailer-only commercial network; no public-investor recruitment or investment-return features.
- Retailer enquiries are open to applicants in all countries. Submission is an expression of interest, not automatic approval.
- ADICo activates retailer operations country by country only after local legal, tax, product-safety, payment, logistics and fulfilment readiness is approved.
- Approved retailers may receive stock on consignment under an ADICo agreement.
- Retailers earn 10% commission on the eligible total product cost for completed, verified and settled sales. The commission base is the internal product-cost total for the units sold; it is not the public retail selling price. Commission must not be payable on cancelled, refunded, disputed or unverified sales.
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
- `/retailer-interest` — global public retailer enquiry intake (ISO 3166-1 alpha-2 country selection).
- `/catalogue` — public read-only catalogue; only active products appear.
- `/sign-in` and `/forgot-password` — administrator sign-in and password recovery.
- `/admin/retailer-interest` — authenticated administrator review workspace.

## Database changes
- `202612020001_global_country_access.sql` broadens retailer and product enquiry country validation from Liberia/Norway to two-letter ISO country codes. This migration has been applied to the connected production Supabase project.
- Earlier migrations must still be reviewed individually against the live schema before applying; do not blindly replay them.

## Validation
- `npm run typecheck` runs TypeScript validation.
- GitHub Actions workflow `.github/workflows/ci.yml` runs type checking and a Next.js production build on pushes and pull requests to main.
