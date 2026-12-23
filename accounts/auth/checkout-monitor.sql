-- Private development store only. No frontend or public RPC access.
-- Call from a trusted adapter after server verification of SSO and order totals.
create table checkout_staging.bindings (
 store_id bigint not null check(store_id>0 and store_id<>126092259),
 app text not null, member uuid not null, customer bigint not null check(customer>0),
 primary key(store_id,member), unique(store_id,customer)
);
create table checkout_staging.attempts (
 id uuid primary key default gen_random_uuid(), store_id bigint not null,
 member uuid not null, cents bigint not null check(cents>0),
 currency text not null check(currency ~ '^[A-Z]{3}$'),
 started timestamptz not null default now(),
 foreign key(store_id,member) references checkout_staging.bindings(store_id,member)
);
-- Append only. The adapter must correlate independent provider records, including
-- orphan captures. Unknown attempt IDs never create checkout permissions.
create table checkout_staging.events (
 source text not null, event_id text not null check(length(event_id) between 1 and 128),
 attempt uuid not null, ref text not null check(length(ref) between 1 and 128),
 kind text not null, cents bigint, currency text, seen timestamptz not null default now(),
 primary key(source,event_id),
 check ((source='gateway' and kind in ('capture','decline','cancel')) or
        (source='store' and kind in ('order','paid')) or
        (source='delivery' and kind in ('staff','receipt'))),
 check(kind not in ('capture','order','paid') or
    (cents is not null and cents>=0 and currency is not null and currency ~ '^[A-Z]{3}$'))
);
create index monitor_attempt on checkout_staging.events(attempt);
create index monitor_reference on checkout_staging.events(source,ref);
alter table checkout_staging.bindings enable row level security;
alter table checkout_staging.attempts enable row level security;
alter table checkout_staging.events enable row level security;

-- p_subject and p_customer must be obtained from independently verified store
-- SSO, never from the browser or a customer's email search result.
create function checkout_staging.start_attempt(p_store bigint,p_app text,p_subject uuid,
 p_customer bigint,p_ticket uuid,p_cart text,p_receipt text,p_cents bigint,p_currency text)
 returns uuid language plpgsql security invoker set search_path='' as $$
declare result uuid;
begin
 if not exists(select from checkout_staging.bindings where store_id=p_store and app=p_app
   and member=p_subject and customer=p_customer) then return null; end if;
 if checkout_staging.consume_test_authorization(p_store,p_app,p_subject,p_ticket,p_cart,p_receipt)
    is not true then return null; end if;
 insert into checkout_staging.attempts(store_id,member,cents,currency)
 values(p_store,p_subject,p_cents,p_currency) returning id into result;
 return result;
end $$;
revoke all on function checkout_staging.start_attempt from public,anon,authenticated,service_role;

create view checkout_staging.alerts with (security_invoker=true) as
with stats as (
 select coalesce(a.id,e.attempt) id,a.started,
 count(distinct ref) filter(where kind='capture') captures,
 count(distinct ref) filter(where kind in ('order','paid')) orders,
 count(*) filter(where kind='paid') paid,
 count(*) filter(where kind in ('decline','cancel')) stopped,
 bool_or(kind in ('order','paid','capture') and
    (e.cents<>a.cents or e.currency<>a.currency)) mismatch,
 count(distinct kind) filter(where kind in ('staff','receipt') and exists (
   select from checkout_staging.events x where x.attempt=e.attempt and x.kind='paid' and x.ref=e.ref)) delivered,
 max(seen) filter(where kind='capture') captured_at
 from checkout_staging.attempts a full join checkout_staging.events e on a.id=e.attempt
 group by a.id,e.attempt,a.started
)
select id,issue from stats cross join lateral (values
 ('unknown_attempt',started is null),
 ('duplicate_capture',captures>1), ('duplicate_order',orders>1),
 ('amount_mismatch',mismatch), ('capture_after_stop',stopped>0 and captures>0),
 ('missing_paid_order',captures>0 and paid=0 and captured_at<now()-interval '5 minutes'),
 ('missing_capture',paid>0 and captures=0 and started<now()-interval '5 minutes'),
 ('missing_notification',paid>0 and delivered<2 and started<now()-interval '10 minutes'),
 ('stalled',captures=0 and stopped=0 and paid=0 and started<now()-interval '30 minutes')
) as checks(issue,raised) where raised
union
select attempt,'reused_reference' from checkout_staging.events e
 where source in ('gateway','store') and exists(
 select from checkout_staging.events x where x.source=e.source and x.ref=e.ref and x.attempt<>e.attempt);
revoke all on checkout_staging.bindings,checkout_staging.attempts,checkout_staging.events,
 checkout_staging.alerts from public,anon,authenticated,service_role;
