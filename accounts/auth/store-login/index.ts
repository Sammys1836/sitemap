// Private pilot. The browser cannot supply an email, customer ID or linking decision.
const origin='https://www.magmahookah.com';
const store='https://app.ecwid.com/api/v3/126092259';
const appClientId='custom-app-126092259-4';
const base='https://idvyepvlxvipngpxkpox.supabase.co';
type Env=(key:string)=>string|undefined;
function key(env:Env,kind:'PUBLISHABLE'|'SECRET'){
 const value=JSON.parse(env('SUPABASE_'+kind+'_KEYS')||'{}').default||
   env(kind==='SECRET'?'SUPABASE_SERVICE_ROLE_KEY':'SUPABASE_ANON_KEY');
 if(!value)throw Error();
 return value;
}
function normalize(value:unknown){
 return typeof value==='string'?value.trim().toLowerCase():'';
}
async function sign(userId:string,email:string,secret:string){
 const enc=new TextEncoder();
 const bytes=enc.encode(JSON.stringify({appClientId,userId,profile:{email}}));
 const message=btoa(String.fromCharCode(...bytes)), timestamp=Math.floor(Date.now()/1000);
 const key=await crypto.subtle.importKey('raw',enc.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']);
 const sig=await crypto.subtle.sign('HMAC',key,enc.encode(message+' '+timestamp));
 const hex=Array.from(new Uint8Array(sig),b=>b.toString(16).padStart(2,'0')).join('');
 return message+' '+hex+' '+timestamp;
}
export function storeLogin(env:Env,http=fetch){
 return async(req:Request)=>{
  const headers=new Headers({'Content-Type':'application/json','Cache-Control':'private, no-store','Vary':'Origin'});
  const reply=(status:string,code=200,extra={})=>new Response(JSON.stringify({status,...extra}),{headers,status:code});
  if(req.headers.get('origin')!==origin)return reply('denied',403);
  headers.set('Access-Control-Allow-Origin',origin);
  headers.set('Access-Control-Allow-Headers','authorization, apikey, content-type, x-client-info');
  headers.set('Access-Control-Allow-Methods','POST, OPTIONS');
  if(req.method==='OPTIONS')return new Response(null,{status:204,headers});
  if(req.method!=='POST'||new URL(req.url).search)return reply('denied',400);
  const authorization=req.headers.get('authorization')||'';
  if(!/^Bearer [\w-]+\.[\w-]+\.[\w-]+$/i.test(authorization)||authorization.length>16384)return reply('denied',401);
  try{
   if(req.body){
    const reader=req.body.getReader();let raw='';
    for(;;){const {value,done}=await reader.read();if(done)break;
     if(value.length+raw.length>16){await reader.cancel();return reply('denied',400);}
     raw+=new TextDecoder().decode(value);
    }
    if(raw.trim()!=='{}')return reply('denied',400);
   }
   const signal=AbortSignal.timeout(9000);
   async function get(url:string,h:Record<string,string>){
    const r=await http(url,{headers:h,signal,redirect:'error'});
    if(!r.ok)throw Error();
    return r.json();
   }
   const userHeaders={authorization,apikey:key(env,'PUBLISHABLE')};
   const user=await get(base+'/auth/v1/user',userHeaders).catch(()=>null);
   const uid=user?.id,email=normalize(user?.email);
   if(!user||user.is_anonymous||!/^([0-9a-f]{8}-)([0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(uid)||
     !user.email_confirmed_at||!(Date.parse(user.email_confirmed_at)<=Date.now())||
     !/^[^@\s]+@[^@\s]+$/.test(email)||email.length>254)return reply('denied',401);
   const active=async()=>{
    const profile=await get(base+'/rest/v1/profiles?select=id&id=eq.'+uid+'&limit=1',userHeaders);
    return Array.isArray(profile)&&profile.length===1&&profile[0]?.id===uid;
   };
   if(!await active())return reply('denied',403);
   // Server-only permit pins both identity and email. Absent configuration is inert.
   let pilot=JSON.parse(env('ECWID_PILOT')||'{}');
   const admin:Record<string,string>={apikey:key(env,'SECRET')};
   if(!admin.apikey.startsWith('sb_secret_'))admin.authorization='Bearer '+admin.apikey;
   // Auth verified this bearer above. The server pins each newly verified
   // test registration to its user ID. Never grant a legacy link this way.
   async function permitted(){
    const segment=authorization.split('.')[1].replace(/-/g,'+').replace(/_/g,'/');
    let claims;
    try{claims=JSON.parse(atob(segment.padEnd(Math.ceil(segment.length/4)*4,'=')));}catch{return false;}
    if(claims?.sub!==uid||claims.role!=='authenticated'||!claims.session_id||
      normalize(claims.email)!==email||!Number.isFinite(claims.exp)||claims.exp*1000<=Date.now())return false;
    const r=await http(base+'/rest/v1/rpc/preview_signup_pilot',{method:'POST',signal,redirect:'error',
     headers:{...admin,'Content-Type':'application/json'},
     body:JSON.stringify({p_member:uid,p_email:email,p_session:claims.session_id})});
    return r.ok&&await r.json()===true;
   }
   const temporary=pilot.uid!==uid||normalize(pilot.email)!==email;
   if(temporary){
    if(!await permitted())return reply('native');
    pilot={uid,email,mode:'new'};
   }
   if(!['link','verified-sso','new'].includes(pilot.mode))return reply('native');
   const token=env('ECWID_READ_TOKEN')?.trim();
   if(!token)return reply('unavailable',503);
   const table=base+'/rest/v1/ecwid_links';
   const rows=await get(table+'?select=user_id,customer_id,linked_email,verified_at&user_id=eq.'+uid+'&limit=2',admin);
   if(!Array.isArray(rows)||rows.length>1)return reply('review');
   const query=new URLSearchParams({email,useExactEmailMatch:'true',limit:'2',responseFields:'total,items(id,email)'});
   const match=await get(store+'/customers?'+query,{authorization:'Bearer '+token});
   if(!Array.isArray(match?.items)||match.total!==match.items.length||match.total>1)return reply('review');
   const found=match.items[0],existing=rows[0];
   if(match.total===1){
    // A manually verified store ID is required, even after a new SSO registration.
    if(pilot.mode==='new'||!Number.isSafeInteger(found?.id)||found.id<=0||normalize(found.email)!==email||
       pilot.verifiedCustomerId!==found.id)return reply('review');
    if(rows.length){
     if(existing?.user_id!==uid||existing.customer_id!==found.id||normalize(existing.linked_email)!==email||
        !(Date.parse(existing.verified_at)<=Date.now()))return reply('review');
    }else{
     if(!await active())return reply('denied',403);
     const insert=await http(table,{method:'POST',headers:{...admin,'Content-Type':'application/json',Prefer:'return=minimal'},
      body:JSON.stringify({user_id:uid,customer_id:found.id,linked_email:email}),redirect:'error',signal});
     if(!insert.ok)return reply('review');
    }
    if(pilot.mode!=='verified-sso')return reply('linked');
   }else if(match.total!==0||rows.length||pilot.mode!=='new'||pilot.verifiedCustomerId!==undefined)return reply('review');
   const secret=env('ECWID_CLIENT_SECRET')?.trim();
   if(!secret)return reply('unavailable',503);
   const fresh=await get(base+'/auth/v1/user',userHeaders);
   if(fresh?.id!==uid||normalize(fresh.email)!==email||!fresh.email_confirmed_at||!await active())return reply('denied',403);
   if(temporary&&!await permitted())return reply('denied',403);
   return reply('ready',200,{payload:await sign(uid,email,secret),customerId:found?.id??null});
  }catch{return reply('unavailable',503);}
 };
}
if(typeof Deno!=='undefined')Deno.serve(storeLogin(name=>Deno.env.get(name)));
