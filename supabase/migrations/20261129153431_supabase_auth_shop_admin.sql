-- Restore the legacy Firebase administrator helper for any non-shop records
-- in this project. The shop gets an independent Supabase Auth allowlist.
create or replace function app_private.is_wathiq_admin()
returns boolean
language sql
stable
security invoker
set search_path = ''
as $function$
  select app_private.is_wathiq_firebase_jwt()
    and lower(coalesce(auth.jwt() ->> 'email', '')) = 'ni3yyn@gmail.com';
$function$;

create table if not exists app_private.shop_admin_allowlist (
  email text primary key
    check (email = lower(btrim(email)) and char_length(email) between 3 and 320),
  created_at timestamptz not null default now()
);

revoke all on table app_private.shop_admin_allowlist from public, anon, authenticated;

insert into app_private.shop_admin_allowlist(email)
values ('ni3yyn@gmail.com')
on conflict (email) do nothing;

create or replace function app_private.is_shop_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $function$
  select exists (
    select 1
    from auth.users as u
    join app_private.shop_admin_allowlist as allowed
      on allowed.email = lower(coalesce(u.email, ''))
    where u.id = (select auth.uid())
      and u.email_confirmed_at is not null
  );
$function$;

revoke all on function app_private.is_shop_admin() from public, anon;
grant execute on function app_private.is_shop_admin() to authenticated;

create or replace function public.is_shop_admin()
returns boolean
language sql
stable
security invoker
set search_path = ''
as $function$
  select app_private.is_shop_admin();
$function$;

revoke all on function public.is_shop_admin() from public, anon;
grant execute on function public.is_shop_admin() to authenticated;

drop policy if exists shop_products_admin_delete on public.shop_products;
drop policy if exists shop_products_admin_insert on public.shop_products;
drop policy if exists shop_products_admin_update on public.shop_products;
drop policy if exists shop_products_authenticated_read on public.shop_products;
create policy shop_products_admin_delete on public.shop_products
  for delete to authenticated using (app_private.is_shop_admin());
create policy shop_products_admin_insert on public.shop_products
  for insert to authenticated with check (app_private.is_shop_admin());
create policy shop_products_admin_update on public.shop_products
  for update to authenticated using (app_private.is_shop_admin())
  with check (app_private.is_shop_admin());
create policy shop_products_authenticated_read on public.shop_products
  for select to authenticated
  using (is_active = true or app_private.is_shop_admin());

drop policy if exists shop_orders_admin_all on public.shop_orders;
create policy shop_orders_admin_all on public.shop_orders
  for all to authenticated
  using (app_private.is_shop_admin())
  with check (app_private.is_shop_admin());

drop policy if exists shop_order_items_admin_all on public.shop_order_items;
create policy shop_order_items_admin_all on public.shop_order_items
  for all to authenticated
  using (app_private.is_shop_admin())
  with check (app_private.is_shop_admin());

drop policy if exists shop_order_status_history_admin_read on public.shop_order_status_history;
create policy shop_order_status_history_admin_read on public.shop_order_status_history
  for select to authenticated
  using (app_private.is_shop_admin());
