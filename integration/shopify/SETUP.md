# Shopify Setup — Wathiq Trust Widget

## Step 1 — Upload the widget script as a theme asset

1. Shopify Admin → **Online Store** → **Themes** → **Edit code**
2. In the left sidebar open **Assets**
3. Click **Add a new asset** → **Upload file**
4. Upload `wathiq-widget.js` from this folder

---

## Step 2 — Load the script in your theme

Open `layout/theme.liquid` and add this line just before `</body>`:

```liquid
<script src="{{ 'wathiq-widget.js' | asset_url }}" defer></script>
```

---

## Step 3 — Create product metafield definitions

**Settings → Custom data → Products → Add definition** (add both):

| Namespace.key | Type | Description |
|---|---|---|
| `custom.wathiq_ingredients` | Single line text | Comma-separated INCI list, e.g. `Aqua, Niacinamide, Glycerin` |
| `custom.wathiq_product_type` | Single line text | One of the 16 engine types — see list below |

### Valid product type values
`cleanser`, `skin_serum`, `lotion_cream`, `sunscreen`, `toner`, `eye_cream`,
`mask`, `scrub`, `body_wash`, `shampoo`, `conditioner`, `hair_mask`,
`hair_serum`, `oil_replacement`, `oil_blend`, `other`

---

## Step 4 — Create shop metafield definitions

**Settings → Custom data → Shop → Add definition** (add both):

| Namespace.key | Type | Value |
|---|---|---|
| `custom.wathiq_proxy_url` | Single line text | `https://oilguard-backend.vercel.app/api/evaluate.js` (use direct engine URL until you add a proxy) |
| `custom.wathiq_store_id` | Single line text | Any identifier string for your store (future proxy field) |

---

## Step 5 — Fill in product metafields

For each product you want the widget on:
- **Products** → select the product → scroll to **Metafields** at the bottom
- Fill in `wathiq_ingredients` with the full INCI list from the product label
- Fill in `wathiq_product_type` with the matching type string

You can bulk-fill via CSV import or a metafield sync app (e.g. Metafields Guru, Accentuate) if you have many products.

Products without both metafields set will **not show the widget** — safe to roll out to one collection at a time.

---

## Step 6 — Render the snippet in the product template

Open your product template (usually `sections/main-product.liquid`) and add this near the Add to Cart button:

```liquid
{% render 'wathiq-widget', product: product %}
```

Copy the file `snippets/wathiq-widget.liquid` from this folder into your theme's **Snippets** folder via the code editor.

---

## Step 7 — Register your domain in the proxy (when you add one)

When you set up the proxy layer, add your store's domain to the proxy's `STORE_REGISTRY` (or allowlist) so CORS accepts requests from:
- `https://your-shop.myshopify.com`
- Your custom domain (if you have one)

Until then, the widget calls the Wathiq engine directly — fine for testing, but add the proxy before going live at scale.

---

## Shopify user profile (personalisation)

The current Liquid snippet sends a generic profile (`skinType: normal`).
To send the actual shopper's profile, you can:

1. Store the profile in a **Shopify customer metafield** after they complete the Wathiq quiz on the app
2. Read it in Liquid: `{% assign skin_type = customer.metafields.custom.skin_type.value %}`
3. Pass it as a `data-` attribute on the container div in the snippet
4. Read it in the inline script and pass it to `WathiqWidget.init({ userProfile: { skinType: ... } })`
