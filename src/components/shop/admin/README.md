# Shop administration

The private administration screen is mounted at `/admin/shop` and uses the application's existing Firebase authentication and administrator route guard. Supabase Auth does not replace Firebase Authentication.

## Capabilities

- Realtime overview of products, publication state, incoming orders and orders awaiting confirmation.
- Product create/edit/delete, publish/hide, multilingual names/descriptions/category labels, SKU, price, compare-at price, featured flag, display order and inventory.
- Product-image uploads directly to Cloudinary after requesting a signed upload authorization from the Wathiq Supabase Edge Function `cloudinary-signer`.
- Order search and status filters, customer/contact/address and line-item details, manual status updates, and delivery-fee entry.
- The order total remains unset until a delivery fee is entered. No payment is collected or implied by this dashboard.

## Data ownership

The production admin reads and writes shop products and orders through the dedicated Wathiq Supabase project:

- `shop_products`
- `shop_orders`
- `shop_order_items`
- `shop_order_status_history`

Firebase/Firestore remains the system of record for all non-shop Wathiq features. The shop has no Firestore fallback and does not synchronize shop rows back to Firestore.

## Product image signing

The `cloudinary-signer` Supabase Edge Function independently verifies the Firebase ID token, requires the allowlisted verified administrator, and signs uploads/deletion requests. Configure the following encrypted Supabase Edge Function secrets in the Wathiq project:

- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`

Never expose the Cloudinary API Secret, Firebase service-account credentials, or Supabase secret/service-role keys in browser code, GitHub source, or `VITE_*` variables. No Cloudflare Worker or Cloudinary Upload Preset is involved.

## Security requirements

The React route guard is a user-interface access gate, not a database security boundary. Supabase RLS independently restricts product writes and customer order access to the allowlisted shop administrator. Public checkout is handled by the validated `place_shop_order` RPC; customer/order details and order history are not publicly readable.
