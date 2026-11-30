# UAT Fixture Routes

Preview-only synthetic routes for browser UAT screenshots. No login, no
database reads, no mutations — nothing to undo. Currently one route:
`/uat-fixtures/child-card`, which renders the real `ChildCard` (and the
shared `ChildInfoPopoverContent` from PR #600) with hardcoded synthetic data.

## Gating

`src/lib/uat-fixtures.ts` (`isUatFixtureRouteEnabled`) is an allowlist that
fails closed. Enabled only when `VERCEL_ENV=preview` (Vercel system env), or
`NODE_ENV` is `development`/`test` and the deploy env is not `production`/`uat`.
Denylists win: deploy env `production`, or a Supabase URL containing the
production project ref, always refuse. Disabled → `notFound()` (HTTP 404).
The page is `force-dynamic`, so the gate runs on every request. Production is
provably off; the route is absent from nav/sitemap and its URL is non-secret
(content is synthetic-only).

## UAT-agent recipe

1. Preflight: `uat_preflight.py --pr <PR>` — resolve the PR's Vercel preview
   URL and confirm `/api/version` reports `deployEnv=uat`.
2. Open `<preview>/uat-fixtures/child-card` (no login needed).
3. Real pointer click on the Info icon button at the top-right of the card
   (Radix requires a real pointerdown; the trigger has no aria-label yet).
4. Assert popover order: Self-Checkout Allowed → Guardians → Emergency
   Contact, with `(555) …` phone formatting.
5. Screenshot at desktop 1440x900 and mobile 390x844.
6. Repeat with `?variant=empty` for `No guardian information available.` /
   `No emergency contact available.` (unknown variants fall back to `full`).
7. Nothing to undo: the route mutates nothing.

## Synthetic-only rule

Fixtures (`src/app/uat-fixtures/child-card/fixture.ts`) use 555 phone numbers
and `@example.com` emails only, mirroring `makeChild` in
`child-info-popover.test.tsx`. Never add real family data to a fixture.
