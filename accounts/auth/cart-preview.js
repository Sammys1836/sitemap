import {matchPreview} from './preview-match.js';
import {incompletePhone,hasUnitConfirmation} from './preferences.js';
import {beginCheckout} from './checkout-access.js';
import {makeCheckout} from './checkout.js';
import {loyalty} from './loyalty.js';
import {readAccount,formatted} from './customer.js';
import {valid} from './site.js';

const account='/online-store/account?mhTab=addresses&mhFrom=cart';
const cartFrame=()=>/^\/online-store\/cart\/?$/.test(location.pathname)
  && document.querySelector('#TPASection_mhdutxbi > iframe');
const paymentReturn=()=>/^\/online-store\/!\/~\/checkoutPD\/?$/i.test(location.pathname);
const checkoutFrame=()=> (paymentReturn()||/^\/online-store\/checkout(?:[-/]|$)/i.test(location.pathname)||
  (/^\/online-store\/?$/i.test(location.pathname)&&/^#!?\/?(?:~\/?)?checkout(?:[-/?]|$)/i.test(location.hash)))
  && document.querySelector('#TPASection_mhdutxbi > iframe');
const markup=`<style>
:host{display:block;max-width:100%;padding:12px 0;color:#faf8fb;font:500 14px/1.5 Sora,Arial,sans-serif}
*{box-sizing:border-box}
[hidden],p:empty{display:none!important}
section{margin:auto;max-width:1120px;background:radial-gradient(ellipse at top right,#491323,transparent 62%),linear-gradient(135deg,#231e24,#100f13);padding:16px 22px 20px;border:1px solid #48323b;border-radius:20px}
header,.controls,.actions,.title{display:flex;gap:12px;align-items:center;justify-content:space-between}
.title{justify-content:flex-start;flex-wrap:wrap;gap:6px 12px;min-width:0}
strong{font-size:18px;line-height:1.25;border-left:3px solid #ff2859;padding-left:10px}
.tag{font-size:12px;border-radius:22px;padding:3px 10px;background:#ff325313;color:#ffb6c6;border:1px solid #c53b5c66;overflow-wrap:anywhere}
a,.edit{color:#ff91ab;font-size:14px;font-weight:600;text-decoration:none;padding:10px 0;min-height:44px}
.edit{display:flex;align-items:center;gap:7px;background:none;border:0;padding:10px 5px}
.edit:hover,a:hover{color:#ffe0e7}
p{margin:6px 0 0;color:#dcd2d8;overflow-wrap:anywhere;font-size:14px}
.address{display:flex;gap:4px 14px;flex-wrap:wrap;align-items:baseline;min-width:0}
.address b{color:white;font-size:15px}
.address span{max-width:100%}
label{margin-top:14px;padding:12px 0 0;display:flex;align-items:flex-start;gap:10px;cursor:pointer;color:#e7dfe3;border-top:1px solid #ffffff20;font-size:13px}
input{width:18px;height:18px;margin:1px 0;flex-shrink:0;accent-color:#fd1c53}
[role=status]{color:#ffb1c3;margin-top:10px;font-size:13px}
select,button{font:inherit;min-width:0;min-height:46px;color:white;border:1px solid #5c4951;border-radius:11px;padding:10px 14px}
select{flex:1;background:#100f14;font-size:16px;text-overflow:ellipsis;color-scheme:dark}
button{cursor:pointer;font-weight:600;background:linear-gradient(160deg,#a11637,#400e1c);border-color:#ff416a}
button:disabled{opacity:.65;cursor:default}
:focus-visible{outline:2px solid #ff7591;outline-offset:3px}
@media(max-width:620px){section{padding:10px 15px 16px;border-radius:16px}strong{font-size:16px}.controls{display:grid;grid-template-columns:minmax(0,1fr);gap:9px}.address{display:grid;gap:0;grid-template-columns:minmax(0,1fr)}.address b{margin-bottom:3px}.tag{font-size:11px}.title{gap:4px 8px}}
</style><section aria-label="Saved Shipping Address">
<header><div class="title"><strong>Ship To</strong><span class="tag" hidden></span></div>
<button class="edit" type="button" aria-expanded="false" aria-controls="options"><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="m4 15 12-12q1-1 2 0l3 3q1 1 0 2L9 20l-6 1zM14 5l5 5"/></svg><span>Edit</span></button></header>
<div id="options" hidden><div class="controls"><select aria-label="Saved Shipping Address"></select><button type="button" class="apply">Use This Address</button></div>
<div class="actions"><a href="${account}">Manage Addresses</a></div></div>
<p class="address" hidden></p><small hidden class="billingNote">Checkout starts with this billing address. You can change it at Payment.</small>
<label hidden><input type="checkbox">I confirm this address does not have an Apt/Suite/Unit number. Save this confirmation for future orders.</label>
<p role="status"></p></section>`;
export function cartPreview(client){
 let active;
 // Only state flags cross this channel. Delivery details stay on the private cart port.
 function notify(state,verified,pending=false,cart=true){
  state.frame.contentWindow?.postMessage({type:'mh:order-contact',paymentReturn:paymentReturn(),verified,pending,unknown:!verified&&(!cart||!state.guest),promotions:verified&&!pending&&state.promotions===true,cart:cart&&!state.checkout},'https://wix.ecwid.com');
 }
 addEventListener('message',e=>{
  if(e.origin==='https://wix.ecwid.com'&&e.data?.type==='mh:recover-payment-cart'){
   const frame=document.querySelector('#TPASection_mhdutxbi > iframe');
   const path=location.pathname;
   if(e.ports.length!==1||!valid(frame)||frame.contentWindow!==e.source||!paymentReturn()||
      /account|success|confirmation|thank[-_]?you|receipt|order[-_]?complete|paid|failure|error/i.test(path+location.search+location.hash))return;
   const before=location.href;
   // Never authorize a checkout from a return URL. Only navigate to the
   // fixed cart URL for a still-signed-in member, once per return.
   void (async()=>{
    const current=()=>before===location.href&&valid(frame)&&frame.contentWindow===e.source;
    const {data:{user},error}=await readAccount(client.auth,current);
    if(!current()||error||!user?.email_confirmed_at||!user.email)return;
    const key='mh-cart-recovery-time',now=Date.now();
    if(now-Number(sessionStorage.getItem(key)||0)<30000)return;
    const ready=await new Promise(resolve=>{
     const port=e.ports[0],timer=setTimeout(()=>{port.close();resolve(false);},900);
     port.onmessage=msg=>{clearTimeout(timer);port.close();resolve(msg.data===true);};
     port.postMessage('check');
    });
    if(!ready||!current())return;
    sessionStorage.setItem(key,String(now));
    location.replace('/online-store/cart');
   })().catch(()=>{});
   return;
  }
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
  if(!current()||sessionError)return;
  if(!session){state.guest=true;return;}
  const {data:{user}}=await readAccount(client.auth,current);
  if(!current()||!user?.email_confirmed_at||!user.email)return;
  if(!state.checkout)matchPreview(client,user);
  const preference=()=>loyalty(client,user.id).catch(()=>false);
  state.verified=true;state.pending=false;
  notify(state,true);
  if(state.checkout){
   state.promotions=await preference();
   return;
  }
  const read=()=>client.from('addresses').select('*').eq('user_id',user.id)
   .order('is_default',{ascending:false}).order('created_at');
  const phoneFor=async a=>{
   if(a.phone?.trim())return a.phone.trim();
   const {data}=await client.from('profiles').select('phone').eq('id',user.id).maybeSingle();
   return data?.phone?.trim()||'';
  };
  const line=a=>[a.recipient,a.line1,a.line2,a.city,a.state,a.zip,a.country].filter(Boolean).join(', ');
  // Confirm the active account and the exact selected address immediately
  // before sharing it. Never repeat a possibly successful store write.
  async function transfer(chosen,review=false,checkedNow=false){
   try{
    const {data:{user:now}}=await readAccount(client.auth,current);
    if(!current()||now?.id!==user.id||now.email!==user.email||!now.email_confirmed_at)return 'unavailable';
    if(!chosen)return 'address';
    let fresh=null;
    if(chosen){
     const [{data,error},choice]=await Promise.all([read(),preference()]);
     if(current()&&state.promotions!==choice){
      state.promotions=choice;
      notify(state,true);
     }
     if(!current()||error||!data)return 'unavailable';
     fresh=data.find(a=>a.id===chosen.id);
     if(!fresh||['recipient','line1','line2','city','state','zip','country','phone','address_revision'].some(k=>fresh[k]!==chosen[k]))return 'changed';
     const phone=await phoneFor(fresh);
     if(!current()||!phone||!fresh.recipient?.trim()||!fresh.line1?.trim()||!fresh.city?.trim()||!fresh.zip?.trim())return 'address';
     if(phone!==(chosen.phone?.trim()||profilePhone))return 'changed';
     fresh={...fresh,phone};
     if(review&&!fresh.line2?.trim()&&!hasUnitConfirmation(fresh)){
      if(!checkedNow||!Number.isInteger(fresh.address_revision))return 'changed';
      // Upgrade a legacy address only after the shopper explicitly confirms.
      // Match the revision as well as owner and ID to avoid a concurrent move.
      const saved=await client.from('addresses').update({no_unit_confirmed_at:new Date().toISOString()})
       .eq('user_id',user.id).eq('id',fresh.id).eq('address_revision',fresh.address_revision)
       .is('no_unit_confirmed_at',null).select('id,no_unit_confirmed_at').maybeSingle();
      if(!current())return 'unavailable';
      if(saved.error)return 'unitSave';
      if(saved.data?.id!==fresh.id||!hasUnitConfirmation(saved.data))return 'changed';
      fresh.no_unit_confirmed_at=saved.data.no_unit_confirmed_at;
     }
     if(hasUnitConfirmation(fresh))chosen.no_unit_confirmed_at=fresh.no_unit_confirmed_at;
    }
    const binding=await makeCheckout(frame).useAddress(fresh,user.email,current,true,true,review,true);
    // Only Continue To Checkout can authorize a one-time delivery review.
    // Return exactly the normalized fields sent over the private address port.
    if(current()&&review&&binding?.person?.phone&&binding.cart){
     const ticket=await beginCheckout(client,fresh,binding);
     if(!ticket||!current())return 'unavailable';
     return {status:'ready',review:{...binding,ticket,uid:user.id,email:user.email.trim().toLowerCase(),noUnit:hasUnitConfirmation(fresh)}};
    }
    return !review&&current()?'ready':'unavailable';
   }catch(e){return ['identity','address','billing','empty'].includes(e.message)?e.message:'unavailable';}
  }
  state.prepare=async()=>'address';
  let [result,choice]=await Promise.all([read(),preference()]);
  state.promotions=choice;
  if(current()&&result.error&&(!result.status||result.status>=500)){
   await new Promise(resolve=>setTimeout(resolve,400));
   if(!current())return;
   result=await read();
  }
  if(!current())return;
  const rows=result.error?null:result.data;
  const profilePhone=rows?.some(a=>!a.phone?.trim())?await phoneFor({}).catch(()=>''):'';
  if(!current())return;
  const root=host.attachShadow({mode:'closed'});
  root.innerHTML=markup;
  const el=s=>root.querySelector(s),menu=el('select'),apply=el('.apply'),note=el('[role=status]');
  const edit=el('.edit'),options=el('#options'),unit=el('input'),address=el('.address'),tag=el('.tag');
  if(!rows?.length){
   if(rows)el('a').textContent='Add Address';
   edit.replaceWith(el('a'));options.remove();
   note.textContent=rows?'Add a shipping address to My Account to continue.':
    'Saved addresses couldn’t load. Refresh your cart to try again.';
  }else{
   rows.map(formatted).forEach((a,i)=>menu.add(new Option(a.label+' · '+a.city+(a.is_default?' · Default':''),String(i))));
   menu.selectedIndex=Math.max(0,rows.findIndex(a=>a.is_default));
   try{
    const selection=JSON.parse(sessionStorage.getItem('mh-cart-selection')||'null');
    sessionStorage.removeItem('mh-cart-selection');
    const selected=selection?.until>Date.now()?rows.findIndex(a=>a.id===selection.id):-1;
    if(selected>=0)menu.selectedIndex=selected;
   }catch{}
   let confirmed=false;
   const toggle=open=>{
    options.hidden=!open;
    edit.setAttribute('aria-expanded',String(open));
    edit.querySelector('span').textContent=open?'Done':'Edit';
    if(open)menu.focus();
   };
   edit.onclick=()=>toggle(options.hidden);
   function display(){
    const a=formatted(rows[menu.selectedIndex]);
    confirmed=unit.checked=false;
    el('label').hidden=!a||!!a.line2?.trim()||hasUnitConfirmation(a);
    address.replaceChildren();
    el('.billingNote').hidden=tag.hidden=address.hidden=!a;
    apply.disabled=!a;
    note.textContent=a&&!a.phone?.trim()&&!profilePhone?'Add a phone number under Manage Addresses to continue.':'';
    if(!a)return;
    if((a.phone?.trim()||profilePhone)&&incompletePhone(a.country,a.phone?.trim()||profilePhone))
     note.textContent='Update the 10-digit phone number in Edit → Manage Addresses before checkout.';
    tag.textContent=a.label+(a.is_default?' · Default':'');
    const parts=[a.recipient,[a.line1,a.line2].filter(Boolean).join(', '),a.city+', '+a.state+' '+a.zip+(a.country==='US'?'':' · '+a.country),a.phone||profilePhone];
    parts.forEach((part,i)=>{
     if(!part)return;
     const item=document.createElement(i?'span':'b');
     item.textContent=part;address.append(item);
    });
   }
   menu.onchange=display;
   unit.onchange=e=>{confirmed=e.isTrusted&&unit.checked;note.textContent='';};
   display();
   const messages={
    billing:'Couldn’t set your billing address. Refresh your cart and try again.',
    unitSave:'Couldn’t save your confirmation. Please try again.',
    changed:'Your address changed. Refresh to review it.',
    empty:'Add an item before choosing a shipping address.',
    identity:'This cart doesn’t match your account. Review My Account before continuing.',
    address:'The store could not apply this address. Review it under Manage Addresses.',
    unavailable:'Couldn’t connect to the cart. Please try again.'
   };
   async function prepareSelection(manual){
    if(!current()||menu.disabled||!host.isConnected)return 'unavailable';
    const chosen=rows[menu.selectedIndex];
    if(!chosen)return 'address';
    const contact=chosen.phone?.trim()||profilePhone;
    if(contact&&incompletePhone(chosen.country,contact)){
     toggle(true);
     note.textContent='Enter a 10-digit phone number for this address in Manage Addresses.';
     host.scrollIntoView({block:'center',behavior:'smooth'});
     return 'phone';
    }
    if(!manual&&!chosen.line2?.trim()&&!hasUnitConfirmation(chosen)&&(!confirmed||!unit.checked)){
     note.textContent='Confirm there’s no unit number, or choose Edit to use another address.';
     unit.focus();host.scrollIntoView({block:'center',behavior:'smooth'});
     return 'unit';
    }
    if(manual&&!confirm('Use this address for shipping and billing? You can edit billing at Payment.\n\n'+line(formatted(chosen))))return 'cancelled';
    unit.disabled=edit.disabled=menu.disabled=apply.disabled=true;
    note.textContent='Preparing your delivery details…';
    try{
     const response=await transfer(chosen,!manual,confirmed&&unit.checked);
     if(hasUnitConfirmation(chosen))el('label').hidden=true;
     const result=response?.status||response;
     if(!current())return 'unavailable';
     note.textContent=result==='ready'?
      (manual?'Address applied.':''):
      messages[result];
     if(result==='ready')toggle(false);
     return response;
    }finally{unit.disabled=edit.disabled=menu.disabled=apply.disabled=false;}
   }
   state.prepare=()=>prepareSelection(false);
   apply.onclick=event=>{if(event.isTrusted&&!apply.disabled)void prepareSelection(true);};
  }
  if(current()){state.rendered=true;frame.before(host);}
 }
 function sync(){
  const checkout=!!checkoutFrame();
  const frame=cartFrame()||checkoutFrame();
  if(!frame||!valid(frame)){if(active)clear();return;}
  if(active?.frame===frame&&active.src===frame.src&&active.checkout===checkout&&active.paymentReturn===paymentReturn()){
   // A Wix redraw may remove a sibling without replacing the actual cart.
   // Restore that same panel, including any non-default choice.
   if(active.rendered&&!active.host.isConnected)frame.before(active.host);
   return;
  }
  clear();
  const host=document.createElement('div');
  host.id='mh-cart-preview';
  const state=active={host,frame,checkout,paymentReturn:paymentReturn(),src:frame.src,pending:true};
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
  if(!session){clear();sync();return 'guest';}
  if(active&&!active.verified&&!active.pending)clear();
  sync();
  const state=active;
  if(!state)return 'unavailable';
  await state.loading;
  return state===active&&state.prepare?state.prepare():'unavailable';
 }
 return {sync,clear,prepare};
}
