-- Run in an empty, disposable test DB as postgres, after schema.sql.
-- Synthetic Auth fixtures and all changes roll back. Never insert real customer details here.
begin;
insert into auth.users (id, email, email_confirmed_at) values
  ('00000000-0000-0000-0000-000000000001','one@example.test',now()),
  ('00000000-0000-0000-0000-000000000002','two@example.test',now()),
  ('00000000-0000-0000-0000-000000000003','three@example.test',null);
insert into auth.sessions (id, user_id) values
  ('00000000-1111-0000-0000-000000000001','00000000-0000-0000-0000-000000000001'),
  ('00000000-1111-0000-0000-000000000002','00000000-0000-0000-0000-000000000002'),
  ('00000000-1111-0000-0000-000000000003','00000000-0000-0000-0000-000000000003');
set local role anon;
do $$
begin
  begin perform * from public.profiles; raise exception 'anon profiles'; exception when insufficient_privilege then null; end;
  begin perform public.resolve_login('alex'); raise exception 'anon email'; exception when insufficient_privilege then null; end;
  begin perform public.set_default_address(gen_random_uuid()); raise exception 'anon default'; exception when insufficient_privilege then null; end;
end $$;
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-000000000003","session_id":"00000000-1111-0000-0000-000000000003"}';
do $$
begin
  begin insert into public.profiles (username, first_name, last_name) values ('alex','A','B');
    raise exception 'unconfirmed signup'; exception when insufficient_privilege then null; end;
end $$;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-000000000001","session_id":"00000000-1111-0000-0000-000000000001"}';
insert into public.profiles (username, first_name, last_name, instagram) values (' Alex ','A','B',' @sample ');
update public.profiles set display_name = 'One';
insert into public.addresses(label,recipient,line1,line2,city,state,zip)
 values ('Home','A B','123 Sample','Unit 2','Test','MA','01000'),
        ('Work','A B','400 Sample','','Test','MA','01100');
insert into public.wishlist (product_id) values (42);
do $$
declare test_id uuid;
begin
  if (select count(*) from public.profiles where id=auth.uid() and username='alex' and instagram='sample' and display_name='One') <> 1
    then raise exception 'profile normalization'; end if;
  if (select count(*) from public.addresses where is_default)<>1 or not exists
    (select from public.addresses where label='Home' and is_default and zip='01000' and line2='Unit 2')
    then raise exception 'first address'; end if;
  select id into test_id from public.addresses where label='Work';
  perform public.set_default_address(test_id);
  perform public.set_default_address(test_id);
  if (select count(*) from public.addresses where is_default)<>1 or not exists
    (select from public.addresses where label='Work' and is_default)
    then raise exception 'change default'; end if;
  begin update public.addresses set is_default=false; raise exception 'default changed directly';
    exception when insufficient_privilege then null; end;
  begin update public.profiles set username='2x'; raise exception 'bad username accepted';
    exception when check_violation then null; end;
  begin update public.profiles set id='00000000-0000-0000-0000-000000000002'; raise exception 'owner changed';
    exception when insufficient_privilege then null; end;
  begin insert into public.wishlist(product_id) values(42); raise exception 'duplicate favorite';
    exception when unique_violation then null; end;
  begin perform public.resolve_login('alex'); raise exception 'auth email';
    exception when insufficient_privilege then null; end;
  begin perform account_private.login_email('alex'); raise exception 'auth private email';
    exception when insufficient_privilege then null; end;
  begin perform * from public.ecwid_links; raise exception 'link exposed';
    exception when insufficient_privilege then null; end;
  begin insert into public.ecwid_links(user_id,customer_id,linked_email) values(auth.uid(),42,'one@example.test');
    raise exception 'link written in browser'; exception when insufficient_privilege then null; end;
  delete from public.addresses where id=test_id;
  if not exists(select from public.addresses where label='Home' and is_default) then raise exception 'default recovery'; end if;
  perform set_config('test.address_id',(select id::text from public.addresses where label='Home'),true);
end $$;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-000000000002","session_id":"00000000-1111-0000-0000-000000000002"}';
do $$
begin
  if exists(select from public.profiles) or exists(select from public.wishlist) or exists(select from public.addresses)
    then raise exception 'cross-account read'; end if;
  begin insert into public.profiles (username,first_name,last_name) values('ALEX','C','D');
    raise exception 'case-insensitive username collision'; exception when unique_violation then null; end;
  insert into public.profiles (username,first_name,last_name) values('Taylor','C','D');
  begin perform public.set_default_address(current_setting('test.address_id')::uuid); raise exception 'foreign address default';
    exception when insufficient_privilege then null; end;
  begin insert into public.wishlist(user_id,product_id) values('00000000-0000-0000-0000-000000000001',43);
    raise exception 'foreign wishlist add'; exception when insufficient_privilege then null; end;
  begin insert into public.addresses(user_id,label,recipient,line1,city,state,zip) values
    ('00000000-0000-0000-0000-000000000001','Home','Sample','Test','Test','MA','01000');
    raise exception 'foreign address add'; exception when insufficient_privilege then null; end;
  delete from public.addresses;
  if found then raise exception 'foreign delete'; end if;
  update public.profiles set username='replace' where username='alex';
  if found then raise exception 'foreign change'; end if;
end $$;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-000000000001","session_id":"00000000-1111-0000-0000-000000000002"}';
do $$
begin
  if exists(select from public.profiles) then raise exception 'mixed session owner'; end if;
end $$;
set local request.jwt.claims = '{"role":"service_role"}';
set local role service_role;
do $$
begin
  if public.resolve_login(' AlEX ') is distinct from 'one@example.test'
    or public.resolve_login('absent') is not null then raise exception 'service lookup'; end if;
  insert into public.ecwid_links(user_id,customer_id,linked_email) values
    ('00000000-0000-0000-0000-000000000001',100,'one@example.test');
  begin insert into public.ecwid_links(user_id,customer_id,linked_email) values
     ('00000000-0000-0000-0000-000000000002',100,'two@example.test');
    raise exception 'reassigned binding'; exception when unique_violation then null; end;
  begin update public.ecwid_links set customer_id=101; raise exception 'mapping overwritten';
    exception when insufficient_privilege then null; end;
end $$;
reset role;
delete from auth.sessions where user_id='00000000-0000-0000-0000-000000000001';
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-000000000001","session_id":"00000000-1111-0000-0000-000000000001"}';
do $$
begin
  if exists(select from public.profiles) or exists(select from public.addresses) then raise exception 'revoked session'; end if;
end $$;
reset role;
set local request.jwt.claims = '{}';
do $$
begin
  if not exists(select from public.addresses where label='Home' and is_default)
    or not exists(select from public.wishlist where product_id=42)
    then raise exception 'another account changed data'; end if;
  delete from auth.users where id='00000000-0000-0000-0000-000000000001';
  if exists(select from public.addresses) or exists(select from public.wishlist) or exists(select from public.ecwid_links)
    then raise exception 'account deletion failed'; end if;
end $$;
rollback;
