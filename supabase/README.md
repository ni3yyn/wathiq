# Wathiq Supabase foundation

Project: \`Wathiq\`  
Project ref: \`dvztflgwbadqytpewtmu\`  
Region: \`eu-west-3\` (Paris)  
Firebase project ID: \`whatheeq\`

This is a separate Supabase project. It is not the TajerTrack project.

## Architecture

- **Supabase PostgreSQL:** Wathiq application database.
- **Firebase Authentication:** remains the identity provider; Firebase UIDs are stored as text in \`profiles.id\`.
- **Cloudinary:** the only shop image provider. Postgres stores Cloudinary delivery URLs and public IDs, never image binaries.
- **Firebase Hosting:** remains the website hosting provider during migration.

## Database areas

| Table | Purpose |
|---|---|
| \`profiles\` | User profile, preferences, routines, onboarding and device metadata |
| \`saved_products\` | User-owned saved products and ingredient analysis |
| \`shop_products\` | Publicly readable active shop catalogue; admin-managed |
| \`shop_orders\` | Customer orders and private customer details |
| \`shop_order_items\` | Immutable order-line snapshots and prices |
| \`shop_order_status_history\` | Auditable status changes |
| \`contributions\` | User submissions with admin moderation |
| \`notifications\` | User-owned notification inbox |
| \`mail_queue\` | Private outbound notification queue |
| \`app_config\` | Public version/maintenance/notification copy |
| \`releases\` | Public app release metadata |
| \`missing_ingredients\` | Admin ingredient reports |
| \`analytics_events\`, \`analytics_sessions\`, \`analytics_downloads\` | Append-only analytics |

All 15 public tables have RLS enabled. Public users can read only active shop products, public app configuration and release metadata, and can submit analytics records. Shop order creation uses the \`place_shop_order\` RPC: the database re-reads product prices and snapshots the purchased product lines server-side. Order/customer records are never publicly readable.

## Realtime

Postgres Changes is enabled through the \`supabase_realtime\` publication for:

\`profiles\`, \`saved_products\`, \`shop_products\`, \`shop_orders\`, \`contributions\`, \`notifications\`, \`app_config\`, \`releases\`, and \`missing_ingredients\`.

The Realtime events remain subject to the same RLS policies as ordinary reads. Private operational queues and analytics tables are intentionally not published.

## Firebase Authentication bridge — required before app cutover

1. In the Supabase Dashboard open **Authentication → Third-Party Auth** and add **Firebase**.
2. Set the Firebase Project ID to **\`whatheeq\`**. The Supabase CLI config in this folder records the same provider configuration for local development.
3. Firebase ID tokens must contain the custom claim \`role: "authenticated"\`. Supabase uses this claim to assign the Postgres \`authenticated\` role. Without it, Firebase tokens map to \`anon\` and cannot access private Wathiq tables.
4. Assign this claim to existing Firebase users using the helper in \`tools/firebase-claims\`. Preserve any existing custom claims.
5. Add a server-side Firebase Auth user-created hook before switching new sign-ups to Supabase-backed reads/writes. The initial application still uses Firestore; this database foundation does not switch production traffic.

RLS validates the signed token issuer, audience and role:
- issuer: \`https://securetoken.google.com/whatheeq\`
- audience: \`whatheeq\`
- subject: Firebase UID
- admin allow-list: the current Wathiq admin email \`ni3yyn@gmail.com\`, matching the existing \`AdminRoute\`.

Never use Firebase user-editable profile metadata or browser-supplied role fields for authorization.

## Environment

Use the Supabase project URL and publishable key as Vite environment variables:

\`\`\`dotenv
VITE_SUPABASE_URL=https://dvztflgwbadqytpewtmu.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
\`\`\`

The publishable key is safe for browser applications; never put a Supabase secret/service-role key in frontend code or Vite variables. Keep local values in an untracked \`.env.local\` and configure production values as GitHub Actions secrets when the application bridge is implemented.

## Migrations

The migration files are versioned under \`supabase/migrations\`. They correspond to the migration history already applied to the Wathiq Supabase project. Run \`supabase migration list\` after linking the CLI to this project; do not run the migrations against TajerTrack.

## Current boundary

The schema and Realtime publication are provisioned and verified. The existing Wathiq app still reads/writes Firestore. Do not remove Firestore, change Firebase Auth, or switch app services until the Firebase third-party integration, custom claims, migration/import, and feature-by-feature adapter tests are complete.
