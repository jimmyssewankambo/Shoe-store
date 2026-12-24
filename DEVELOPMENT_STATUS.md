# Treasures Shoe World development status

Development paused on December 23, 2026, to prioritize Summer 2027 internship applications. Full website development will resume later.

## Stopping point

Frontend baseline: `6270f87851528f132daf962a1639bc3afd21f80b`. The latest frontend commit wires Supabase delivery rates into the transportation selector through `DeliveryContext`. It also removes the category product counts. The frontend had no pending changes at the pause.

## Implemented

- Responsive storefront, homepage hero video, category browsing, product search and filtering, and product detail pages.
- Supabase-backed catalog with product photos, size variants and stock, plus active delivery rates for the transportation selector.
- Cart and favorites, transportation selection, checkout, confirmation and order tracking screens, and optional EmailJS confirmations.
- About, contact, and store locator pages.

## Resume here

1. Validate the captured baseline on a fresh local Supabase instance and compare effective grants and RLS with the hosted project. The baseline represents objects already present on the hosted project. Reconcile migration history before any future hosted deployment.
2. Compare the baseline to the frontend data services. Checkout and tracking still use browser-local order storage. Verify the hosted checkout contract before integrating server-side order persistence, inventory updates and rate limiting.
3. Resolve the nine lint errors and then test browsing, cart, delivery selection, checkout and tracking against a local or staging environment.
4. Review bundle size before the next deployment.

## Verification at the pause

`npm run build` passed. Vite warned that a minified JavaScript chunk exceeded 500 kB (570.03 kB).

`npm run lint` reported nine errors:

- `CategoryGrid.jsx` has three unused values: `loading`, `error` and `getCategoryCount`.
- `CartContext.jsx` and `FavoritesContext.jsx` each update state synchronously in an effect.
- `DeliveryContext.jsx` and `ProductContext.jsx` each trigger the Fast Refresh component-only export rule.
- `ProductDetails.jsx` has two unused values: `toggleFavorite` and `favoriteActive`.

For local frontend development, use `frontend/.env.example` as the template for `frontend/.env.local`. Keep database credentials outside frontend environment files.

## Database baseline

`supabase/migrations/20261224000000_application_schema_baseline.sql` captures the hosted `public` schema using PostgreSQL 17.12 `pg_dump` in schema-only mode. It contains nine tables, three functions including checkout rate limiting and order creation, plus RLS policies, grants, indexes and constraints. The export used an approved temporary Supabase CLI login and included no table rows or role passwords.

The baseline targets a fresh Supabase environment. It uses the existing `public` schema when present, resets inherited client grants on restricted objects before replaying captured grants, and records platform-managed `supabase_admin` defaults as comments. Object ownership follows the migration runner. Restore and effective-permission verification remain pending.
