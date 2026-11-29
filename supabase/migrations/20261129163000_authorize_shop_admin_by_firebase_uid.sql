-- Keep the new shop authorization aligned with Wathiq's existing Firebase admin UID.
-- The Firebase issuer, audience, and Supabase role claim remain validated separately.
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
