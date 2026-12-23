// Limit the loading guard to the Magma storefront inside Wix.
(()=>{
 const q=new URL(location.href).searchParams;
 if(top===window||parent!==top||location.ancestorOrigins?.[0]!=='https://www.magmahookah.com'||
    q.get('compId')!=='TPASection_mhdutxbi'||q.get('viewMode')!=='site'||
    !['desktop','mobile'].includes(q.get('deviceType')))return;
 const css=document.createElement('style');
 css.textContent=`
 .ec-cart-step--payment.ec-cart-step--current[data-mh-billing-check]{opacity:0!important;pointer-events:none!important;max-height:1px!important;overflow:hidden!important}
 @layer mhCartPending {
 html:not(:has(#mh-fusion-stages)) :is(.ec-store__order-confirmation-page,.ec-store__confirmation-page,.ec-store__thank-you-page,.ec-confirmation){visibility:hidden!important}
 .ec-store__cart-page:not(.ec-store__checkout-page):not(:has([data-mh-review])) :is(.ec-cart__body,.ec-cart__sidebar,.ec-cart__summary,.ec-cart__products,.ec-cart-step--email){visibility:hidden!important}
 .ec-store__account-page,.ec-store__account-settings-page,.ecwid-productBrowser-AccountSettingsPage,
 [data-magma-account62],[data-magma-account62-panel],.ec-store :is(.ec-sign-in,.ec-login,.ec-account__sign-in,.ec-account__login,.ec-cart__sign-in,.ec-cart__login,.ec-cart__sign-in-link,.ec-footer__cell--signin),
 .ec-store__cart-page:not([data-mh-signed-in]) :is(.ec-cart__email,[data-mh-box="contact"],.ec-cart__agreement,.ec-cart__custom-fields),
 .ec-store__cart-page .ec-cart-step--email :is(#ec-cart-email-input,input[type=email],.ec-cart__button--checkout),
 .ec-store__checkout-page .ec-cart-step--email,
 .ec-store__checkout-page:not([data-mh-member]):not(.ec-store__order-confirmation-page,.ec-store__confirmation-page,.ec-store__thank-you-page):not(:has(.ec-confirmation,.ec-cart__order-confirmation)),
 [data-mh-legacy-auth]{display:none!important}
 .ec-store__checkout-page:not([data-mh-member]) [data-mh-steps]{display:none!important}
 .ec-store__checkout-page [data-mh-loading-address].ec-cart-step--current > .ec-cart-step__wrap{
  opacity:0!important;max-height:0!important;overflow:hidden!important;pointer-events:none!important}
 .ec-store__checkout-page [data-mh-loading-address].ec-cart-step--current::before{
  content:'Checking Delivery Details…';display:block;padding:18px;border-radius:16px;background:#21151c;color:white;font:500 15px/1.5 Sora,Arial,sans-serif}
 
 
 .ec-store__cart-page:not(.ec-store__checkout-page) .ec-cart:not([data-mh-review]){display:none!important}
 .ec-store__cart-page:not(.ec-store__checkout-page):not(:has([data-mh-review]))::before{
 content:'Loading Shopping Cart…';display:block;color:#faf8fa;padding:20px;background:#1b1219;border-radius:14px;font:500 16px Sora,Arial,sans-serif}
 .ec-store__cart-page[data-mh-wait]:not(.ec-store__checkout-page):not(:has([data-mh-review]))::before{
 content:'Shopping Cart Could Not Load. Refresh This Page To Try Again.'}
 }
 `;
 // Keep account navigation inside Magma even when the store replaces a
 // control or inserts a sign-in form after initial render.
 const account=/^(?:sign in|log in|login|sign in to your account|create (?:an? )?account|register|sign up|forgot password|sign in with (?:google|facebook|apple))\??$/i;
 const authSelector='.ec-sign-in,.ec-login,.ec-account__sign-in,.ec-account__login,.ec-cart__sign-in,.ec-cart__login,[data-magma-account62-auth-login]';
 const route=el=>{
  const href=el.getAttribute('href')||'';
  const label=(el.getAttribute('aria-label')||el.textContent||'').trim().replace(/\s+/g,' ');
  const authPath=/(?:^|[\/#~!])(?:sign-?in|log-?in|register|signup|sign-up|forgot-password|create-account)(?:[\/?#]|$)/i.test(href);
  if(el.matches(authSelector)||authPath||account.test(label))return 'auth';
  if(/(?:^|[\/#~!])(?:account(?:\/(?:settings|orders|addresses))?|favorites|wishlist)\/?(?:\?|$)/i.test(href)){
   return /favorites|wishlist/i.test(href)?'wishlist':/orders/i.test(href)?'orders':/settings/i.test(href)?'details':/addresses/i.test(href)?'addresses':'home';
  }
 };
 const scope='.ec-store,.ec-store__cart-page,.ec-store__checkout-page,.ecwid-productBrowser,.ecwid-popup,.ecwid-overlay';
 const actions=authSelector+',a,button,[role=button]';
 function mark(el){
  if(!el?.closest(scope)||el.closest('.ec-cart-step--payment .ec-payment-details'))return;
  el.toggleAttribute('data-mh-legacy-auth',route(el)==='auth');
 }
 // Inspect only controls affected by the update. Category pages can have
 // hundreds of product links and frequent thumbnail changes.
 function inspect(node){
  if(node.nodeType!==Node.ELEMENT_NODE)return;
  if(node.matches(actions))mark(node);
  for(const el of node.querySelectorAll(actions))mark(el);
 }
 new MutationObserver(records=>{
  for(const change of records){
   mark((change.target.nodeType===Node.ELEMENT_NODE?change.target:change.target.parentElement)?.closest(actions));
   for(const node of change.addedNodes)inspect(node);
  }
 }).observe(document,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['href','aria-label']});
 if(document.documentElement)inspect(document.documentElement);
 function stop(e){e.preventDefault();e.stopImmediatePropagation();}
 for(const type of ['click','submit'])document.addEventListener(type,e=>{
  const el=e.target;
  if(!(el instanceof Element))return;
  if(el.closest('.ec-store__checkout-page:not([data-mh-member])')&&!el.closest('.ec-confirmation,.ec-store__order-confirmation-page,.ec-store__confirmation-page,.ec-store__thank-you-page'))return stop(e);
  if(el.closest('.ec-store__cart-page:not(.ec-store__checkout-page) .ec-cart-step--email .ec-cart__button--checkout')&&
     (!el.closest('[data-mh-signed-in]')||e.isTrusted))return stop(e);
  if(type==='submit'&&el.closest('.ec-store__cart-page:not(.ec-store__checkout-page)')&&!el.closest('[data-mh-signed-in]')&&
     !el.closest('.ec-cart-coupon')&&!e.submitter?.closest('.ec-cart-coupon'))return stop(e);
  if(el.closest(authSelector+',.ec-store__account-page,.ec-store__account-settings-page,[data-mh-legacy-auth]'))return stop(e);
  const link=el.closest('a,button,[role=button]');
  if(!link||!link.closest(scope))return;
  const tab=route(link);
  if(!tab)return;
  stop(e);
  if(tab!=='auth'&&e.isTrusted)parent.postMessage({type:'mh:account-route',tab},'https://www.magmahookah.com');
 },true);
 // Signal the host only when both the early privacy rules and the full
 // checkout skin have been installed. A reload starts with a fresh document.
 const ready=()=>{
  if(!css.isConnected||!document.getElementById('mh-fusion-stages'))return;
  parent.postMessage({type:'mh:theme-mounted'},'https://www.magmahookah.com');
  wait.disconnect();
 };
 const wait=new MutationObserver(ready);
 wait.observe(document,{childList:true,subtree:true});
 addEventListener('pageshow',ready);
 const mount=()=>{document.documentElement.append(css);ready();};
 if(document.documentElement)mount();
 else{
  const obs=new MutationObserver(()=>{if(document.documentElement){obs.disconnect();mount();}});
  obs.observe(document,{childList:true});
 }
})();
