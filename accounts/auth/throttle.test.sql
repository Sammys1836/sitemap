-- Run in an isolated test database. Nothing persists.
begin;
do $$
begin
 if has_function_privilege('anon','public.claim_username_login(text,text)','execute')
   or has_function_privilege('authenticated','public.claim_username_login(text,text)','execute')
   or has_table_privilege('anon','magma_login.buckets','SELECT')
   or has_table_privilege('authenticated','magma_login.buckets','SELECT') then
   raise exception 'Unexpected access to login buckets';
 end if;
end;
$$;
set local role service_role;
do $$
declare
  u text := repeat('1',64);
  ip text := repeat('2',64);
begin
  if public.claim_username_login('bad',ip) or public.claim_username_login(u,null) then raise exception 'Invalid digest'; end if;
  for i in 1..8 loop
    if not public.claim_username_login(u,ip) then raise exception 'Early limit'; end if;
  end loop;
  if public.claim_username_login(u,repeat('3',64)) then raise exception 'Username budget ignored'; end if;
  update magma_login.buckets set since=now()-interval '16 minutes' where kind='user';
  if not public.claim_username_login(u,ip) then raise exception 'Expiry failed'; end if;
  for i in 1..27 loop
    if not public.claim_username_login(lpad(i::text,64,'0'),ip) then raise exception 'IP overblocked'; end if;
  end loop;
  if public.claim_username_login(repeat('4',64),ip) then raise exception 'IP budget ignored'; end if;
  update magma_login.buckets set hits=180 where kind='global';
  if public.claim_username_login(repeat('4',64),repeat('5',64)) then raise exception 'Global limit ignored'; end if;
end;
$$;
rollback;
