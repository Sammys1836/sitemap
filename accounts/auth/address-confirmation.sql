-- Apply once after schema.sql in Magma Customer Accounts.
-- Old blank unit fields do not establish a past confirmation.
set local lock_timeout = '4s';
alter table public.addresses
  add column no_unit_confirmed_at timestamptz,
  add column address_revision integer not null default 0,
  add constraint confirmation_requires_empty_unit
    check (no_unit_confirmed_at is null or btrim(line2) = '');
grant insert (no_unit_confirmed_at), update (no_unit_confirmed_at)
  on public.addresses to authenticated;

-- An older client can change a location without sending a confirmation.
-- Keep the version private to the database for writes. A conditional cart
-- update can then match a specific location without putting it in a URL.
create function account_private.track_address_unit()
returns trigger language plpgsql security invoker set search_path = '' as $$
declare
  moved boolean := false;
  explicit_confirmation boolean := new.no_unit_confirmed_at is not null;
begin
  if tg_op = 'INSERT' then
    new.address_revision := 0;
  else
    moved := (lower(btrim(new.line1)),lower(btrim(new.line2)),lower(btrim(new.city)),
              lower(btrim(new.state)),lower(btrim(new.zip)),lower(btrim(new.country)))
          is distinct from
             (lower(btrim(old.line1)),lower(btrim(old.line2)),lower(btrim(old.city)),
              lower(btrim(old.state)),lower(btrim(old.zip)),lower(btrim(old.country)));
    new.address_revision := old.address_revision + case when moved then 1 else 0 end;
    explicit_confirmation := explicit_confirmation and
      new.no_unit_confirmed_at is distinct from old.no_unit_confirmed_at;
  end if;
  if btrim(new.line2) <> '' then
    new.no_unit_confirmed_at := null;
  elsif explicit_confirmation then
    new.no_unit_confirmed_at := clock_timestamp();
  elsif moved then
    new.no_unit_confirmed_at := null;
  end if;
  return new;
end;
$$;
revoke all on function account_private.track_address_unit() from public, anon, authenticated, service_role;
create trigger track_address_unit before insert or update on public.addresses
  for each row execute function account_private.track_address_unit();

-- Exercise the trigger on temporary synthetic data before the transaction
-- can succeed. Never read or update a customer's address in this check.
create temporary table address_unit_test (
  line1 text, line2 text default '', city text, state text, zip text, country text,
  phone text, no_unit_confirmed_at timestamptz, address_revision integer default 0
) on commit drop;
create trigger check_unit before insert or update on address_unit_test
  for each row execute function account_private.track_address_unit();
do $test$
declare
  a record;
  original timestamptz;
begin
  insert into address_unit_test(line1,city,state,zip,country)
    values ('1 Example St','Example','FL','00000','US') returning * into a;
  if a.no_unit_confirmed_at is not null then raise exception 'No implicit confirmation'; end if;
  update address_unit_test set no_unit_confirmed_at = now() where address_revision = 0 returning * into a;
  original := a.no_unit_confirmed_at;
  update address_unit_test set phone = '5550100', state = 'fl' returning * into a;
  if original is null or a.no_unit_confirmed_at is distinct from original or a.address_revision <> 0
    then raise exception 'Non-location edit cleared a valid confirmation'; end if;
  update address_unit_test set line1 = '2 Example St' returning * into a;
  if a.no_unit_confirmed_at is not null or a.address_revision <> 1 then raise exception 'Stale confirmation'; end if;
  update address_unit_test set no_unit_confirmed_at = now() where address_revision = 0;
  if found then raise exception 'Stale cart write'; end if;
  update address_unit_test set city = 'New City', no_unit_confirmed_at = now() returning * into a;
  if a.no_unit_confirmed_at is null or a.address_revision <> 2 then raise exception 'Fresh confirmation lost'; end if;
  update address_unit_test set line2 = 'Suite 2', no_unit_confirmed_at = now() returning * into a;
  if a.no_unit_confirmed_at is not null then raise exception 'Unit cannot also be confirmed absent'; end if;
  update address_unit_test set line2 = '' returning * into a;
  if a.no_unit_confirmed_at is not null or a.address_revision <> 4 then raise exception 'Removed unit must be confirmed'; end if;
end;
$test$;
notify pgrst, 'reload schema';
