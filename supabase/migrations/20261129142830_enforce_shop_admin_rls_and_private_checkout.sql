-- The exposed checkout RPC stays SECURITY INVOKER. The actual write
-- implementation remains SECURITY DEFINER in app_private, which is excluded
-- from the PostgREST exposed schemas.
create or replace function public.place_shop_order(p_customer jsonb, p_items jsonb)
returns jsonb
language sql
set search_path = ''
as $function$
  select app_private.place_shop_order_internal(p_customer, p_items);
$function$;

grant execute on function app_private.place_shop_order_internal(jsonb, jsonb)
to anon, authenticated;
grant execute on function public.place_shop_order(jsonb, jsonb)
to anon, authenticated;
