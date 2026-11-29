begin;
alter table public.shop_products
  add constraint shop_products_cloudinary_only
  check (
    (image_url is null and image_public_id is null and image_provider is null)
    or
    (
      image_url ~ '^https://res\.cloudinary\.com/'
      and image_public_id is not null
      and image_provider = 'cloudinary'
    )
  );
commit;