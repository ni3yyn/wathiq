begin;

-- Shop categories now store concrete product types (e.g. cleanser, serum, shampoo),
-- not broad merchandising buckets (e.g. skincare or haircare).
alter table public.shop_products
  drop constraint if exists shop_products_category_check;

alter table public.shop_products
  add constraint shop_products_category_check
  check (category ~ '^[a-z][a-z0-9_-]{0,63}$');

update public.shop_products as p
set category = v.product_type,
    category_label = jsonb_build_object('ar', v.label_ar, 'fr', v.label_fr, 'en', v.label_en),
    updated_at = now()
from (values
  ('69f14e72-6de2-45eb-97aa-631ca03ee4cf', 'sunscreen', 'واقي الشمس', 'Protection solaire', 'Sunscreen'),
  ('f108904e-fc28-45cd-80ae-24523024640a', 'lotion_cream', 'كريم أو لوشن', 'Crème ou lotion', 'Cream or lotion'),
  ('f3c84c38-fbda-4579-832e-bb72ae7fb6f6', 'lotion_cream', 'كريم أو لوشن', 'Crème ou lotion', 'Cream or lotion'),
  ('6e71c680-282a-49b5-a663-395c7d4e6f1d', 'lotion_cream', 'كريم أو لوشن', 'Crème ou lotion', 'Cream or lotion'),
  ('aa0ac46a-0584-45e4-95ed-bd0270dd89f6', 'lotion_cream', 'كريم أو لوشن', 'Crème ou lotion', 'Cream or lotion'),
  ('707686bd-b09b-4354-9a09-5691e265c251', 'skin_serum', 'سيروم البشرة', 'Sérum visage', 'Face serum'),
  ('229fc830-7cbf-4fd8-bda4-613d17909bba', 'lotion_cream', 'كريم أو لوشن', 'Crème ou lotion', 'Cream or lotion'),
  ('8275e673-f038-4a78-83ce-4e2dc9c7e03a', 'facial_oil', 'زيت الوجه', 'Huile visage', 'Facial oil')
) as v(id, product_type, label_ar, label_fr, label_en)
where p.id = v.id;

update public.shop_products
set name = jsonb_build_object(
      'ar', 'The Ordinary Niacinamide 10% + Zinc 1% Serum',
      'fr', 'The Ordinary Niacinamide 10% + Zinc 1% Serum',
      'en', 'The Ordinary Niacinamide 10% + Zinc 1% Serum'
    ),
    updated_at = now()
where id = '707686bd-b09b-4354-9a09-5691e265c251';

commit;
