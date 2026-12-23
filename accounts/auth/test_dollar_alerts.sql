-- Read-only synthetic USD 1.00 cases. No orders, credentials, or customer data.
with attempts as (select id,now()-interval '1 hour' started,100 cents,'USD' currency from generate_series(1,10) id),
events as (select attempt,ref,kind,cents,'USD' currency,now()-interval '6 minutes' seen,case when kind in ('capture','decline','cancel') then 'gateway' when kind in ('paid','order') then 'store' else 'delivery' end source from (values
(1,'a','capture',100),(1,'b','paid',100),(1,'b','receipt',null),(1,'b','staff',null),
(2,'c','decline',null),(3,'d','cancel',null),(4,'e','capture',100),(5,'f','paid',100),
(6,'g','capture',100),(6,'h','capture',101),(6,'i','paid',100),(6,'j','order',100),
(7,'k','cancel',null),(7,'l','capture',100),(8,'m','capture',100),(8,'n','paid',100),
(9,'o','paid',100),(9,'p','capture',100),(9,'o','receipt',null),(9,'o','staff',null),(11,'p','capture',100)
) data(attempt,ref,kind,cents)), checks as (with stats as (
 select coalesce(a.id,e.attempt) id,a.started,
 count(distinct ref) filter(where kind='capture') captures,
 count(distinct ref) filter(where kind in ('order','paid')) orders,
 count(*) filter(where kind='paid') paid,
 count(*) filter(where kind in ('decline','cancel')) stopped,
 bool_or(kind in ('order','paid','capture') and
    (e.cents<>a.cents or e.currency<>a.currency)) mismatch,
 count(distinct kind) filter(where kind in ('staff','receipt') and exists (
   select from events x where x.attempt=e.attempt and x.kind='paid' and x.ref=e.ref)) delivered,
 max(seen) filter(where kind='capture') captured_at
 from attempts a full join events e on a.id=e.attempt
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
select attempt,'reused_reference' from events e
 where source in ('gateway','store') and exists(
 select from events x where x.source=e.source and x.ref=e.ref and x.attempt<>e.attempt)) select array_agg(distinct issue) detected,count(*) filter(where id in (1,2,3)) unexpected from checks;
