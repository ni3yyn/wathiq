-- Remove the transitional Firestore cutover gate now that the shop uses
-- Supabase directly from first launch. No legacy shop data is imported.
drop function if exists public.complete_shop_migration(integer, integer, integer);
drop function if exists public.shop_migration_status();
drop table if exists app_private.shop_migration_state;

-- Keep phone-rate-limit records private. The fixed-search-path SECURITY
-- DEFINER checkout implementation is the only writer; browser roles have
-- no direct grants and RLS without policies denies direct row access.
alter table app_private.shop_order_rate_limits enable row level security;
revoke all on table app_private.shop_order_rate_limits from public, anon, authenticated;
