-- The initial shop-auth adapter used the existing Wathiq Firebase admin UID.
-- Kept as a historical transition migration; the following migration restores
-- the legacy helper and moves shop authorization to a separate Supabase Auth user.
create or replace function app_private.is_wathiq_admin()
returns boolean
language sql
stable
security invoker
set search_path = ''
as $function$
  select app_private.is_wathiq_firebase_jwt()
    and auth.jwt() ->> 'sub' = 'Nlek1lx0lqUKD5zgWqUdcqacleX2';
$function$;
