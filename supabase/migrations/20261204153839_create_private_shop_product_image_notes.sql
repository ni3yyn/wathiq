create table if not exists public.shop_product_image_notes (
  product_id text primary key
    references public.shop_products(id)
    on delete cascade,
  note text not null default '',
  updated_by text,
  updated_at timestamptz not null default now(),
  constraint shop_product_image_notes_note_length
    check (char_length(note) <= 500)
);

alter table public.shop_product_image_notes enable row level security;

revoke all on table public.shop_product_image_notes from anon, authenticated;
grant select, insert, update, delete on table public.shop_product_image_notes to authenticated;

drop policy if exists "Shop admins can manage product image notes"
  on public.shop_product_image_notes;

create policy "Shop admins can manage product image notes"
  on public.shop_product_image_notes
  for all
  to authenticated
  using ((select public.is_shop_admin()))
  with check ((select public.is_shop_admin()));

insert into public.shop_product_image_notes (product_id, note, updated_by, updated_at)
select id, image_search_note, updated_by, now()
from public.shop_products
where nullif(btrim(image_search_note), '') is not null
on conflict (product_id) do nothing;

alter table public.shop_products
  drop column if exists image_search_note;

comment on table public.shop_product_image_notes is
  'Private admin-only notes for sourcing shop product images.';
comment on column public.shop_product_image_notes.note is
  'Private image sourcing note; intentionally stored outside the publicly readable product table.';
