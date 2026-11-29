# Wathiq Shop

The Shop is a public web feature mounted at `/shop`. It intentionally does not create a second header or bottom navigation. The application owns the shared `WathiqHeader`; the page reuses the homepage's `.search-home-wrapper` surface, aurora background and design tokens, plus the shared `WathiqFooter`.

## Firestore catalog: `shop_products`

The storefront listens in real time to documents where `isActive == true`. A product document can use:

```js
{
  isActive: true,
  sortOrder: 10,
  featured: false,
  name: { ar: "اسم المنتج", fr: "Nom du produit", en: "Product name" },
  description: { ar: "وصف مختصر", fr: "Description courte", en: "Short description" },
  brand: "Brand",
  category: "skin",
  categoryLabel: { ar: "العناية بالبشرة", fr: "Soin de la peau", en: "Skincare" },
  price: 2500,
  compareAtPrice: null,
  currency: "DZD",
  imageUrl: "https://...",
  sku: "SKU-001",
  inStock: true,
  stock: 12
}
```

Only a localized name (or string name) and a numeric `price` are required by the product UI. Use a Firebase Storage download URL or another HTTPS image URL for `imageUrl`. Set `isActive: true` to publish and `false` to remove a product from the public catalogue.

## Firestore orders: `shop_orders`

A successful checkout writes an order request containing:
- `orderNumber`, `status: "awaiting_confirmation"`, and `source`
- a bounded customer contact and delivery object
- product ID and price snapshots, quantities and line totals
- `subtotalDzd`, `deliveryFeeDzd: null`, and `totalDzd: null`
- Firestore server timestamps in `createdAt` and `updatedAt`

This is an order-request flow, not a payment integration. Delivery charges are deliberately not guessed or represented as free; they must be confirmed with the customer.

## Security and production operations

The repository initializes Firebase and Firestore, but it does not include deployed Firestore security rules or a Shop-specific Cloud Function. Configure rules for public reads of active products and narrowly validated order creation before opening the storefront to customers. Do not allow public product writes or public order reads, updates, or deletes.

The current browser flow records an order request for manual confirmation. It is not a payment or stock-reservation authority. Before enabling automatic payment or fulfilment, move order creation to a callable Cloud Function with Firebase App Check, re-read the product prices and stock on the server, and calculate all totals server-side. Never treat client-supplied prices as authoritative payment totals.

## Module structure

- `ShopPage.jsx`: page composition and feature state
- `shopService.js`: Firestore data boundary
- `shopUtils.js`: localized product normalization, formatting and checkout validation
- `components/`: reusable, exported storefront components
- `ShopPage.css`: Shop-specific layout and interaction styling; the homepage background and typography are reused rather than duplicated
