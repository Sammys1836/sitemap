import {makeCheckout} from './checkout.js';
import {readAccount} from './customer.js';
import {valid} from './site.js';

const account='/online-store/account?mhTab=addresses';
const cartFrame=()=>/^\/online-store\/cart\/?$/.test(location.pathname)
  && document.querySelector('#TPASection_mhdutxbi > iframe');
const checkoutFrame=()=>/^\/online-store\/checkout(?:[-/]|$)/i.test(location.pathname)
  && document.querySelector('#TPASection_mhdutxbi > iframe');
const markup=`<style>
:host{display:block;max-width:100%;padding:12px 0;color:#faf8fb;font:500 14px/1.5 Sora,Arial,sans-serif}
*{box-sizing:border-box}
section{margin:auto;max-width:1120px;background:radial-gradient(ellipse at top right,#491323,transparent 62%),linear-gradient(135deg,#231e24,#100f13);padding:20px;border:1px solid #48323b;border-radius:20px}
header,.controls{display:flex;gap:12px;align-items:center;justify-content:space-between}
strong{font-size:18px;line-height:1.25;border-left:3px solid #ff2859;padding-left:10px}
a{color:#ff89a4;font-size:13px;text-decoration:none;padding:12px 0}
p{margin:8px 0 0;color:#d3cad0;overflow-wrap:anywhere;font-size:13px}
select,button{font:inherit;min-width:0;min-height:46px;color:white;border:1px solid #5c4951;border-radius:11px;padding:10px 14px}
select{flex:1;background:#100f14;font-size:16px;text-overflow:ellipsis;color-scheme:dark}
button{cursor:pointer;font-weight:600;background:linear-gradient(160deg,#a11637,#400e1c);border-color:#ff416a}
button:disabled{opacity:.65;cursor:default}
:focus-visible{outline:2px solid #ff7591;outline-offset:3px}
@media(max-width:620px){section{padding:14px}strong{font-size:16px}.controls{display:grid;grid-template-columns:minmax(0,1fr);gap:9px}header{margin-bottom:6px}}
</style><section aria-label="Saved Shipping Address"><header><strong>Ship To</strong><a href="${account}">Manage Addresses</a></header>
<div class="controls"><select aria-label="Saved Shipping Address"></select><button type="button">Use This Address</button></div>
<p class="address"></p><p role="status"></p></section>`;

export function cartPreview(client){
 let active;
 // Only layout state crosses this channel. Verified data uses the private cart port.
 function notify(state,verified,pending=false,cart=true){
  state.frame.contentWindow?.postMessage({type:'mh:order-contact',verified,pending,cart:cart&&!state.checkout},'https://wix.ecwid.com');
 }
 addEventListener('message',e=>{
  if(e.origin==='https://wix.ecwid.com'&&active&&
     e.source===active.frame.contentWindow&&e.data?.type==='mh:contact-ready')notify(active,!!active.verified,active.pending);
 });
 function clear(){
  if(active)notify(active,false,false,false);
  active?.host.remove();
  active=null;
 }
 async function mount(state){
  const {host,frame}=state;
  const current=()=>state===active&&(state.checkout?checkoutFrame():cartFrame())===frame&&valid(frame);
  const {data:{session},error:sessionError}=await client.auth.getSession();
  if(!current()||sessionError||!session)return;
  const {data:{user}}=await readAccount(client.auth,current);
  if(!current()||!user?.email_confirmed_at||!user.email)return;
  state.verified=true;state.pending=false;
  notify(state,true);
  if(state.checkout)return;
  async function emailOnly(){
   const {data:{user:now}}=await client.auth.getUser();
   if(!current()||now?.id!==user.id||now.email!==user.email||!now.email_confirmed_at)return 'unavailable';
   try{
    await makeCheckout(frame).useAddress(null,user.email,current,true,true);
    return current()?'ready':'unavailable';
   }catch(e){return e.message==='identity'?'identity':'unavailable';}
  }
  state.prepare=emailOnly;
  const read=()=>client.from('addresses').select('*').eq('user_id',user.id)
   .order('is_default',{ascending:false}).order('created_at');
  const {data:rows,error}=await read();
  if(!current()||error||!rows)return;
  const root=host.attachShadow({mode:'closed'});
  root.innerHTML=markup;
  const el=s=>root.querySelector(s),menu=el('select'),apply=el('button'),note=el('[role=status]');
  if(!rows.length){
   state.prepare=emailOnly;
   el('a').textContent='Add Address';
   el('.controls').remove();
   note.textContent='Save an address in My Account or enter it at checkout.';
  }else{
   const line=a=>[a.recipient,a.line1,a.line2,a.city,a.state,a.zip,a.country].filter(Boolean).join(', ');
   rows.forEach((a,i)=>menu.add(new Option(a.label+' · '+a.city+(a.is_default?' · Default':''),String(i))));
   menu.add(new Option('Enter At Checkout','manual'));
   menu.selectedIndex=Math.max(0,rows.findIndex(a=>a.is_default));
   function display(){
    if(!rows[menu.selectedIndex]){
     el('.address').textContent='';
     note.textContent='Review or enter your delivery information at checkout.';
     apply.disabled=true;return;
    }
    el('.address').textContent=line(rows[menu.selectedIndex]);
    note.textContent='Your saved details will be used at checkout.';
    apply.disabled=false;
   }
   menu.onchange=display;
   display();
   state.prepare=async()=>{
    if(!current()||menu.disabled||!host.isConnected)return 'unavailable';
    const chosen=rows[menu.selectedIndex];
    if(!chosen)return emailOnly();
    menu.disabled=apply.disabled=true;
    note.textContent='Preparing your delivery details…';
    try{
     const {data:{user:now}}=await client.auth.getUser();
     if(!current()||now?.id!==user.id||now.email!==user.email||!now.email_confirmed_at)return 'unavailable';
     const fresh=(await read()).data?.find(a=>a.id===chosen.id);
     if(!current()||!fresh||line(fresh)!==line(chosen)||fresh.phone!==chosen.phone){
      note.textContent='Your address changed. Refresh to review it.';return 'changed';
     }
     await makeCheckout(frame).useAddress(fresh,user.email,current,true,true);
     if(!current())return 'unavailable';
     note.textContent='Delivery details ready.';return 'ready';
    }catch(e){
     note.textContent='Review the order email and try again.';
     return e.message==='identity'?'identity':'unavailable';
    }finally{menu.disabled=apply.disabled=false;}
   };
   apply.onclick=async event=>{
    if(!event.isTrusted||apply.disabled||!current())return;
    const chosen=rows[menu.selectedIndex];
    if(!chosen||!confirm('Use this shipping address for your current cart?\n\n'+line(chosen)))return;
    menu.disabled=apply.disabled=true;
    note.textContent='Checking your cart…';
    try{
     const {data:{user:now}}=await client.auth.getUser();
     if(!current()||now?.id!==user.id||now.email!==user.email||!now.email_confirmed_at)return clearIfCurrent();
     const fresh=(await read()).data?.find(a=>a.id===chosen.id);
     if(!current())return;
     if(!fresh||line(fresh)!==line(chosen)||fresh.phone!==chosen.phone){
      note.textContent='The address changed. Refresh your cart to review it.';
      return;
     }
     await makeCheckout(frame).useAddress(fresh,user.email,current,true,true);
     note.textContent='Address applied. Review your delivery details at checkout.';
    }catch(e){
     note.textContent=e.message==='empty'?'Add an item before choosing a shipping address.':
      e.message==='identity'?'Check that the cart uses the same email as My Account, or enter your address at checkout.':
      'The address could not be applied. Check your details or enter them at checkout.';
     apply.disabled=false;
    }finally{menu.disabled=false;}
    function clearIfCurrent(){if(active===state)clear();}
   };
  }
  if(current())frame.before(host);
 }
 function sync(){
  const checkout=!!checkoutFrame();
  const frame=cartFrame()||checkoutFrame();
  if(!frame||!valid(frame)){if(active)clear();return;}
  if(active?.frame===frame&&active.src===frame.src&&active.checkout===checkout)return;
  clear();
  const host=document.createElement('div');
  host.id='mh-cart-preview';
  const state=active={host,frame,checkout,src:frame.src,pending:true};
  notify(state,false,true);
  state.loading=mount(state).catch(()=>host.remove()).finally(()=>{
   state.pending=false;
   if(active===state)notify(state,!!state.verified);
  });
 }
 async function prepare(){
  const frame=cartFrame();
  if(!frame||!valid(frame))return 'unavailable';
  const {data:{session},error}=await client.auth.getSession();
  if(error||cartFrame()!==frame)return 'unavailable';
  if(!session)return active?.verified?'unavailable':'guest';
  if(active&&!active.verified&&!active.pending)clear();
  sync();
  const state=active;
  if(!state)return 'unavailable';
  await state.loading;
  return state===active&&state.prepare?state.prepare():'unavailable';
 }
 return {sync,clear,prepare};
}
