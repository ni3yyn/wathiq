# Wathiq Shop — Supabase boundary

Project: `Wathiq`  
Project ref: `dvztflgwbadqytpewtmu`  
Region: `eu-west-3` (Paris)  
Firebase project ID: `whatheeq`

This is a separate Supabase project. It is not the TajerTrack project.

## Explicit system boundary

**Supabase is used only for the Wathiq online shop.** It is not a replacement for Firebase and must not become the database for the rest of the website.

- **Firebase / Firestore remains the system of record** for authentication, user accounts and profiles, saved products, product analysis, contributions, notifications, mail/notification queues, app configuration, release/version metadata, missing-ingredient reports, analytics, and every other non-shop feature.
- **Firebase Hosting** remains the website hosting provider.
- **Firebase Storage and Firebase services** remain in place for existing non-shop features and assets.
- **Supabase PostgreSQL** owns only shop products, customer orders, order items, and order-status history.
- **Firebase Authentication remains the identity provider** for the shop administrator. Supabase validates the Firebase ID token for private shop operations; Supabase Auth does not replace Firebase Auth.
- **Cloudinary is the only shop product-image provider.** Supabase stores Cloudinary URLs and public IDs, never image binaries. Supabase Storage is not used for shop images.

Do not move, copy, delete, or rewrite non-shop Firebase collections because of this Supabase project.

## Shop database

| Table | Purpose |
|---|---|
| `shop_products` | Public catalogue; only active products are visible without admin access |
| `shop_orders` | Customer order and private delivery/contact details |
| `shop_order_items` | Product and price snapshots captured when an order is placed |
| `shop_order_status_history` | Auditable status transitions for each order |

All four public tables have RLS enabled. The database also has a private `app_private` schema containing shop-only rate-limit state and implementation functions. It is not part of the Data API.

Public users can read active products and submit an order through the `place_shop_order` RPC. That RPC re-reads product prices and stock in PostgreSQL, creates the order and immutable line-item snapshots, reserves tracked stock atomically under row locks, and rate-limits repeated requests by phone number. Cancelling an order restores tracked stock; reopening a cancelled order checks and reserves it again. A `NULL` stock value means stock is not tracked. Order/customer records and order-history rows are admin-only.

## Realtime

Postgres Changes is enabled only for:

- `shop_products`
- `shop_orders`

Order items and status history are loaded with their parent order by the admin interface. No profile, notification, app-config, analytics, or other non-shop table is published to Realtime.

## Firebase administrator bridge

The Firebase ID token is used only when an authenticated administrator performs private shop operations.

1. In the Supabase Dashboard, open **Authentication → Third-Party Auth** and add Firebase with project ID **`whatheeq`**.
2. The GitHub Actions workflow `.github/workflows/wathiq-shop-admin-claim.yml` provisions and verifies `role: "authenticated"` for the single allowlisted shop administrator using the existing Firebase deployment service-account secret. It never enumerates users and preserves all other custom claims.
3. Firebase admin ID tokens must contain the custom claim `role: "authenticated"` so PostgREST maps them to the `authenticated` database role. After claim provisioning, the administrator should sign out and back in (or refresh the ID token) so the updated claim is included.
4. Do not add a broad user-created hook or synchronize all Firebase users for this shop integration.

RLS on product writes, private orders, order items, and order history uses the single administrator allowlist. Older broad Firebase-JWT policies were removed because permissive PostgreSQL policies are OR-combined. The public checkout RPC is SECURITY INVOKER and delegates its validated transaction to a SECURITY DEFINER implementation in the non-exposed `app_private` schema. RLS checks the signed token issuer, audience, subject, role, and administrator email:
- issuer: `https://securetoken.google.com/whatheeq`
- audience: `whatheeq`
- administrator allow-list: `ni3yyn@gmail.com`

Never use Firebase user-editable profile metadata or browser-supplied role fields for authorization.

## Production client configuration

The production shop client already uses Supabase. It reads these optional Vite overrides, with the Wathiq project URL and publishable key as safe defaults in `src/supabaseClient.js`:

```dotenv
VITE_SUPABASE_URL=https://dvztflgwbadqytpewtmu.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
```

The publishable key is intended for browser use and is protected by RLS. Never place a Supabase secret or service-role key in frontend code or a `VITE_*` variable.

Product image uploads use the `cloudinary-signer` Supabase Edge Function at:

`https://dvztflgwbadqytpewtmu.supabase.co/functions/v1/cloudinary-signer`

The function verifies the existing Firebase administrator ID token itself, then signs uploads using three server-side Supabase Edge Function secrets:

- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`

Set them in **Supabase Dashboard → Edge Functions → Secrets** for this Wathiq project. The Cloudinary API secret must never be put in the browser, a `VITE_*` variable, the Git repository, or GitHub Actions secrets. No Cloudinary upload preset is required because uploads are signed. The Firebase Hosting workflow performs a health check against the Supabase Edge Function; it does not need a Worker URL or any Cloudinary GitHub secret.

## Current production state

The shop starts clean on Supabase. The four shop tables are intentionally empty at initial cutover; no Firestore shop data is imported or deleted. From production cutover onward, **all shop catalogue, checkout, orders, line items, and status history use Supabase only**.

Firestore remains the system of record for every non-shop Wathiq feature. There is no Firestore fallback for shop reads or writes: if Supabase is unavailable, the shop surfaces an error rather than silently using a second database.

## Migrations

Migration files are versioned under `supabase/migrations` and match the Wathiq Supabase project history. Apply them only to project `dvztflgwbadqytpewtmu`; never link this directory to TajerTrack.
