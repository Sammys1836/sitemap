// Run with Node 24: node --test test.mjs. Only the injected local transport is used.
import {orderHistory} from './index.ts'
import test from 'node:test'
import assert from 'node:assert/strict'
const origin='https://www.magmahookah.com'
const id='01234567-1234-1234-abcd-0123456789ab',email='one@example.test'
const stamp='2025-01-01T00:00:00Z'
const link={user_id:id,customer_id:41,linked_email:email,verified_at:stamp}
const order={id:'ABC-1',customerId:41,createTimestamp:1704067200,total:8.75,fulfillmentStatus:'SHIPPED',paymentStatus:'PAID',
  items:[{name:'Sample',quantity:2,options:{personalized:'sensitive'}}],notes:'sensitive'}
const user={email,email_confirmed_at:stamp,id,user_metadata:{customer_id:777}}
async function run(options={}){
 const calls=[]
 const env={SUPABASE_URL:'https://test.supabase.co',SUPABASE_PUBLISHABLE_KEYS:'{"default":"sb_publishable_public"}',SUPABASE_SECRET_KEYS:'{"default":"sb_secret_admin"}',ECWID_READ_TOKEN:'read_key',...options.env}
 let prof=0
 const http=async(url,init)=>{
  const u=new URL(url)
  calls.push({u,init})
  if(u.pathname==='/auth/v1/user')return Response.json(options.user||user,{status:options.auth||200})
  if(u.pathname==='/rest/v1/profiles')return Response.json(++prof===2&&options.revoked ? [] : options.profile||[{id}])
  if(u.pathname==='/rest/v1/ecwid_links')return Response.json(options.links||[link])
  if(u.pathname==='/api/v3/126092259/customers/41')return Response.json(options.customer||{id:41,email})
  if(u.pathname==='/api/v3/126092259/orders')return Response.json(options.page||{total:1,offset:0,items:[order]})
  throw new Error('Unexpected upstream call')
 }
 const handler=orderHistory(k=>env[k],http)
 const method=options.method||'POST'
 const req=new Request('https://test.supabase.co/functions/v1/order-history'+(options.query||''),{
  method,headers:{'Content-Type':'application/json','Origin':options.origin||origin,'Authorization':options.authorization??'Bearer aaa.bbb.ccc'},
  body:method==='POST'?JSON.stringify(options.payload||{}):undefined})
 const res=await handler(req)
 const raw=await res.text()
 assert.doesNotMatch(raw,/sensitive|@|read_key|sb_secret|aaa\.bbb|customerId|user_id|777/)
 assert.ok(res.headers.get('cache-control').includes('no-store'))
 for(const {u,init} of calls){
  assert.equal(init.method,'GET');assert.equal(init.redirect,'error')
  if(u.hostname==='app.ecwid.com')assert.deepEqual(init.headers,{authorization:'Bearer read_key'})
  else {
   assert.equal(u.hostname,'test.supabase.co')
   if(u.pathname.endsWith('ecwid_links'))assert.deepEqual(init.headers,{apikey:'sb_secret_admin'})
   else assert.deepEqual(init.headers,{apikey:'sb_publishable_public',authorization:'Bearer aaa.bbb.ccc'})
  }
 }
 return {calls,body:raw&&JSON.parse(raw),status:res.status,headers:res.headers}
}
test('exact customer & order ownership, filtered fields, nonprivileged session recheck',async()=>{
 const {calls,status,body}=await run()
 assert.equal(status,200);assert.equal(calls.length,6)
 assert.equal(calls[2].u.searchParams.get('user_id'),'eq.'+id)
 assert.equal(calls[4].u.searchParams.get('customerId'),'41')
 assert.equal(calls[5].u.pathname,'/rest/v1/profiles')
 assert.deepEqual(body,{status:'ready',total:1,orders:[{id:'ABC-1',number:'ABC-1',createdAt:'2024-01-01T00:00:00.000Z',
 total:8.75,currency:'USD',paymentStatus:'PAID',fulfillmentStatus:'SHIPPED',items:[{name:'Sample',quantity:2}]}],nextOffset:null})
})
test('orders are paginated and do not accept caller-supplied identifiers',async()=>{
 const {calls,body}=await run({payload:{offset:10},page:{offset:10,total:12,items:[order]}})
 assert.equal(calls[4].u.searchParams.get('offset'),'10')
 assert.equal(body.nextOffset,11)
 for(const payload of [{offset:-1},{offset:1.2},{customerId:12},{user_id:id},{email},{offset:'2'},['x'],{value:'z'.repeat(1000)}]){
  const r=await run({payload});assert.equal(r.calls.length,0);assert.equal(r.status,400)
 }
 assert.equal((await run({query:'?customerId=12'})).status,400)
})
test('CORS preflight, denied clients and absent JWT never use upstream',async()=>{
 const pre=await run({method:'OPTIONS',origin:'https://magmahookah.com'})
 assert.equal(pre.status,204);assert.equal(pre.headers.get('access-control-allow-origin'),'https://magmahookah.com')
 for(const [o,s] of [[{origin:origin+'.invalid'},403],[{method:'GET'},405],[{authorization:''},401]]){
  const r=await run(o);assert.equal(r.status,s);assert.equal(r.calls.length,0)
 }
})
test('unverified, invalid and non-active sessions cannot request privileged data',async()=>{
 for(const o of [{user:{...user,email_confirmed_at:null}},{user:{...user,is_anonymous:true}},{auth:401},{profile:[]},{profile:[{id:'not-this-user'}]}]){
  const r=await run(o);assert.ok(r.calls.length<=2);assert.ok([401,403].includes(r.status))
 }
 assert.equal((await run({revoked:true})).status,403)
})
test('missing configuration and stale bindings are indistinguishable',async()=>{
 for(const o of [{env:{ECWID_READ_TOKEN:''}},{links:[]},{links:[link,link]},{links:[{...link,user_id:'wrong'}]},
  {links:[{...link,linked_email:'wrong@example.test'}]},{links:[{...link,verified_at:null}]},
  {links:[{...link,customer_id:'41'}]},{customer:{id:42,email}},{customer:{id:41,email:'wrong@example.test'}}]){
   const r=await run(o);assert.equal(r.status,200);assert.ok(r.calls.length<=4)
   assert.deepEqual(r.body,{status:'pending',orders:[],nextOffset:null})
 }
})
test('fail closed when any one order is foreign or ambiguous',async()=>{
 for(const value of [null,undefined,42,'41']){
  const r=await run({page:{offset:0,total:2,items:[order,{...order,customerId:value}]}})
  assert.equal(r.status,503);assert.deepEqual(r.body,{error:'unavailable'})
 }
})
test('only valid product ids and this store’s images are returned',async()=>{
 const imageUrl='https://d2j6dbq0eux0bg.cloudfront.net/images/126092259/products/123/456.jpg';
 const items=[{name:'First',quantity:1,productId:123,imageUrl},{name:'Second',quantity:2,productId:-1,imageUrl:'https://example.com/a.jpg'}]
 const {body}=await run({page:{total:1,offset:0,items:[{...order,items}]}})
 assert.deepEqual(body.orders[0].items,[items[0],{name:'Second',quantity:2}])
})
