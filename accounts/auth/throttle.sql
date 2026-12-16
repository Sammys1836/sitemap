-- Shared login budgets, independent of Edge Function process and region.
-- No credentials, usernames, addresses or tokens are stored here.
create schema if not exists magma_login;
revoke all on schema magma_login from public, anon, authenticated;
grant usage on schema magma_login to service_role;

create table magma_login.buckets (
  kind text not null check (kind in ('global','ip','user')),
  bucket text not null check (bucket ~ '^[0-9a-f]{64}$'),
  since timestamptz not null,
  hits integer not null check (hits > 0),
  primary key (kind, bucket)
);
create index login_bucket_expiry on magma_login.buckets(since);
alter table magma_login.buckets enable row level security;
revoke all on magma_login.buckets from public, anon, authenticated;
grant select, insert, update, delete on magma_login.buckets to service_role;

create function public.claim_username_login(p_user_hash text, p_ip_hash text)
returns boolean
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_now timestamptz := clock_timestamp();
  v_kind text;
  v_hash text;
  v_capacity integer;
  v_span interval;
  v_hits integer;
begin
  if p_user_hash is null or p_ip_hash is null
     or p_user_hash !~ '^[0-9a-f]{64}$' or p_ip_hash !~ '^[0-9a-f]{64}$' then
    return false;
  end if;

  -- Acquire row locks in a fixed order in this single transaction. A blocked
  -- source cannot consume individual account budgets or grow the table.
  for v_kind, v_hash, v_capacity, v_span in
    select kind, bucket, capacity, span from (values
      (1, 'global', repeat('0',64), 180, interval '1 minute'),
      (2, 'ip', p_ip_hash, 36, interval '10 minutes'),
      (3, 'user', p_user_hash, 8, interval '15 minutes')
    ) as policy(priority, kind, bucket, capacity, span) order by priority
  loop
    insert into magma_login.buckets as b (kind, bucket, since, hits)
    values (v_kind, v_hash, v_now, 1)
    on conflict (kind,bucket) do update set
      since = case when b.since <= v_now - v_span then v_now else b.since end,
      hits = case when b.since <= v_now - v_span then 1 else b.hits+1 end
    where b.hits < v_capacity or b.since <= v_now - v_span
    returning hits into v_hits;
    if not found then return false; end if;
    if v_kind = 'global' and (v_hits = 1 or v_hits % 32 = 0) then
      delete from magma_login.buckets where since < v_now - interval '1 hour';
    end if;
  end loop;
  return true;
end;
$$;
revoke all on function public.claim_username_login(text,text) from public, anon, authenticated;
grant execute on function public.claim_username_login(text,text) to service_role;
notify pgrst, 'reload schema';
