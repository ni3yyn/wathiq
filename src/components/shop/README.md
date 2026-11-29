# Wathiq Shop

The Shop is a public web feature mounted at `/shop`. It reuses the shared Wathiq header, footer, homepage aurora surface and typography.

## Product catalogue

Products live in Firestore collection `shop_products`. Product types are a fixed taxonomy shared by the admin and storefront:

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

New uploads use Cloudinary for delivery, automatic format selection and quality optimization. Upload signatures and asset deletion are provided by the Cloudflare Worker in `cloudflare/cloudinary-signer`; the Cloudinary API secret never enters the frontend. Follow `cloudflare/cloudinary-signer/README.md` to configure Worker secrets, deploy it and add the GitHub Actions secret `VITE_CLOUDINARY_SIGNING_URL`.

Existing Firebase Storage URLs and external HTTPS image URLs remain supported. Cloudinary assets are tracked with `imageProvider` and `imagePublicId`, enabling old image cleanup after replacement or product deletion.

## Checkout locations

Checkout uses a bundled searchable hierarchy of 69 wilayas and 1,541 communes with Arabic and Latin/French names. It is sourced from [Mohamed-gp/algeria_69_wilayas](https://github.com/Mohamed-gp/algeria_69_wilayas), v2.0.0 (2026-07-31), MIT licensed. See `data/README.md` for the attribution and license.

Checkout persists canonical Latin wilaya and commune names into the existing `customer.wilaya` and `customer.commune` string fields, preserving compatibility with the current Firestore order schema.

## Firestore collections

### `shop_products`

Product documents include localized `name`, `description`, taxonomy-backed `category` and `categoryLabel`, `brand`, DZD price fields, inventory, `imageUrl`, and optional image-provider metadata.

### `shop_orders`

Checkout creates a manual order request with customer delivery details, product/price snapshots, quantities, line totals and subtotal. Delivery fee and final total remain unconfirmed until the administrator contacts the customer.

This is not a payment integration or trusted stock-reservation flow. Client prices are display/order-request snapshots, not authoritative payment values.

## Security and production operations

- Public users may read active products only.
- Only the administrator may create, edit, publish, hide or delete products.
- Checkout may create a validated order request; only the administrator may read or manage orders.
- Cloudinary signing and deletion require a verified Firebase ID token for the allowlisted administrator.
- Before enabling payments or automatic fulfilment, move order creation to a trusted backend, re-read authoritative prices and stock, calculate totals server-side, and add abuse controls such as Firebase App Check.

