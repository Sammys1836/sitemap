-- Trusted test adapter only, after independent verification of the store's
-- current SSO subject, customer ID and address of record. Never call on an
-- email match alone. Both login methods share the same confirmed Auth user.
create function checkout_staging.bind_subject(p_store bigint,p_app text,p_subject uuid,
 p_session uuid,p_customer bigint,p_email text) returns boolean
 language plpgsql security invoker set search_path='' as $$
begin
 if p_customer is null or p_customer<=0 or not exists(
   select from checkout_staging.test_app cfg
   join auth.users u on u.id=p_subject
   join auth.sessions s on s.user_id=u.id and s.id=p_session
   join public.profiles p on p.id=u.id
   where cfg.store_id=p_store and cfg.client_id=p_app and p_store<>126092259
    and u.email_confirmed_at<=now() and u.deleted_at is null and u.is_anonymous is false
    and lower(btrim(u.email))=lower(btrim(p_email)) and btrim(p_email)<>''
    and (u.banned_until is null or u.banned_until<=now())
    and (s.not_after is null or s.not_after>now())
    and btrim(p.username)<>'' and btrim(p.first_name)<>'' and btrim(p.last_name)<>''
    and btrim(p.display_name)<>'' and btrim(p.phone)<>''
 ) then return false; end if;
 insert into checkout_staging.bindings(store_id,app,member,customer)
 values(p_store,p_app,p_subject,p_customer) on conflict do nothing;
 return exists(select from checkout_staging.bindings where store_id=p_store
  and app=p_app and member=p_subject and customer=p_customer);
end $$;
revoke all on function checkout_staging.bind_subject from public,anon,authenticated,service_role;
