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
 function sameCart({cart,nonce}){
  return new Promise(resolve=>{
   const {port1,port2}=new MessageChannel();
   const finish=ok=>{clearTimeout(timer);port1.close();resolve(ok);};
   const timer=setTimeout(()=>finish(false),1200);
   port1.onmessage=event=>finish(event.data===true);
   window.postMessage({type:'mh:match-delivery',nonce,cart},location.origin,[port2]);
  });
 }
 let lastStep,wasAddress=false,revision=0,transferring;
 function cancel(){++revision;void send('cancel');}
 for(const type of ['pointerdown','keydown','input','change','click']){
  document.addEventListener(type,e=>{if(e.isTrusted&&e.target!==transferring&&isAddress(active()))cancel();},true);
 }
 addEventListener('popstate',cancel);
 addEventListener('pagehide',()=>{++revision;});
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
  const wrap=step.querySelector(':scope > .ec-cart-step__wrap');
  if(!wrap)return ()=>{};
  const restore=()=>{
   clearTimeout(timer);
   card.remove();
   wrap.removeAttribute('data-mh-reviewing');
  };
  const timer=setTimeout(restore,2300);
  root.querySelector('button').onclick=()=>{
   cancel();restore();wrap.querySelector('input:not([type=hidden]):not(:disabled)')?.focus();
  };
  step.prepend(card);
  wrap.setAttribute('data-mh-reviewing','');
  return restore;
 }
 async function review(step,version){
  // A failed, slow or edited checkout stays in normal Delivery Details.
  const current=()=>revision===version&&active()===step&&isAddress(step)&&
    !document.querySelector('.ec-store__checkout-page [aria-modal=true]')&&!step.querySelector('[aria-invalid=true],.form-control--error');
  const approval=await send('take');
  if(!approval?.person||!current())return;
  const {person,noUnit,expires}=approval;
  const limit=Math.min(Date.now()+3200,expires);
  const check=()=>current()&&Date.now()<limit&&window.__mhDeliveryFields(step,person);
  let fields;
  while(current()&&Date.now()<limit){
   fields=check();
   if(fields)break;
   await delay(100);
  }
  if(!fields||!!fields.unit!==noUnit)return;
  const restore=showReview(step,person);
  try{
   // Allow the store's own initialization and unit-field reset to settle.
   await delay(260);
   const stable=check();
   if(!stable||stable.button!==fields.button||stable.unit!==fields.unit||!await sameCart(approval))return;
   const match=check();
   if(!match||match.button!==stable.button||match.unit!==stable.unit)return;
   if(match.unit&&!match.unit.checked){
    // Transfer only the explicit, trusted no-unit selection made for this
    // address on this cart. Never infer it from the empty apartment field.
    if(!noUnit)return;
    // Chromium fires input/change synchronously even for a scripted value transfer.
    transferring=match.unit;
    try{match.unit.click();}finally{transferring=null;}
    await delay(100);
   }
   const final=check();
   if(!final||final.button!==match.button||final.unit!==match.unit||
      (final.unit&&!final.unit.checked)||!final.button.isConnected)return;
   if(!await authorized(approval)||!current())return;
   const ready=check();
   if(!ready||ready.button!==final.button||ready.unit!==final.unit||(ready.unit&&!ready.unit.checked))return;
   ready.button.click();
   // Allow native validation to finish. If it doesn't, return control promptly.
   const until=Date.now()+1100;
   while(current()&&Date.now()<until)await delay(40);
  }finally{restore();}
 }
 function observe(){
  const step=active();
  if(step===lastStep&&wasAddress===!!isAddress(step))return;
  lastStep=step;wasAddress=!!isAddress(step);
  ++revision;
  if(isAddress(step))void review(step,revision).catch(()=>{});
  else if(step&&!step.matches('.ec-cart-step--email'))cancel();
 }
 new MutationObserver(observe).observe(document,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});
 observe();
})();
