-- Wathiq initial relational schema.
-- Firebase Auth remains the identity provider; Firebase UIDs are stored as text.
-- Cloudinary stores images. PostgreSQL stores application data and image metadata.

begin;

create schema if not exists app_private;
revoke all on schema app_private from public, anon, authenticated;
grant usage on schema app_private to authenticated;

create or replace function app_private.is_wathiq_firebase_jwt()
returns boolean language sql stable security invoker set search_path = ''
as $$
  select coalesce(
    (auth.jwt() ->> 'iss') = 'https://securetoken.google.com/whatheeq'
    and (auth.jwt() ->> 'aud') = 'whatheeq'
    and nullif(auth.jwt() ->> 'sub', '') is not null
    and (auth.jwt() ->> 'role') = 'authenticated',
    false
  );
$$;

create or replace function app_private.current_firebase_uid()
returns text language sql stable security invoker set search_path = ''
as $$
  select case when app_private.is_wathiq_firebase_jwt()
    then nullif(auth.jwt() ->> 'sub', '') else null end;
$$;

create or replace function app_private.is_wathiq_admin()
returns boolean language sql stable security invoker set search_path = ''
as $$
  select app_private.is_wathiq_firebase_jwt()
    and lower(coalesce(auth.jwt() ->> 'email', '')) = 'ni3yyn@gmail.com';
$$;

create or replace function app_private.set_updated_at()
returns trigger language plpgsql security invoker set search_path = ''
as $$
begin
  new.updated_at := statement_timestamp();
  return new;
end;
$$;

revoke all on function app_private.is_wathiq_firebase_jwt() from public, anon;
revoke all on function app_private.current_firebase_uid() from public, anon;
revoke all on function app_private.is_wathiq_admin() from public, anon;
revoke all on function app_private.set_updated_at() from public, anon, authenticated;
grant execute on function app_private.is_wathiq_firebase_jwt() to authenticated;
grant execute on function app_private.current_firebase_uid() to authenticated;
grant execute on function app_private.is_wathiq_admin() to authenticated;

create table public.profiles (
  id text primary key check (char_length(id) between 1 and 128),
  email text,
  display_name text,
  settings jsonb not null default '{}'::jsonb check (jsonb_typeof(settings) = 'object'),
  routines jsonb not null default '{}'::jsonb check (jsonb_typeof(routines) = 'object'),
  onboarding_complete boolean not null default false,
  fcm_token text,
  platform text check (platform is null or platform in ('web', 'android', 'ios')),
  notifications_enabled boolean not null default true,
  last_seen_at timestamptz,
  last_updated_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index profiles_email_lower_uidx on public.profiles (lower(email)) where email is not null;

create table public.saved_products (
  id uuid primary key default gen_random_uuid(),
  user_id text not null references public.profiles(id) on delete cascade,
  product_name text not null check (char_length(btrim(product_name)) between 1 and 160),
  analysis_data jsonb not null default '{}'::jsonb check (jsonb_typeof(analysis_data) = 'object'),
  sort_order integer not null default 0,
  added_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index saved_products_user_order_idx on public.saved_products (user_id, sort_order, added_at desc);
create index saved_products_user_added_idx on public.saved_products (user_id, added_at desc);

create table public.shop_products (
  id text primary key default gen_random_uuid()::text check (char_length(id) between 1 and 128),
  name jsonb not null default '{}'::jsonb check (jsonb_typeof(name) = 'object'),
  description jsonb not null default '{}'::jsonb check (jsonb_typeof(description) = 'object'),
  category text not null default 'other' check (category in (
    'skincare','haircare','bodycare','makeup','fragrance','personal-care',
    'sun-care','baby-care','oral-care','tools','other'
  )),
  category_label jsonb not null default '{}'::jsonb check (jsonb_typeof(category_label) = 'object'),
  brand text not null default '' check (char_length(brand) <= 100),
  price numeric(12,2) not null default 0 check (price >= 0),
  compare_at_price numeric(12,2) check (compare_at_price is null or compare_at_price >= 0),
  currency text not null default 'DZD' check (currency = 'DZD'),
  image_url text,
  image_provider text,
  image_public_id text,
  sku text check (sku is null or char_length(sku) <= 80),
  stock integer check (stock is null or stock >= 0),
  in_stock boolean not null default true,
  featured boolean not null default false,
  sort_order integer not null default 1000,
  is_active boolean not null default false,
  updated_by text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint shop_products_name_has_locale
    check (coalesce(name ->> 'ar', '') <> '' or coalesce(name ->> 'en', '') <> '' or coalesce(name ->> 'fr', '') <> ''),
  constraint shop_products_stock_consistency check (stock is null or stock > 0 or in_stock = false)
);
create unique index shop_products_sku_uidx on public.shop_products (lower(sku))
  where sku is not null and btrim(sku) <> '';
create index shop_products_catalog_idx on public.shop_products (is_active, sort_order, created_at desc);
create index shop_products_category_idx on public.shop_products (category, is_active, sort_order);
create index shop_products_brand_idx on public.shop_products (lower(brand)) where brand <> '';

create table public.shop_orders (
  id text primary key default gen_random_uuid()::text check (char_length(id) between 1 and 128),
  order_number text not null unique,
  status text not null default 'awaiting_confirmation'
    check (status in ('awaiting_confirmation','confirmed','processing','shipped','delivered','cancelled')),
  source text not null default 'wathiq_web_shop',
  currency text not null default 'DZD' check (currency = 'DZD'),
  customer jsonb not null default '{}'::jsonb check (jsonb_typeof(customer) = 'object'),
  customer_name text not null check (char_length(btrim(customer_name)) between 2 and 120),
  customer_phone text not null check (char_length(customer_phone) between 8 and 32),
  wilaya text not null check (char_length(wilaya) between 1 and 80),
  commune text not null check (char_length(commune) between 1 and 100),
  address text not null default '',
  delivery_method text not null default 'home' check (delivery_method in ('home','office')),
  customer_notes text not null default '',
  item_count integer not null default 0 check (item_count > 0),
  subtotal_dzd numeric(12,2) not null check (subtotal_dzd >= 0),
  delivery_fee_dzd numeric(12,2) check (delivery_fee_dzd is null or delivery_fee_dzd >= 0),
  total_dzd numeric(12,2) check (total_dzd is null or total_dzd >= 0),
  delivery_cost_status text not null default 'to_be_confirmed'
    check (delivery_cost_status in ('to_be_confirmed','confirmed')),
  admin_note text,
  status_updated_at timestamptz,
  status_updated_by text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint shop_orders_delivery_address check (delivery_method <> 'home' or char_length(btrim(address)) > 0)
);
create index shop_orders_created_idx on public.shop_orders (created_at desc);
create index shop_orders_status_created_idx on public.shop_orders (status, created_at desc);
create index shop_orders_phone_idx on public.shop_orders (customer_phone);
create index shop_orders_order_number_idx on public.shop_orders (order_number);

create table public.shop_order_items (
  id uuid primary key default gen_random_uuid(),
  order_id text not null references public.shop_orders(id) on delete cascade,
  product_id text references public.shop_products(id) on delete set null,
  product_name text not null,
  brand text not null default '',
  sku text,
  image_url text,
  unit_price numeric(12,2) not null check (unit_price >= 0),
  quantity integer not null check (quantity between 1 and 99),
  line_total numeric(12,2) not null check (line_total >= 0),
  created_at timestamptz not null default now()
);
create index shop_order_items_order_idx on public.shop_order_items (order_id);
create index shop_order_items_product_idx on public.shop_order_items (product_id);

create table public.shop_order_status_history (
  id uuid primary key default gen_random_uuid(),
  order_id text not null references public.shop_orders(id) on delete cascade,
  old_status text,
  new_status text not null,
  changed_by text,
  note text,
  created_at timestamptz not null default now()
);
create index shop_order_status_history_order_idx on public.shop_order_status_history (order_id, created_at desc);

create table public.contributions (
  id text primary key default gen_random_uuid()::text check (char_length(id) between 1 and 128),
  user_id text not null references public.profiles(id) on delete cascade,
  field text not null check (char_length(field) between 1 and 80),
  product_id text,
  proposed_value jsonb not null,
  status text not null default 'pending' check (status in ('pending','approved','declined')),
  rejection_reason text,
  reviewed_at timestamptz,
  reviewed_by text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index contributions_status_created_idx on public.contributions (status, created_at desc);
create index contributions_user_created_idx on public.contributions (user_id, created_at desc);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id text not null references public.profiles(id) on delete cascade,
  type text not null,
  title text not null,
  message text not null,
  contribution_id text,
  metadata jsonb not null default '{}'::jsonb check (jsonb_typeof(metadata) = 'object'),
  read boolean not null default false,
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index notifications_user_created_idx on public.notifications (user_id, created_at desc);
create index notifications_user_unread_idx on public.notifications (user_id, created_at desc) where read = false;

create table public.mail_queue (
  id uuid primary key default gen_random_uuid(),
  notification jsonb not null default '{}'::jsonb check (jsonb_typeof(notification) = 'object'),
  status text not null default 'pending' check (status in ('pending','processing','sent','error','failed','cancelled')),
  type text not null default 'SINGLE' check (type in ('SINGLE','BROADCAST')),
  source text,
  recipient text,
  recipient_uid text,
  expo_push_token text,
  segment text,
  contribution_id text,
  product_id text,
  error_message text,
  attempts integer not null default 0 check (attempts >= 0),
  processed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index mail_queue_pending_created_idx on public.mail_queue (created_at) where status = 'pending';
create index mail_queue_status_created_idx on public.mail_queue (status, created_at desc);
create index mail_queue_recipient_uid_idx on public.mail_queue (recipient_uid) where recipient_uid is not null;

create table public.app_config (
  key text primary key,
  config jsonb not null default '{}'::jsonb check (jsonb_typeof(config) = 'object'),
  updated_by text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.releases (
  id uuid primary key default gen_random_uuid(),
  version text not null check (char_length(version) between 1 and 40),
  file_url text not null check (file_url ~ '^https://'),
  admin_email text,
  created_at timestamptz not null default now()
);
create index releases_created_idx on public.releases (created_at desc);

create table public.missing_ingredients (
  id text primary key default gen_random_uuid()::text check (char_length(id) between 1 and 128),
  name text,
  normalized_name text,
  source text,
  count integer not null default 0 check (count >= 0),
  payload jsonb not null default '{}'::jsonb check (jsonb_typeof(payload) = 'object'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index missing_ingredients_count_idx on public.missing_ingredients (count desc);
create index missing_ingredients_name_idx on public.missing_ingredients (lower(name));

create table public.analytics_events (
  id uuid primary key default gen_random_uuid(),
  session_id text not null default 'anonymous' check (char_length(session_id) <= 128),
  event_type text not null check (char_length(event_type) between 1 and 80),
  event_data jsonb not null default '{}'::jsonb check (jsonb_typeof(event_data) = 'object'),
  user_agent text check (user_agent is null or char_length(user_agent) <= 512),
  page_url text check (page_url is null or char_length(page_url) <= 2048),
  platform text not null default 'web' check (char_length(platform) <= 40),
  occurred_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);
create index analytics_events_occurred_idx on public.analytics_events (occurred_at desc);
create index analytics_events_type_occurred_idx on public.analytics_events (event_type, occurred_at desc);
create index analytics_events_session_idx on public.analytics_events (session_id, occurred_at desc);

create table public.analytics_sessions (
  id uuid primary key default gen_random_uuid(),
  session_id text not null check (char_length(session_id) between 1 and 128),
  payload jsonb not null default '{}'::jsonb check (jsonb_typeof(payload) = 'object'),
  occurred_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);
create index analytics_sessions_session_idx on public.analytics_sessions (session_id, occurred_at desc);

create table public.analytics_downloads (
  id uuid primary key default gen_random_uuid(),
  session_id text not null default 'anonymous' check (char_length(session_id) <= 128),
  version text,
  source text,
  payload jsonb not null default '{}'::jsonb check (jsonb_typeof(payload) = 'object'),
  occurred_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);
create index analytics_downloads_occurred_idx on public.analytics_downloads (occurred_at desc);

create table app_private.shop_order_rate_limits (
  phone_hash text primary key,
  window_started_at timestamptz not null,
  order_count integer not null check (order_count >= 0)
);
revoke all on app_private.shop_order_rate_limits from public, anon, authenticated;

create trigger profiles_set_updated_at before update on public.profiles
  for each row execute function app_private.set_updated_at();
create trigger saved_products_set_updated_at before update on public.saved_products
  for each row execute function app_private.set_updated_at();
create trigger shop_products_set_updated_at before update on public.shop_products
  for each row execute function app_private.set_updated_at();
create trigger shop_orders_set_updated_at before update on public.shop_orders
  for each row execute function app_private.set_updated_at();
create trigger contributions_set_updated_at before update on public.contributions
  for each row execute function app_private.set_updated_at();
create trigger mail_queue_set_updated_at before update on public.mail_queue
  for each row execute function app_private.set_updated_at();
create trigger app_config_set_updated_at before update on public.app_config
  for each row execute function app_private.set_updated_at();
create trigger missing_ingredients_set_updated_at before update on public.missing_ingredients
  for each row execute function app_private.set_updated_at();

create or replace function app_private.record_shop_order_status_change()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  if TG_OP = 'INSERT' then
    insert into public.shop_order_status_history (order_id, old_status, new_status, changed_by, note)
    values (new.id, null, new.status, nullif(auth.jwt() ->> 'sub', ''), 'Order placed');
  elsif old.status is distinct from new.status then
    insert into public.shop_order_status_history (order_id, old_status, new_status, changed_by, note)
    values (new.id, old.status, new.status, nullif(auth.jwt() ->> 'sub', ''), null);
  end if;
  return new;
end;
$$;
revoke all on function app_private.record_shop_order_status_change() from public, anon, authenticated;
create trigger shop_orders_status_history after insert or update of status on public.shop_orders
  for each row execute function app_private.record_shop_order_status_change();

-- Internal checkout implementation. The HTTP-exposed wrapper is SECURITY INVOKER.
create or replace function app_private.place_shop_order_internal(p_customer jsonb, p_items jsonb)
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare
  v_name text; v_phone text; v_wilaya text; v_commune text; v_address text;
  v_delivery_method text; v_notes text; v_order_id text; v_order_number text;
  v_item jsonb; v_product_id text; v_quantity integer;
  v_product public.shop_products%rowtype;
  v_subtotal numeric(12,2) := 0; v_item_count integer := 0;
  v_line_total numeric(12,2); v_rate_count integer;
begin
  if p_customer is null or jsonb_typeof(p_customer) <> 'object' then
    raise exception 'SHOP_CUSTOMER_INVALID' using errcode = '22023';
  end if;
  if p_items is null or jsonb_typeof(p_items) <> 'array'
     or jsonb_array_length(p_items) < 1 or jsonb_array_length(p_items) > 25 then
    raise exception 'SHOP_CART_INVALID' using errcode = '22023';
  end if;
  v_name := btrim(coalesce(p_customer ->> 'fullName', ''));
  v_phone := btrim(coalesce(p_customer ->> 'phone', ''));
  v_wilaya := btrim(coalesce(p_customer ->> 'wilaya', ''));
  v_commune := btrim(coalesce(p_customer ->> 'commune', ''));
  v_address := btrim(coalesce(p_customer ->> 'address', ''));
  v_delivery_method := case when p_customer ->> 'deliveryMethod' = 'office' then 'office' else 'home' end;
  v_notes := btrim(coalesce(p_customer ->> 'notes', ''));
  if char_length(v_name) not between 2 and 120
     or char_length(v_phone) not between 8 and 32
     or v_phone !~ '^[0-9+() .-]+$'
     or char_length(v_wilaya) not between 1 and 80
     or char_length(v_commune) not between 1 and 100
     or char_length(v_address) > 500 or char_length(v_notes) > 500
     or (v_delivery_method = 'home' and char_length(v_address) = 0) then
    raise exception 'SHOP_CUSTOMER_VALIDATION_FAILED' using errcode = '22023';
  end if;
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtext(v_phone)::bigint);
  insert into app_private.shop_order_rate_limits as existing (phone_hash, window_started_at, order_count)
  values (pg_catalog.md5(v_phone), now(), 1)
  on conflict (phone_hash) do update
    set window_started_at = case when existing.window_started_at < now() - interval '10 minutes' then now() else existing.window_started_at end,
        order_count = case when existing.window_started_at < now() - interval '10 minutes' then 1 else existing.order_count + 1 end
  returning order_count into v_rate_count;
  if v_rate_count > 5 then return jsonb_build_object('error', 'SHOP_ORDER_RATE_LIMIT'); end if;

  v_order_id := gen_random_uuid()::text;
  v_order_number := 'WT-' || upper(substr(replace(v_order_id, '-', ''), 1, 8));
  insert into public.shop_orders (
    id, order_number, status, source, currency, customer, customer_name,
    customer_phone, wilaya, commune, address, delivery_method,
    customer_notes, item_count, subtotal_dzd, delivery_fee_dzd,
    total_dzd, delivery_cost_status
  ) values (
    v_order_id, v_order_number, 'awaiting_confirmation', 'wathiq_web_shop', 'DZD',
    p_customer, v_name, v_phone, v_wilaya, v_commune, v_address,
    v_delivery_method, v_notes, 1, 0, null, null, 'to_be_confirmed'
  );

  for v_item in select value from jsonb_array_elements(p_items) as item(value)
  loop
    v_product_id := btrim(coalesce(v_item ->> 'productId', ''));
    if v_product_id = '' or coalesce(v_item ->> 'quantity', '') !~ '^[0-9]{1,2}$' then
      raise exception 'SHOP_CART_ITEM_INVALID' using errcode = '22023';
    end if;
    v_quantity := (v_item ->> 'quantity')::integer;
    if v_quantity not between 1 and 99 then
      raise exception 'SHOP_CART_QUANTITY_INVALID' using errcode = '22023';
    end if;
    select * into v_product from public.shop_products
      where id = v_product_id and is_active = true and in_stock = true for update;
    if not found then raise exception 'SHOP_PRODUCT_UNAVAILABLE' using errcode = 'P0001'; end if;
    if v_product.stock is not null and v_product.stock < v_quantity then
      raise exception 'SHOP_PRODUCT_STOCK_LIMIT' using errcode = 'P0001';
    end if;
    v_line_total := v_product.price * v_quantity;
    insert into public.shop_order_items (
      order_id, product_id, product_name, brand, sku, image_url, unit_price, quantity, line_total
    ) values (
      v_order_id, v_product.id,
      coalesce(v_product.name ->> 'ar', v_product.name ->> 'en', v_product.name ->> 'fr', 'Product'),
      v_product.brand, v_product.sku, v_product.image_url, v_product.price, v_quantity, v_line_total
    );
    v_subtotal := v_subtotal + v_line_total;
    v_item_count := v_item_count + v_quantity;
  end loop;
  update public.shop_orders set item_count = v_item_count, subtotal_dzd = v_subtotal where id = v_order_id;
  return jsonb_build_object('id', v_order_id, 'orderNumber', v_order_number, 'subtotal', v_subtotal);
end;
$$;
revoke all on function app_private.place_shop_order_internal(jsonb, jsonb) from public;
grant usage on schema app_private to anon, authenticated;
grant execute on function app_private.place_shop_order_internal(jsonb, jsonb) to anon, authenticated;

create or replace function public.place_shop_order(p_customer jsonb, p_items jsonb)
returns jsonb language sql volatile security invoker set search_path = ''
as $$ select app_private.place_shop_order_internal(p_customer, p_items); $$;
revoke all on function public.place_shop_order(jsonb, jsonb) from public;
grant execute on function public.place_shop_order(jsonb, jsonb) to anon, authenticated;

alter table public.profiles enable row level security;
alter table public.saved_products enable row level security;
alter table public.shop_products enable row level security;
alter table public.shop_orders enable row level security;
alter table public.shop_order_items enable row level security;
alter table public.shop_order_status_history enable row level security;
alter table public.contributions enable row level security;
alter table public.notifications enable row level security;
alter table public.mail_queue enable row level security;
alter table public.app_config enable row level security;
alter table public.releases enable row level security;
alter table public.missing_ingredients enable row level security;
alter table public.analytics_events enable row level security;
alter table public.analytics_sessions enable row level security;
alter table public.analytics_downloads enable row level security;

-- Restrictive provider guard on all authenticated data tables.
create policy profiles_firebase_jwt_guard on public.profiles as restrictive for all to authenticated
  using (app_private.is_wathiq_firebase_jwt()) with check (app_private.is_wathiq_firebase_jwt());
create policy saved_products_firebase_jwt_guard on public.saved_products as restrictive for all to authenticated
  using (app_private.is_wathiq_firebase_jwt()) with check (app_private.is_wathiq_firebase_jwt());
create policy shop_products_firebase_jwt_guard on public.shop_products as restrictive for all to authenticated
  using (app_private.is_wathiq_firebase_jwt()) with check (app_private.is_wathiq_firebase_jwt());
create policy shop_orders_firebase_jwt_guard on public.shop_orders as restrictive for all to authenticated
  using (app_private.is_wathiq_firebase_jwt()) with check (app_private.is_wathiq_firebase_jwt());
create policy shop_order_items_firebase_jwt_guard on public.shop_order_items as restrictive for all to authenticated
  using (app_private.is_wathiq_firebase_jwt()) with check (app_private.is_wathiq_firebase_jwt());
create policy shop_order_status_history_firebase_jwt_guard on public.shop_order_status_history as restrictive for all to authenticated
  using (app_private.is_wathiq_firebase_jwt()) with check (app_private.is_wathiq_firebase_jwt());
create policy contributions_firebase_jwt_guard on public.contributions as restrictive for all to authenticated
  using (app_private.is_wathiq_firebase_jwt()) with check (app_private.is_wathiq_firebase_jwt());
create policy notifications_firebase_jwt_guard on public.notifications as restrictive for all to authenticated
  using (app_private.is_wathiq_firebase_jwt()) with check (app_private.is_wathiq_firebase_jwt());
create policy mail_queue_firebase_jwt_guard on public.mail_queue as restrictive for all to authenticated
  using (app_private.is_wathiq_firebase_jwt()) with check (app_private.is_wathiq_firebase_jwt());
create policy app_config_firebase_jwt_guard on public.app_config as restrictive for all to authenticated
  using (app_private.is_wathiq_firebase_jwt()) with check (app_private.is_wathiq_firebase_jwt());
create policy releases_firebase_jwt_guard on public.releases as restrictive for all to authenticated
  using (app_private.is_wathiq_firebase_jwt()) with check (app_private.is_wathiq_firebase_jwt());
create policy missing_ingredients_firebase_jwt_guard on public.missing_ingredients as restrictive for all to authenticated
  using (app_private.is_wathiq_firebase_jwt()) with check (app_private.is_wathiq_firebase_jwt());
create policy analytics_events_firebase_jwt_guard on public.analytics_events as restrictive for all to authenticated
  using (app_private.is_wathiq_firebase_jwt()) with check (app_private.is_wathiq_firebase_jwt());
create policy analytics_sessions_firebase_jwt_guard on public.analytics_sessions as restrictive for all to authenticated
  using (app_private.is_wathiq_firebase_jwt()) with check (app_private.is_wathiq_firebase_jwt());
create policy analytics_downloads_firebase_jwt_guard on public.analytics_downloads as restrictive for all to authenticated
  using (app_private.is_wathiq_firebase_jwt()) with check (app_private.is_wathiq_firebase_jwt());

create policy profiles_read_own_or_admin on public.profiles for select to authenticated
  using (id = app_private.current_firebase_uid() or app_private.is_wathiq_admin());
create policy profiles_insert_own on public.profiles for insert to authenticated
  with check (id = app_private.current_firebase_uid());
create policy profiles_update_own_or_admin on public.profiles for update to authenticated
  using (id = app_private.current_firebase_uid() or app_private.is_wathiq_admin())
  with check (id = app_private.current_firebase_uid() or app_private.is_wathiq_admin());
create policy profiles_delete_admin on public.profiles for delete to authenticated
  using (app_private.is_wathiq_admin());

create policy saved_products_read_own_or_admin on public.saved_products for select to authenticated
  using (user_id = app_private.current_firebase_uid() or app_private.is_wathiq_admin());
create policy saved_products_insert_own on public.saved_products for insert to authenticated
  with check (user_id = app_private.current_firebase_uid());
create policy saved_products_update_own on public.saved_products for update to authenticated
  using (user_id = app_private.current_firebase_uid()) with check (user_id = app_private.current_firebase_uid());
create policy saved_products_delete_own_or_admin on public.saved_products for delete to authenticated
  using (user_id = app_private.current_firebase_uid() or app_private.is_wathiq_admin());

create policy shop_products_public_read on public.shop_products for select to anon using (is_active = true);
create policy shop_products_authenticated_read on public.shop_products for select to authenticated
  using (is_active = true or app_private.is_wathiq_admin());
create policy shop_products_admin_insert on public.shop_products for insert to authenticated
  with check (app_private.is_wathiq_admin());
create policy shop_products_admin_update on public.shop_products for update to authenticated
  using (app_private.is_wathiq_admin()) with check (app_private.is_wathiq_admin());
create policy shop_products_admin_delete on public.shop_products for delete to authenticated
  using (app_private.is_wathiq_admin());

create policy shop_orders_admin_all on public.shop_orders for all to authenticated
  using (app_private.is_wathiq_admin()) with check (app_private.is_wathiq_admin());
create policy shop_order_items_admin_all on public.shop_order_items for all to authenticated
  using (app_private.is_wathiq_admin()) with check (app_private.is_wathiq_admin());
create policy shop_order_status_history_admin_read on public.shop_order_status_history for select to authenticated
  using (app_private.is_wathiq_admin());

create policy contributions_read_own_or_admin on public.contributions for select to authenticated
  using (user_id = app_private.current_firebase_uid() or app_private.is_wathiq_admin());
create policy contributions_insert_own_pending on public.contributions for insert to authenticated
  with check (user_id = app_private.current_firebase_uid() and status = 'pending');
create policy contributions_admin_update on public.contributions for update to authenticated
  using (app_private.is_wathiq_admin()) with check (app_private.is_wathiq_admin());
create policy contributions_admin_delete on public.contributions for delete to authenticated
  using (app_private.is_wathiq_admin());

create policy notifications_read_own_or_admin on public.notifications for select to authenticated
  using (user_id = app_private.current_firebase_uid() or app_private.is_wathiq_admin());
create policy notifications_update_own_read on public.notifications for update to authenticated
  using (user_id = app_private.current_firebase_uid()) with check (user_id = app_private.current_firebase_uid());
create policy notifications_admin_all on public.notifications for all to authenticated
  using (app_private.is_wathiq_admin()) with check (app_private.is_wathiq_admin());

create policy mail_queue_admin_all on public.mail_queue for all to authenticated
  using (app_private.is_wathiq_admin()) with check (app_private.is_wathiq_admin());
create policy missing_ingredients_admin_all on public.missing_ingredients for all to authenticated
  using (app_private.is_wathiq_admin()) with check (app_private.is_wathiq_admin());

create policy app_config_public_read on public.app_config for select to anon, authenticated using (true);
create policy app_config_admin_all on public.app_config for all to authenticated
  using (app_private.is_wathiq_admin()) with check (app_private.is_wathiq_admin());
create policy releases_public_read on public.releases for select to anon, authenticated using (true);
create policy releases_admin_all on public.releases for all to authenticated
  using (app_private.is_wathiq_admin()) with check (app_private.is_wathiq_admin());

create policy analytics_events_public_insert on public.analytics_events for insert to anon, authenticated
  with check (char_length(event_type) between 1 and 80 and jsonb_typeof(event_data) = 'object');
create policy analytics_events_admin_read on public.analytics_events for select to authenticated
  using (app_private.is_wathiq_admin());
create policy analytics_sessions_public_insert on public.analytics_sessions for insert to anon, authenticated
  with check (jsonb_typeof(payload) = 'object');
create policy analytics_sessions_admin_read on public.analytics_sessions for select to authenticated
  using (app_private.is_wathiq_admin());
create policy analytics_downloads_public_insert on public.analytics_downloads for insert to anon, authenticated
  with check (jsonb_typeof(payload) = 'object');
create policy analytics_downloads_admin_read on public.analytics_downloads for select to authenticated
  using (app_private.is_wathiq_admin());

grant usage on schema public to anon, authenticated;
revoke create on schema public from anon, authenticated;
revoke all on all tables in schema public from anon, authenticated;
grant select, insert, update, delete on public.profiles to authenticated;
grant select, insert, update, delete on public.saved_products to authenticated;
grant select on public.shop_products to anon, authenticated;
grant insert, update, delete on public.shop_products to authenticated;
grant select, update, delete on public.shop_orders to authenticated;
grant select on public.shop_order_items to authenticated;
grant select on public.shop_order_status_history to authenticated;
grant select, insert, update, delete on public.contributions to authenticated;
grant select, insert, update, delete on public.notifications to authenticated;
grant select, insert, update, delete on public.mail_queue to authenticated;
grant select on public.app_config to anon, authenticated;
grant insert, update, delete on public.app_config to authenticated;
grant select on public.releases to anon, authenticated;
grant insert, update, delete on public.releases to authenticated;
grant select, insert, update, delete on public.missing_ingredients to authenticated;
grant insert on public.analytics_events, public.analytics_sessions, public.analytics_downloads to anon, authenticated;
grant select on public.analytics_events, public.analytics_sessions, public.analytics_downloads to authenticated;

comment on schema app_private is 'Internal helper functions and private state; never expose through the Supabase Data API.';
comment on table public.profiles is 'Private Wathiq user profile, settings, routines and device metadata. Firebase UID is the primary key.';
comment on table public.saved_products is 'Products saved by an individual Wathiq user, including structured ingredient analysis.';
comment on table public.shop_products is 'Public Wathiq shop catalogue. Product images are hosted by Cloudinary.';
comment on table public.shop_orders is 'Private shop orders and customer personal information; admin-only access.';
comment on table public.shop_order_items is 'Immutable product and price snapshots for shop orders.';
comment on table public.contributions is 'User-submitted catalogue contributions; self-readable, admin-moderated.';
comment on table public.mail_queue is 'Private operational queue for outbound notifications and mail.';
comment on table public.analytics_events is 'Append-only client analytics; no public read access.';

do $$
declare v_table text;
begin
  if not exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    create publication supabase_realtime;
  end if;
  foreach v_table in array array[
    'profiles','saved_products','shop_products','shop_orders','contributions',
    'notifications','app_config','releases','missing_ingredients'
  ] loop
    if not exists (
      select 1 from pg_publication_tables
      where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = v_table
    ) then
      execute format('alter publication supabase_realtime add table public.%I', v_table);
    end if;
  end loop;
end;
$$;

commit;