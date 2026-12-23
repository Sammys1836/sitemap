// Read-only Ecwid matching for the private preview. The browser cannot supply an email, customer ID or linking decision.
const origin='https://www.magmahookah.com';
const store='https://app.ecwid.com/api/v3/126092259';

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
export function previewLink(env:Env,http=fetch){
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
    const r=await http(url,{method:'GET',headers:h,signal,redirect:'error'});
    if(!r.ok)throw Error();
    return r.json();
   }
   const userHeaders={authorization,apikey:key(env,'PUBLISHABLE')};
   const user=await get(base+'/auth/v1/user',userHeaders).catch(()=>null);
   const uid=user?.id,email=normalize(user?.email);
   if(!user||user.is_anonymous||!/^([0-9a-f]{8}-)([0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(uid)||
     !user.email_confirmed_at||!(Date.parse(user.email_confirmed_at)<=Date.now())||
     !/^[^@\s]+@[^@\s]+$/.test(email)||email.length>254)return reply('denied',401);
   // Auth verified the bearer above. The database independently checks that
   // this session belongs to the confirmed member and remains active.
   const segment=authorization.split('.')[1].replace(/-/g,'+').replace(/_/g,'/');
   const claims=JSON.parse(atob(segment.padEnd(Math.ceil(segment.length/4)*4,'=')));
   if(claims.sub!==uid||!claims.session_id||claims.role!=='authenticated'||normalize(claims.email)!==email||
      !Number.isFinite(claims.exp)||claims.exp*1000<=Date.now())return reply('denied',401);
   const admin:Record<string,string>={apikey:key(env,'SECRET'),'Content-Type':'application/json'};
   if(!admin.apikey.startsWith('sb_secret_'))admin.authorization='Bearer '+admin.apikey;
   async function record(p_phase:string,p_customer:number|null=null){
    const r=await http(base+'/rest/v1/rpc/preview_record_match',{headers:admin,method:'POST',signal,redirect:'error',
     body:JSON.stringify({p_member:uid,p_email:email,p_session:claims.session_id,p_phase,p_customer})});
    if(!r.ok)throw Error();
    const state=await r.json();
    if(!['lookup','review','matched','pending','verified','denied'].includes(state))throw Error();
    return state;
   }
   const done=(state:string)=>state==='denied'?reply('denied',403):reply('accepted');
   const decision=await record('start');
   if(decision!=='lookup')return done(decision);
   const token=env('ECWID_READ_TOKEN')?.trim();
   if(!token)return reply('unavailable',503);
   const auth={authorization:'Bearer '+token};
   const query=new URLSearchParams({email,useExactEmailMatch:'true',limit:'2',responseFields:'total,items(id,email)'});
   const match=await get(store+'/customers?'+query,auth);
   if(!Number.isSafeInteger(match?.total)||!Array.isArray(match.items)||match.total<0||
      match.items.length!==Math.min(2,match.total))throw Error();
   if(!match.total)return done(await record('pending'));
   const found=match.items[0];
   if(match.total!==1||!Number.isSafeInteger(found?.id)||found.id<=0||normalize(found.email)!==email)
    return done(await record('review'));
   const detail=await get(store+'/customers/'+found.id+'?responseFields=id,email',auth);
   if(detail?.id!==found.id||normalize(detail.email)!==email)return done(await record('review'));
   return done(await record('matched',found.id));
  }catch{return reply('unavailable',503);}
 };
}
if(typeof Deno!=='undefined')Deno.serve(previewLink(name=>Deno.env.get(name)));
