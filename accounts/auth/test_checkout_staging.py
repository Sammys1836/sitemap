"""Print a rollback-only SQL test. Pipe to a staging PostgreSQL connection.
The fixtures shadow all reads from customer tables and auth. There are no
real auth rows or credentials involved. Requires the project's auth helpers.
"""
from pathlib import Path
import re
here=Path(__file__).parent
policy=(here/'checkout-staging.sql').read_text()+'\n'+(here/'checkout-monitor.sql').read_text()+'\n'+(here/'checkout-binding.sql').read_text()
helper=(here/'schema.sql').read_text().split('create function account_private.verified_uid()',1)[1].split('create table public.profiles',1)[0]
helper='create function account_private.verified_uid()'+helper
for old,new in [('auth.users','fixture.users'),('auth.sessions','fixture.sessions'),
                ('public.profiles','fixture.profiles'),('public.addresses','fixture.addresses'),
                ('account_private.verified_uid','fixture.verified_uid'),
                ('checkout_staging.','preview_test.'),('schema checkout_staging','schema preview_test'),
                ('public.preview_checkout_','fixture.preview_checkout_')]:
 policy=policy.replace(old,new)
 helper=helper.replace(old,new)
assert not re.search(r'public\.|account_private\.|auth\.(users|sessions)|checkout_staging',policy+helper)
print("""begin;
set local statement_timeout = '12s';
create schema fixture;
revoke all on schema fixture from public,anon,authenticated,service_role;
grant usage on schema fixture to anon,authenticated;
create table fixture.users(id uuid primary key, email text,email_confirmed_at timestamptz,
 deleted_at timestamptz, banned_until timestamptz, is_anonymous boolean);
create table fixture.sessions(id uuid primary key, user_id uuid,not_after timestamptz);
create table fixture.profiles(id uuid primary key,first_name text,last_name text,display_name text,username text,phone text);
create table fixture.addresses(id uuid primary key,user_id uuid,recipient text,line1 text,line2 text,city text,
 state text,zip text,country text,phone text,no_unit_confirmed_at timestamptz,address_revision integer);
insert into fixture.users values
 ('00000000-0000-4000-8000-000000000001','member@example.invalid',now(),null,null,false);
insert into fixture.sessions select '11111111-0000-4000-8000-000000000001',id,null from fixture.users;
insert into fixture.sessions select '11111111-0000-4000-8000-000000000002',id,null from fixture.users;
insert into fixture.profiles select id,'Sample','Shopper','Sample','sample','5550100' from fixture.users;
insert into fixture.addresses select '22222222-0000-4000-8000-000000000001',id,
 'Sample Shopper','1 Example Rd','','Example','FL','33021','US','',null,0 from fixture.users;
""")
print(helper,policy.replace("notify pgrst,'reload schema';",''))
print("""
set local role anon;
do $$
begin
  begin
   perform fixture.preview_checkout_start(null,0,null,null);
   raise exception 'anonymous issue granted';
  exception when insufficient_privilege then null; end;
  begin
   perform fixture.preview_checkout_check(null,null,null);
   raise exception 'anonymous validation granted';
  exception when insufficient_privilege then null; end;
end $$;
reset role;
do $$
declare
  u uuid:='00000000-0000-4000-8000-000000000001';
  a uuid:='22222222-0000-4000-8000-000000000001';
  s uuid:='11111111-0000-4000-8000-000000000001';
  claims jsonb:=jsonb_build_object('sub',u,'email','member@example.invalid','role','authenticated','session_id',s,'exp',extract(epoch from now())::bigint+300);
  c text:=repeat('a',64); r text:=repeat('b',64); t uuid; next_t uuid;
begin
  set local role authenticated;
  begin
    perform * from preview_test.tickets;
    raise exception 'raw ticket read';
  exception when insufficient_privilege then null; end;
  begin
    perform preview_test.consume_test_authorization(1,'custom-app-1-1',u,null,c,r);
    raise exception 'client able to consume';
  exception when insufficient_privilege then null; end;
  if fixture.preview_checkout_start(a,0,c,r) is not null then raise exception 'no claims'; end if;
  perform set_config('request.jwt.claims',claims::text,true);
  if fixture.preview_checkout_start(a,0,c,r) is not null then raise exception 'unit not confirmed'; end if;
  reset role;
  update fixture.addresses set no_unit_confirmed_at=now();
  set local role authenticated;
  if fixture.preview_checkout_start(gen_random_uuid(),0,c,r) is not null
   or fixture.preview_checkout_start(a,1,c,r) is not null
   or fixture.preview_checkout_start(a,0,'bad',r) is not null
   or fixture.preview_checkout_start(a,0,r,r) is not null then raise exception 'bad address/revision/cart'; end if;
  t:=fixture.preview_checkout_start(a,0,c,r);
  if t is null or fixture.preview_checkout_check(t,c,r) is not true then raise exception 'valid profile phone fallback'; end if;
  if fixture.preview_checkout_check(t,c,c) or fixture.preview_checkout_check(t,r,r)
   or fixture.preview_checkout_check(gen_random_uuid(),c,r) then raise exception 'changed proof';end if;
  perform set_config('request.jwt.claims',(claims||'{"session_id":"11111111-0000-4000-8000-000000000002"}')::text,true);
  if fixture.preview_checkout_check(t,c,r) then raise exception 'other valid session';end if;
  perform set_config('request.jwt.claims',(claims||'{"email":"other@example.invalid"}')::text,true);
  if fixture.preview_checkout_check(t,c,r) then raise exception 'wrong email';end if;
  perform set_config('request.jwt.claims',(claims||'{"exp":1}')::text,true);
  if fixture.preview_checkout_check(t,c,r) then raise exception 'expired jwt';end if;
  perform set_config('request.jwt.claims',claims::text,true);
  next_t:=fixture.preview_checkout_start(a,0,c,r);
  if next_t is null or fixture.preview_checkout_check(t,c,r) then raise exception 'stale ticket';end if;
  t:=next_t;
  reset role;
  update fixture.users set is_anonymous=true;
  if fixture.preview_checkout_check(t,c,r) then raise exception 'anonymous auth user';end if;
  update fixture.users set is_anonymous=false,email_confirmed_at=null;
  if fixture.preview_checkout_check(t,c,r) then raise exception 'unconfirmed';end if;
  update fixture.users set email_confirmed_at=now(),banned_until=now()+interval '1 day';
  if fixture.preview_checkout_check(t,c,r) then raise exception 'banned';end if;
  update fixture.users set banned_until=null;
  update fixture.sessions set not_after=now()-interval '1 minute';
  if fixture.preview_checkout_check(t,c,r) then raise exception 'expired session';end if;
  update fixture.sessions set not_after=null;
  update fixture.profiles set phone='5550101';
  if fixture.preview_checkout_check(t,c,r) then raise exception 'changed profile phone';end if;
  update fixture.addresses set user_id=gen_random_uuid();
  if fixture.preview_checkout_start(a,0,c,r) is not null then raise exception 'other address';end if;
  update fixture.addresses set user_id=u,line2='Unit 3',no_unit_confirmed_at=null,address_revision=1;
  if fixture.preview_checkout_check(t,c,r) then raise exception 'address changed';end if;
  t:=fixture.preview_checkout_start(a,1,c,r);
  if t is null then raise exception 'valid unit';end if;
  update preview_test.tickets set expires_at=now()-interval '1 second';
  if fixture.preview_checkout_check(t,c,r) then raise exception 'timed out';end if;
  t:=fixture.preview_checkout_start(a,1,c,r);
  if preview_test.consume_test_authorization(1,'custom-app-1-1',u,t,c,r) then raise exception 'unconfigured';end if;
  begin
   insert into preview_test.test_app(store_id,client_id) values (126092259,'custom-app-126092259-4');
   raise exception 'production accepted';
  exception when check_violation then null;end;
  insert into preview_test.test_app(store_id,client_id) values (1,'custom-app-1-1');
  if preview_test.consume_test_authorization(126092259,'custom-app-126092259-4',u,t,c,r)
   or preview_test.consume_test_authorization(1,'custom-app-1-2',u,t,c,r)
   or preview_test.consume_test_authorization(1,'custom-app-1-1',null,t,c,r)
   or preview_test.consume_test_authorization(1,'custom-app-1-1',gen_random_uuid(),t,c,r)
   or preview_test.consume_test_authorization(1,'custom-app-1-1',u,t,r,r)
    then raise exception 'wrong app, native login, wrong shopper or cart';end if;
  if preview_test.bind_subject(1,'custom-app-1-1',u,s,42,'wrong@example.invalid')
   or preview_test.bind_subject(1,'custom-app-1-1',u,gen_random_uuid(),42,'member@example.invalid')
   or preview_test.bind_subject(126092259,'custom-app-126092259-4',u,s,42,'member@example.invalid')
   then raise exception 'invalid binding';end if;
  if not preview_test.bind_subject(1,'custom-app-1-1',u,s,42,'member@example.invalid')
   or not preview_test.bind_subject(1,'custom-app-1-1',u,s,42,'MEMBER@example.invalid')
   or preview_test.bind_subject(1,'custom-app-1-1',u,s,43,'member@example.invalid')
   then raise exception 'binding retry or reassignment';end if;
  if preview_test.start_attempt(1,'custom-app-1-1',u,43,t,c,r,100,'USD') is not null
    or preview_test.start_attempt(1,'custom-app-1-1',null,42,t,c,r,100,'USD') is not null
    then raise exception 'wrong customer';end if;
  next_t:=preview_test.start_attempt(1,'custom-app-1-1',u,42,t,c,r,100,'USD');
  if next_t is null or preview_test.start_attempt(1,'custom-app-1-1',u,42,t,c,r,100,'USD') is not null
    then raise exception 'duplicate handoff';end if;
  if not exists(select from preview_test.attempts where id=next_t and cents=100 and currency='USD') then raise exception 'Expected exactly one dollar';end if;
  update preview_test.attempts set started=now()-interval '1 hour';
  if not exists(select from preview_test.alerts where issue='stalled') then raise exception 'stall';end if;
  insert into preview_test.events values ('gateway','1',next_t,'tx','decline',null,null,now());
  if exists(select from preview_test.alerts) then raise exception 'declined';end if;
  update preview_test.events set kind='cancel';
  if exists(select from preview_test.alerts) then raise exception 'cancelled';end if;
  insert into preview_test.events values ('gateway','late',next_t,'after_stop','capture',100,'USD',now());
  if not exists(select from preview_test.alerts where issue='capture_after_stop') then raise exception 'late capture';end if;
  delete from preview_test.events;
  insert into preview_test.events values ('store','early',next_t,'o','paid',100,'USD',now());
  if not exists(select from preview_test.alerts where issue='missing_capture') then raise exception 'missing capture';end if;
  delete from preview_test.events;
  insert into preview_test.events values ('gateway','2',next_t,'tx','capture',100,'USD',now()-interval '6 minutes');
  insert into preview_test.events select * from preview_test.events on conflict do nothing;
  if (select count(*) from preview_test.events)<>1 or not exists(select from preview_test.alerts where issue='missing_paid_order')
     then raise exception 'lost order';end if;
  insert into preview_test.events values ('store','3',next_t,'o','paid',100,'USD',now());
  if not exists(select from preview_test.alerts where issue='missing_notification') then raise exception 'receipt';end if;
  insert into preview_test.events values ('delivery','4',next_t,'o','receipt',null,null,now()),
    ('delivery','5',next_t,'o','staff',null,null,now());
  if exists(select from preview_test.alerts) then raise exception 'healthy';end if;
  insert into preview_test.events values ('gateway','6',next_t,'tx2','capture',101,'USD',now()),
   ('store','7',next_t,'o2','order',100,'USD',now()),
   ('gateway','8',gen_random_uuid(),'tx','capture',100,'USD',now());
  if (select count(distinct issue) from preview_test.alerts where issue in
    ('unknown_attempt','reused_reference','duplicate_order','duplicate_capture','amount_mismatch'))<>5
    then raise exception 'duplicate or orphan';end if;
  t:=fixture.preview_checkout_start(a,1,c,r);
  if preview_test.consume_test_authorization(1,'custom-app-1-1',u,t,c,r) is not true
    then raise exception 'test handoff';end if;
  if preview_test.consume_test_authorization(1,'custom-app-1-1',u,t,c,r) or fixture.preview_checkout_check(t,c,r)
    then raise exception 'replay';end if;
  t:=fixture.preview_checkout_start(a,1,c,r);
  delete from fixture.sessions where id=s;
  if t is null or fixture.preview_checkout_check(t,c,r)
   or preview_test.consume_test_authorization(1,'custom-app-1-1',u,t,c,r)
   or fixture.preview_checkout_start(a,1,c,r) is not null then raise exception 'signed out';end if;
end $$;
select 'All checkout policy checks passed in isolated SQL fixtures' as result;
rollback;
""")
