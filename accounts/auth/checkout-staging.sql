-- Magma Customer Accounts only. This namespace cannot issue or pay for orders.
-- Run after address-confirmation.sql. The public API only starts and rechecks
-- preview sessions. The separate store adapter has NO grants or store configured.
set local lock_timeout = '3s';
create schema checkout_staging;
revoke all on schema checkout_staging from public, anon, authenticated, service_role;
grant usage on schema checkout_staging to authenticated;

-- At most one active checkout per login session. No email, delivery fields,
-- provider credentials or cart contents are copied into the ticket table.
create table checkout_staging.tickets (
  session_id uuid primary key,
  ticket uuid not null unique,
  user_id uuid not null,
  address_id uuid not null,
  revision integer not null check (revision >= 0),
  cart bytea not null,
  receipt bytea not null,
  contact bytea not null,
  expires_at timestamptz not null
);
create index preview_checkout_expiry on checkout_staging.tickets(expires_at);
alter table checkout_staging.tickets enable row level security;
revoke all on checkout_staging.tickets from public, anon, authenticated, service_role;

-- The dedicated test store must be provisioned and its app verified separately.
-- Never reuse production customer IDs or grant the browser writes to this table.
create table checkout_staging.test_app (
  singleton boolean primary key default true check (singleton),
  store_id bigint not null check (store_id>0 and store_id<>126092259),
  client_id text not null check (client_id ~ ('^custom-app-'||store_id::text||'-[1-9][0-9]*$'))
);
alter table checkout_staging.test_app enable row level security;
revoke all on checkout_staging.test_app from public, anon, authenticated, service_role;

-- Internal lookup only. Recompute on every check so that profile, address,
-- no-unit confirmation and session changes take effect before the next stage.
create function checkout_staging.contact_for(
  p_owner uuid, p_session uuid, p_address uuid, p_revision int, p_salt uuid
) returns bytea language sql stable security invoker set search_path = '' as $$
 select pg_catalog.sha256(pg_catalog.convert_to(pg_catalog.jsonb_build_array(
    p_salt, lower(btrim(u.email)),a.recipient,a.line1,a.line2,a.city,a.state,
    a.zip,a.country,coalesce(nullif(btrim(a.phone),''),btrim(p.phone)))::text,'UTF8'))
 from auth.users u
 join auth.sessions s on s.user_id=u.id and s.id=p_session
 join public.profiles p on p.id=u.id
 join public.addresses a on a.user_id=u.id and a.id=p_address
 where u.id=p_owner and a.address_revision=p_revision
  and u.deleted_at is null and not coalesce(u.is_anonymous,false)
  and u.email_confirmed_at<=now() and nullif(btrim(u.email),'') is not null
  and (u.banned_until is null or u.banned_until<=now())
  and (s.not_after is null or s.not_after>now())
  and btrim(p.username)<>'' and btrim(p.first_name)<>'' and btrim(p.last_name)<>''
  and btrim(p.display_name)<>'' and coalesce(nullif(btrim(a.phone),''),btrim(p.phone))<>''
  and btrim(a.recipient)<>'' and btrim(a.line1)<>'' and btrim(a.city)<>''
  and btrim(a.state)<>'' and btrim(a.zip)<>'' and btrim(a.country)<>''
  and (a.country not in ('US','CA') or upper(btrim(a.state)) ~ '^[A-Z]{2}$')
  and (btrim(a.line2)<>'' or a.no_unit_confirmed_at<=now())
$$;
revoke all on function checkout_staging.contact_for from public, anon, authenticated, service_role;

-- Only authenticated Magma sessions are eligible. Never accept an ID or email
-- from the storefront as the authenticated identity.
create function checkout_staging.member_id()
 returns uuid language sql stable security invoker set search_path = '' as $$
 select u.id from auth.users u
 where u.id=account_private.verified_uid()
   and auth.jwt()->>'role'='authenticated'
   and lower(btrim(auth.jwt()->>'email'))=lower(btrim(u.email))
   and (auth.jwt()->>'exp')::bigint>extract(epoch from now())
$$;
revoke all on function checkout_staging.member_id from public, anon, authenticated, service_role;

create function checkout_staging.begin_review(p_address uuid,p_revision int,p_cart text,p_receipt text)
 returns uuid language plpgsql security definer set search_path = '' as $$
declare
 me uuid:=checkout_staging.member_id();
 sid uuid:=nullif(auth.jwt()->>'session_id','')::uuid;
 value uuid:=gen_random_uuid();
 stamp bytea;
begin
 if me is null or sid is null or p_cart is null or p_receipt is null or
    p_cart !~ '^[0-9a-f]{64}$' or p_receipt !~ '^[0-9a-f]{64}$' or p_cart=p_receipt
    then return null; end if;
 stamp:=checkout_staging.contact_for(me,sid,p_address,p_revision,value);
 if stamp is null then return null; end if;
 delete from checkout_staging.tickets where expires_at<=now();
 insert into checkout_staging.tickets(session_id,ticket,user_id,address_id,revision,cart,receipt,contact,expires_at)
 values (sid,value,me,p_address,p_revision,decode(p_cart,'hex'),decode(p_receipt,'hex'),stamp,now()+interval '30 minutes')
 on conflict (session_id) do update set ticket=excluded.ticket,user_id=excluded.user_id,
   address_id=excluded.address_id,revision=excluded.revision,cart=excluded.cart,
   receipt=excluded.receipt,contact=excluded.contact,expires_at=excluded.expires_at;
 return value;
end $$;
revoke all on function checkout_staging.begin_review from public, anon, authenticated, service_role;
grant execute on function checkout_staging.begin_review to authenticated;

create function checkout_staging.check_review(p_ticket uuid,p_cart text,p_receipt text)
 returns boolean language sql stable security definer set search_path = '' as $$
 select exists (
   select from checkout_staging.tickets t
   where t.user_id=checkout_staging.member_id()
    and t.session_id=nullif(auth.jwt()->>'session_id','')::uuid
    and t.ticket=p_ticket and t.expires_at>now()
    and encode(t.cart,'hex')=p_cart and encode(t.receipt,'hex')=p_receipt
    and t.contact=checkout_staging.contact_for(t.user_id,t.session_id,t.address_id,t.revision,t.ticket)
 )
$$;
revoke all on function checkout_staging.check_review from public, anon, authenticated, service_role;
grant execute on function checkout_staging.check_review to authenticated;

create function public.preview_checkout_start(p_address uuid,p_revision int,p_cart text,p_receipt text)
 returns uuid language sql volatile security invoker set search_path = '' as $$
 select checkout_staging.begin_review(p_address,p_revision,p_cart,p_receipt)
$$;
create function public.preview_checkout_check(p_ticket uuid,p_cart text,p_receipt text)
 returns boolean language sql stable security invoker set search_path = '' as $$
 select checkout_staging.check_review(p_ticket,p_cart,p_receipt)
$$;
revoke all on function public.preview_checkout_start,public.preview_checkout_check from public, anon, authenticated, service_role;
grant execute on function public.preview_checkout_start,public.preview_checkout_check to authenticated;

-- NOT an Ecwid callback. A future, trusted development store adapter must verify
-- the originating store, current SSO session and cart independently. Never pass
-- untrusted browser claims to this function. Leave it unexposed and ungranted.
-- Returning true consumes only one test authorization and does not create an order.
create function checkout_staging.consume_test_authorization(
 p_store bigint,p_app text,p_sso_subject uuid,p_ticket uuid,p_cart text,p_receipt text
) returns boolean language plpgsql security invoker set search_path = '' as $$
begin
 delete from checkout_staging.tickets t
 using checkout_staging.test_app app
 where app.store_id=p_store and app.client_id=p_app and p_store<>126092259
  and t.user_id=p_sso_subject and t.ticket=p_ticket and t.expires_at>clock_timestamp()
  and encode(t.cart,'hex')=p_cart and encode(t.receipt,'hex')=p_receipt
  and t.contact=checkout_staging.contact_for(t.user_id,t.session_id,t.address_id,t.revision,t.ticket);
 return found;
end $$;
revoke all on function checkout_staging.consume_test_authorization from public, anon, authenticated, service_role;
notify pgrst,'reload schema';
