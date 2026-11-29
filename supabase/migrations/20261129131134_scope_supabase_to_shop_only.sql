begin;

-- Supabase is reserved for the Wathiq online shop only.
-- Every non-shop Wathiq domain remains on Firebase/Firestore.
-- The app_config row removed here was a generated placeholder seed;
-- no Firebase data had been imported into Supabase.

drop table if exists public.saved_products;
drop table if exists public.contributions;
drop table if exists public.notifications;
drop table if exists public.mail_queue;
drop table if exists public.app_config;
drop table if exists public.releases;
drop table if exists public.missing_ingredients;
drop table if exists public.analytics_events;
drop table if exists public.analytics_sessions;
drop table if exists public.analytics_downloads;
drop table if exists public.profiles;

-- Profile UID resolution is not needed by the shop schema. Keep the
-- Firebase token validator and admin helper for private shop access.
drop function if exists app_private.current_firebase_uid();

comment on schema app_private is 'Private implementation details for Wathiq shop operations only.';
comment on table public.shop_products is 'Wathiq shop catalogue; public reads are limited to active products and images are Cloudinary-only.';
comment on table public.shop_orders is 'Wathiq shop customer orders; private customer details are admin-only.';
comment on table public.shop_order_items is 'Immutable shop order-line and price snapshots.';
comment on table public.shop_order_status_history is 'Auditable shop order status transitions.';

commit;
