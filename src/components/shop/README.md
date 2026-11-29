# Wathiq Shop

The Shop is a public web feature mounted at `/shop`. It reuses the shared Wathiq header, footer, homepage aurora surface and typography.

## Product catalogue

The current production storefront still reads from the Firestore collection `shop_products`. Its target database after the controlled shop-only cutover is the Wathiq Supabase project documented in `supabase/README.md`. No non-shop collection is part of that move.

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

Product names and descriptions are stored in Arabic, French and English. The admin editor displays all three languages together instead of requiring language tabs. The product type supplies its own translated storefront category label.

The brand field uses suggestions for commonly stocked international beauty and personal-care brands, while still accepting a locally sourced brand that is not on the list.

## Product images

New image uploads use Cloudinary for delivery, automatic format selection and quality optimization. Upload signatures and asset deletion are provided by the Cloudflare Worker in `cloudflare/cloudinary-signer`; the Cloudinary API secret never enters the frontend.

The current Firestore catalogue may still contain legacy Firebase Storage URLs or external HTTPS image URLs. These are not eligible for direct import into the Supabase shop schema: the controlled migration must move/replace those images in Cloudinary first and preserve their Cloudinary public IDs. Supabase stores image metadata only; it does not store image binaries and does not use Supabase Storage.

## Checkout locations

Checkout uses a bundled searchable hierarchy of 69 wilayas and 1,541 communes with Arabic and Latin/French names. It is sourced from [Mohamed-gp/algeria_69_wilayas](https://github.com/Mohamed-gp/algeria_69_wilayas), v2.0.0 (2026-07-31), MIT licensed. See `data/README.md` for the attribution and license.

Checkout persists canonical Latin wilaya and commune names into the current `customer.wilaya` and `customer.commune` string fields.

## Shop data and cutover

The current production source of truth for both shop collections remains Firestore:

### `shop_products`

Product documents include localized `name`, `description`, taxonomy-backed `category` and `categoryLabel`, `brand`, DZD price fields, inventory, `imageUrl`, and optional image-provider metadata.

### `shop_orders`

Checkout creates a manual order request with customer delivery details, product/price snapshots, quantities, line totals and subtotal. Delivery fee and final total remain unconfirmed until the administrator contacts the customer.

The target Supabase model separates orders from `shop_order_items` and `shop_order_status_history`, preserving line-item snapshots and an auditable status trail. The Supabase checkout RPC validates customer details, re-reads active product prices and stock, calculates totals server-side and applies phone-based rate limits.

**Do not delete or stop reading the Firestore shop collections until the export, Cloudinary image migration, import verification, Supabase client cutover and production checkout/admin tests all pass.** All non-shop Firebase features remain unchanged.

## Security and production operations

- Public users may read active products only.
- Only the administrator may create, edit, publish, hide or delete products.
- The Supabase target allows order requests through its validated RPC; only the administrator may read or manage orders.
- Cloudinary signing and deletion require a verified Firebase ID token for the allowlisted administrator.
- This shop flow does not collect payment or represent a completed payment.
