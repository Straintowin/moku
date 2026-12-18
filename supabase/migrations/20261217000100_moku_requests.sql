begin;

create table public.lamps (
  id text primary key,
  name text not null unique
);

insert into public.lamps (id, name) values ('shoji', 'Shoji'), ('yuhi', 'Yuhi');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'client' check (role in ('client', 'admin'))
);

create table public.requests (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  lamp_id text not null references public.lamps(id),
  name text not null check (char_length(name) <= 100 and name ~ '[^[:space:]]'),
  comment text not null default '' check (char_length(comment) <= 1000),
  status text not null default 'new' check (status in ('new', 'reviewing', 'closed')),
  created_at timestamptz not null default now()
);

create index requests_owner_id_idx on public.requests (owner_id);

create function public.create_moku_profile()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles (id) values (new.id) on conflict (id) do nothing;
  return new;
end;
$$;

revoke all on function public.create_moku_profile() from public, anon, authenticated;
create trigger create_moku_profile after insert on auth.users
for each row execute function public.create_moku_profile();
insert into public.profiles (id) select id from auth.users on conflict (id) do nothing;

alter table public.lamps enable row level security;
alter table public.profiles enable row level security;
alter table public.requests enable row level security;

revoke all on public.lamps, public.profiles, public.requests from public, anon, authenticated;
grant select on public.lamps to anon, authenticated;
grant select on public.profiles to authenticated;
grant select, delete on public.requests to authenticated;
grant insert (lamp_id, name, comment), update (lamp_id, name, comment)
  on public.requests to authenticated;

create policy lamps_read on public.lamps for select to anon, authenticated using (true);
create policy profiles_read_self on public.profiles for select to authenticated
  using (id = (select auth.uid()));

create policy requests_read on public.requests for select to authenticated
  using (owner_id = (select auth.uid()) or exists (
    select 1 from public.profiles where id = (select auth.uid()) and role = 'admin'
  ));

create policy requests_insert_own on public.requests for insert to authenticated
  with check (owner_id = (select auth.uid()) and status = 'new' and exists (
    select 1 from public.profiles where id = (select auth.uid()) and role = 'client'
  ));

create policy requests_update_own on public.requests for update to authenticated
  using (owner_id = (select auth.uid()) and exists (
    select 1 from public.profiles where id = (select auth.uid()) and role = 'client'
  ))
  with check (owner_id = (select auth.uid()) and exists (
    select 1 from public.profiles where id = (select auth.uid()) and role = 'client'
  ));

create policy requests_delete_own on public.requests for delete to authenticated
  using (owner_id = (select auth.uid()) and exists (
    select 1 from public.profiles where id = (select auth.uid()) and role = 'client'
  ));

create function public.set_request_status(request_id uuid, new_status text)
returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  updated_id uuid;
begin
  if not exists (
    select 1 from public.profiles where id = auth.uid() and role = 'admin'
  ) then
    raise exception 'Administrator access required' using errcode = '42501';
  end if;
  update public.requests
    set status = new_status
    where id = request_id
    returning id into updated_id;
  if updated_id is null then
    raise exception 'Request not found' using errcode = 'P0002';
  end if;
  return updated_id;
end;
$$;

revoke all on function public.set_request_status(uuid, text) from public, anon, authenticated;
grant execute on function public.set_request_status(uuid, text) to authenticated;

commit;
