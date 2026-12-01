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
- Retailer commission is 10% of the final retail selling price for eligible completed and settled sales (Option A, confirmed by the owner).
- Calculate commission server-side only; apply it once per eligible settled sale, with auditable adjustments for refunds, cancellations and chargebacks.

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

## Financial rules and remaining confirmation
- **Confirmed commission rule (Option A):** retailer commission is 10% of the final retail selling price for eligible completed and settled sales. It is not 10% of ADICo's profit.
- The commission base is settled sale value; define treatment of discounts, taxes, delivery fees, partial refunds and chargebacks in the retailer agreement and ledger before payouts are enabled.
- The repository README currently records a 30% markup on wholesale cost, while the owner's later business direction has discussed a 40% ADICo retail profit/markup. Do not silently change the product pricing rule based on the commission choice. Confirm the retail pricing policy separately before production pricing and margin reporting.

The live database currently constrains retailer-interest requests, retailer records, warehouses and customer orders to Liberia (LR) and Norway (NO). A worldwide product strategy therefore requires a reviewed schema and market-readiness migration before onboarding can be offered globally.

## Release principle
The apps can be globally downloadable while commerce features remain disabled in countries that are not yet approved and operationally supported.
