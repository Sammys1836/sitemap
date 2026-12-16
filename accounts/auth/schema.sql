-- Magma customer accounts. Apply once in the dedicated, empty customer project.
-- Keep account_private out of Data API exposed schemas. Configure email confirmation.
-- Profile completion happens AFTER authentication. Nothing runs on sign-up.
begin;
create schema account_private;
revoke all on schema account_private from public, anon, authenticated, service_role;
grant usage on schema account_private to authenticated, service_role;

-- Check the actual user and non-revoked Auth session once per statement.
-- Only this helper sees auth tables. Callers cannot request someone else's ID.
create function account_private.verified_uid()
returns uuid language sql stable security definer set search_path = '' as $$
  select u.id
  from auth.users u
  join auth.sessions s on s.user_id = u.id
  where u.id = auth.uid() and s.id = nullif(auth.jwt()->>'session_id','')::uuid
    and (s.not_after is null or s.not_after > now())
    and not coalesce(u.is_anonymous,false)
    and u.email_confirmed_at is not null and nullif(u.email, '') is not null
    and u.deleted_at is null and (u.banned_until is null or u.banned_until <= now())
$$;
revoke all on function account_private.verified_uid() from public, anon, authenticated, service_role;
grant execute on function account_private.verified_uid() to authenticated;

create table public.profiles (
  id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  username text collate "C" not null unique check (username ~ '^[a-z][a-z0-9._-]{2,29}$'),
  first_name text not null check (length(btrim(first_name)) between 1 and 90),
  last_name text not null check (length(btrim(last_name)) between 1 and 90),
  display_name text not null default '' check (length(display_name) <= 90),
  instagram text not null default '' check (instagram = '' or instagram collate "C" ~ '^[a-zA-Z0-9._]{1,30}$'),
  phone text not null default '' check (length(phone) <= 40),
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
revoke all on public.profiles from public, anon, authenticated, service_role;
grant select on public.profiles to authenticated, service_role;
grant insert (id, username, first_name, last_name, display_name, instagram, phone),
      update (id, username, first_name, last_name, display_name, instagram, phone)
  on public.profiles to authenticated;
create policy profile_owner on public.profiles for all to authenticated
  using (id = (select account_private.verified_uid()))
  with check (id = (select account_private.verified_uid()));

create function account_private.normalize_profile()
returns trigger language plpgsql security invoker set search_path = '' as $$
begin
  new.username := lower(btrim(new.username) collate "C");
  new.first_name := btrim(new.first_name);
  new.last_name := btrim(new.last_name);
  new.display_name := btrim(coalesce(new.display_name,''));
  new.instagram := regexp_replace(btrim(coalesce(new.instagram,'')), '^@', '');
  new.phone := btrim(coalesce(new.phone,''));
  return new;
end $$;
revoke all on function account_private.normalize_profile() from public, anon, authenticated, service_role;
create trigger normalize_profile before insert or update on public.profiles
  for each row execute function account_private.normalize_profile();

create table public.addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  label text not null check (length(btrim(label)) between 1 and 90),
  recipient text not null check (length(btrim(recipient)) between 1 and 180),
  line1 text not null check (length(btrim(line1)) between 1 and 180),
  line2 text not null default '' check (length(line2) <= 180),
  city text not null check (length(btrim(city)) between 1 and 100),
  state text not null check (length(btrim(state)) between 1 and 90),
  zip text not null check (length(btrim(zip)) between 1 and 20),
  country text not null default 'US' check (country collate "C" ~ '^[A-Z]{2}$'),
  phone text not null default '' check (length(phone) <= 40),
  is_default boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.addresses enable row level security;
revoke all on public.addresses from public, anon, authenticated, service_role;
grant select, delete on public.addresses to authenticated;
grant insert (user_id, label, recipient, line1, line2, city, state, zip, country, phone, is_default),
      update (label, recipient, line1, line2, city, state, zip, country, phone)
  on public.addresses to authenticated;
create index shipping_owner on public.addresses(user_id,created_at,id);
create unique index one_default on public.addresses(user_id) where is_default;
create policy address_owner on public.addresses for all to authenticated
  using (user_id = (select account_private.verified_uid()))
  with check (user_id = (select account_private.verified_uid()));

-- Serialize default changes on the stable profile row. The first insert becomes
-- default. Call set_default_address after adding another address to promote it.
create function account_private.first_address()
returns trigger language plpgsql security invoker set search_path = '' as $$
begin
  perform 1 from public.profiles where id = new.user_id for no key update;
  if not found then raise exception 'Profile unavailable' using errcode = '42501'; end if;
  new.is_default := not exists (
    select 1 from public.addresses where user_id = new.user_id and is_default
  );
  return new;
end $$;
revoke all on function account_private.first_address() from public, anon, authenticated, service_role;
create trigger choose_first before insert on public.addresses
  for each row execute function account_private.first_address();

-- is_default is read-only through PATCH. The definer has only one allowed
-- operation here and verifies both identity and ownership before any write.
create function account_private.choose_default(p_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare me uuid := account_private.verified_uid();
begin
  if me is null then raise exception 'Sign in required' using errcode = '42501'; end if;
  perform 1 from public.profiles where id = me for no key update;
  perform 1 from public.addresses where id = p_id and user_id = me for update;
  if not found then raise exception 'Address unavailable' using errcode = '42501'; end if;
  update public.addresses set is_default = false where user_id = me and is_default and id <> p_id;
  update public.addresses set is_default = true where user_id = me and id = p_id and not is_default;
end $$;
revoke all on function account_private.choose_default(uuid) from public, anon, authenticated, service_role;
grant execute on function account_private.choose_default(uuid) to authenticated;
create function public.set_default_address(p_id uuid)
returns void language sql security invoker set search_path = '' as $$
  select account_private.choose_default(p_id)
$$;
revoke all on function public.set_default_address(uuid) from public, anon, authenticated, service_role;
grant execute on function public.set_default_address(uuid) to authenticated;

-- If the shopper removes the default, promote the oldest remaining address.
-- A cascading auth/profile deletion must never create replacement records.
create function account_private.promote_next()
returns trigger language plpgsql security invoker set search_path = '' as $$
declare next_id uuid;
begin
  if old.user_id is distinct from auth.uid() then return null; end if;
  perform 1 from public.profiles where id = old.user_id for no key update;
  if not found then return null; end if;
  select id into next_id from public.addresses where user_id = old.user_id
    order by created_at, id limit 1;
  if next_id is not null then perform account_private.choose_default(next_id); end if;
  return null;
end $$;
revoke all on function account_private.promote_next() from public, anon, authenticated, service_role;
create trigger choose_after_delete after delete on public.addresses
  for each row when (old.is_default) execute function account_private.promote_next();

create table public.wishlist (
  user_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  product_id bigint not null check (product_id > 0),
  created_at timestamptz not null default now(),
  primary key (user_id,product_id)
);
alter table public.wishlist enable row level security;
revoke all on public.wishlist from public, anon, authenticated, service_role;
grant select, delete, insert (user_id, product_id) on public.wishlist to authenticated;
create policy wishlist_owner on public.wishlist for all to authenticated
  using (user_id = (select account_private.verified_uid()))
  with check (user_id = (select account_private.verified_uid()));

-- Only a trusted server may bind IDs following independent proof of ownership.
-- Never automatically reassign a link on an email change. Keep records private.
create table public.ecwid_links (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  customer_id bigint not null unique check (customer_id > 0),
  linked_email text not null check (length(linked_email) between 3 and 320),
  verified_at timestamptz not null default now()
);
alter table public.ecwid_links enable row level security;
revoke all on public.ecwid_links from public, anon, authenticated, service_role;
grant select, insert on public.ecwid_links to service_role;
-- service_role uses its built-in BYPASSRLS. No browser role has a policy.

-- A trusted login handler may privately translate a username. Its response to
-- a failed login must be generic and must never include this RPC's result.
create function account_private.login_email(p_username text)
returns text language sql stable security definer set search_path = '' as $$
  select u.email::text from public.profiles p join auth.users u on p.id = u.id
    where auth.uid() is null
    and p.username = lower(btrim(p_username) collate "C")
    and u.email_confirmed_at is not null and nullif(u.email, '') is not null
    and not coalesce(u.is_anonymous,false)
    and u.deleted_at is null and (u.banned_until is null or u.banned_until <= now())
$$;
revoke all on function account_private.login_email(text) from public, anon, authenticated, service_role;
grant execute on function account_private.login_email(text) to service_role;
create function public.resolve_login(p_username text)
returns text language sql stable security invoker set search_path = '' as $$
  select account_private.login_email(p_username)
$$;
revoke all on function public.resolve_login(text) from public, anon, authenticated, service_role;
grant execute on function public.resolve_login(text) to service_role;
commit;
