# ADICo Global Mobile

Cross-platform Android and iOS app foundation built with Expo SDK 58, Expo Router, React Native and TypeScript. It shares the existing ADICo Global Supabase project and public product catalogue.

## Local development

1. Install Node.js 22.13+.
2. Copy `.env.example` to `.env`.
3. Set `EXPO_PUBLIC_SUPABASE_URL` and the Supabase publishable key. Never put a service-role or secret key in a mobile app.
4. From this directory, run `npm install`.
5. Run `npx expo install --fix` to align Expo modules with the selected SDK.
6. Run `npm run start` and open the app in an Android or iOS development build.

## Current foundation

- ADICo Global branded home screen.
- Product catalogue reads only public product fields from Supabase.
- Retailer network introduction and market-readiness notice.
- No supplier identity, wholesale cost or procurement data is selected or rendered.
- No payment, wallet, checkout, commission calculation or retailer approval is enabled in this initial foundation.

## Before production release

- Configure Supabase Auth redirect/deep links and secure session storage.
- Review RLS policies for every mobile-readable and mobile-writable table.
- Accept retailer interest from businesses in all countries; keep commercial activation, product availability, payments and fulfilment behind a country-by-country legal, tax and operational approval process.
- Confirm the authoritative commission base and ADICo margin policy before implementing commission calculations. Do not calculate commissions until the approved 10% basis is implemented consistently.
- Add app icon, splash artwork, privacy disclosures, support contacts and store metadata.
- Complete device testing, accessibility, security review and country-specific compliance checks.
- Configure EAS Build and submit to Google Play and Apple App Store.

## Architecture

The mobile app is a separate Expo project inside the existing repository. The Next.js website remains the web channel; both clients use the same Supabase backend and public catalogue contract. The app must never receive the Supabase service-role key or private supplier/procurement data.
