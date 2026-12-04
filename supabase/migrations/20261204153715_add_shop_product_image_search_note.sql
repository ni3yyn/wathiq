alter table public.shop_products
  add column if not exists image_search_note text;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'shop_products_image_search_note_length'
      and conrelid = 'public.shop_products'::regclass
  ) then
    alter table public.shop_products
      add constraint shop_products_image_search_note_length
      check (image_search_note is null or char_length(image_search_note) <= 500);
  end if;
end
$$;

comment on column public.shop_products.image_search_note is
  'Private admin note used while sourcing the product image; not displayed in the storefront.';
