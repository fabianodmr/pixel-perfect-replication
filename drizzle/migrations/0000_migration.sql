create type public.app_role as enum ('admin');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  role public.app_role not null,
  created_at timestamptz not null default now(),
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.user_roles where user_id = _user_id and role = _role) $$;

create policy "Users read own roles or admins read all" on public.user_roles for select to authenticated
  using (user_id = auth.uid() or public.has_role(auth.uid(), 'admin'));

create table public.profiles (
  id uuid primary key,
  email text not null,
  created_at timestamptz not null default now()
);
grant select on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;
create policy "Own profile or admin" on public.profiles for select to authenticated
  using (id = auth.uid() or public.has_role(auth.uid(), 'admin'));

-- New user: create profile; very first user becomes admin
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email) values (new.id, coalesce(new.email, ''));
  if not exists (select 1 from public.user_roles where role = 'admin') then
    insert into public.user_roles (user_id, role) values (new.id, 'admin');
  end if;
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Admins grant/revoke admin to team members
create or replace function public.set_admin(_user_id uuid, _make_admin boolean)
returns void language plpgsql security definer set search_path = public
as $$
begin
  if not public.has_role(auth.uid(), 'admin') then raise exception 'forbidden'; end if;
  if _make_admin then
    insert into public.user_roles (user_id, role) values (_user_id, 'admin') on conflict do nothing;
  else
    if _user_id = auth.uid() then raise exception 'Você não pode remover seu próprio acesso'; end if;
    delete from public.user_roles where user_id = _user_id and role = 'admin';
  end if;
end $$;
revoke execute on function public.set_admin(uuid, boolean) from public, anon;
grant execute on function public.set_admin(uuid, boolean) to authenticated;

create or replace function public.touch_updated_at()
returns trigger language plpgsql set search_path = public
as $$ begin new.updated_at = now(); return new; end $$;

create table public.clients (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 120),
  contact text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select, insert, update, delete on public.clients to authenticated;
grant all on public.clients to service_role;
alter table public.clients enable row level security;
create policy "Admins manage clients" on public.clients for all to authenticated
  using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));
create trigger clients_touch before update on public.clients for each row execute function public.touch_updated_at();

create table public.dynamic_qrs (
  id uuid primary key default gen_random_uuid(),
  client_id uuid references public.clients(id) on delete set null,
  slug text not null unique check (slug ~ '^[a-z0-9-]{3,40}$'),
  label text not null check (char_length(label) between 1 and 120),
  kind text not null check (kind in ('instagram','whatsapp','site','google','localizacao','outro')),
  destination text not null check (destination ~* '^https?://'),
  active boolean not null default true,
  scan_count integer not null default 0,
  last_scanned_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index dynamic_qrs_client_idx on public.dynamic_qrs(client_id);
grant select, insert, update, delete on public.dynamic_qrs to authenticated;
grant all on public.dynamic_qrs to service_role;
alter table public.dynamic_qrs enable row level security;
create policy "Admins manage qrs" on public.dynamic_qrs for all to authenticated
  using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));
create trigger qrs_touch before update on public.dynamic_qrs for each row execute function public.touch_updated_at();

-- Public scan: returns destination and counts the read, without exposing the table
create or replace function public.resolve_qr(_slug text)
returns text language plpgsql security definer set search_path = public
as $$
declare dest text;
begin
  update public.dynamic_qrs
     set scan_count = scan_count + 1, last_scanned_at = now()
   where slug = lower(_slug) and active
   returning destination into dest;
  return dest;
end $$;
revoke execute on function public.resolve_qr(text) from public;
grant execute on function public.resolve_qr(text) to anon, authenticated;