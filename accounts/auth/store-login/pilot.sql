-- Two short-lived slots for new registrations only. No access to order history.
create table account_private.signup_pilot(
 provider text primary key check(provider in ('email','google')),
 email text not null unique check(email=lower(btrim(email))),
 starts timestamptz not null default now(),
 expires timestamptz not null default now()+interval '48 hours',
 member uuid unique,
 check(expires>starts and expires<=starts+interval '48 hours')
);
alter table account_private.signup_pilot enable row level security;
revoke all on account_private.signup_pilot from public, anon, authenticated, service_role;
create function account_private.check_signup_pilot(p_member uuid,p_email text,p_session uuid)
returns boolean language plpgsql security definer set search_path='' as $$
begin
 update account_private.signup_pilot t set member=p_member
 where t.email=p_email and t.starts<=now() and t.expires>now()
 and (t.member is null or t.member=p_member) and exists (
 select 1 from auth.users u join auth.sessions s on s.user_id=u.id
 join auth.identities i on i.user_id=u.id join public.profiles p on p.id=u.id
 where u.id=p_member and s.id=p_session and lower(btrim(u.email))=t.email
 and u.created_at>=t.starts and u.email_confirmed_at<=now()
 and i.provider=t.provider and lower(i.email)=t.email
 and u.raw_app_meta_data->>'provider'=t.provider
 and not coalesce(u.is_anonymous,false) and u.deleted_at is null
 and (s.not_after is null or s.not_after>now()) and (u.banned_until is null or u.banned_until<=now())
 and btrim(p.first_name)<>'' and btrim(p.last_name)<>'' and btrim(p.phone)<>''
 and not exists(select 1 from public.ecwid_links l where l.user_id=u.id)
 );
 return found;
end $$;
revoke all on function account_private.check_signup_pilot from public, anon, authenticated, service_role;
grant execute on function account_private.check_signup_pilot to service_role;
create function public.preview_signup_pilot(p_member uuid,p_email text,p_session uuid)
returns boolean language sql security invoker set search_path='' as $$
 select account_private.check_signup_pilot(p_member,p_email,p_session)
$$;
revoke all on function public.preview_signup_pilot from public, anon, authenticated, service_role;
grant execute on function public.preview_signup_pilot to service_role;
notify pgrst,'reload schema';
