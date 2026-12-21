// Magma Customer Accounts. The caller supplies pagination, never an identity.
// Reads use Supabase Auth, then user RLS, then a separately verified store link.
const allowed = new Set(['https://www.magmahookah.com','https://magmahookah.com']);
const store = 'https://app.ecwid.com/api/v3/126092259';
const limit = 10;
const normalized = (val: unknown) => typeof val === 'string' ? val.trim().toLowerCase() : '';
const dated = (val: unknown) => typeof val === 'string' && Date.parse(val) <= Date.now();
const uuid = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
type Env = (name: string) => string | undefined;
type Row = Record<string, unknown>;

function requireKey(env: Env, key: 'PUBLISHABLE'|'SECRET') {
  const group = env('SUPABASE_' + key + '_KEYS');
  const value = (group && JSON.parse(group)?.default) ||
    env(key === 'PUBLISHABLE' ? 'SUPABASE_ANON_KEY' : 'SUPABASE_SERVICE_ROLE_KEY');
  if (typeof value !== 'string' || !value) throw new Error('Configuration missing');
  return value;
}

async function offsetFrom(req: Request) {
  if (new URL(req.url).search || !/^application\/json(?:\s*;|$)/i.test(req.headers.get('content-type') || '')) return null;
  if (Number(req.headers.get('content-length')) > 512 || !req.body) return null;
  const reader=req.body.getReader(), decoder=new TextDecoder();
  let size=0, data='';
  try {
    while (true) {
      const {done,value}=await reader.read();
      if (done) break;
      size+=value.byteLength;
      if (size>512) {await reader.cancel();return null;}
      data+=decoder.decode(value,{stream:true});
    }
    const value=JSON.parse(data+decoder.decode());
    if (!value || typeof value!=='object' || Array.isArray(value) ||
        Object.keys(value).some(k=>k!=='offset')) return null;
    const n = 'offset' in value ? value.offset : 0;
    return Number.isSafeInteger(n) && n>=0 && n<=1000000 ? n : null;
  } catch {return null;}
  finally {reader.releaseLock();}
}

// Fail closed on an unexpected owner in any row, including a missing customerId.
// Never return upstream records, emails, addresses, private notes or credentials.
function order(row: Row, customerId: number) {
  if (row?.customerId !== customerId || typeof row.id!=='string' || !row.id ||
      typeof row.createTimestamp!=='number' || !Number.isSafeInteger(row.createTimestamp) ||
      typeof row.total!=='number' || !Number.isFinite(row.total) ||
      typeof row.paymentStatus!=='string' || typeof row.fulfillmentStatus!=='string' ||
      !Array.isArray(row.items)) throw new Error('Invalid order');
  return {
    id:row.id, number:row.id, createdAt:new Date(row.createTimestamp*1000).toISOString(),
    total:row.total,currency:'USD',
    fulfillmentStatus:row.fulfillmentStatus,paymentStatus:row.paymentStatus,
    items:row.items.map(item=>{
      if (typeof item?.name!=='string'|| !Number.isSafeInteger(item.quantity) ||
          item.quantity<1) throw new Error('Invalid item');
      const productId=item.productId, image=item.imageUrl;
      const imageUrl=typeof image==='string' && image.length<=512 &&
        /^https:\/\/d2j6dbq0eux0bg\.cloudfront\.net\/images\/126092259\/[a-zA-Z0-9_./-]+$/.test(image) && !image.includes('..')?image:null;
      return {name:item.name,quantity:item.quantity,
       ...(typeof productId==='number' && Number.isSafeInteger(productId) && productId>0?{productId}:{}),
       ...(imageUrl?{imageUrl}:{})};
    })
  };
}

export function orderHistory(env: Env,http: typeof fetch = fetch) {
  return async (req: Request): Promise<Response> => {
    const origin=req.headers.get('origin')||'';
    const headers=new Headers({
      'Cache-Control':'private, no-store, max-age=0','Vary':'Origin',
      'X-Content-Type-Options':'nosniff','Content-Type':'application/json',
    });
    const reply=(body:unknown,status=200)=>new Response(JSON.stringify(body),{headers,status});
    const reject=(status:number)=>reply({error:status===503?'unavailable':'request_denied'},status);
    const pending=()=>reply({status:'pending',orders:[],nextOffset:null});
    if (!allowed.has(origin)) return reject(403);
    headers.set('Access-Control-Allow-Origin',origin);
    headers.set('Access-Control-Allow-Headers','authorization, apikey, content-type, x-client-info');
    headers.set('Access-Control-Allow-Methods','POST, OPTIONS');
    if (req.method==='OPTIONS') return new Response(null,{headers,status:204});
    if (req.method!=='POST') return reject(405);
    const authorization=req.headers.get('authorization')||'';
    if (authorization.length>16384 || !/^Bearer [\w-]+\.[\w-]+\.[\w-]+$/i.test(authorization)) return reject(401);
    const offset=await offsetFrom(req);
    if (offset===null) return reject(400);
    try {
      const base=new URL(env('SUPABASE_URL')||'');
      if (base.protocol!=='https:' || !/^[a-z0-9]+\.supabase\.co$/.test(base.hostname)) return reject(503);
      const asUser={apikey:requireKey(env,'PUBLISHABLE'), authorization};
      const signal=AbortSignal.timeout(12000);
      const get=(url:string,headers:Record<string,string>)=>http(url,{headers,method:'GET',redirect:'error',signal});
      // Server-side Auth.getUser equivalent. Never trust decoded JWT data or user_metadata.
      const identity=await get(base.origin+'/auth/v1/user',asUser);
      if(!identity.ok) return reject([400,401,403,404].includes(identity.status)?401:503);
      const user=await identity.json();
      const email=normalized(user?.email);
      if(!user || typeof user.id!=='string' || !uuid.test(user.id) || user.is_anonymous ||
        !email.includes('@') || !dated(user.email_confirmed_at)) return reject(401);
      // Owner-only profiles RLS also checks auth.sessions to honor forced sign-out.
      const active=async()=>{
        const r=await get(base.origin+'/rest/v1/profiles?select=id&id=eq.'+user.id+'&limit=1',asUser);
        if(!r.ok){if([401,403].includes(r.status))return false;throw new Error('Profile unavailable');}
        const profiles=await r.json();
        return Array.isArray(profiles)&&profiles.length===1&&profiles[0]?.id===user.id;
      };
      if(!await active())return reject(403);
      const token=env('ECWID_READ_TOKEN')?.trim();
      if(!token)return pending();

      // The key is used for this fixed table read only and never for the owner check.
      const secret=requireKey(env,'SECRET');
      const admin:Record<string,string>={apikey:secret};
      if (!secret.startsWith('sb_secret_'))admin.authorization='Bearer '+secret;
      const links=await get(base.origin+'/rest/v1/ecwid_links?select=user_id,customer_id,linked_email,verified_at&user_id=eq.'+user.id+'&limit=2',admin);
      if(!links.ok)return reject(503);
      const rows=await links.json();
      if(!Array.isArray(rows) || rows.length!==1)return pending();
      const link=rows[0];
      if(link?.user_id!==user.id || normalized(link.linked_email)!==email ||
         !dated(link.verified_at) || !Number.isSafeInteger(link.customer_id) || link.customer_id<=0)return pending();
      const id=link.customer_id;
      const auth={authorization:'Bearer '+token};
      const customer=await get(store+'/customers/'+id+'?responseFields=id,email',auth);
      if(customer.status===404)return pending();
      if(!customer.ok)return reject(503);
      const current=await customer.json();
      if(current?.id!==id||normalized(current.email)!==email)return pending();
      const params=new URLSearchParams({
        customerId:String(id), offset:String(offset),limit:String(limit),
        responseFields:'total,offset,items(id,customerId,createTimestamp,total,paymentStatus,fulfillmentStatus,items(name,quantity,productId,imageUrl))'
      });
      const orders=await get(store+'/orders?'+params,auth);
      if(!orders.ok)return reject(503);
      const result=await orders.json();
      if(!Array.isArray(result?.items) || result.items.length>limit || result.offset!==offset ||
         !Number.isSafeInteger(result.total) || result.total<0)return reject(503);
      const clean=result.items.map((item: Row)=>order(item,id));
      if(!await active())return reject(403);
      const next=offset+clean.length;
      return reply({status:'ready',total:result.total,orders:clean,nextOffset:clean.length&&next<result.total?next:null});
    }catch{return reject(503);}
  };
}

if(typeof Deno!=='undefined')Deno.serve(orderHistory(name=>Deno.env.get(name)));
