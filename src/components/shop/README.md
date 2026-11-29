# Wathiq Shop

The public storefront is mounted at `/shop`. It reuses the shared Wathiq header, footer, homepage background and typography.

## Production data boundary

The live shop uses the dedicated Wathiq Supabase project `dvztflgwbadqytpewtmu` for:

- `shop_products`: product catalogue, price, publication state and stock
- `shop_orders`: customer and order details
- `shop_order_items`: immutable product and price snapshots
- `shop_order_status_history`: auditable order-status transitions

The storefront reads active products from Supabase Realtime/Postgres Changes. Checkout submits through the validated `place_shop_order` RPC. PostgreSQL recalculates prices, checks/reserves tracked inventory atomically, creates order snapshots and rate-limits repeated requests.

There is no Firestore fallback for shop data. Shop data is not copied back into Firestore. The Supabase shop tables were started clean; no old shop records were imported or deleted as part of the cutover.

## Non-shop features remain on Firebase

Firebase remains responsible for authentication, user accounts and profiles, saved products, product analysis, contributions, notifications, mail/notification queues, app configuration, release/version metadata, missing-ingredient reports, analytics, Firebase Storage and all other non-shop website functionality.

Firebase Hosting remains the website hosting provider. This Supabase project must remain shop-only and must never be confused with the TajerTrack Supabase project.

## Product images

Cloudinary is the only provider for new shop product images. The browser requests a short-lived upload signature from the `cloudinary-signer` Supabase Edge Function, then uploads directly to Cloudinary. The function independently verifies the Firebase ID token and checks the allowlisted, verified shop administrator.

Set these encrypted function secrets in the Wathiq Supabase project under **Edge Functions → Secrets**:

- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`

The API secret never enters browser code, GitHub source, or a `VITE_*` variable. Signed uploads do not require an Upload Preset. No Cloudflare Worker or separate signing host is used.

Supabase stores Cloudinary secure URLs and public IDs only; it does not store image binaries and does not use Supabase Storage for shop images.

## Product taxonomy

Product types are a fixed taxonomy shared by the admin and storefront:

- Skincare
- Hair care
- Body care
- Makeup
- Fragrance
- Personal care
- Sun protection
- Baby care
- Oral care
- Tools and accessories
- Other products

Product names, descriptions and category labels support Arabic, French and English. Product type supplies the translated storefront category label.

## Checkout locations

Checkout uses the bundled searchable hierarchy of 69 wilayas and 1,541 communes with Arabic and Latin/French names. See `data/README.md` for source attribution and license. Canonical Latin wilaya and commune names are persisted with each Supabase order.

## Security and operations

- Public users can read active products only.
- Public users submit orders only through the validated checkout RPC.
- Only the allowlisted, verified shop administrator can manage products and read/manage customer orders.
- RLS is enabled on every exposed shop table.
- Realtime publication is limited to `shop_products` and `shop_orders`.
- The private `app_private` schema contains shop-only implementation and rate-limit state and is not exposed through the Data API.
- No payment is collected or implied by the shop order flow.
