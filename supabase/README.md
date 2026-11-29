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

Public users can read active products and submit an order through the `place_shop_order` RPC. That RPC re-reads product prices and stock in PostgreSQL, creates the order and immutable line-item snapshots, and rate-limits repeated requests by phone number. Order/customer records and order-history rows are admin-only.

## Realtime

Postgres Changes is enabled only for:

- `shop_products`
- `shop_orders`

Order items and status history are loaded with their parent order by the admin interface. No profile, notification, app-config, analytics, or other non-shop table is published to Realtime.

## Firebase administrator bridge

The Firebase ID token is used only when an authenticated administrator performs private shop operations.

1. In the Supabase Dashboard, open **Authentication → Third-Party Auth** and add Firebase with project ID **`whatheeq`**.
2. Firebase admin ID tokens must contain the custom claim `role: "authenticated"` so PostgREST maps them to the `authenticated` database role.
3. The helper in `tools/firebase-claims` is deliberately scoped to the allowlisted administrator email `ni3yyn@gmail.com`. It preserves existing server-set custom claims and does not enumerate or modify other Firebase users.
4. Do not add a broad user-created hook or synchronize all Firebase users for this shop integration.

RLS checks the signed token issuer, audience, subject, role, and administrator email:
- issuer: `https://securetoken.google.com/whatheeq`
- audience: `whatheeq`
- administrator allow-list: `ni3yyn@gmail.com`

Never use Firebase user-editable profile metadata or browser-supplied role fields for authorization.

## Environment

The future shop client uses these Vite environment variables:

```dotenv
VITE_SUPABASE_URL=https://dvztflgwbadqytpewtmu.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
```

The publishable key is safe for browser applications; never put a Supabase secret/service-role key in frontend code or Vite variables. Keep local values in an untracked `.env.local` and configure production values as GitHub Actions secrets only when the shop adapter is ready to cut over.

## Migration and current production state

The first database bootstrap was broader than the requested scope. The forward migration `20261129131134_scope_supabase_to_shop_only.sql` removes those unrelated tables from Supabase. The current live database and generated types now contain only the four shop tables.

**The production site has not been switched to Supabase yet.** The existing shop storefront and admin services still use Firestore. Existing shop products and orders have not been imported. Keep Firestore shop collections intact until:
1. Existing Firestore shop products and orders are exported and backed up.
2. Product image URLs/assets are checked and moved to Cloudinary where required by the Cloudinary-only database constraint.
3. Products, orders and line items are imported with stable IDs and verified counts/relationships.
4. The shop client is switched to Supabase and tested against the production Firebase admin account.
5. The storefront, checkout RPC, admin CRUD, Realtime subscriptions and order-status history all pass verification.

Only after a verified shop cutover may the old Firestore shop collections be considered for archival. **Do not delete them as part of this project setup.**

## Migrations

Migration files are versioned under `supabase/migrations` and match the Wathiq Supabase project history. Apply them only to project `dvztflgwbadqytpewtmu`; never link this directory to TajerTrack.
