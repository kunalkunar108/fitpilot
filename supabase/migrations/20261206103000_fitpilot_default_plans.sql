create or replace function private.initialize_gym()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.gym_user_roles (gym_id, user_id, role, is_active)
  values (new.id, new.created_by, 'owner', true)
  on conflict (gym_id, user_id) do nothing;

  insert into public.gym_subscriptions (gym_id, tier, status, billing_interval)
  values (new.id, 'basic', 'trial', 'monthly')
  on conflict (gym_id) do nothing;

  insert into public.membership_plans (gym_id, name, description, duration_days, price, created_by)
  values
    (new.id, 'Basic', 'Starter membership', 30, 800, new.created_by),
    (new.id, 'Standard', 'Standard gym membership', 30, 1200, new.created_by),
    (new.id, 'Premium', 'Premium gym membership', 30, 1600, new.created_by)
  on conflict (gym_id, name) do nothing;

  return new;
end;
$$;
