# Shop administration

The private administration screen is mounted at \`/admin/shop\` and uses the application's existing \`AdminRoute\` owner-email allowlist. It does not add a second authentication system or appear in public navigation.

## Capabilities

- Real-time overview of products, publication state, incoming orders and orders awaiting confirmation.
- Product create/edit/delete, publish/hide, multilingual names/descriptions/category labels, SKU, price, compare-at price, featured flag, display order and inventory.
- Product image upload to Firebase Storage under \`shop/products/\`, with an optional HTTPS image URL and best-effort cleanup of replaced/deleted uploaded images.
- Order search and status filters, customer/contact/address and line-item details, manual status updates, and delivery-fee entry.
- The order total remains unset until a delivery fee is entered. No payment is collected or implied by this dashboard.

## Firestore model

The dashboard uses the same \`shop_products\` and \`shop_orders\` collections as the public storefront. Product documents preserve the storefront schema from the parent Shop README and add optional operational metadata such as \`imagePath\`, \`createdAt\`, \`updatedAt\` and \`updatedBy\`.

Order status values: \`awaiting_confirmation\`, \`confirmed\`, \`processing\`, \`shipped\`, \`delivered\`, and \`cancelled\`.

## Security requirement before live operation

The React route guard is a user-interface access gate, not a Firestore security boundary. Configure and verify deployed Firestore rules so only the designated admin account can read/update/delete shop products and read/update orders. The public storefront still needs narrowly validated active-product reads and order-request creation. Configure Storage rules to restrict writes/deletes under \`shop/products/\` to that admin account and allow public reads of product images.

There are no Firestore or Storage rules in this repository to safely extend, and the existing live rules were not inspected or replaced. Do not treat client-side route protection as sufficient authorization. For higher-volume operation, move order state transitions and authoritative pricing/stock checks to trusted server-side functions.
