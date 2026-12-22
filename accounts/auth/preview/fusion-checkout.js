// Private Wix preview only. Style the store's existing checkout without reading
// field values, touching provider frames or changing checkout actions.
(()=>{
 const q=new URL(location.href).searchParams;
 if(top===window||parent!==top||location.ancestorOrigins?.[0]!=='https://www.magmahookah.com'||
    location.origin!=='https://wix.ecwid.com'||!/^\/wix\/app\/(store|mobile)(\/|$)/.test(location.pathname)||
    q.get('compId')!=='TPASection_mhdutxbi'||q.get('viewMode')!=='site'||
    !['desktop','mobile'].includes(q.get('deviceType'))||document.getElementById('mh-fusion-stages'))return;
 const style=document.createElement('style');
 style.id='mh-fusion-stages';
 const scope='[data-mh-stage]';
 const rule=(s,declarations)=>scope+' '+s+'{'+declarations.split(';').filter(Boolean).map(v=>v+'!important').join(';')+'}';
 const panel='background:radial-gradient(ellipse 80% 330px at 100% 0,#75163444,transparent 80%),linear-gradient(135deg,#231f26,#141319 49%,#100f13);border:1px solid #49343e;border-radius:20px;box-sizing:border-box;box-shadow:inset 0 1px #ffffff08;color:#faf8fc;min-width:0;max-width:100%';
 const active='.ec-cart-step--current';
 const card=active+' > .ec-cart-step__wrap';
 const fields=':is(input.form-control__text,textarea.form-control__textarea,select.form-control__select)';
 const action=':is(.ec-form__row--continue button.form-control__button,button[data-magma-pay-theme-submit],.ec-cart__button--checkout > button,.ec-confirmation__button button)';
 // The storefront sometimes marks a wrapper and sometimes the radio label.
 // Paint a single card, leaving its hidden single-method control untouched.
 const group=':is([data-magma-ship-theme-row],[data-magma-pay-theme-option])';
 const radio=':is(label.ec-radiogroup__item,.ec-radio-group__item)';
 const option=':is('+radio+','+group+'):not('+group+' *,[data-magma-v15-payment-single],[data-magma-v15-payment-single] *)';
 const done='.ec-cart-step--done:not(.ec-cart-step--current) .ec-cart-step__block';
 const heading=':is([data-magma-pay-theme-heading],[data-magma-v15-stage-heading],.ec-confirmation__title)';
 style.textContent='@layer mhFusionStages{@media screen and (forced-colors:none){'+
 scope+'{--mh-space:clamp(16px,2.2vw,26px);font-family:Sora,Arial,sans-serif!important;color:#faf8fc!important}'+
 rule(':is(.ec-cart__body,.ec-cart__sidebar,.ec-cart__body-inner,.ec-cart__sidebar-inner,.ec-form__cell)','min-width:0;box-sizing:border-box')+
 rule(':is(.ec-cart-step,.ec-cart-summary,.ec-cart-item,.ec-page-title,.ec-confirmation__body,.ec-cart__order)','font-family:Sora,Arial,sans-serif;overflow-wrap:anywhere')+
 rule('.ec-cart','height:auto;min-height:0;max-height:none;box-sizing:border-box;max-width:100%')+
 rule(':is(.ec-cart__body,.ec-cart__sidebar,.ec-cart__body-inner,.ec-cart__sidebar-inner)','height:auto;min-height:0;max-height:none;position:static;overflow-wrap:anywhere')+
 '@media(max-width:760px){'+rule('.ec-cart','display:flex;flex-direction:column;gap:16px')+rule(':is(.ec-cart__body,.ec-cart__sidebar,.ec-cart__body-inner,.ec-cart__sidebar-inner)','margin-inline:0;width:100%;max-width:100%;flex:0 0 auto')+rule('.ec-cart__body','order:-1')+rule(active+' '+fields,'max-width:100%')+'}'+
 rule(card,panel+';padding:var(--mh-space)')+
 rule(done,'background:linear-gradient(110deg,#201c23,#15141a);border:1px solid #39323b;border-radius:15px;color:#e8e2ea;margin-block-end:14px')+
 rule(done+' .ec-cart-step__change','flex-shrink:0;max-width:45%;overflow-wrap:normal')+
 rule(card+' > .ec-cart-step__title:not(:has('+heading+'))','color:#faf9fc;font-weight:700;letter-spacing:-.5px')+
 rule(heading,'border-inline-start:3px solid #ff2859;padding-inline-start:12px;color:#fff;font:700 clamp(18px,2vw,22px)/1.28 Sora,Arial,sans-serif;letter-spacing:-.55px;overflow-wrap:anywhere')+
 rule(':is(.ec-cart-step__change,.ec-cart-step__change a,.ec-confirmation a,.ec-cart__order a,[data-magma-desktop-edit-cart])','color:#ff809d;text-underline-offset:3px')+
 rule(':is(.ec-form__title,.ec-radiogroup__title,.ec-cart-item__name)','color:#faf8fc;font-weight:600')+
 rule(active+' '+fields+':not([type=hidden])','color:#faf9fc;background-color:#100f14;border-color:#51424d;border-radius:11px;font-family:Sora,Arial,sans-serif;font-size:16px;box-sizing:border-box;max-width:100%;min-width:0;min-height:48px;caret-color:#ff5279')+
 rule(active+' input.form-control__text:-webkit-autofill','-webkit-text-fill-color:#faf8fc;-webkit-box-shadow:inset 0 0 0 1000px #100f14')+
 rule(active+' '+fields+':focus','border-color:#ff416c;box-shadow:0 0 0 2px #ff416c2b')+
 rule(active+' :is(.form-control--error input,[aria-invalid=true],[data-magma-v15-invalid])','border-color:#ff8299')+
 rule(':is(.form-control__error,.ec-form__error,.ec-cart-step__error)','color:#ff99ac;overflow-wrap:anywhere')+
 rule(':is([data-magma-v15-unit]:not([data-magma-v15-invalid]),[data-magma-pay-theme-billing])','background:#121016;border:1px solid #463640;border-radius:12px')+
 rule(active+' '+option,'box-sizing:border-box;max-width:100%;min-width:0;background:#141218;border:1px solid #453642;border-radius:13px;height:auto;max-height:none;min-height:50px;padding:14px;margin-block:8px;color:#f7f5fa;overflow-wrap:anywhere')+
 rule(active+' '+option+' '+radio,'border:0;background:transparent;box-shadow:none;min-width:0;width:100%;height:auto;max-height:none;margin:0;padding:0')+
 rule(active+' :is([data-magma-v15-rate-name],.ec-radiogroup__title,[data-magma-v15-payment-label])','min-width:0;white-space:normal;overflow-wrap:anywhere;word-break:normal')+
 rule(active+':not([data-magma-shipping-choice=pending]) '+option+':has(input[type=radio]:checked)','border-color:#f53764;background:linear-gradient(115deg,#65182e99,#38142088);box-shadow:inset 0 1px #ffffff0d')+
 rule('input:is([type=checkbox],[type=radio])','accent-color:#ff2556')+
 rule(action+':not(:disabled,[aria-disabled=true],.form-control--disabled *,.form-control--loading *)','background:linear-gradient(155deg,#ae183c,#4c0f20);border:1px solid #fa345f;border-radius:12px;color:white;font:600 15px/1.4 Sora,Arial,sans-serif;box-shadow:inset 0 1px #ffffff19;min-height:52px;max-width:100%;white-space:normal')+
 rule(':is(button,a,input,textarea,select):focus-visible','outline:2px solid #ff809c;outline-offset:2px')+
 rule(':is(.ec-cart__products,[data-magma-desktop-fallback-summary])',panel+';border-radius:18px 18px 0 0;border-bottom:0')+
 rule('table.ec-cart-summary','width:100%;border-spacing:0;background:#151319;border:1px solid #43303b;border-radius:0 0 18px 18px')+
 rule('.ec-cart-summary :is(td,th)','background:transparent;color:#e7e0e6;overflow-wrap:anywhere')+
 rule('.ec-cart-summary td:last-child:not(:only-child)','overflow-wrap:normal;word-break:normal;font-variant-numeric:tabular-nums')+
 rule('.ec-cart-summary__row--total > :is(td,th)','color:white;border-top:1px solid #49333e;font-weight:700')+
 rule(':is(.ec-cart__order,.ec-confirmation__order):not(.ec-cart__order .ec-confirmation__order)', 'border-color:#48313d;border-radius:14px;color:#faf8fc')+
 rule(':is(.ec-confirmation,section:has(>.ec-confirmation__title)) > .ec-cart__order','margin-block:16px')+
 rule(':is(.ec-confirmation,section:has(>.ec-confirmation__title)) > a:last-child','line-height:44px;overflow-wrap:anywhere;color:#ff809d')+
 '[data-mh-stage="4"].ec-confirmation,[data-mh-stage="4"] .ec-confirmation:not(.ec-confirmation .ec-confirmation),[data-mh-stage="4"] section:has(>.ec-confirmation__title):not(.ec-confirmation *){'+(panel+';padding:var(--mh-space)').split(';').map(v=>v+'!important').join(';')+'}'+
 '@media(hover:hover){'+rule(action+':enabled:not([aria-disabled=true],.form-control--disabled *,.form-control--loading *):hover','background:linear-gradient(155deg,#c42149,#68122c);border-color:#ff6082')+rule(option+':hover','border-color:#b64766')+'}'+
 '@media(max-width:760px){'+rule(card,'padding:16px;border-radius:16px')+rule(action,'width:100%')+rule('.ec-form__row--continue','margin-block-start:14px')+rule(active+' '+option,'padding:12px')+'}}}';
 // The older theme asks everyone to enter an address, even on a prefilled
 // form. Keep the live totals and every native validation control intact.
 style.textContent+=`
 html:has(#mh56-estimate) .ec-store__checkout-page[data-mh-stage="1"] .ec-cart table.ec-cart__summary:has(.ec-cart-summary__row--items):has(.ec-cart-summary__row--shipping)::after{
  content:"Shipping and tax are calculated after you confirm your address."!important}
 .ec-store__checkout-page .ec-cart-step--address.ec-cart-step--current > [data-mh-reviewing]{
  max-height:0!important;overflow:hidden!important;opacity:0!important;pointer-events:none!important;
  margin:0!important;padding:0!important;border-width:0!important}
 [data-mh-stage="2"] .ec-cart-step--address.ec-cart-step--done .ec-cart-step__change :is(a,button),
 [data-mh-stage="2"] .ec-cart-step--address.ec-cart-step--done :is(a,button).ec-cart-step__change{
  min-height:44px!important;min-width:44px!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;
  width:auto!important;margin:0!important;color:#ff91ab!important;font-weight:600!important}
 [data-mh-stage="1"] [data-mh-address-review]{display:block!important;margin:0 0 16px!important;color:#d7cdd5!important;font:400 14px/1.55 Sora,Arial,sans-serif!important;overflow-wrap:anywhere}
 `;
 const review=document.createElement('p');
 review.dataset.mhAddressReview='';
 review.textContent='Review your delivery details. Only update what’s missing or incorrect.';
 document.head.append(style);
 const names=['Delivery Details','Shipping Method','Payment','Order Confirmation'];
 const icons=['<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.6"/>','<path d="M2 17V5h12v12H8m6-9h4l4 5v4h-2m-6 0h2M2 17h2"/><circle cx="6" cy="17" r="2"/><circle cx="18" cy="17" r="2"/>','<rect x="2" y="5" width="20" height="14" rx="3"/><path d="M2 10h20M6 15h3"/>','<path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 11l2 2 4-4"/>'];
 const rail=document.createElement('div');
 rail.dataset.mhSteps='';
 const sh=rail.attachShadow({mode:'open'});
 sh.innerHTML=`<style>
 :host{display:block;box-sizing:border-box;width:100%;margin:0 auto 20px!important;font:500 14px/1.35 Sora,Arial,sans-serif}
 ol{padding:16px 12px;margin:0;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));background:radial-gradient(ellipse at 98% 0,#6a112c77,transparent 62%),linear-gradient(112deg,#251e25,#141319);border:1px solid #49333e;border-radius:18px;box-shadow:inset 0 1px #ffffff09}
 li{display:flex;align-items:center;justify-content:center;gap:10px;color:#c6bec8;text-align:center;font-size:13px;list-style:none;min-width:0}
 li+li{border-left:1px solid #ffffff14}
 svg{flex:none;width:20px;height:20px;padding:8px;border-radius:12px;border:1px solid #ffffff1c;background:#100d1244;box-sizing:content-box}
 [aria-current]{color:white;font-weight:650}
 [aria-current] svg{background:linear-gradient(145deg,#a01839,#4b1022);border-color:#fe426d;color:white}
 @media(max-width:900px){li{flex-direction:column;gap:6px;font-size:12px}ol{padding:12px 0}}
 @media(max-width:520px){li:last-child span{display:none}li:last-child:after{content:"Confirm"}:host{margin-bottom:12px!important}li{font-size:11px;justify-content:flex-start;padding:0 2px;overflow-wrap:anywhere}svg{width:18px;height:18px;padding:6px}span{max-width:68px}}
 @media(max-width:357px){li{font-size:10px}}
 @media print{ :host{display:none} }
 </style><ol aria-label="Checkout Progress">${names.map((name,i)=>'<li aria-label="'+name+'"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+icons[i]+'</svg><span>'+name+'</span></li>').join('')}</ol>`;
 let current,queued=false,editText;
 function editAddress(root){
  const link=root?.querySelector('.ec-cart-step--address.ec-cart-step--done .ec-cart-step__change :is(a,button),.ec-cart-step--address.ec-cart-step--done :is(a,button).ec-cart-step__change');
  if(editText&&link?.contains(editText.node)&&editText.node.data==='Edit')return;
  if(editText?.node.data==='Edit')editText.node.data=editText.original;
  editText=null;
  if(!link||!/^change address$/i.test(link.textContent.trim()))return;
  const walker=document.createTreeWalker(link,NodeFilter.SHOW_TEXT);
  while(walker.nextNode()){
   const node=walker.currentNode;
   if(!/^change address$/i.test(node.data.trim()))continue;
   editText={node,original:node.data};node.data='Edit';break;
  }
 }
 function refresh(){
  queued=false;
  const receipt=document.querySelector('.ec-store__order-confirmation-page,.ec-store__confirmation-page,.ec-store__thank-you-page,.ec-confirmation:not(.ec-store__account-page *,.ec-store__orders-page *,.ec-store__cart-page *)');
  const root=receipt?.closest('.ec-store')||receipt||document.querySelector('.ec-store__checkout-page');
  if(current!==root){current?.removeAttribute('data-mh-stage');rail.remove();current=root;}
  if(!root){editAddress(null);review.remove();return;}
  const step=root.querySelector('.ec-cart-step--current');
  const stage=receipt?4:step?.matches('.ec-cart-step--address')?1:step?.matches('.ec-cart-step--delivery')?2:step?.matches('.ec-cart-step--payment')?3:step?.matches('.ec-cart-step--confirmation')?4:0;
  editAddress(stage===2?root:null);
  if(root.dataset.mhStage!==String(stage))root.dataset.mhStage=stage;
  const wrap=stage===1&&step.querySelector('.ec-cart-step__wrap');
  const title=wrap&&wrap.querySelector('.ec-cart-step__title,[data-magma-v15-stage-heading],h2,h3');
  if(title&&title.parentElement===wrap){
   if(title.nextElementSibling!==review)title.after(review);
  }else review.remove();
  if(!stage){rail.remove();return;}
  sh.querySelectorAll('li').forEach((item,i)=>{if(i+1===stage)item.setAttribute('aria-current','step');else item.removeAttribute('aria-current');});
  if(root.matches('.ec-store__checkout-page')&&document.querySelector('[data-mh-checkout-gate]')&&!root.hasAttribute('data-mh-member')){rail.remove();return;}
  const anchor=root===receipt?root:root.querySelector('.ec-cart, .ec-confirmation')||root;
  if(rail.nextElementSibling!==anchor)anchor.before(rail);
 }
 function schedule(){if(!queued){queued=true;requestAnimationFrame(refresh);}}
 new MutationObserver(schedule).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class','data-mh-member']});
 refresh();
})();
