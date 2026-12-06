-- Split broad ALL policies into operation-specific policies to avoid duplicate SELECT checks.
drop policy if exists "Owners staff manage notification logs" on public.notification_logs;
create policy "Owners staff insert notification logs" on public.notification_logs
for insert to authenticated
with check((select private.has_gym_role(gym_id,array['owner','staff'])) or (select private.is_platform_admin()));
create policy "Owners staff update notification logs" on public.notification_logs
for update to authenticated
using((select private.has_gym_role(gym_id,array['owner','staff'])) or (select private.is_platform_admin()))
with check((select private.has_gym_role(gym_id,array['owner','staff'])) or (select private.is_platform_admin()));
create policy "Owners staff delete notification logs" on public.notification_logs
for delete to authenticated
using((select private.has_gym_role(gym_id,array['owner','staff'])) or (select private.is_platform_admin()));

drop policy if exists "Owners and staff manage notification templates" on public.notification_templates;
create policy "Owners and staff insert notification templates" on public.notification_templates
for insert to authenticated
with check((select private.has_gym_role(gym_id,array['owner','staff'])) or (select private.is_platform_admin()));
create policy "Owners and staff update notification templates" on public.notification_templates
for update to authenticated
using((select private.has_gym_role(gym_id,array['owner','staff'])) or (select private.is_platform_admin()))
with check((select private.has_gym_role(gym_id,array['owner','staff'])) or (select private.is_platform_admin()));
create policy "Owners and staff delete notification templates" on public.notification_templates
for delete to authenticated
using((select private.has_gym_role(gym_id,array['owner','staff'])) or (select private.is_platform_admin()));
