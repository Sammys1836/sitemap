import test from 'node:test'
import assert from 'node:assert/strict'
import {createHmac} from 'node:crypto'
import {storeLogin} from './index.ts'
const uid='01234567-1234-1234-abcd-0123456789ab',email='pilot+one@example.test'
const pilot={uid,email,mode:'new'}
const user={id:uid,email,email_confirmed_at:'2024-01-01',user_metadata:{customer_id:111}}
const found={id:42,email}
const linked={user_id:uid,customer_id:42,linked_email:email,verified_at:'2024-01-01'}
async function run(o={}){
 let permits=0,writes=[],lookups=0,profiles=0,users=0
 const env={ECWID_CLIENT_SECRET:'test-secret',ECWID_READ_TOKEN:'test-token',SUPABASE_ANON_KEY:'test-key',
 SUPABASE_SERVICE_ROLE_KEY:'admin',ECWID_PILOT:JSON.stringify(o.pilot??pilot),...o.env}
 const http=async(url,opt)=>{
  assert.equal(opt.redirect,'error')
  if(url.endsWith('/auth/v1/user'))return Response.json(++users===2&&o.changed?{}:o.user??user)
  if(url.includes('/profiles?'))return Response.json(++profiles===2&&o.expired?[]:[{id:uid}])
  if(url.endsWith('/rpc/preview_signup_pilot')){assert.equal(opt.headers.apikey,'admin');return Response.json(o.allowed?.[permits++]??false)}
  if(url.includes('/ecwid_links')){
   if(opt.headers.apikey!=='admin')throw Error()
   if(opt.method==='POST'){writes.push(JSON.parse(opt.body));return new Response(null,{status:o.conflict?409:201})}
   return Response.json(o.rows??[])
  }
  if(!url.startsWith('https://app.ecwid.com/api/v3/126092259/customers?')||opt.headers.authorization!=='Bearer test-token')throw Error()
  const q=new URL(url).searchParams
  if(q.get('email')!==email||q.get('useExactEmailMatch')!=='true')throw Error()
  lookups++;return Response.json({items:o.items??[],total:o.items?.length??0})
 }
 const req=new Request('https://example.test',{method:'POST',headers:{origin:o.origin??'https://www.magmahookah.com',authorization:o.authorization??'Bearer x.y.z'},body:o.body??'{}'})
 const r=await storeLogin(k=>env[k],http)(req),data=await r.json()
 assert.match(r.headers.get('cache-control'),/no-store/)
 assert.doesNotMatch(JSON.stringify(data),/test-secret|test-token|admin/)
 if(data.status!=='ready')assert.equal(data.payload,undefined)
 return {...data,writes,lookups}
}
test('no authority from client or unverified email',async()=>{
 for(const o of [{origin:'https://other.test'},{user:{...user,email_confirmed_at:null}},{body:'{"id":42}'},{pilot:{}},{pilot:{...pilot,email:'other@example.test'}}]){
  const r=await run(o);assert.equal(r.lookups,0);assert.equal(r.writes.length,0);assert.ok(['denied','native'].includes(r.status))
 }
})
test('signed pilot profile uses verified user and app only',async()=>{
 const r=await run();assert.equal(r.status,'ready')
 const [m,s,t]=r.payload.split(' ')
 assert.deepEqual(JSON.parse(Buffer.from(m,'base64')),{appClientId:'custom-app-126092259-4',userId:uid,profile:{email}})
 assert.equal(s,createHmac('sha256','test-secret').update(m+' '+t).digest('hex'))
 assert.ok(Math.abs(Date.now()/1000-Number(t))<3);assert.deepEqual(r.writes,[])
})
const verified={...pilot,verifiedCustomerId:42,mode:'link'}
test('legacy, duplicate, stale and conflicting identities fail closed',async()=>{
 for(const o of [{items:[found]},{items:[found,found]},{rows:[linked]},{items:[found],pilot:verified,rows:[{...linked,customer_id:111}]},{items:[{...found,id:111}],pilot:verified}]){
  const r=await run(o);assert.equal(r.status,'review');assert.deepEqual(r.writes,[])
 }
})
test('only a separately approved pair can be inserted, no overwrite',async()=>{
 const o={items:[found],pilot:verified}
 const r=await run(o);assert.equal(r.status,'linked');assert.deepEqual(r.writes,[{user_id:uid,customer_id:42,linked_email:email}])
 assert.equal((await run({...o,conflict:true})).status,'review')
 const v=await run({...o,rows:[linked],pilot:{...verified,mode:'verified-sso'}})
 assert.equal(v.customerId,42);assert.deepEqual(v.writes,[])
})
test('changed sessions or missing keys do not sign',async()=>{
 for(const o of [{expired:true},{changed:true},{env:{ECWID_CLIENT_SECRET:''}},{env:{ECWID_READ_TOKEN:''}}])assert.ok(['denied','unavailable'].includes((await run(o)).status))
})
test('temporary pilots must be approved twice and can only start with no matching customer',async()=>{
 const claims={sub:uid,email,role:'authenticated',session_id:uid,exp:Date.now()/1000+60}
 const o={pilot:{},authorization:'Bearer x.'+Buffer.from(JSON.stringify(claims)).toString('base64url')+'.z'}
 assert.equal((await run(o)).status,'native')
 assert.equal((await run({...o,allowed:[true,false]})).status,'denied')
 const ok={...o,allowed:[true,true]}
 const r=await run(ok)
 assert.equal(r.status,'ready');assert.equal(r.customerId,null);assert.deepEqual(r.writes,[])
 for(const extra of [{items:[found]},{items:[found,found]},{rows:[linked]}]){
  const refused=await run({...ok,...extra})
  assert.equal(refused.status,'review');assert.deepEqual(refused.writes,[])
 }
})
