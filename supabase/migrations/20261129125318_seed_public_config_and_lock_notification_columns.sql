begin;
insert into public.app_config (key, config)
values (
  'version_control',
  jsonb_build_object(
    'maintenance_mode', false,
    'maintenance_message', 'التطبيق قيد الصيانة حالياً.',
    'android', jsonb_build_object(
      'latest_version', '1.0.0',
      'min_supported_version', '1.0.0',
      'store_url', '',
      'changelog', '[]'::jsonb,
      'critical_message', '',
      'optional_message', ''
    ),
    'notif_am_title_female', '',
    'notif_am_body_female', '',
    'notif_pm_title_female', '',
    'notif_pm_body_female', '',
    'notif_am_title_male', '',
    'notif_am_body_male', '',
    'notif_pm_title_male', '',
    'notif_pm_body_male', ''
  )
)
on conflict (key) do nothing;

revoke update on public.notifications from authenticated;
grant update (read, read_at) on public.notifications to authenticated;
commit;