-- Store the fixed delivery amount selected at checkout and snapshot the submitted order total.
-- The administrator can override total_dzd later without changing the quoted delivery amount.

create or replace function app_private.place_shop_order_internal(p_customer jsonb, p_items jsonb)
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare
  v_name text; v_phone text; v_wilaya text; v_commune text; v_address text;
  v_delivery_method text; v_notes text; v_order_id text; v_order_number text;
  v_item jsonb; v_product_id text; v_quantity integer;
  v_product public.shop_products%rowtype;
  v_subtotal numeric(12,2) := 0; v_item_count integer := 0;
  v_line_total numeric(12,2); v_rate_count integer; v_delivery_fee numeric(12,2);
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
  if nullif(p_customer ->> 'deliveryFeeDzd', '') is not null then
    if (p_customer ->> 'deliveryFeeDzd') !~ '^[0-9]{1,10}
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
    p_customer - 'deliveryFeeDzd', v_name, v_phone, v_wilaya, v_commune, v_address,
    v_delivery_method, v_notes, 1, 0, v_delivery_fee, null,
    case when v_delivery_fee is null then 'to_be_confirmed' else 'confirmed' end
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
  update public.shop_orders
  set item_count = v_item_count,
      subtotal_dzd = v_subtotal,
      total_dzd = case when v_delivery_fee is null then null else v_subtotal + v_delivery_fee end
  where id = v_order_id;
  return jsonb_build_object(
    'id', v_order_id,
    'orderNumber', v_order_number,
    'subtotal', v_subtotal,
    'total', case when v_delivery_fee is null then null else v_subtotal + v_delivery_fee end
  );
end;
$$;
 then
      raise exception 'SHOP_CUSTOMER_DELIVERY_FEE_INVALID' using errcode = '22023';
    end if;
    v_delivery_fee := (p_customer ->> 'deliveryFeeDzd')::numeric;
  end if;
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
