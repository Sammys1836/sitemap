-- Private accounts preview only. No subscriber exports or messaging triggers.
create table account_private.loyalty_preferences (
 user_id uuid primary key references public.profiles(id) on delete cascade,
 contact_hash bytea not null,
 opted_in boolean not null,
 updated_at timestamptz not null default now()
);
alter table account_private.loyalty_preferences enable row level security;
revoke all on account_private.loyalty_preferences from public, anon, authenticated, service_role;

-- The member argument prevents a stale open form from writing to a new session.
-- Bind the choice to the verified contact, without keeping another copy of it.
create function account_private.loyalty_preference(p_member uuid, p_opted_in boolean)
returns boolean language plpgsql security definer set search_path = '' as $$
declare
 me uuid := account_private.verified_uid();
 contact bytea;
begin
 if me is null or me is distinct from p_member then return null; end if;
 select sha256(convert_to(me::text || lower(btrim(u.email)), 'UTF8')) into contact
 from auth.users u join public.profiles p on p.id=u.id
 where u.id=me and lower(btrim(u.email))=lower(btrim(auth.jwt()->>'email'));
 if contact is null then return null; end if;
 if p_opted_in is null then
  return exists(select from account_private.loyalty_preferences
   where user_id=me and contact_hash=contact and opted_in);
 end if;
 insert into account_private.loyalty_preferences (user_id,contact_hash,opted_in)
 values (me,contact,p_opted_in)
 on conflict (user_id) do update set contact_hash=excluded.contact_hash,
   opted_in=excluded.opted_in,updated_at=now();
 return p_opted_in;
end
$$;
revoke all on function account_private.loyalty_preference(uuid,boolean) from public, anon, authenticated, service_role;
grant execute on function account_private.loyalty_preference(uuid,boolean) to authenticated;

create function public.preview_loyalty_preference(p_member uuid, p_opted_in boolean default null)
returns boolean language sql security invoker set search_path = '' as $$
 select account_private.loyalty_preference(p_member,p_opted_in)
$$;
revoke all on function public.preview_loyalty_preference(uuid,boolean) from public, anon, authenticated, service_role;
grant execute on function public.preview_loyalty_preference(uuid,boolean) to authenticated;
notify pgrst,'reload schema';
