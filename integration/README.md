# Wathiq API — Integration Package

Real, working integration code for embedding the Wathiq trust widget across
**Vanilla JS/HTML**, **React**, and **Shopify**.
The demo sandbox in `ApiLandingPage.jsx` is also hardened — see `demo-page-patch.md`.

---

## Architecture

```
Browser (widget)  →  Wathiq engine (oilguard-backend.vercel.app)
                                    ▲
                         direct for now — no proxy
                         (add proxy layer later, only URL changes)
```

When you're ready to add rate limiting and per-store CORS, add a proxy between
the browser and the engine. Every client below only needs its URL changed — the
timeout/retry/validation logic is identical either way.

---

## What's in this folder

| Path | What it is |
|---|---|
| `vanilla-js/wathiq-widget.js` | Zero-dependency IIFE widget — works on any HTML page |
| `vanilla-js/example.html` | Fully interactive standalone demo page |
| `react/useWathiqAnalysis.js` | React hook: abortable, retries, validation |
| `react/WathiqTrustWidget.jsx` | Presentational component built on the hook |
| `shopify/snippets/wathiq-widget.liquid` | Product-template snippet, reads metafields |
| `shopify/wathiq-widget.js` | Same widget script, ready to upload as a theme asset |
| `shopify/SETUP.md` | Metafields, asset upload, template wiring — full walkthrough |
| `demo-page-patch.md` | Before/after explanation of the `ApiLandingPage.jsx` fix |

---

## Error handling contract (same across every client)

Every client in this package follows the same rules:

- **Validate before network**: empty ingredient list or missing product type is caught client-side. No wasted round-trip.
- **Timeout**: 8 seconds, then abort. The user sees a specific "took too long, try again" message instead of an infinite spinner.
- **Retries**: up to 2, exponential backoff (~300ms, ~600ms), only for `5xx` / `429` / timeout. A `400` (bad input) never retries.
- **User-facing error messages are specific**: timeout and connection failure show different text so the user knows what actually happened.
- **Loading state clears exactly once**: on final success or final failure — never between retry attempts.

---

## Quick start per platform

### Vanilla JS

```html
<div id="wathiq-widget"></div>
<script src="wathiq-widget.js"></script>
<script>
  WathiqWidget.init({
    target:      '#wathiq-widget',
    apiUrl:      'https://oilguard-backend.vercel.app/api/evaluate.js',
    productType: 'skin_serum',
    ingredients: ['Aqua', 'Niacinamide', 'Glycerin'],
    userProfile: { skinType: 'oily', scalpType: 'normal', allergies: [], conditions: [] },
    autoRun:     true,
  });
</script>
```

See `vanilla-js/example.html` for a fully interactive working page with all 16 product types, 4 skin types, 3 scalp types, 8 conditions, and 6 allergies.

---

### React

```jsx
import WathiqTrustWidget from './integration/react/WathiqTrustWidget';

<WathiqTrustWidget
  apiUrl="https://oilguard-backend.vercel.app/api/evaluate.js"
  productType="skin_serum"
  ingredients={['Aqua', 'Niacinamide', 'Glycerin']}
  userProfile={{ skinType: 'oily', scalpType: 'normal', allergies: [], conditions: [] }}
  autoRun
/>
```

Or use just the hook for full control over rendering:

```jsx
import { useWathiqAnalysis } from './integration/react/useWathiqAnalysis';

const { run, retry, cancel, isLoading, result, error } = useWathiqAnalysis({
  apiUrl: 'https://oilguard-backend.vercel.app/api/evaluate.js',
});

// call run({ ingredients, productType, userProfile }) when ready
```

---

### Shopify

```liquid
{% comment %} in sections/main-product.liquid, near the Add to Cart button {% endcomment %}
{% render 'wathiq-widget', product: product %}
```

Full setup (metafield definitions, asset upload, domain registration) is in `shopify/SETUP.md`.

---

## Valid product types

All 16 types accepted by the engine:

| ID | Arabic label | Category |
|---|---|---|
| `cleanser` | غسول | skin |
| `skin_serum` | سيروم بشرة | skin |
| `lotion_cream` | كريم / لوشن | skin |
| `sunscreen` | واقي شمس | skin |
| `toner` | تونر | skin |
| `eye_cream` | كريم عين | skin |
| `mask` | ماسك بشرة | skin |
| `scrub` | مقشر (سكراب) | skin |
| `body_wash` | غسول جسم | skin |
| `shampoo` | شامبو | hair |
| `conditioner` | بلسم (Conditioner) | hair |
| `hair_mask` | ماسك شعر | hair |
| `hair_serum` | سيروم شعر | hair |
| `oil_replacement` | بديل الزيت | hair |
| `oil_blend` | خلطة زيوت | global |
| `other` | منتج آخر | global |

---

## API request shape

```json
{
  "ingredients_list": ["Aqua", "Niacinamide", "Glycerin"],
  "product_type": "skin_serum",
  "user_profile": {
    "skinType":   "oily",
    "scalpType":  "normal",
    "allergies":  ["nuts", "fragrance"],
    "conditions": ["acne_prone", "sensitive_skin"]
  },
  "selected_claims": []
}
```

### user_profile options

**skinType** (for skin and global product categories):
`normal`, `oily`, `dry`, `combo`

**scalpType** (for hair and global product categories):
`normal`, `oily`, `dry`

**allergies** (any combination):
`nuts`, `soy`, `fragrance`, `salicylates`, `gluten`, `bees`

**conditions** (any combination):
`acne_prone`, `sensitive_skin`, `rosacea_prone`, `eczema`, `sensitive_scalp`, `dandruff`, `pregnancy_nursing`, `high_blood_pressure`

---

## API response shape

```json
{
  "safety": {
    "score": 85
  },
  "personalMatch": {
    "status": "good"
  },
  "user_specific_alerts": [
    { "type": "good",    "text": "النياسيناميد مناسب للبشرة الدهنية" },
    { "type": "warning", "text": "يحتوي على عطور اصطناعية" },
    { "type": "danger",  "text": "يحتوي على مكون من المكسرات" }
  ]
}
```

**matchStatus values**: `good`, `warning`, `danger`, `unknown`

**Widget theme thresholds** (same across all clients):
- `danger` or `safetyScore < 40` → red theme, "غير مناسب لاحتياجاتك"
- `warning` or `safetyScore < 75` → yellow theme, "يحتوي على ملاحظات"
- Otherwise → green theme, "آمن ومناسب لاحتياجاتك"

---

## Adding the proxy layer later

When you're ready to add rate limiting, CORS per-domain, and keep the upstream key server-side:

1. Deploy a proxy (Express / Next.js API route / Vercel serverless / Supabase Edge Function)
2. The proxy sits between the widget and `oilguard-backend.vercel.app`
3. In every client, change only:
   - `apiUrl` → `https://your-proxy.example.com/api/wathiq/analyze`
   - Add `store_id: 'your-store-id'` to the payload (already included as an optional field in all clients)
4. All timeout/retry/validation logic stays exactly as-is
