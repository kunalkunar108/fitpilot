-- FitPilot core multi-tenant schema. PostgreSQL 17 / Supabase.
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text, phone text, avatar_url text,
  platform_role text not null default 'user' check (platform_role in ('user','super_admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.gyms (
  id uuid primary key default gen_random_uuid(),
  name text not null, slug text not null unique,
  email text, phone text, address text, city text, state text,
  country text not null default 'India',
  timezone text not null default 'Asia/Kolkata',
  currency char(3) not null default 'INR',
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.gym_user_roles (
  id uuid primary key default gen_random_uuid(),
  gym_id uuid not null references public.gyms(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('owner','staff','trainer','member')),
  is_active boolean not null default true,
  invited_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  unique (gym_id,user_id)
);

create table public.members (
  id uuid primary key default gen_random_uuid(),
  gym_id uuid not null references public.gyms(id) on delete cascade,
  auth_user_id uuid references auth.users(id) on delete set null,
  member_code text not null, full_name text not null,
  email text, phone text, date_of_birth date,
  gender text check (gender in ('male','female','other','prefer_not_to_say')),
  address text, emergency_contact_name text, emergency_contact_phone text,
  status text not null default 'active' check (status in ('active','inactive','blocked')),
  joined_on date not null default current_date, notes text,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (gym_id,member_code),
  unique (gym_id,id)
);

create table public.membership_plans (
  id uuid primary key default gen_random_uuid(),
  gym_id uuid not null references public.gyms(id) on delete cascade,
  name text not null, description text,
  duration_days integer not null check (duration_days > 0),
  price numeric(12,2) not null default 0 check (price >= 0),
  is_active boolean not null default true,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (gym_id,name), unique (gym_id,id)
);

create table public.member_subscriptions (
  id uuid primary key default gen_random_uuid(),
  gym_id uuid not null references public.gyms(id) on delete cascade,
  member_id uuid not null,
  plan_id uuid,
  plan_name_snapshot text not null,
  starts_on date not null, ends_on date not null,
  amount numeric(12,2) not null default 0 check (amount >= 0),
  status text not null default 'active' check (status in ('active','expired','cancelled','paused')),
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (ends_on >= starts_on),
  unique (gym_id,id),
  foreign key (gym_id,member_id) references public.members(gym_id,id) on delete cascade,
  foreign key (gym_id,plan_id) references public.membership_plans(gym_id,id) on delete set null (plan_id)
);

create table public.attendance_records (
  id uuid primary key default gen_random_uuid(),
  gym_id uuid not null references public.gyms(id) on delete cascade,
  member_id uuid not null,
  check_in_at timestamptz not null default now(), check_out_at timestamptz,
  method text not null default 'manual' check (method in ('manual','qr')),
  marked_by uuid references auth.users(id), notes text,
  created_at timestamptz not null default now(),
  check (check_out_at is null or check_out_at >= check_in_at),
  foreign key (gym_id,member_id) references public.members(gym_id,id) on delete cascade
);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  gym_id uuid not null references public.gyms(id) on delete cascade,
  member_id uuid not null, member_subscription_id uuid,
  amount numeric(12,2) not null check (amount > 0),
  currency char(3) not null default 'INR',
  method text not null check (method in ('cash','upi','card','bank_transfer','other')),
  status text not null default 'paid' check (status in ('pending','paid','failed','refunded')),
  reference_number text, paid_at timestamptz,
  received_by uuid references auth.users(id), notes text,
  created_at timestamptz not null default now(),
  foreign key (gym_id,member_id) references public.members(gym_id,id) on delete cascade,
  foreign key (gym_id,member_subscription_id) references public.member_subscriptions(gym_id,id) on delete set null (member_subscription_id)
);

create table public.gym_subscriptions (
  id uuid primary key default gen_random_uuid(),
  gym_id uuid not null unique references public.gyms(id) on delete cascade,
  tier text not null default 'basic' check (tier in ('basic','standard','advanced')),
  status text not null default 'trial' check (status in ('trial','active','past_due','cancelled','expired')),
  billing_interval text not null default 'monthly' check (billing_interval in ('monthly','yearly')),
  current_period_start timestamptz, current_period_end timestamptz,
  provider text, provider_customer_id text, provider_subscription_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.notification_templates (
  id uuid primary key default gen_random_uuid(),
  gym_id uuid not null references public.gyms(id) on delete cascade,
  event_type text not null,
  channel text not null default 'whatsapp' check (channel in ('whatsapp','email','sms')),
  title text, body text not null, is_enabled boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (gym_id,event_type,channel)
);

create table public.notification_logs (
  id uuid primary key default gen_random_uuid(),
  gym_id uuid not null references public.gyms(id) on delete cascade,
  member_id uuid,
  channel text not null check (channel in ('whatsapp','email','sms')),
  event_type text not null, recipient text not null, message_body text not null,
  status text not null default 'queued' check (status in ('queued','sent','delivered','failed','cancelled')),
  scheduled_at timestamptz, sent_at timestamptz, provider_message_id text, error_message text,
  created_at timestamptz not null default now(),
  foreign key (gym_id,member_id) references public.members(gym_id,id) on delete set null (member_id)
);

create table public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  gym_id uuid not null references public.gyms(id) on delete cascade,
  actor_user_id uuid references auth.users(id) on delete set null,
  action text not null, entity_type text not null, entity_id uuid,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index gym_user_roles_user_idx on public.gym_user_roles(user_id,gym_id);
create index members_gym_status_idx on public.members(gym_id,status);
create index members_auth_user_idx on public.members(auth_user_id) where auth_user_id is not null;
create index subscriptions_gym_end_idx on public.member_subscriptions(gym_id,ends_on,status);
create index attendance_gym_checkin_idx on public.attendance_records(gym_id,check_in_at desc);
create index attendance_member_checkin_idx on public.attendance_records(member_id,check_in_at desc);
create index payments_gym_paid_idx on public.payments(gym_id,paid_at desc);
create index notification_queue_idx on public.notification_logs(status,scheduled_at) where status='queued';
create index audit_logs_gym_created_idx on public.audit_logs(gym_id,created_at desc);

create or replace function private.has_gym_role(target_gym_id uuid, allowed_roles text[] default null)
returns boolean language sql stable security definer set search_path=''
as $$
  select exists (
    select 1 from public.gym_user_roles gur
    where gur.gym_id=target_gym_id and gur.user_id=(select auth.uid())
      and gur.is_active=true and (allowed_roles is null or gur.role=any(allowed_roles))
  );
$$;

create or replace function private.is_platform_admin()
returns boolean language sql stable security definer set search_path=''
as $$
  select exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.platform_role='super_admin');
$$;

revoke all on function private.has_gym_role(uuid,text[]) from public;
revoke all on function private.is_platform_admin() from public;
grant execute on function private.has_gym_role(uuid,text[]) to authenticated;
grant execute on function private.is_platform_admin() to authenticated;

create or replace function public.set_updated_at()
returns trigger language plpgsql set search_path=''
as $$ begin new.updated_at=now(); return new; end; $$;

create or replace function private.handle_new_user()
returns trigger language plpgsql security definer set search_path=''
as $$
begin
  insert into public.profiles(id,full_name,phone)
  values(new.id,coalesce(new.raw_user_meta_data->>'full_name',new.raw_user_meta_data->>'name'),new.phone)
  on conflict(id) do nothing;
  return new;
end;
$$;
revoke all on function private.handle_new_user() from public;
create trigger on_auth_user_created after insert on auth.users
for each row execute procedure private.handle_new_user();

create or replace function private.initialize_gym()
returns trigger language plpgsql security definer set search_path=''
as $$
begin
  insert into public.gym_user_roles(gym_id,user_id,role,is_active)
  values(new.id,new.created_by,'owner',true) on conflict(gym_id,user_id) do nothing;
  insert into public.gym_subscriptions(gym_id,tier,status,billing_interval)
  values(new.id,'basic','trial','monthly') on conflict(gym_id) do nothing;
  return new;
end;
$$;
revoke all on function private.initialize_gym() from public;
create trigger on_gym_created after insert on public.gyms
for each row execute procedure private.initialize_gym();

create trigger profiles_set_updated_at before update on public.profiles for each row execute procedure public.set_updated_at();
create trigger gyms_set_updated_at before update on public.gyms for each row execute procedure public.set_updated_at();
create trigger members_set_updated_at before update on public.members for each row execute procedure public.set_updated_at();
create trigger membership_plans_set_updated_at before update on public.membership_plans for each row execute procedure public.set_updated_at();
create trigger member_subscriptions_set_updated_at before update on public.member_subscriptions for each row execute procedure public.set_updated_at();
create trigger gym_subscriptions_set_updated_at before update on public.gym_subscriptions for each row execute procedure public.set_updated_at();
create trigger notification_templates_set_updated_at before update on public.notification_templates for each row execute procedure public.set_updated_at();

alter table public.profiles enable row level security;
alter table public.gyms enable row level security;
alter table public.gym_user_roles enable row level security;
alter table public.members enable row level security;
alter table public.membership_plans enable row level security;
alter table public.member_subscriptions enable row level security;
alter table public.attendance_records enable row level security;
alter table public.payments enable row level security;
alter table public.gym_subscriptions enable row level security;
alter table public.notification_templates enable row level security;
alter table public.notification_logs enable row level security;
alter table public.audit_logs enable row level security;

create policy "Profiles read self or platform admin" on public.profiles for select to authenticated
using(id=(select auth.uid()) or (select private.is_platform_admin()));
create policy "Profiles update self" on public.profiles for update to authenticated
using(id=(select auth.uid())) with check(id=(select auth.uid()));

create policy "Gyms visible to gym users" on public.gyms for select to authenticated
using(created_by=(select auth.uid()) or (select private.has_gym_role(id,null)) or (select private.is_platform_admin()));
create policy "Users create own gyms" on public.gyms for insert to authenticated
with check(created_by=(select auth.uid()));
create policy "Owners update gyms" on public.gyms for update to authenticated
using((select private.has_gym_role(id,array['owner'])) or (select private.is_platform_admin()))
with check((select private.has_gym_role(id,array['owner'])) or (select private.is_platform_admin()));
create policy "Platform admins delete gyms" on public.gyms for delete to authenticated
using((select private.is_platform_admin()));

create policy "Users see own gym roles or owners see all" on public.gym_user_roles for select to authenticated
using(user_id=(select auth.uid()) or (select private.has_gym_role(gym_id,array['owner','staff'])) or (select private.is_platform_admin()));
create policy "Gym creator adds first owner" on public.gym_user_roles for insert to authenticated
with check(user_id=(select auth.uid()) and role='owner' and exists(select 1 from public.gyms g where g.id=gym_id and g.created_by=(select auth.uid())));
create policy "Owners manage gym roles" on public.gym_user_roles for update to authenticated
using((select private.has_gym_role(gym_id,array['owner'])) or (select private.is_platform_admin()))
with check((select private.has_gym_role(gym_id,array['owner'])) or (select private.is_platform_admin()));
create policy "Owners remove gym roles" on public.gym_user_roles for delete to authenticated
using((select private.has_gym_role(gym_id,array['owner'])) or (select private.is_platform_admin()));

create policy "Gym users and members read member records" on public.members for select to authenticated
using((select private.has_gym_role(gym_id,array['owner','staff','trainer'])) or auth_user_id=(select auth.uid()) or (select private.is_platform_admin()));
create policy "Owners and staff create members" on public.members for insert to authenticated
with check((select private.has_gym_role(gym_id,array['owner','staff'])));
create policy "Owners and staff update members" on public.members for update to authenticated
using((select private.has_gym_role(gym_id,array['owner','staff']))) with check((select private.has_gym_role(gym_id,array['owner','staff'])));
create policy "Owners delete members" on public.members for delete to authenticated
using((select private.has_gym_role(gym_id,array['owner'])) or (select private.is_platform_admin()));

create policy "Gym users read plans" on public.membership_plans for select to authenticated
using((select private.has_gym_role(gym_id,null)) or (select private.is_platform_admin()));
create policy "Owners and staff create plans" on public.membership_plans for insert to authenticated
with check((select private.has_gym_role(gym_id,array['owner','staff'])));
create policy "Owners and staff update plans" on public.membership_plans for update to authenticated
using((select private.has_gym_role(gym_id,array['owner','staff']))) with check((select private.has_gym_role(gym_id,array['owner','staff'])));
create policy "Owners delete plans" on public.membership_plans for delete to authenticated
using((select private.has_gym_role(gym_id,array['owner'])) or (select private.is_platform_admin()));

create policy "Members and staff read subscriptions" on public.member_subscriptions for select to authenticated
using((select private.has_gym_role(gym_id,array['owner','staff'])) or exists(select 1 from public.members m where m.id=member_id and m.auth_user_id=(select auth.uid())) or (select private.is_platform_admin()));
create policy "Owners and staff create subscriptions" on public.member_subscriptions for insert to authenticated
with check((select private.has_gym_role(gym_id,array['owner','staff'])));
create policy "Owners and staff update subscriptions" on public.member_subscriptions for update to authenticated
using((select private.has_gym_role(gym_id,array['owner','staff']))) with check((select private.has_gym_role(gym_id,array['owner','staff'])));
create policy "Owners manage subscriptions delete" on public.member_subscriptions for delete to authenticated
using((select private.has_gym_role(gym_id,array['owner'])) or (select private.is_platform_admin()));

create policy "Gym team and member read attendance" on public.attendance_records for select to authenticated
using((select private.has_gym_role(gym_id,array['owner','staff','trainer'])) or exists(select 1 from public.members m where m.id=member_id and m.auth_user_id=(select auth.uid())) or (select private.is_platform_admin()));
create policy "Team records attendance" on public.attendance_records for insert to authenticated
with check((select private.has_gym_role(gym_id,array['owner','staff','trainer'])));
create policy "Team updates attendance" on public.attendance_records for update to authenticated
using((select private.has_gym_role(gym_id,array['owner','staff','trainer']))) with check((select private.has_gym_role(gym_id,array['owner','staff','trainer'])));
create policy "Owners delete attendance" on public.attendance_records for delete to authenticated
using((select private.has_gym_role(gym_id,array['owner'])) or (select private.is_platform_admin()));

create policy "Owners staff and members read payments" on public.payments for select to authenticated
using((select private.has_gym_role(gym_id,array['owner','staff'])) or exists(select 1 from public.members m where m.id=member_id and m.auth_user_id=(select auth.uid())) or (select private.is_platform_admin()));
create policy "Owners and staff record payments" on public.payments for insert to authenticated
with check((select private.has_gym_role(gym_id,array['owner','staff'])));
create policy "Owners and staff update payments" on public.payments for update to authenticated
using((select private.has_gym_role(gym_id,array['owner','staff']))) with check((select private.has_gym_role(gym_id,array['owner','staff'])));
create policy "Owners manage payment deletion" on public.payments for delete to authenticated
using((select private.has_gym_role(gym_id,array['owner'])) or (select private.is_platform_admin()));

create policy "Owners read gym billing" on public.gym_subscriptions for select to authenticated
using((select private.has_gym_role(gym_id,array['owner'])) or (select private.is_platform_admin()));
create policy "Owners update gym billing" on public.gym_subscriptions for update to authenticated
using((select private.has_gym_role(gym_id,array['owner'])) or (select private.is_platform_admin()))
with check((select private.has_gym_role(gym_id,array['owner'])) or (select private.is_platform_admin()));

create policy "Owners and staff read notification templates" on public.notification_templates for select to authenticated
using((select private.has_gym_role(gym_id,array['owner','staff'])) or (select private.is_platform_admin()));
create policy "Owners and staff manage notification templates" on public.notification_templates for all to authenticated
using((select private.has_gym_role(gym_id,array['owner','staff'])) or (select private.is_platform_admin()))
with check((select private.has_gym_role(gym_id,array['owner','staff'])) or (select private.is_platform_admin()));

create policy "Owners staff and members read notification logs" on public.notification_logs for select to authenticated
using((select private.has_gym_role(gym_id,array['owner','staff'])) or exists(select 1 from public.members m where m.id=member_id and m.auth_user_id=(select auth.uid())) or (select private.is_platform_admin()));
create policy "Owners staff manage notification logs" on public.notification_logs for all to authenticated
using((select private.has_gym_role(gym_id,array['owner','staff'])) or (select private.is_platform_admin()))
with check((select private.has_gym_role(gym_id,array['owner','staff'])) or (select private.is_platform_admin()));

create policy "Owners staff and platform admins read audit logs" on public.audit_logs for select to authenticated
using((select private.has_gym_role(gym_id,array['owner','staff'])) or (select private.is_platform_admin()));
create policy "Gym team writes audit logs" on public.audit_logs for insert to authenticated
with check(actor_user_id=(select auth.uid()) and (select private.has_gym_role(gym_id,array['owner','staff','trainer'])));

grant select,insert,update,delete on public.gyms,public.gym_user_roles,public.members,public.membership_plans,
  public.member_subscriptions,public.attendance_records,public.payments,public.gym_subscriptions,
  public.notification_templates,public.notification_logs,public.audit_logs to authenticated;
grant select on public.profiles to authenticated;
grant update(full_name,phone,avatar_url) on public.profiles to authenticated;
