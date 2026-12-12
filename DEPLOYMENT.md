# Annex Preorders — Deployment

## Netlify
Import the GitHub repository `nwilson2256/YieldOS` as a new Netlify site. The repository root contains `netlify.toml`; Netlify deploys the static dashboard and the functions in `netlify/functions`.

## Supabase database
Run the complete SQL script at `supabase/migrations/0001_preorders.sql` once in the Supabase SQL Editor. It creates the order, push-subscription, and sync-state tables. The browser never connects to Supabase directly.

## Netlify environment variables
Set these for the Production deploy context:

- `SQUARE_ACCESS_TOKEN`: Square production access token
- `SQUARE_LOCATION_ID`: Annex Square location ID
- `SQUARE_API_VERSION`: `2026-11-18`
- `SUPABASE_URL`: Supabase project URL
- `SUPABASE_SERVICE_ROLE_KEY`: Supabase secret/service key
- `ANNEX_STAFF_PIN`: shared team sign-in PIN chosen by the Annex
- `VAPID_PUBLIC_KEY`: generated public push key
- `VAPID_PRIVATE_KEY`: generated private push key
- `VAPID_SUBJECT`: contact string such as `mailto:ops@example.com`

Optional: `SESSION_SECRET` can be a long random value. If omitted, the server derives the session-signing key from the Supabase service key.

After adding variables, trigger a fresh deploy.

## First use
1. Open the Netlify site URL and enter the team PIN.
2. Select **Sync Square** for the first import.
3. Allow notifications on each staff device when prompted.
4. Keep the dashboard open on the mounted tablet; staff can also add it to their phone home screens.

## Import behavior
- The first sync imports scheduled pickup orders created in the previous 365 days. Later syncs query only orders Square has created or updated since the previous sync (with a five-minute overlap). The scheduled sync runs every 5 minutes on published Netlify deployments; the dashboard checks for changes every 60 seconds while open. Staff can also run a manual sync.
- It imports orders created during the previous 12 months that include a scheduled Square `PICKUP` fulfillment and a `pickup_at` timestamp. ASAP counter orders are ignored.
- POS preorders need to be entered with scheduled pickup fulfillment details so their pickup dates are machine-readable.
- Square orders and payments are never changed by this app. Production statuses are stored separately in Supabase.
- Customer profiles are enriched when the Square token includes `CUSTOMERS_READ`; pickup recipient information is used as the fallback.
