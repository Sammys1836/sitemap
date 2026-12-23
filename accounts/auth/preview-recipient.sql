-- Only current, enrolled private-preview members. No changes to existing rows.
create function account_private.preview_sync_recipient()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  previous_name text := btrim(regexp_replace(old.first_name || ' ' || old.last_name, '[[:space:]]+', ' ', 'g'));
  next_name text := btrim(regexp_replace(new.first_name || ' ' || new.last_name, '[[:space:]]+', ' ', 'g'));
begin
  if new.id is distinct from old.id or new.id is distinct from auth.uid()
     or previous_name = '' or next_name = '' or previous_name = next_name then
    return new;
  end if;
  if exists (
    select 1 from account_private.signup_pilot s join auth.users u on u.id=s.member
    where s.member=new.id and lower(s.email)=lower(u.email)
      and u.email_confirmed_at is not null and u.deleted_at is null
      and now() >= s.starts and now() < s.expires
  ) then
    update public.addresses a set recipient=next_name
      where a.user_id=new.id and a.is_default
      and lower(btrim(regexp_replace(a.recipient,'[[:space:]]+', ' ', 'g'))) = lower(previous_name);
  end if;
  return new;
end;
$$;
revoke all on function account_private.preview_sync_recipient() from public, anon, authenticated, service_role;
create trigger preview_sync_recipient after update of first_name,last_name on public.profiles
for each row when (old.first_name is distinct from new.first_name or old.last_name is distinct from new.last_name)
execute function account_private.preview_sync_recipient();
