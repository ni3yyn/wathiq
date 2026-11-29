-- Explicit deny policy for browser roles on private phone-hash rate-limit state.
-- The checkout implementation is SECURITY DEFINER and owns this table; it can
-- still maintain rate limits while anon/authenticated cannot read or write rows.
create policy shop_order_rate_limits_deny_browser
on app_private.shop_order_rate_limits
for all
to anon, authenticated
using (false)
with check (false);
