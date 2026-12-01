-- Optional localized product care information for the storefront.
-- Existing products remain NULL and continue to render without these accordions.
alter table public.shop_products
  add column if not exists inci_list jsonb,
  add column if not exists tips jsonb;
