-- Private, non-authoritative projection. No grant to the customer browser.
-- Only public.ecwid_links can grant order access, after independent verification.
create table account_private.preview_customer_links(
 user_id uuid primary key references public.profiles(id) on delete cascade,
 contact bytea not null,
 customer_id bigint unique check(customer_id>0),
 state text not null check(state in ('pending','matched','verified','review')),
 checked_at timestamptz,
 check(state not in ('matched','verified') or customer_id is not null)
);
alter table account_private.preview_customer_links enable row level security;
revoke all on account_private.preview_customer_links from public, anon, authenticated, service_role;

-- The browser cannot set a member ID or a customer ID. Recheck the session
-- under lock after the read-only search. Never move a prior association.
create function account_private.preview_match(p_member uuid,p_session uuid,p_email text,p_customer bigint,p_phase text)
returns text language plpgsql security definer set search_path='' as $$
declare
 fingerprint bytea;
 rowlink account_private.preview_customer_links%rowtype;
 verified public.ecwid_links%rowtype;
 outcome text;
begin
 if p_phase is null or p_phase not in ('start','pending','matched','review') or
    (p_phase='matched')<>(p_customer is not null) or p_customer<=0 then return 'invalid'; end if;
 select sha256(convert_to(u.id::text||lower(btrim(u.email)),'UTF8')) into fingerprint
 from auth.users u join auth.sessions s on s.user_id=u.id join public.profiles p on p.id=u.id
 where u.id=p_member and s.id=p_session and lower(btrim(u.email))=p_email
 and u.email_confirmed_at<=now() and not coalesce(u.is_anonymous,false)
 and u.deleted_at is null and (s.not_after is null or s.not_after>now())
 and (u.banned_until is null or u.banned_until<=now())
 and btrim(p.first_name)<>'' and btrim(p.last_name)<>'' and btrim(p.phone)<>'' and btrim(p.display_name)<>''
 for update of p;
 if fingerprint is null then return 'denied'; end if;
 insert into account_private.preview_customer_links(user_id,contact,state)
 values(p_member,fingerprint,'pending') on conflict(user_id) do nothing;
 select * into strict rowlink from account_private.preview_customer_links where user_id=p_member for update;
 select * into verified from public.ecwid_links where user_id=p_member;
 if rowlink.contact<>fingerprint or rowlink.state='review' or
   (verified.user_id is not null and (lower(btrim(verified.linked_email))<>p_email or
    verified.verified_at>now() or rowlink.customer_id<>verified.customer_id)) then
   outcome:='review';
 elsif verified.user_id is not null then
   outcome:='verified'; p_customer:=verified.customer_id;
 elsif p_phase='start' then
   if rowlink.checked_at>now()-interval '60 seconds' then return rowlink.state; end if;
   update account_private.preview_customer_links set checked_at=now() where user_id=p_member;
   return 'lookup';
 elsif rowlink.customer_id is not null and rowlink.customer_id is distinct from p_customer then
   outcome:='review';
 elsif exists(select from public.ecwid_links where customer_id=p_customer and user_id<>p_member) then
   outcome:='review';
 else outcome:=p_phase;
 end if;
 begin
  update account_private.preview_customer_links set state=outcome,checked_at=now(),
   customer_id=case when outcome='review' then customer_id else p_customer end where user_id=p_member;
 exception when unique_violation then
  update account_private.preview_customer_links set state='review',checked_at=now() where user_id=p_member;
  return 'review';
 end;
 return outcome;
end $$;
revoke all on function account_private.preview_match from public,anon,authenticated,service_role;
grant execute on function account_private.preview_match to service_role;
create function public.preview_record_match(p_member uuid,p_session uuid,p_email text,p_customer bigint,p_phase text)
returns text language sql security invoker set search_path='' as $$
 select account_private.preview_match(p_member,p_session,p_email,p_customer,p_phase)
$$;
revoke all on function public.preview_record_match from public,anon,authenticated,service_role;
grant execute on function public.preview_record_match to service_role;
notify pgrst,'reload schema';
