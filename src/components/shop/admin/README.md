# Shop administration

The private administration screen is mounted at `/admin/shop` and has an independent Supabase Auth email/password login. It does not use the main Wathiq Firebase login or Firebase admin route guard.

## Capabilities

- Realtime overview of products, publication state, incoming orders and orders awaiting confirmation.
- Product create/edit/delete, publish/hide, multilingual names/descriptions/category labels, SKU, price, compare-at price, featured flag, display order and inventory.
- Product-image uploads directly to Cloudinary after requesting a signed upload authorization from the Wathiq Supabase Edge Function `cloudinary-signer`.
- Order search and status filters, customer/contact/address and line-item details, manual status updates, and delivery-fee entry.
- The order total remains unset until a delivery fee is entered. No payment is collected or implied by this dashboard.

## Data and identity ownership

The production admin reads and writes shop data through the dedicated Wathiq Supabase project:

- `shop_products`
- `shop_orders`
- `shop_order_items`
- `shop_order_status_history`

The shop admin login uses Supabase Auth with an isolated browser session key. The allowlisted, confirmed Supabase Auth email is `ni3yyn@gmail.com`; the Supabase Auth password is separate from the Firebase password.

Firebase/Firestore remains the system of record for all non-shop Wathiq features. The shop has no Firestore fallback and does not synchronize shop rows back to Firestore.

## Product image signing

The `cloudinary-signer` Supabase Edge Function validates the Supabase Auth access token with Supabase Auth and requires the `is_shop_admin()` database check before signing uploads/deletion requests. Configure the following encrypted Supabase Edge Function secrets in the Wathiq project:

- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`

Never expose the Cloudinary API Secret or Supabase secret/service-role keys in browser code, GitHub source, or `VITE_*` variables.

## Security requirements

The React login screen is a user-interface access gate, not a database security boundary. Supabase RLS independently restricts product writes and customer order access to the allowlisted Supabase Auth administrator. Public checkout is handled by the validated `place_shop_order` RPC; customer/order details and order history are not publicly readable.
