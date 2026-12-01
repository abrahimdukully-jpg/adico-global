# ADICo Global mobile and worldwide rollout plan

## Confirmed product decisions
- Ship Android and iPhone apps from the same React Native / Expo codebase.
- Design for worldwide reach from the beginning.
- Enable actual sales, retailer onboarding, payments and fulfilment only in countries that pass legal, tax, payment-provider, product-safety, logistics and customer-support readiness checks.
- ADICo owns and operates the marketplace. Retailers are commercial partners, not public investors.
- Supplier identity, wholesale costs, invoices, procurement terms and supplier communications remain confidential.

## Delivery phases

### Phase 1 — mobile foundation
- Expo + React Native + TypeScript + Expo Router.
- Shared Supabase project and public product catalogue.
- Branded home, catalogue and retailer information screens.
- No public payment or wallet functionality.

### Phase 2 — identity and account roles
- Supabase Auth, persistent sessions, verified email and account recovery.
- Customer and retailer profiles.
- Role-aware navigation and server-enforced authorization.
- Admin approval remains a privileged server-side operation.

### Phase 3 — global market-readiness model
- Country registry based on ISO country codes.
- Separate country status for retailer applications, product sales, payments, shipping, tax and customer support.
- Default-deny market activation; no assumption that every country is serviceable.
- Country-specific currencies, pricing, tax, product restrictions and delivery rules.

### Phase 4 — retailer operations
- Retailer application and approval.
- Consignment stock allocations, receipts, stock counts and returns.
- Sales reporting, settlement records and commission ledger.
- Server-side commission calculation only after the commission base and margin policy are confirmed.

### Phase 5 — customer commerce
- Country-aware catalogue and pricing.
- Cart, checkout, order confirmation, refunds and delivery tracking.
- Payment provider integrations only for approved markets.

### Phase 6 — wallet and international settlement
- Separate regulated-provider assessment and legal review.
- No stored-value or cross-border money movement until licensing, safeguarding, KYC/AML, sanctions screening, FX, consumer-protection and provider requirements are satisfied.
- Reconcile retailer payouts and customer refunds.

### Phase 7 — release and operations
- EAS development, preview and production builds.
- Android internal testing and Apple TestFlight.
- Accessibility, privacy, security, performance and device testing.
- Store listing, privacy policy, support and incident response.
- Staged country activation with monitoring and rollback.

## Decisions required before financial features
The repository README and commerce schema currently describe a 30% markup on wholesale cost and a 10% commission on the final retail selling price. The user's more recent business direction describes a 40% ADICo retail profit and the retailer receiving 10% of that profit. These are materially different calculations and must not be silently combined. Confirm the exact formula before implementing commissions or retailer statements.

The live database currently constrains retailer-interest requests, retailer records, warehouses and customer orders to Liberia (LR) and Norway (NO). A worldwide product strategy therefore requires a reviewed schema and market-readiness migration before onboarding can be offered globally.

## Release principle
The apps can be globally downloadable while commerce features remain disabled in countries that are not yet approved and operationally supported.
