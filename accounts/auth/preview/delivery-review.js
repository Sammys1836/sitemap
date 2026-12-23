// Isolated extension context. No customer fields are published in events,
// attributes or browser storage. This can advance only the address step.
;(()=>{
 'use strict';
 const q=new URL(location.href).searchParams;
 if(parent!==top||parent===window||location.ancestorOrigins?.[0]!=='https://www.magmahookah.com'||
    q.get('compId')!=='TPASection_mhdutxbi'||q.get('viewMode')!=='site'||
    !['desktop','mobile'].includes(q.get('deviceType')))return;
 const selector='.ec-store__checkout-page .ec-cart-step--current';
 const active=()=>document.querySelector(selector);
 const isAddress=step=>step?.matches('.ec-cart-step--address:not(.ec-cart-step--done)');
 const delay=ms=>new Promise(ok=>setTimeout(ok,ms));
 const send=kind=>chrome.runtime.sendMessage({kind:'mh-delivery-'+kind}).catch(()=>null);
 async function authorized({nonce}){
  return await chrome.runtime.sendMessage({kind:'mh-delivery-final',nonce})===true;
 }
 function sameCart({cart,nonce,receipt},type='mh:match-delivery'){
  return new Promise(resolve=>{
   const {port1,port2}=new MessageChannel();
   const finish=ok=>{clearTimeout(timer);port1.close();resolve(ok);};
   const timer=setTimeout(()=>finish(null),850);
   port1.onmessage=event=>finish(event.data==='loading'?null:event.data===true);
   window.postMessage({type,nonce,cart,receipt},location.origin,[port2]);
  });
 }
 // A direct checkout URL, a sign-out or a changed receipt must never
 // reveal a prior shopper's delivery form, including after a frame reload.
 let routeRoot,routeStep,routeContact,routeVersion=0;
 let verifiedParent=false;
 addEventListener('message',event=>{
  if(event.source!==parent||event.origin!=='https://www.magmahookah.com'||event.data?.type!=='mh:order-contact')return;
  const next=event.data.verified===true&&!event.data.pending;
  if(!next&&verifiedParent&&routeRoot){
   ++routeVersion;
   routeRoot.removeAttribute('data-mh-member');
   routeRoot.removeAttribute('data-mh-access');
   routeRoot=null;
  }
  if(next&&!verifiedParent&&!routeRoot)auditRoute(active());
  verifiedParent=next;
 });
 // Ecwid can update the cart API after rendering the new receipt email.
 // Retry only the read-only comparison during initial navigation. Never
 // reuse a mismatched result, retry a denial, or repeat a checkout click.
 async function initialMatch(proof,type,current){
  const deadline=Date.now()+1200;
  do{
   const result=await sameCart(proof,type);
   if(result!==false||!current()||Date.now()>=deadline)return result;
   await delay(150);
  }while(current());
  return false;
 }
 const touched=new WeakSet();
 for(const type of ['pointerdown','keydown','input','change','click']){
  document.addEventListener(type,e=>{
   const step=e.target.closest?.('.ec-cart-step--payment.ec-cart-step--current');
   if(e.isTrusted&&step)touched.add(step);
  },true);
 }
 async function splitBilling(step,proof,version){
  const match=proof.streetMatch;
  if(!match||!step?.matches('.ec-cart-step--payment.ec-cart-step--current'))return;
  const current=()=>routeVersion===version&&step===active()&&!touched.has(step)&&
   step.closest('[data-mh-access=approved][data-mh-member]');
  for(let i=0;i<25&&routeVersion===version&&!touched.has(step);i++){
   await delay(120);
   if(!current())continue;
   const pair=window.__mhBillingLines(step);
   if(!pair)continue;
   const [street,unit]=pair;
   const original=street.value;
   const value=original.trim().replace(/\s+/g,' ');
   if(value[match.length]!==' ')continue;
   const lines=[value.slice(0,match.length),value.slice(match.length+1)];
   if(!lines[1]||(unit.maxLength>=0&&lines[1].length>unit.maxLength))return;
   const bytes=new TextEncoder().encode(JSON.stringify([proof.nonce,...lines.map(v=>v.toUpperCase())]));
   const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));
   if(!digest.every((v,j)=>v===match.digest[j]))return;
   if(!current()||!await sameCart(proof,'mh:match-checkout')||!current())return;
   const stable=window.__mhBillingLines(step);
   if(!stable||stable[0]!==street||stable[1]!==unit||street.value!==original||pair.includes(document.activeElement))return;
   const setter=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set;
   pair.forEach((el,j)=>setter.call(el,lines[j]));
   for(const type of ['input','change'])for(const [j,el] of pair.entries()){
    if(!current()||!step.contains(el)||el.value!==lines[j])return;
    el.dispatchEvent(new Event(type,{bubbles:true}));
   }
   return;
  }
 }
 // Billing may be restored from an earlier checkout even after setBillingAddress
 // succeeded. Compare with this ticket, not another copy of the store's cache.
 const billingNotice=document.createElement('div');
 billingNotice.setAttribute('role','status');
 billingNotice.style.cssText='padding:18px;color:#fff;background:#20171c;border-radius:14px;line-height:1.5';
 const payment=step=>step?.matches('.ec-cart-step--payment.ec-cart-step--current:not(.ec-cart-step--done)');
 function freeze(step){
  step.setAttribute('data-mh-billing-check','');
  billingNotice.textContent='Checking billing details…';
  step.before(billingNotice);
 }
 function billingFailed(step,reason='verification'){
  if(step!==active()||!payment(step))return;
  billingNotice.textContent='We couldn’t confirm your billing details. Check failed at '+reason+'. ';
  const retry=document.createElement('button');
  retry.type='button';retry.textContent='Retry Billing Check';
  retry.style.cssText='margin:8px;padding:10px 14px;border-radius:9px;background:#802138;color:white;border:1px solid #ff6685;cursor:pointer';
  retry.onclick=()=>{
   if(step!==active()||!payment(step)||!blocked()||!retry.isConnected)return;
   routeStep=null; auditRoute(step);
  };
  billingNotice.append(retry);
  const back=document.createElement('a');
  back.href='https://www.magmahookah.com/online-store/cart';
  back.target='_top';back.textContent='Back To Cart';back.style.color='#ff91ab';
  billingNotice.append(back);
 }
 const blocked=()=>active()?.hasAttribute('data-mh-billing-check');
 for(const type of ['click','keydown','submit','beforeinput','focusin']){
  document.addEventListener(type,e=>{
   if(!blocked()||!active().contains(e.target))return;
   if(type==='click'&&e.target===copyControl&&!e.isTrusted)return;
   e.preventDefault();e.stopImmediatePropagation();
   if(type==='focusin')e.target.blur();
  },true);
 }
 let copyControl;
 function shippingControl(step){
  const choices=new Set();
  for(const el of step.querySelectorAll('a,button,[role=button],span,div')){
   if(!el.getClientRects().length||!/^use shipping address$/i.test(el.textContent.trim().replace(/\s+/g,' ')))continue;
   const control=el.closest('a,button,[role=button]')||el;
   if(!step.contains(control)||!/^use shipping address$/i.test(control.textContent.trim().replace(/\s+/g,' '))||
      control.closest('.ec-form__row--continue,.ec-cart__button--checkout,[data-magma-pay-theme-submit],[disabled],[aria-disabled=true],label,[role=checkbox],[hidden],[inert],[aria-hidden=true]')||
      control.querySelector('input,button,a,select,textarea,[role=button]')||
      control.matches('button:not([type=button])')||
      (control.matches('a')&&!['','#'].includes(control.getAttribute('href')||''))||
      (control===el&&el.matches('span,div')&&el.children.length&&!el.matches('[role=button]')))continue;
   choices.add(control);
  }
  if(choices.size!==1)return;
  const [control]=choices;
  return control;
 }
 function compactBilling(step){
  const text=step.innerText.replace(/\s+/g,' ').trim();
  const summary=text.match(/\bbilling address is (?:the )?same as shipping\s*:?\s*(.+?)\s*use (?:an? )?other address\b/i);
  return summary?.[1].toUpperCase().replace(/[\s,.-]/g,'')||'';
 }
 async function summaryMatches(text,{nonce,summaryMatch:m}){
  if(!m||text.length<m.length+m.zip)return false;
  const prefix=text.slice(0,m.length);
  // Allow the displayed state code or full province between city and ZIP.
  for(let i=m.length+1;i<=Math.min(m.length+36,text.length-m.zip);i++){
   const zip=text.slice(i,i+m.zip);
   if(!/^[0-9A-Z]+$/.test(zip)||!/[0-9]/.test(zip))continue;
   const bytes=new TextEncoder().encode(JSON.stringify([nonce,prefix,zip]));
   const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));
   if(digest.every((v,j)=>v===m.digest[j]))return true;
  }
  return false;
 }
 async function prepareBilling(step,proof,version){
  const current=()=>routeVersion===version&&step===active()&&payment(step)&&
   step.closest('[data-mh-access=approved][data-mh-member]');
  if(!proof.billingMatch)return billingFailed(step,'checkout start');
  let copied=false,stable=0,reason='form loading';
  const readyAfter=Date.now()+600;
  const deadline=Date.now()+5300;
  while(routeVersion===version&&Date.now()<deadline){
   await delay(120);
   if(!current())continue;
   const summary=compactBilling(step);
   if(summary){
    if(!await summaryMatches(summary,proof)){reason='address summary';stable=0;continue;}
    if(++stable<3)continue;
    if(!await initialMatch(proof,'mh:match-checkout',current)||!current()){reason='cart verification';break;}
    if(compactBilling(step)!==summary){stable=0;continue;}
    step.removeAttribute('data-mh-billing-check');
    billingNotice.remove();
    return;
   }
   const contact=window.__mhBillingContact(step);
   if(contact){
   const input=new TextEncoder().encode(JSON.stringify([proof.nonce,...contact]));
   const hash=new Uint8Array(await crypto.subtle.digest('SHA-256',input));
   if(!current())return;
   if(hash.every((v,i)=>v===proof.billingMatch[i])){
    if(++stable<3)continue;
    if(!await initialMatch(proof,'mh:match-checkout',current)||!current()){reason='cart verification';break;}
    if(JSON.stringify(window.__mhBillingContact(step))!==JSON.stringify(contact)){stable=0;continue;}
    step.removeAttribute('data-mh-billing-check');
    billingNotice.remove();
    return;
   }
   }
   stable=0;
   reason=contact?'address comparison':'field recognition';
   if(Date.now()<readyAfter)continue;
   const control=shippingControl(step);
   if(copied||!control)continue;
   if(!await initialMatch(proof,'mh:match-checkout',current)||!current()){reason='cart verification';break;}
   if(control!==shippingControl(step))continue;
   copied=true;
   copyControl=control;
   try{control.click();}finally{copyControl=null;}
  }
  if(routeVersion===version)billingFailed(step,reason+(copied?' after copying shipping':''));
 }
 async function authorizeRoute(root,version){
  const current=()=>root.isConnected&&version===routeVersion;
  const until=Date.now()+4200;
  for(let i=0;current()&&Date.now()<until;i++){
   const proof=await chrome.runtime.sendMessage({kind:'mh-checkout-proof'}).catch(()=>null);
   if(!current())return;
   if(proof?.denied)return void (root.dataset.mhAccess='blocked');
   if(proof?.nonce){
    const matched=await initialMatch(proof,'mh:match-checkout',current);
    if(!current())return;
    if(matched===true){
     root.dataset.mhAccess='approved';
     const step=active();
     if(payment(step)&&blocked()){
      void splitBilling(step,proof,version).catch(()=>{});
      void prepareBilling(step,proof,version).catch(()=>{if(current())billingFailed(step);});
     }
     return;
    }
    if(matched===false)break;
   }else if(i>=5)break;
   await delay(115);
  }
  if(current())root.dataset.mhAccess='blocked';
 }
 function auditRoute(step){
  const root=document.querySelector('.ec-store__checkout-page');
  const contact=root?.querySelector('.ec-cart-step--email')?.textContent;
  if(root===routeRoot&&routeStep===step&&routeContact===contact)return;
  // Never put the receipt or delivery values into attributes.
  if(routeStep!==step){
   routeStep?.removeAttribute('data-mh-billing-check');
   billingNotice.remove();
   if(payment(step))freeze(step);
  }
  routeRoot= root;routeStep=step;routeContact=contact;
  const version=++routeVersion;
  if(!root)return;
  root.dataset.mhAccess='checking';
  root.removeAttribute('data-mh-member');
  authorizeRoute(root,version).catch(()=>{if(version===routeVersion)root.dataset.mhAccess='blocked';});
 }
 let lastStep,wasAddress=false,revision=0,transferring;
 function cancel(){++revision;void send('cancel');}
 for(const type of ['pointerdown','keydown','input','change','click']){
  document.addEventListener(type,e=>{
   if(!e.isTrusted||e.target===transferring||!isAddress(active()))return;
   // On mount the store can reset the unit box and emit native input/change.
   // A customer click or keyboard interaction still cancels immediately.
   if((type==='input'||type==='change')&&e.target.type==='checkbox')return;
   active()?.removeAttribute('data-mh-loading-address');
   cancel();
  },true);
 }
 addEventListener('popstate',cancel);
 addEventListener('pagehide',()=>{++revision;++routeVersion;routeRoot?.removeAttribute('data-mh-member');routeRoot?.removeAttribute('data-mh-access');verifiedParent=false;routeRoot=null;});
 addEventListener('pageshow',()=>observe());
 // Keep the address visible while the store validates it. The native form
 // stays mounted, and any interruption restores it without replacing fields.
 function showReview(step,person){
  const card=document.createElement('div');
  const root=card.attachShadow({mode:'closed'});
  root.innerHTML=`<style>
   :host{display:block;margin:0 0 16px}
   section{padding:14px 18px 18px;border-radius:16px;background:linear-gradient(125deg,#241e24,#1a1118);
    border:1px solid #49313c;color:#fff;font:500 14px/1.5 Sora,Arial,sans-serif;overflow-wrap:anywhere}
   header{display:flex;align-items:center;justify-content:space-between;gap:8px}
   strong{padding-left:10px;border-left:3px solid #ff2859;font-size:17px}
   button{border:0;background:none;font:inherit;font-weight:600;color:#ff91ab;min-height:44px;min-width:44px;cursor:pointer}
   p{color:#ded4dc;margin:3px 0 10px}small{color:#ffb7c6;font-size:13px}
  </style><section><header><strong>Ship To</strong><button type="button">Edit</button></header>
   <b></b><p></p><small role="status">Checking Delivery Details…</small></section>`;
  root.querySelector('b').textContent=person.name;
  root.querySelector('p').textContent=[...person.street.split('\n'),person.city,person.stateOrProvinceCode+' '+person.postalCode,person.countryCode].join(', ');
  step.removeAttribute('data-mh-loading-address');
  const wrap=step.querySelector(':scope > .ec-cart-step__wrap');
  if(!wrap)return ()=>{};
  const restore=()=>{
   clearTimeout(timer);
   card.remove();
   wrap.removeAttribute('data-mh-reviewing');
  };
  const timer=setTimeout(restore,6500);
  root.querySelector('button').onclick=()=>{
   cancel();restore();wrap.querySelector('input:not([type=hidden]):not(:disabled)')?.focus();
  };
  step.prepend(card);
  wrap.setAttribute('data-mh-reviewing','');
  return restore;
 }
 async function review(step,version){
  const current=()=>revision===version&&active()===step&&isAddress(step)&&
    !document.querySelector('.ec-store__checkout-page [aria-modal=true]')&&
    ![...step.querySelectorAll('[aria-invalid=true],.form-control--error')].some(el=>el.getClientRects().length);
  // The address component can arrive before the MAIN script and Ecwid API.
  // Prove the cart in this store frame before receiving the selected address.
  let proof;
  for(let i=0;i<10&&current();i++){
   proof=await send('probe');
   if(proof?.nonce)break;
   if(step.closest('[data-mh-access="approved"]')&&i>=1)return;
   await delay(110);
  }
  if(!proof?.nonce||!current())return;
  const limit=Math.min(Date.now()+7500,proof.expires);
  let matched;
  do{
   matched=await initialMatch(proof,'mh:match-delivery',current);
   if(matched!==null)break;
   await delay(90);
  }while(current()&&Date.now()<limit);
  if(!matched||!current())return;
  const approval=await chrome.runtime.sendMessage({kind:'mh-delivery-take',nonce:proof.nonce});
  if(!approval?.person||!current())return;
  const {person,noUnit}=approval;
  const approved=()=>step.closest('[data-mh-access="approved"][data-mh-member]');
  function block(){
   const root=step.closest('.ec-store__checkout-page');
   if(root&&current()){
    ++routeVersion;
    root.removeAttribute('data-mh-member');
    root.dataset.mhAccess='blocked';
   }
  }
  const check=(inspectJoined=false)=>current()&&Date.now()<limit&&approved()&&
   window.__mhDeliveryFields(step,person,inspectJoined);
  let transfers=0;
  const repaired=new Set();
  // Wait for a stable render, including Ecwid's paired state/country controls.
  // A replaced node is checked again from scratch, never used after removal.
  while(current()&&Date.now()<limit){
   const fields=check(!noUnit);
   if(fields?.joined){
    const inputs=fields.joined;
    if(repaired.has(inputs[0])||repaired.size>=2)return;
    await delay(150);
    if(!current())return;
    if(!await sameCart(approval))return block();
    const stable=check(true)?.joined;
    if(!stable||!inputs.every((input,i)=>input===stable[i]))continue;
    // Restore both saved values before notifying the native form. Never
    // toggle the no-unit checkbox for a shopper who supplied a unit.
    repaired.add(inputs[0]);
    const lines=person.street.split(/\r?\n/);
    const setter=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set;
    inputs.forEach((input,i)=>setter.call(input,lines[i]));
    for(const type of ['input','change'])for(const [i,input] of inputs.entries()){
     if(!current()||!step.contains(input)||input.value!==lines[i])break;
     input.dispatchEvent(new Event(type,{bubbles:true}));
    }
    // Re-read the native result from scratch after any validation/redraw.
    // Only the strict comparison below can lead to Shipping Method.
    await delay(100);
    continue;
   }
   if(!fields||!!fields.unit!==noUnit){await delay(90);continue;}
   const restore=showReview(step,person);
   try{
    await delay(260);
    const stable=check();
    if(!stable||stable.button!==fields.button||stable.unit!==fields.unit)continue;
    if(!await sameCart(approval))return block();
    const match=check();
    if(!match||match.button!==stable.button||match.unit!==stable.unit)continue;
    if(match.unit&&!match.unit.checked){
     // Only transfer a recorded confirmation for this exact location.
     if(!noUnit||transfers>=2)return;
     ++transfers;
     transferring=match.unit;
     try{match.unit.click();}finally{transferring=null;}
     await delay(120);
    }
    const final=check();
    if(!final&&!approved())continue;
    if(!final||!!final.unit!==noUnit)return;
    if(final.unit&&!final.unit.checked){
     // The store can reset a prechecked box once on initial mount.
     // Recheck every field and the cart before a single retry. A shopper
     // edit cancels current(), and a second reset keeps the form open.
     if(transfers===1)continue;
     return;
    }
    if(!await authorized(approval))return block();
    // Wix can change the parent route from cart to checkout while the
    // one-use server decision is in flight. Wait for the fresh membership
    // and route checks, then verify the cart again before touching Continue.
    let ready;
    while(current()&&Date.now()<limit){
     if(step.closest('[data-mh-access="blocked"]'))return;
     if(approved()){
      if(!await sameCart(approval))return block();
      if(approved()){ready=check();break;}
     }
     await delay(75);
    }
    if(!ready||ready.button!==final.button||ready.unit!==final.unit||(ready.unit&&!ready.unit.checked))return;
    ready.button.click();
    const until=Date.now()+1100;
    while(current()&&Date.now()<until)await delay(40);
    return;
   }finally{restore();}
  }
 }
 function observe(){
  const step=active();
  auditRoute(step);
  if(step===lastStep&&wasAddress===!!isAddress(step))return;
  lastStep=step;wasAddress=!!isAddress(step);
  ++revision;
  if(isAddress(step)){
   // Keep the native editor mounted for comparison without flashing the
   // entire form as Ecwid populates it. Expose it on Edit or validation.
   const version=revision;
   step.setAttribute('data-mh-loading-address','');
   const reveal=()=>step.removeAttribute('data-mh-loading-address');
   const timer=setTimeout(reveal,1900);
   void review(step,version).catch(()=>{}).finally(()=>{clearTimeout(timer);reveal();});
  }
  else if(step&&!step.matches('.ec-cart-step--email'))cancel();
 }
 new MutationObserver(observe).observe(document,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['class']});
 observe();
})();
