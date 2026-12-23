"""Build a transaction-scoped policy exercise with fictional profiles."""
from pathlib import Path
src=Path(__file__).with_name('link.sql').read_text()
for a,b in [('account_private.','match_fixture.'),('public.','match_fixture.'),('auth.users','match_fixture.users'),('auth.sessions','match_fixture.sessions')]:
 src=src.replace(a,b)
assert all(x not in src for x in ('auth.','account_private.','public.'))
print("""begin;
create schema match_fixture;
grant usage on schema match_fixture to service_role,anon,authenticated;
create table match_fixture.users(id uuid,email text,email_confirmed_at timestamp,is_anonymous bool,deleted_at timestamp,banned_until timestamp);
create table match_fixture.sessions(id uuid,user_id uuid,not_after timestamp);
create table match_fixture.profiles(id uuid primary key,first_name text,last_name text,phone text,display_name text);
create table match_fixture.ecwid_links(user_id uuid,customer_id bigint,linked_email text,verified_at timestamp);
""")
print(src)
print("""
set local role anon;
do $$ begin
 begin perform match_fixture.preview_record_match(null,null,null,null,'start');raise exception 'anon';exception when insufficient_privilege then null;end;
end $$;
set local role authenticated;
do $$ begin
 begin perform match_fixture.preview_record_match(null,null,null,null,'start');raise exception 'customer';exception when insufficient_privilege then null;end;
end $$;
reset role;
do $$ declare u uuid:=gen_random_uuid();s uuid:=gen_random_uuid();e text:='first@example.invalid';
v uuid:=gen_random_uuid();z uuid:=gen_random_uuid();d text:='second@example.invalid';
begin
 insert into match_fixture.users values(u,e,now(),false,null,null),(v,d,now(),false,null,null);
 insert into match_fixture.sessions values(s,u,null),(z,v,null);
 insert into match_fixture.profiles values(u,'A','B','555','A'),(v,'C','D','555','C');
 if match_fixture.preview_record_match(u,z,e,null,'start')<>'denied' then raise exception 'wrong session';end if;
 if match_fixture.preview_record_match(u,s,e,null,'start')<>'lookup' then raise exception 'lookup';end if;
 if match_fixture.preview_record_match(u,s,e,null,'pending')<>'pending' then raise exception 'missing customer';end if;
 update match_fixture.preview_customer_links set checked_at=now()-interval '2 minutes';
 if match_fixture.preview_record_match(u,s,e,null,'start')<>'lookup' then raise exception 'retry';end if;
 if match_fixture.preview_record_match(u,s,e,25,'matched')<>'matched' then raise exception 'match';end if;
 if match_fixture.preview_record_match(u,s,e,null,'start')<>'matched' then raise exception 'repeat';end if;
 if match_fixture.preview_record_match(v,z,d,25,'matched')<>'review' then raise exception 'conflict';end if;
 if exists(select from match_fixture.ecwid_links) then raise exception 'history access'; end if;
 insert into match_fixture.ecwid_links values(u,25,e,now());
 if match_fixture.preview_record_match(u,s,e,null,'start')<>'verified' then raise exception 'verified';end if;
 update match_fixture.users set email='changed@example.invalid' where id=u;
 if match_fixture.preview_record_match(u,s,'changed@example.invalid',null,'start')<>'review' then raise exception 'changed';end if;
 delete from match_fixture.sessions;
 if match_fixture.preview_record_match(u,s,e,null,'start')<>'denied' then raise exception 'revoked';end if;
end $$;
select 'private matching policy passed' result;
rollback;
""")
