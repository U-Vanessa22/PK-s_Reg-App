create table if not exists public.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

do $$
declare
  existing_policy record;
begin
  for existing_policy in
    select schemaname, tablename, policyname
    from pg_policies
    where schemaname = 'public'
      and tablename in ('registrations', 'admin_users')
  loop
    execute format(
      'drop policy if exists %I on %I.%I',
      existing_policy.policyname,
      existing_policy.schemaname,
      existing_policy.tablename
    );
  end loop;
end
$$;

alter table public.registrations enable row level security;
alter table public.admin_users enable row level security;

revoke all on table public.registrations from public, anon, authenticated;
grant insert on table public.registrations to anon, authenticated;
grant select, update, delete on table public.registrations to authenticated;

revoke all on table public.admin_users from public, anon, authenticated;
grant select on table public.admin_users to authenticated;
grant usage on schema public to anon, authenticated;

do $$
declare
  registrations_id_sequence regclass;
begin
  registrations_id_sequence := pg_get_serial_sequence('public.registrations', 'id')::regclass;
  if registrations_id_sequence is not null then
    execute format(
      'grant usage, select on sequence %s to anon, authenticated',
      registrations_id_sequence
    );
  end if;
end
$$;

create policy "Public can submit registrations"
on public.registrations
for insert
to anon, authenticated
with check (true);

create policy "Admins can read registrations"
on public.registrations
for select
to authenticated
using (
  exists (
    select 1
    from public.admin_users
    where user_id = (select auth.uid())
  )
);

create policy "Admins can update registrations"
on public.registrations
for update
to authenticated
using (
  exists (
    select 1
    from public.admin_users
    where user_id = (select auth.uid())
  )
)
with check (
  exists (
    select 1
    from public.admin_users
    where user_id = (select auth.uid())
  )
);

create policy "Admins can delete registrations"
on public.registrations
for delete
to authenticated
using (
  exists (
    select 1
    from public.admin_users
    where user_id = (select auth.uid())
  )
);

create policy "Admins can read their own access"
on public.admin_users
for select
to authenticated
using (user_id = (select auth.uid()));
