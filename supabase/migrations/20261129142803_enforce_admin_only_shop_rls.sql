-- Remove permissive Firebase role-only policies. Shop-private access must
-- use app_private.is_wathiq_admin(), which checks the allowlisted email too.
drop policy if exists shop_products_firebase_jwt_guard on public.shop_products;
drop policy if exists shop_orders_firebase_jwt_guard on public.shop_orders;
drop policy if exists shop_order_items_firebase_jwt_guard on public.shop_order_items;
drop policy if exists shop_order_status_history_firebase_jwt_guard on public.shop_order_status_history;

-- Harden the checkout entry point (follow-up migration restores invoker wrapper
-- while keeping its actual implementation in the private schema).
create or replace function public.place_shop_order(p_customer jsonb, p_items jsonb)
returns jsonb
language sql
security definer
set search_path = ''
as $function$
  select app_private.place_shop_order_internal(p_customer, p_items);
$function$;

revoke all on function app_private.place_shop_order_internal(jsonb, jsonb)
from public, anon, authenticated;
