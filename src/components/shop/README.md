# Wathiq Shop

The public storefront is mounted at `/shop`. It reuses the shared Wathiq header, footer, homepage background and typography.

## Production data and identity boundary

The entire online shop uses the dedicated Wathiq Supabase project `dvztflgwbadqytpewtmu`:

- `shop_products`: product catalogue, price, publication state and stock
- `shop_orders`: customer and order details
- `shop_order_items`: immutable product and price snapshots
- `shop_order_status_history`: auditable order-status transitions
- Supabase Auth: separate sign-in session for `/admin/shop`
- Supabase Realtime: live product and order updates
- Supabase Edge Functions: secure Cloudinary image signatures

The storefront reads active products from Supabase. Checkout submits through the validated `place_shop_order` RPC. PostgreSQL recalculates prices, checks/reserves tracked inventory atomically, creates order snapshots and rate-limits repeated requests.

There is no Firestore fallback for shop data. Shop data is not copied back into Firestore. The Supabase shop tables were started clean; no old shop records were imported or deleted as part of the cutover.

## Non-shop features remain on Firebase

Firebase remains responsible for the main website's authentication, user accounts and profiles, saved products, product analysis, contributions, notifications, mail/notification queues, app configuration, release/version metadata, missing-ingredient reports, analytics, Firebase Storage and all other non-shop website functionality.

Firebase Hosting remains the website hosting provider. This Supabase project must remain shop-only and must never be confused with the TajerTrack Supabase project.

## Shop administrator login

`/admin/shop` has a dedicated Supabase Auth email/password login. It is independent from the Firebase login used by the rest of Wathiq. The allowlisted email is `ni3yyn@gmail.com`; create a separate, confirmed Supabase Auth user for it and assign a strong, unique password in the Wathiq Supabase project.

Only that confirmed Supabase Auth identity is allowed to manage products and read/manage customer orders. RLS enforces this on the database; the React login is not the security boundary.

## Product images

Cloudinary is the only provider for new shop product images. The browser requests a short-lived upload signature from the `cloudinary-signer` Supabase Edge Function, then uploads directly to Cloudinary. The function validates the Supabase Auth access token and checks the `is_shop_admin()` database authorization function.

Set these encrypted function secrets in the Wathiq Supabase project under **Edge Functions → Secrets**:

- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`

The API secret never enters browser code, GitHub source, or a `VITE_*` variable. Signed uploads do not require an Upload Preset.

Supabase stores Cloudinary secure URLs and public IDs only; it does not store image binaries and does not use Supabase Storage for shop images.
