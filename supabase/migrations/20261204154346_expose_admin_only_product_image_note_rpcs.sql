create or replace function public.list_shop_product_image_notes()
returns table (product_id text, note text)
language plpgsql
stable
security definer
set search_path = ''
as $function$
begin
  if not app_private.is_shop_admin() then
    raise exception 'SHOP_ADMIN_REQUIRED' using errcode = '42501';
  end if;

  return query
    select notes.product_id, notes.note
    from public.shop_product_image_notes as notes;
end;
$function$;

create or replace function public.save_shop_product_image_note(
  p_product_id text,
  p_note text
)
returns void
language plpgsql
security definer
set search_path = ''
as $function$
declare
  normalized_note text := left(coalesce(p_note, ''), 500);
begin
  if not app_private.is_shop_admin() then
    raise exception 'SHOP_ADMIN_REQUIRED' using errcode = '42501';
  end if;

  if p_product_id is null or not exists (
    select 1 from public.shop_products as product
    where product.id = p_product_id
  ) then
    raise exception 'SHOP_PRODUCT_NOT_FOUND' using errcode = 'P0002';
  end if;

  if btrim(normalized_note) = '' then
    delete from public.shop_product_image_notes
    where product_id = p_product_id;
    return;
  end if;

  insert into public.shop_product_image_notes
    (product_id, note, updated_by, updated_at)
  values
    (p_product_id, normalized_note, auth.uid()::text, now())
  on conflict (product_id) do update
    set note = excluded.note,
        updated_by = excluded.updated_by,
        updated_at = excluded.updated_at;
end;
$function$;

revoke all on function public.list_shop_product_image_notes() from public, anon;
grant execute on function public.list_shop_product_image_notes() to authenticated;

revoke all on function public.save_shop_product_image_note(text, text) from public, anon;
grant execute on function public.save_shop_product_image_note(text, text) to authenticated;

notify pgrst, 'reload schema';
