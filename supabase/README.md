# Wathiq Shop — Supabase boundary

Project: `Wathiq`  
Project ref: `dvztflgwbadqytpewtmu`  
Region: `eu-west-3` (Paris)  
Firebase project ID: `whatheeq`

This is a separate Supabase project. It is not the TajerTrack project.

## Explicit system boundary

**Supabase owns the entire Wathiq shop subsystem.** That includes the shop administrator's identity/session, catalogue, checkout, orders, order items, order-status history, realtime updates and signed Cloudinary image authorization.

**Firebase remains the system of record for everything outside the shop**, including the main website's user authentication and accounts, profiles, saved products, product analysis, contributions, notifications, mail/notification queues, app configuration, release/version metadata, missing-ingredient reports, analytics and other non-shop features. Firebase Hosting and Firebase Storage remain in place.

No non-shop Firebase user, profile, collection or asset is migrated, copied, deleted or rewritten by this shop integration. The shop has no Firestore fallback.

## Shop database

| Table | Purpose |
|---|---|
| `shop_products` | Public catalogue; only active products are visible without admin access |
| `shop_orders` | Customer order and private delivery/contact details |
| `shop_order_items` | Product and price snapshots captured when an order is placed |
| `shop_order_status_history` | Auditable status transitions for each order |

All four public tables have RLS enabled. The private `app_private` schema contains shop-only allowlist, rate-limit state and implementation functions. It is not exposed through the Data API.

Public users can read active products and submit an order through `place_shop_order`. The RPC re-reads product prices and stock in PostgreSQL, creates the order and immutable line-item snapshots, reserves tracked stock atomically under row locks, and rate-limits repeated requests by phone number. Cancelling an order restores tracked stock; reopening a cancelled order checks and reserves it again. A `NULL` stock value means stock is not tracked. Order/customer records and order-history rows are admin-only.

## Dedicated shop administrator authentication

The `/admin/shop` route has its own Supabase Auth email/password login. It does not require a Firebase session and does not use the Firebase account's password.

The only allowlisted shop administrator email is `ni3yyn@gmail.com`. Create a separate, confirmed Supabase Auth user for this email in **Supabase Dashboard → Authentication → Users → Add user**. Give it a strong password that is different from the Firebase password. Do not expose public signup controls in the Wathiq UI.

The private `app_private.shop_admin_allowlist` table contains the allowed email. The `app_private.is_shop_admin()` security-definer helper checks that the current `auth.uid()` belongs to a confirmed Supabase Auth user whose email is on that private allowlist. The public `is_shop_admin()` RPC lets the frontend and Edge Function check authorization without exposing the allowlist table.

RLS for shop product writes, private orders, order items and order history uses this Supabase Auth check. The old Firebase-specific helper remains separate for any legacy, non-shop Supabase policies; it is not used to authorize shop operations.

## Realtime

Postgres Changes is enabled only for:

- `shop_products`
- `shop_orders`

Order items and status history are loaded with their parent order by the admin interface. No profile, notification, app-config, analytics, or other non-shop table is published to Realtime.

## Production client configuration

The shop client uses these optional Vite overrides, with the Wathiq project URL and publishable key as safe defaults in `src/supabaseClient.js`:

```dotenv
VITE_SUPABASE_URL=https://dvztflgwbadqytpewtmu.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
```

The publishable key is intended for browser use and is protected by RLS. Never place a Supabase secret or service-role key in frontend code or a `VITE_*` variable.

The Supabase Auth session is stored under its own browser storage key, separate from Firebase Auth. Signing in or out of the shop dashboard does not sign the user in or out of the rest of Wathiq.

## Product image signing

Product image uploads use the `cloudinary-signer` Supabase Edge Function at:

`https://dvztflgwbadqytpewtmu.supabase.co/functions/v1/cloudinary-signer`

The function validates the Supabase Auth access token with Supabase Auth's `getUser` endpoint, then calls the `is_shop_admin()` RPC before generating a Cloudinary signature. It signs uploads and constrained deletion requests using three server-side Supabase Edge Function secrets:

- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`

Set them in **Supabase Dashboard → Edge Functions → Secrets** for this Wathiq project. The Cloudinary API secret must never be put in the browser, a `VITE_*` variable, the Git repository, or GitHub Actions secrets. No Upload Preset is required because uploads are signed. The function's `/health` endpoint is public for the Firebase Hosting deployment health check; upload-signing and deletion actions require a confirmed, allowlisted Supabase Auth user.

No Cloudflare Worker, Firebase token, Firebase custom claim, or GitHub signing URL is part of the shop authentication/image-signing path.

## Current production state

The shop starts clean on Supabase. The four shop tables were intentionally empty at initial cutover; no Firestore shop data was imported or deleted. From production cutover onward, all shop catalogue, checkout, orders, line items and status history use Supabase only.

Firestore remains the system of record for every non-shop Wathiq feature. If Supabase is unavailable, the shop surfaces an error rather than silently using a second database.

## Migrations

Migration files are versioned under `supabase/migrations` and match the Wathiq Supabase project history. Apply them only to project `dvztflgwbadqytpewtmu`; never link this directory to TajerTrack.
