-- Tighten tenant administration and prevent client-side billing/log tampering.
create policy "Owners add gym team members" on public.gym_user_roles
for insert to authenticated
with check (
  role in ('staff','trainer','member')
  and (select private.has_gym_role(gym_id,array['owner']))
);

drop policy if exists "Owners update gym billing" on public.gym_subscriptions;
drop policy if exists "Owners staff insert notification logs" on public.notification_logs;
drop policy if exists "Owners staff update notification logs" on public.notification_logs;
drop policy if exists "Owners staff delete notification logs" on public.notification_logs;
drop policy if exists "Gym team writes audit logs" on public.audit_logs;

revoke update on public.gyms from authenticated;
grant update(name,slug,email,phone,address,city,state,country,timezone,currency)
on public.gyms to authenticated;

create unique index if not exists attendance_one_open_checkin
on public.attendance_records(member_id)
where check_out_at is null;
