import {previewLink} from './index.ts'
import test from 'node:test'
import assert from 'node:assert/strict'
const id='6f874f78-7490-491c-b69c-d4de9101faf4',email='sam+test@example.invalid'
const user={id,email,email_confirmed_at:'2020-01-01T00:00:00Z'}
const claims={sub:id,email,role:'authenticated',session_id:crypto.randomUUID(),exp:Date.now()/1000+600}
const found={id:52,email}
async function run(o={}){
 const records=[],reads=[],invalid=[]
 const auth='Bearer aa.'+Buffer.from(JSON.stringify({...claims,...o.claims})).toString('base64url')+'.bb'
 const http=async(url,init)=>{
  if(init.redirect!=='error')invalid.push(url)
  if(url.endsWith('/auth/v1/user')&&init.headers.authorization===auth)return Response.json({...user,...o.user})
  if(url.endsWith('/rpc/preview_record_match')&&init.headers.apikey==='admin'){
   const body=JSON.parse(init.body)
   records.push(body)
   return Response.json(records.length===1?o.start||'lookup':o.finish||body.p_phase)
  }
  const path='https://app.ecwid.com/api/v3/126092259/customers'
  if(!url.startsWith(path)||init.method!=='GET'||init.headers.authorization!=='Bearer read')invalid.push(url)
  reads.push(url)
  if(o.outage)return new Response(null,{status:503})
  if(url.startsWith(path+'?')){
   const q=new URL(url).searchParams
   if(q.get('email')!==email||q.get('useExactEmailMatch')!=='true')invalid.push('search')
   return Response.json(o.result||{total:1,items:[found]})
  }
  if(!url.startsWith(path+'/52?'))invalid.push('detail')
  return Response.json(o.detail||found)
 }
 const env={SUPABASE_ANON_KEY:'key',SUPABASE_SERVICE_ROLE_KEY:'admin',ECWID_READ_TOKEN:'read'}
 const res=await previewLink(k=>env[k],http)(new Request('https://example.invalid/preview-link',{
  method:'POST',headers:{authorization:auth,origin:o.origin||'https://www.magmahookah.com'},body:JSON.stringify(o.body||{})}))
 assert.deepEqual(invalid,[])
 const text=await res.text()
 assert.doesNotMatch(text,/example.invalid|customer_id|52|matched|verified|review|pending/)
 return {records,reads,status:res.status,phases:records.map(x=>x.p_phase)}
}
test('email and Google have one server-verified lookup and private association',async()=>{
 for(const provider of ['google','email']){
  const r=await run({user:{app_metadata:{provider},user_metadata:{customer_id:33}}})
  assert.equal(r.status,200);assert.deepEqual(r.phases,['start','matched'])
  assert.equal(r.reads.length,2)
  assert.deepEqual(r.records[1],{p_member:id,p_email:email,p_session:claims.session_id,p_phase:'matched',p_customer:52})
 }
})
test('no creation or assignment on missing, duplicate or changed customer',async()=>{
 assert.deepEqual((await run({result:{total:0,items:[]}})).phases,['start','pending'])
 for(const o of [{result:{total:2,items:[found,found]}},{detail:{id:9,email}},{detail:{id:52,email:'other@example.invalid'}}]){
  const r=await run(o);assert.deepEqual(r.phases,['start','review']);assert.equal(r.records[1].p_customer,null)
 }
})
test('stale sessions, bad origins and client-specified identities fail closed',async()=>{
 for(const o of [{user:{email_confirmed_at:null}},{claims:{email:'another'}},{claims:{exp:0}},{body:{id:42}},{origin:'https://other.invalid'},{start:'denied'}]){
  const r=await run(o);assert(r.status>=400);assert.deepEqual(r.reads,[])
 }
 assert.equal((await run({finish:'denied'})).status,403)
})
test('preserve verified links, skip recent calls and retry after outages',async()=>{
 for(const start of ['verified','review','matched','pending'])assert.deepEqual((await run({start})).reads,[])
 const r=await run({outage:true});assert.equal(r.status,503);assert.deepEqual(r.phases,['start'])
})
