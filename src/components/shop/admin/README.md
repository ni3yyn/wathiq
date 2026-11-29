# Shop administration

The private administration screen is mounted at `/admin/shop` and uses the application's existing `AdminRoute` owner-email allowlist. It does not add a second authentication system or appear in public navigation.

## Capabilities

- Real-time overview of products, publication state, incoming orders and orders awaiting confirmation.
- Product create/edit/delete, publish/hide, multilingual names/descriptions/category labels, SKU, price, compare-at price, featured flag, display order and inventory.
- New product-image uploads through the Cloudinary signing Worker; the Cloudinary API secret never enters the browser. Legacy Firebase Storage assets are retained only as compatibility references until they are migrated.
- Order search and status filters, customer/contact/address and line-item details, manual status updates, and delivery-fee entry.
- The order total remains unset until a delivery fee is entered. No payment is collected or implied by this dashboard.

## Current Firestore model

The live production dashboard currently uses the Firestore `shop_products` and `shop_orders` collections. Product documents preserve the storefront schema from the parent Shop README and add operational metadata such as `imagePath`, `createdAt`, `updatedAt` and `updatedBy`.

Order status values: `awaiting_confirmation`, `confirmed`, `processing`, `shipped`, `delivered`, and `cancelled`.

## Target Supabase model

The separate Wathiq Supabase project is reserved for shop data only:

- `shop_products`: active catalogue reads plus administrator writes
- `shop_orders`: private customer/order data
- `shop_order_items`: immutable product/price snapshots
- `shop_order_status_history`: auditable order-status changes

The Supabase administrator identity continues to come from Firebase Authentication. The rest of Wathiq continues using Firebase/Firestore. Realtime is enabled only for `shop_products` and `shop_orders`.

The production shop remains on Firestore until all existing shop records and image assets have been exported, migrated and reconciled, and the Supabase shop adapter passes production checks. No Firestore shop collections may be deleted before that verification.

## Security requirements

The React route guard is a user-interface access gate, not a database security boundary. Firestore rules remain in force while the existing shop code uses Firestore. The Supabase target additionally applies RLS: public users can read active products and place validated order requests, while customer order details and admin operations are restricted to the allowlisted Firebase administrator.

Cloudinary signing/deletion requires a verified Firebase ID token for that administrator. Do not expose Firebase service-account credentials, Cloudinary API secrets, or Supabase secret/service-role keys in the browser.
