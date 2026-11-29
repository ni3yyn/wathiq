# Wathiq Cloudinary signing Worker

This Worker keeps the Cloudinary API secret off the browser. The admin requests a signed upload using a Firebase ID token. The Worker validates the Firebase token signature, audience, issuer, expiry, verified email and administrator allowlist before signing a constrained product-image asset.

## One-time setup

1. Create a Cloudinary account and open **Product Environment Settings → API Keys**. Keep the API secret private.
2. Install Wrangler and sign in to Cloudflare:

   ```bash
   npx wrangler@latest login
   ```

3. Open a terminal at this Worker directory:

   ```bash
   cd cloudflare/cloudinary-signer
   ```

4. Deploy the Worker once to create it:

   ```bash
   npx wrangler@latest deploy
   ```

5. Add the Cloudinary credentials as encrypted Worker secrets. The CLI prompts for each value; each command publishes a new Worker version:

   ```bash
   npx wrangler@latest secret put CLOUDINARY_CLOUD_NAME
   npx wrangler@latest secret put CLOUDINARY_API_KEY
   npx wrangler@latest secret put CLOUDINARY_API_SECRET
   ```

   Upload endpoints return a temporary unavailable response until all three values have been added.

6. The Worker URL will look like:

   `https://wathiq-cloudinary-signer.<your-cloudflare-subdomain>.workers.dev`

   Verify `GET /health` returns `{"ok":true}`.

7. In GitHub, open **ni3yyn/wathiq → Settings → Secrets and variables → Actions**. Add a repository secret named `VITE_CLOUDINARY_SIGNING_URL` containing the Worker base URL, without a trailing slash or `/sign`.

8. Trigger **Actions → Deploy Wathiq to Firebase Hosting → Run workflow** for the `main` branch. The build step reads this secret and exposes only the Worker URL (not Cloudinary credentials) to Vite.

## Endpoints

- `POST /sign`: returns a signature for a unique product image ID under `wathiq_shop_products/`.
- `POST /delete`: signs deletion for an asset only if its public ID matches the Worker's product namespace.
- `GET /health`: non-sensitive health check.

The Worker accepts the production website and local Vite development origin. It independently verifies the Firebase ID token against Google's Secure Token public keys and requires the verified administrator email `ni3yyn@gmail.com`. CORS and the React route guard are not authentication.

## Image lifecycle

The browser uploads directly to Cloudinary after signature issuance. The Cloudinary API secret never enters the frontend. The product document stores the secure URL, provider and public ID. Replacing a product image or deleting a product triggers cleanup of its old Cloudinary asset. Existing Firebase Storage images continue to be readable and are cleaned up through their legacy path when appropriate.

The storefront inserts Cloudinary delivery transformations `f_auto,q_auto,w_800,c_limit` for responsive, format-aware product images.

## Operational notes

- Cloudflare Worker deployment is separate from Firebase Hosting.
- Never commit Cloudinary credentials or put them into a `VITE_*` variable.
- Keep the administrator Firebase email verified.
- Add any additional production hostname to `ALLOWED_ORIGINS` in `wrangler.toml` before deploying.
- When no signing URL has been configured yet, manual HTTPS image URLs and catalogue edits continue to work; direct file upload displays a clear setup error.
