// Extension-only. Ecwid owns the cart, checkout, validation and payment.
(()=>{
 const u=new URL(location.href),q=u.searchParams;
 if(top===window||parent!==top||u.origin!=='https://wix.ecwid.com'||
    !/^\/wix\/app\/(store|mobile)(\/|$)/.test(u.pathname)||
    q.get('compId')!=='TPASection_mhdutxbi'||q.get('viewMode')!=='site'||
    !['desktop','mobile'].includes(q.get('deviceType'))||
    location.ancestorOrigins?.[0]!=='https://www.magmahookah.com')return;
 const owner=126092259;
 const selector='.ec-store__cart-page:not(.ec-store__checkout-page)';
 const page=()=>document.querySelector(selector);
 const safe=()=>api===window.Ecwid&&Number(api?.getOwnerId?.())===owner;
 const count=c=>Array.isArray(c?.items)?c.items.reduce((v,x)=>v+x.quantity,0):NaN;
 let api,last,armed,seq=0,root,host,original,parts=[];
 const css=`
 :host{display:block;color:#fbf9fc;font:500 14px/1.5 Sora,Arial,sans-serif;min-width:0}
 *{box-sizing:border-box}header{display:flex;align-items:center;justify-content:space-between;gap:8px}
 h1,h2{margin:0;font-size:21px;line-height:1.25;letter-spacing:-.6px}
 h1:before,h2:before{content:'';display:inline-block;height:1em;width:3px;margin-right:10px;background:#ff2556;vertical-align:-.1em;border-radius:4px}
 small{color:#ffadbe;border-radius:16px;padding:4px 10px;background:#ff375519;border:1px solid #fa436533;font-size:12px;white-space:nowrap}
 p:empty{display:none} p{font-size:13px;color:#d0c7ce;margin:0 0 12px}
 a,button{font:inherit;color:#ff839f;cursor:pointer;background:none;border:0;padding:0;min-height:44px;display:inline-flex;align-items:center;text-decoration:none}
 button:hover,a:hover{color:white}
 .go{background:linear-gradient(160deg,#b5183c,#4c0e20);color:white;border:1px solid #ff3863;border-radius:12px;min-height:52px;font-weight:600;width:100%;justify-content:center}
 .go:hover{background:#a21336}
 :focus-visible{outline:2px solid #ff7591;outline-offset:2px}
 @media(max-width:760px){h1,h2{font-size:18px}}
 `;
 // Keep store-controlled nodes in place, including their event handlers, form
 // ownership, variant identity and error messages. Only change presentation.
 const layout=document.createElement('style');
 layout.textContent=`
 @layer mhReview{[data-mh-marketing]{display:none!important}}
 [data-mh-review]{--pad:22px;--gap:20px;isolation:isolate;align-items:start;grid-template-columns:minmax(0,1.55fr) minmax(305px,1fr);column-gap:var(--gap);padding:0;margin:0 auto;color:white}
 [data-mh-review] [data-mh-box]{box-sizing:border-box;min-width:0;max-width:100%}
 [data-mh-review] [data-mh-box=panel]{align-self:stretch;z-index:-1;pointer-events:none;border:1px solid #46323b;border-radius:20px;background:radial-gradient(ellipse at 90% -40%,#63182d,transparent 63%),linear-gradient(130deg,#211e24,#100f14 85%)}
 [data-mh-review] [data-mh-box=heading]{padding:var(--pad) var(--pad) 16px}
 [data-mh-review] [data-mh-box=action]{padding:16px var(--pad) var(--pad)}
 [data-mh-review] [data-mh-box=shop]{padding:6px var(--pad) 12px}
 
 [data-mh-review] [data-mh-box=contact]{padding-top:14px;color:#eee}
 [data-mh-review] [data-mh-box=contact] input[type=email]{max-width:100%;box-sizing:border-box}
 [data-mh-review] [data-mh-box=coupon]{padding-top:12px}
 [data-mh-review] .ec-cart-item__count select{cursor:pointer;color-scheme:dark}
 [data-mh-review] .ec-cart-item__control-inner{cursor:pointer}
 [data-mh-review] [data-mh-box=contact] label:has(>input[type=checkbox]:first-child):not(.form-control,.form-control__inline-label){display:flex;align-items:flex-start;gap:9px;line-height:1.5;min-height:36px;cursor:pointer}
 [data-mh-review] [data-mh-box=contact] label:has(>input[type=checkbox]:first-child):not(.form-control,.form-control__inline-label)>input[type=checkbox]{margin:2px 0 0;flex:none;accent-color:#f02555}
 [data-mh-review] .ec-cart-coupon__wrap{min-width:0}
 [data-mh-review] .ec-cart-coupon__input{min-width:0;flex:1}
 [data-mh-review] .ec-cart-coupon__button--apply button{min-height:44px}
 @media(max-width:760px){[data-mh-review]{--pad:14px;--gap:12px;grid-template-columns:minmax(0,1fr)}}
 `;
 layout.textContent+='@layer mhReview{[data-mh-review] :is(.ec-cart-coupon__input,.ec-cart-coupon__input input,.ec-cart-item__wrap){min-width:0!important;max-width:100%!important;box-sizing:border-box!important}[data-mh-review] [data-mh-box=contact] input[type=checkbox]{width:18px!important;height:18px!important;min-height:0!important}}';
 document.head.append(layout);
 const changes=new Map();
 function set(el,key,val){
  let map=changes.get(el);
  if(!map){map=new Map();changes.set(el,map);}
  if(!map.has(key))map.set(key,[el.style.getPropertyValue(key),el.style.getPropertyPriority(key)]);
  el.style.setProperty(key,val,'important');
 }
 function restore(){
  for(const [el,map] of changes){
   for(const [key,[v,p]] of map)if(v)el.style.setProperty(key,v,p);else el.style.removeProperty(key);
   el.removeAttribute('data-mh-box');
  }
  changes.clear();
  for(const el of parts)el.remove();
  original?.removeAttribute('data-mh-review');
  host=original=null;parts=[];snapshot=null;
 }
 function block(role,html=''){
  const el=document.createElement('div');
  el.dataset.mhBox=role;
  const shadow=el.attachShadow({mode:'open'});
  shadow.innerHTML='<style>'+css+'</style>'+html;
  original.append(el);parts.push(el);
  // Store resets on plain divs also affect shadow hosts.
  const pad=narrow.matches?'14px':'20px';
  set(el,'box-sizing','border-box');set(el,'min-width','0');set(el,'margin','0');
  set(el,'position','relative');set(el,'width','100%');
  if(role==='panel'){
   set(el,'align-self','stretch');set(el,'height','auto');
   set(el,'background','radial-gradient(ellipse at 90% -40%,#501526,transparent 65%),linear-gradient(135deg,#231f26,#100f14 85%)');
   set(el,'border','1px solid #46323b');set(el,'border-radius','18px');set(el,'z-index','-1');
  }else set(el,'padding',({heading:pad+' '+pad+' 14px',action:'16px '+pad+' '+pad,shop:'6px '+pad+' 10px'})[role]||'0');
  return el;
 }
 let busy=false,feedback='',verified=false,pending=true,cartRoute=false;
 let promotions=false,confirmedStep=null;
 const signIn='https://www.magmahookah.com/online-store/account?mhReturn=cart';
 const cartLink='https://www.magmahookah.com/online-store/cart';
 const memberLinks=`
  <div class="login">
   <a class="signin" target="_top" href="${signIn}">Sign In To Checkout <span aria-hidden="true">→</span></a>
   <a class="create" target="_top" href="${signIn}&amp;mhAuth=signup">Create Account</a>
  </div>`;
 const linkCSS=`<style>
 [hidden]{display:none!important}
 .login{display:grid;gap:10px;min-width:0}
 .login a,.back{border-radius:12px;justify-content:center;font-weight:600;text-align:center;line-height:1.35;gap:9px;min-height:48px;padding:10px}
 .signin{color:#fff;border:1px solid #ff3763;background:linear-gradient(157deg,#b5183c,#530e22);box-shadow:inset 0 1px #ffffff24}
 .signin:hover{background:linear-gradient(155deg,#cc1a44,#801332)}
 .create{color:#fff;background:#ffffff05;border:1px solid #ffffff36}
 .create:hover{border-color:#ff5478;background:#ff285914}
 .check{display:flex;justify-content:center;align-items:center;min-height:48px;color:#ecd6e1;font-size:14px}
 .back{margin-top:8px;padding:8px 0 0}
 </style>`;
 const gate=document.createElement('div');
 gate.dataset.mhCheckoutGate='';
 const entry=gate.attachShadow({mode:'open'});
 entry.innerHTML='<style>'+css+`
 section{box-sizing:border-box;max-width:480px;margin:16px auto 28px;padding:clamp(18px,4vw,28px);border:1px solid #51323f;border-radius:20px;background:radial-gradient(ellipse at top right,#481023,transparent 65%),linear-gradient(140deg,#231e24,#110f14)}
 h2{font-size:20px}p{margin:12px 0 20px;font-size:14px;line-height:1.55}
 </style>`+linkCSS+`<section><h2></h2><p></p>${memberLinks}
 <a class="back" target="_top" href="${cartLink}">← Back To Cart</a></section>`;
 let gateState='',unknown=true;
 // A returned payment form may no longer have a valid one-use checkout
 // ticket. Ask Wix to reopen the cart only after the form settles. No writes.
 let recoveryTimer,returnRoot,paymentReturn=false,settleUntil=0;
 const protectedView='.ec-store__order-confirmation-page,.ec-store__confirmation-page,.ec-store__thank-you-page,.ec-confirmation,.ec-cart__order-confirmation,.ec-cart-step--confirmation.ec-cart-step--current,[data-mh-stage="4"],.ec-cart-step--error,.ec-error,.ec-notice--error,[role="alert"]:not(:empty)';
 function recoverPayment(root){
  const eligible=()=>paymentReturn&&root?.isConnected&&safe()&&count(last)>0&&!pending&&(verified||unknown)&&
   root.dataset.mhAccess==='blocked'&&root.querySelector('.ec-cart-step--payment.ec-cart-step--current')&&
   !document.querySelector(protectedView);
  if(!eligible()){clearTimeout(recoveryTimer);returnRoot=null;return;}
  if(returnRoot===root)return;
  returnRoot=root;
  recoveryTimer=setTimeout(()=>{
   if(!eligible()||!gate.isConnected)return;
   const {port1,port2}=new MessageChannel();
   const end=setTimeout(()=>port1.close(),8000);
   port1.onmessage=()=>{
    clearTimeout(end);
    port1.postMessage(!!(eligible()&&gate.isConnected&&returnRoot===root));
    port1.close();
   };
   parent.postMessage({type:'mh:recover-payment-cart'},'https://www.magmahookah.com',[port2]);
  },1500);
 }
 function guardCheckout(){
  const checkout=document.querySelector('.ec-store__checkout-page');
  const receipt=document.querySelector('[data-mh-stage="4"]')||checkout?.matches('.ec-store__order-confirmation-page,.ec-store__confirmation-page,.ec-store__thank-you-page')||
   checkout?.querySelector('.ec-confirmation,.ec-cart__order-confirmation');
  const approved=checkout&&verified&&!pending&&checkout.dataset.mhAccess==='approved'&&
   !checkout.querySelector('.ec-cart-step--email.ec-cart-step--current');
  if(checkout)checkout.toggleAttribute('data-mh-member',!!approved);
  recoverPayment(checkout);
  if(!checkout||approved||receipt){gate.remove();return;}
  const state=pending||(paymentReturn&&verified&&Date.now()<settleUntil)?'waiting':unknown?'return':!verified?'signin':checkout.dataset.mhAccess==='checking'?'waiting':'cart';
  if(state!==gateState){
   gateState=state;
   entry.querySelector('h2').textContent=state==='signin'?'Sign In To Checkout':state==='waiting'?'Checking Your Account…':state==='return'?'Return To Cart':'Review Your Cart';
   entry.querySelector('p').textContent=state==='signin'?'Use your MagmaHookah account to continue. Your items will stay in your cart.':
    state==='return'?'Review your items in the cart. If you submitted payment, check your order status before trying again.':
    state==='waiting'?'Checking your cart and delivery details.':'Return to your cart to verify your saved delivery details before continuing.';
   entry.querySelector('.login').hidden=state!=='signin';
   entry.querySelector('.back').hidden=state==='waiting';
  }
  if(gate.parentElement!==checkout.parentElement||!gate.isConnected)checkout.before(gate);
 }
 // Marketing belongs in Account Details. Match only Ecwid's optional control
 // or its known labels, never a container's combined terms or age text.
 const marketingLabel=/^(?:sign up for our loyalty program (?:&|and) receive promotions|receive promotions|promotions|loyalty|subscribe to (?:our )?newsletter)(?:\s*\(optional\))?$/i;
 const marketingScope=':is(.ec-store__cart-page,.ec-store__checkout-page) input[type=checkbox]';
 const protectedControl='[required],[aria-required=true],.form-control--required,[data-magma-v15-unit],.ec-payment-details';
 const controls='input:not([type=hidden]),select,textarea,button,[role=checkbox],[role=alert],.form-control__error,.ec-cart__error,.ec-cart-step__error';
 const knownLabel=text=>text&&marketingLabel.test(text.trim().replace(/\s+/g,' '));
 function marketingBox(box){
  if(box.closest(protectedControl))return false;
  if(box.id==='form-control__checkbox-accept-marketing'||/^(?:acceptMarketing|accept-marketing|accept_marketing)$/.test(box.name))return true;
  if(!box.closest('.ec-cart__email,.ec-cart__agreement,.ec-cart-step--email'))return false;
  return knownLabel(box.getAttribute('aria-label'))||[...box.labels].some(label=>knownLabel(label.textContent));
 }
 // A remembered email can belong to someone else. Defer even an explicit
 // opt-in until the handoff has verified this cart's account.
 const allowMarketing=box=>verified&&!pending&&promotions&&
  (!!box.closest('.ec-store__checkout-page[data-mh-member]')||!!confirmedStep?.contains(box));
 // Correct a late store toggle before the form's own handlers can read it.
 for(const type of ['input','change'])document.addEventListener(type,e=>{
  const box=e.target;
  if(box.matches?.(marketingScope)&&marketingBox(box))box.checked=allowMarketing(box);
 },true);
 function syncMarketing(){
  const hide=new Set();
  let ready=true;
  for(const box of document.querySelectorAll(marketingScope)){
   if(!marketingBox(box))continue;
   hide.add(box);
   const field=box.closest('.form-control');
   const inline=field?.querySelector('.form-control__inline-label');
   if(inline&&knownLabel(inline.textContent)&&!inline.querySelector(controls))hide.add(inline);
   for(const el of [...box.labels,field,box.closest('.ec-cart__agreement')]){
    if(!el||el.querySelector('a[href]')||[...el.querySelectorAll(controls)].some(other=>other!==box))continue;
    if(el.matches('.ec-cart__agreement')&&!knownLabel(el.textContent)&&el.querySelector('label,.form-control'))continue;
    hide.add(el);
   }
   const optIn=allowMarketing(box);
   const changed=box.checked!==optIn;
   if(box.defaultChecked)box.defaultChecked=false;
   if(changed||box.checked!==optIn){
    box.checked=optIn;
    box.dispatchEvent(new Event('input',{bubbles:true}));
    box.dispatchEvent(new Event('change',{bubbles:true}));
   }
   if(!box.isConnected||box.checked!==optIn)ready=false;
  }
  for(const el of document.querySelectorAll('[data-mh-marketing]'))if(!hide.has(el))el.removeAttribute('data-mh-marketing');
  for(const el of hide)if(!el.hasAttribute('data-mh-marketing'))el.setAttribute('data-mh-marketing','');
  return ready;
 }
 // Never display an order contact from the store, even during a redraw or
 // an account change. Only show agreements to a verified Magma customer.
 const masked=new Map();
 function unmask(){
  for(const [el,[value,priority]] of masked){
   if(value)el.style.setProperty('display',value,priority);
   else el.style.removeProperty('display');
  }
  masked.clear();
 }
 function updateContact(){
  guardCheckout();
  const member=verified&&!pending;
  if(!member||!confirmedStep?.isConnected)confirmedStep=null;
  syncMarketing();
  const panel=original?.querySelector('[data-mh-box=action]')?.shadowRoot;
  if(panel){
   panel.querySelector('.login').hidden=member||pending;
   panel.querySelector('.check').hidden=!pending;
   panel.querySelector('.go').hidden=!member;
   panel.querySelector('.go').disabled=busy||!member;
   panel.querySelector('[role=status]').hidden=!member;
  }
  if(root)root.toggleAttribute('data-mh-signed-in',member);
  const wanted=new Set();
  const consent='input[type=checkbox],input[type=radio],.ec-cart__agreement,.ec-cart__custom-fields,[role=checkbox],select[required],textarea[required],[role=alert],.form-control__error,.ec-cart__error,.ec-cart-step__error';
  function walk(el){
   if(el.hasAttribute('data-mh-marketing'))return;
   if(el.matches('.form-control,label')&&el.querySelector('input[type=email],#ec-cart-email-input')&&!el.querySelector('input[type=checkbox],input[type=radio]')){wanted.add(el);return;}
   if(el.matches(consent))return;
   if(![...el.querySelectorAll(consent)].some(child=>!child.closest('[data-mh-marketing]'))){wanted.add(el);return;}
   if(el.matches('label,.form-control,.form-control__inline-label')&&!el.querySelector('input[type=email],#ec-cart-email-input'))return;
   for(const child of el.children)walk(child);
  }
  for(const email of root?.querySelectorAll('.ec-cart-step--email .ec-cart__email')||[]){
   if(member)walk(email);else wanted.add(email);
  }
  if(masked.size===wanted.size&&[...wanted].every(el=>masked.has(el)&&el.style.display==='none'))return;
  unmask();
  for(const el of wanted){
   masked.set(el,[el.style.display,el.style.getPropertyPriority('display')]);
   el.style.setProperty('display','none','important');
  }
 }
 let attempted=false,login,routeTimer,deadline;
 const recovery=document.createElement('div');
 recovery.dataset.mhCartRecovery='';
 recovery.setAttribute('role','status');
 function cartUnavailable(){
  if(!login?.isConnected||!cartRoute||page()||document.querySelector('.ec-store__checkout-page'))return;
  recovery.innerHTML='Your cart couldn’t load. <a target="_top" href="https://www.magmahookah.com/online-store/cart">Reload Cart</a> · <a target="_top" href="https://www.magmahookah.com/online-store/account">My Account</a>';
 }
 function recoverCart(){
  const view=cartRoute&&window.Ecwid?.openPage&&Number(window.Ecwid?.getOwnerId?.())===owner&&!page()&&!document.querySelector('.ec-store__checkout-page')&&
   document.querySelector('.ec-store__account-page,.ec-store__account-settings-page,[data-magma-account62],.ecwid-productBrowser-AccountSettingsPage');
  const stale=view&&view.querySelector('input[type=password],.ec-sign-in,.ec-account__sign-in,[data-magma-account62-panel]')?view:null;
  if(stale===login)return;
  clearTimeout(routeTimer);clearTimeout(deadline);
  login?.removeAttribute('data-mh-returning');
  login=stale;
  recovery.remove();
  if(!login)return;
  login.setAttribute('data-mh-returning','');
  login.before(recovery);
  if(attempted)return cartUnavailable();
  recovery.textContent='Opening Shopping Cart…';
  // Wix may briefly retain the account frame while routing. Only recover a
  // persistent mismatch on the parent cart URL, once per visit. Opening
  // the cart itself requires no account data and works for guests too.
  routeTimer=setTimeout(()=>{
   if(!login?.isConnected||!cartRoute||page()||document.querySelector('.ec-store__checkout-page')||
      Number(window.Ecwid?.getOwnerId?.())!==owner||!window.Ecwid?.openPage)return recoverCart();
   attempted=true;
   deadline=setTimeout(cartUnavailable,3500);
   try{window.Ecwid.openPage('cart');}catch{clearTimeout(deadline);cartUnavailable();}
  },350);
 }
 layout.textContent+=`[data-mh-returning]{display:none!important}
 [data-mh-cart-recovery]{padding:16px;background:#20171c;border:1px solid #46323b;border-radius:14px;color:#faf8fa;font:500 14px/1.5 Sora,Arial,sans-serif}
 [data-mh-cart-recovery] a{display:inline-flex;align-items:center;min-height:44px;color:#ff8ba7}`;
 let timeout;
 function expire(){unknown=true;pending=false;verified=false;updateContact();}
 timeout=setTimeout(expire,6000);
 addEventListener('message',e=>{
  if(e.source!==parent||e.origin!=='https://www.magmahookah.com'||e.data?.type!=='mh:order-contact')return;
  clearTimeout(timeout);
  if(!paymentReturn&&e.data.paymentReturn===true)settleUntil=Date.now()+4500;
  paymentReturn=e.data.paymentReturn===true;
  unknown=e.data.unknown===true;
  pending=e.data.pending===true;
  if(pending)timeout=setTimeout(expire,6000);
  cartRoute=e.data.cart===true;
  if(!cartRoute)attempted=false;
  verified=e.data.verified===true;
  promotions=verified&&!pending&&e.data.promotions===true;
  if(!verified||pending){busy=false;feedback='';}
  updateContact();recoverCart();
 });
 function requestContact(){parent.postMessage({type:'mh:contact-ready'},'https://www.magmahookah.com');}
 addEventListener('pagehide',()=>{
  clearTimeout(timeout);
  verified=false;pending=true;unknown=true;promotions=false;
  guardCheckout();
 });
 addEventListener('pageshow',event=>{
  if(!event.persisted)return;
  clearTimeout(timeout);
  timeout=setTimeout(expire,6000);
  requestContact();
 });
 requestContact();
 function report(message,waiting=false){
  busy=waiting;feedback=message;
  if(!waiting)confirmedStep=null;
  const panel=original?.querySelector('[data-mh-box="action"]')?.shadowRoot;
  if(panel){
   panel.querySelector('[role=status]').textContent=message;
   panel.querySelector('.go').disabled=waiting||!verified||pending;
  }
 }
 const signature=c=>JSON.stringify([c?.cartId,c?.items?.map(i=>[i.product?.id,i.product?.variation,i.quantity,i.options]),c?.subtotal]);
 async function checkout(e){
  if(!e.isTrusted||!verified||pending||busy||!safe()||!original||!count(last))return;
  const node=original,button=e.currentTarget,order=signature(last),cartRoot=root;
  const current=()=>verified&&!pending&&safe()&&page()===cartRoot&&node.isConnected&&node===original&&
   order===signature(last)&&!document.querySelector('.ec-store__checkout-page');
  report('Preparing delivery details…',true);
  const outcome=await new Promise(resolve=>{
   const done=event=>{clearTimeout(timer);resolve(event.detail);};
   const timer=setTimeout(()=>{button.removeEventListener('mh-delivery-result',done);resolve('unavailable');},22000);
   button.addEventListener('mh-delivery-result',done,{once:true});
  });
  if(!current())return report('Your cart changed. Review it before continuing.');
  if(outcome==='guest'){pending=false;verified=false;updateContact();return report('');}
  if(outcome==='phone')return report('Update the phone number under Ship To → Manage Addresses.');
  if(outcome==='identity')return report('This cart belongs to a different account. Return to My Account and check your sign-in.');
  if(outcome==='billing')return report('Couldn’t set your billing address. Refresh your cart and try again.');
  if(outcome==='unitSave')return report('Couldn’t save your unit confirmation. Please try again.');
  if(outcome==='unit')return report('Please confirm the unit details under Ship To.');
  if(outcome==='changed')return report('Your saved address changed. Refresh and review it.');
  if(outcome==='empty')return report('Your cart is empty. Add an item to continue.');
  if(outcome==='address')return report('Check your saved address under Ship To before continuing.');
  if(outcome!=='ready')return report('Couldn’t verify your cart. Refresh this page to try again.');
  const step=node.querySelector('.ec-cart-step--email.ec-cart-step--current');
  const email=step?.querySelector('.ec-cart__email :is(input#ec-cart-email-input,input[type=email])');
  if(!email||!email.value.trim()||!email.validity.valid||email.getAttribute('aria-invalid')==='true')
   return report('Couldn’t verify your account details. Refresh this page and try again.');
  const missing=step?.querySelector('input:required:invalid,select:required:invalid,textarea:required:invalid,[aria-required=true][type=checkbox]:not(:checked)');
  if(missing){missing.focus();return report('Complete the required fields before continuing.');}
  const buttons=step?.querySelectorAll('.ec-cart__button--checkout > button.form-control__button');
  if(buttons?.length!==1||buttons[0].matches(':disabled,[aria-disabled=true]')||
     buttons[0].closest('.form-control--loading,.form-control--disabled')||!current())
   return report('Complete the required fields or wait for the cart to finish updating.');
  confirmedStep=step;
  if(!syncMarketing()||!buttons[0].isConnected||!current())
   return report('Your cart changed. Review it before continuing.');
  // Only invoke Ecwid's email-step action. Never submit delivery, payment or order forms.

  report('Opening checkout…',true);
  try{buttons[0].click();}catch{return report('Checkout could not start. Please try again.');}
  setTimeout(()=>{
   if(busy&&original===node&&page()===cartRoot)report('Check for a message from the store before trying again.');
  },9000);
 }
 let snapshot;
 const narrow=matchMedia('(max-width:760px)');
 function paint(){
  const next=page();
  if(next!==root){
   unmask();
   restore();root=next;busy=false;feedback='';updateContact();
   if(root){
    const target=root;
    setTimeout(()=>{if(root===target&&!host)target.setAttribute('data-mh-wait','');},9000);
   }
  }
  recoverCart();updateContact();
  if(!root||!safe()||!last||document.querySelector('.ec-store__checkout-page'))return restore();
  const node=root.querySelector('.ec-cart');
  if(!node)return restore();
  const n=count(last);
  const items=node.querySelector('.ec-cart__products')||node.querySelector('.ec-cart-item')?.parentElement;
  const total=node.querySelector('.ec-cart__summary,.ec-cart-summary,.ec-cart__total,.ec-cart__total-row,[data-magma-cart-total-row]');
  const summary=total?.closest('table')||total;
  // Ecwid can leave both responsive forms in the cart during a redraw.
  const forms=[...node.querySelectorAll('.ec-cart-coupon')].filter(el=>!el.closest('[hidden],[aria-hidden=true]'));
  const form=forms.find(el=>el.closest(narrow.matches?'.ec-cart-step--current':'.ec-cart__sidebar'))||forms[0];
  const coupon=form?.closest('.ec-cart__credits-and-coupons')||form||node.querySelector('.ec-cart__credits-and-coupons');
  if(n&&(!items||!summary||items===node))return restore();
  if(!n&&node.querySelector('.ec-cart-item'))return restore();
  const mobile=narrow.matches;
  const step=node.querySelector('.ec-cart-step--email.ec-cart-step--current');
  const contact=step?.querySelector('.ec-cart__email');
  const extra=step?[...step.querySelectorAll('.ec-cart__agreement,.ec-cart__message,.ec-cart__error,.ec-cart-step__error,.ec-cart__custom-fields,[role=alert],input[required]:not([type=hidden]),input[type=checkbox],textarea[required],select[required]')].map(el=>el.closest('.ec-cart__agreement,.ec-cart__custom-fields,label,.form-control')||el).filter(el=>!el.closest('.ec-cart__button--checkout,.ec-cart__credits-and-coupons,.ec-cart-coupon')):[];
  const keep=n?[items,summary,coupon,contact,...extra].filter((el,i,a)=>el&&el!==node&&a.indexOf(el)===i&&!a.some(other=>other&&other!==el&&other!==node&&other.contains(el))):[];
  if(n&&!keep.includes(items))return restore();
  const paths=new Set([node]);
  for(const el of keep)for(let p=el.parentElement;p&&p!==node;p=p.parentElement)paths.add(p);
  const others=[...paths].flatMap(p=>[...p.children].filter(e=>!paths.has(e)&&!keep.includes(e)&&!parts.includes(e)));
  // Leave the native view accessible if the store needs a cart-level
  // validation response or opens an interactive dialog outside the panels.
  for(const e of [...others])if(e.matches('[role=dialog],dialog[open]')||e.querySelector('[role=dialog],dialog[open]'))others.splice(others.indexOf(e),1);
  const key=[node,mobile,!!n,...keep,...paths,...others];
  if(snapshot&&key.length===snapshot.length&&key.every((x,i)=>x===snapshot[i])&&parts.every(x=>x.isConnected)){
   const badge=host.shadowRoot.querySelector('small'),label=n+(n===1?' Item':' Items');
   if(badge.textContent!==label)badge.textContent=label;
   return;
  }
  restore();original=node;snapshot=key;
  const place=(el,col,row)=>{
   set(el,'grid-column',String(mobile?1:col));set(el,'grid-row',row);
  };
  // Let both desktop and phone layouts keep the store's live coupon form.
  for(const p of paths)if(p!==node)set(p,'display','contents');
  for(const el of others)set(el,'display','none');
  node.setAttribute('data-mh-review','');
  set(node,'display','grid');set(node,'width','100%');
  set(node,'grid-template-columns',mobile?'minmax(0,1fr)':'minmax(0,1.55fr) minmax(305px,1fr)');
  set(node,'gap','0 20px');set(node,'align-items','start');
  const actionRow=(mobile?4:0)+keep.length+1;
  const end=mobile||!n?3:actionRow+1;
  set(node,'box-sizing','border-box');set(node,'margin','0 auto');set(node,'padding','0');
  set(node,'height','auto');set(node,'min-height','0');set(node,'max-width','1120px');
  set(node,'background','transparent');set(node,'grid-template-rows',mobile||!n?'none':'repeat('+actionRow+', auto) minmax(0,1fr)');
  set(node,'grid-auto-rows','auto');set(node,'align-content','start');
  set(node,'--pad',mobile?'14px':'20px');
  place(block('panel'),1,'1 / '+(end+1));
  host=block('heading','<header><h1>Shopping Cart</h1><small aria-live="polite">'+n+(n===1?' Item':' Items')+'</small></header>');
  host.id='mh-fusion-cart';place(host,1,'1');
  const shop=block('shop',(n?'':'<p>Your cart is empty.</p>')+'<a href="https://www.magmahookah.com/online-store" target="_top">← Continue Shopping</a>');
  place(shop,1,mobile||!n?String(end):'2 / '+(end+1));
  if(!mobile&&n)set(shop,'align-self','end');
  if(!n){set(node,'grid-template-columns','minmax(0,1fr)');return;}
  const offset=mobile?4:0;
  if(mobile){const spacer=block('gap');set(spacer,'height','12px');place(spacer,1,'4');}

  // A tall product list can span the flexible row below the summary. That way
  // the browser never distributes its extra height between the checkout controls.
  place(block('panel'),2,(offset+1)+' / '+(actionRow+1));
  place(block('heading','<h2>Order Summary</h2>'),2,String(offset+1));
  for(const el of keep){
   const products=el===items;
   el.dataset.mhBox=products?'items':el===coupon?'coupon':el===summary?'totals':'contact';
   place(el,products?1:2,products?'2 / '+(mobile?end:end+1):String(offset+1+keep.indexOf(el)));
   if(el===items)set(el,'border-radius','14px');
   if(el===summary)set(el,'border-radius','12px');
   set(el,'min-width','0');set(el,'width','calc(100% - 2 * var(--pad))');
   set(el,'margin',products||el===summary?'0 var(--pad)':'14px var(--pad) 0');
   // The desktop link occupies a 44px tap target plus 16px of vertical padding.
   if(products&&!mobile)set(el,'margin-bottom','60px');
   set(el,'position','relative');set(el,'inset','auto');
   set(el,'height','auto');set(el,'min-height','0');set(el,'max-width','calc(100% - 2 * var(--pad))');
   if(!products&&el!==summary)set(el,'padding-block','0');
   set(el,'overflow-wrap','anywhere');set(el,'box-sizing','border-box');
  }
  const action=block('action',linkCSS+'<div class="check">Checking Your Account…</div><p role="status" hidden></p><button type="button" class="go" disabled hidden>Continue To Checkout →</button>'+memberLinks);
  place(action,2,String(actionRow));action.shadowRoot.querySelector('button').onclick=checkout;report(feedback,busy);updateContact();
 }
 narrow.addEventListener('change',paint);
 function receive(c,event){
  if(!safe()||!Number.isSafeInteger(count(c)))return;
  const go=event&&armed&&Date.now()<armed.until&&armed.path===location.href&&count(c)>armed.qty;
  last=c;seq++;
  if(go){
   armed=null;
   if(!page()&&!document.querySelector('.ec-store__checkout-page')&&api.openPage)api.openPage('cart');
  }
  paint();
 }
 // Compare only the visible billing name with Ecwid's current billing record.
 // A shopper can still enter a different billing name from the shipping name.
 let billingCheck,checkingName=false;
 const nameNotice=document.createElement('p');
 nameNotice.setAttribute('role','status');
 nameNotice.style.cssText='color:#ffadbe;padding:12px 0';
 nameNotice.textContent='The billing name does not match the cart. Review your billing name before payment.';
 const cleanName=v=>String(v||'').normalize('NFC').trim().replace(/\s+/g,' ').toLowerCase();
 function billingField(){
  const step=document.querySelector('.ec-store__checkout-page[data-mh-member] .ec-cart-step--payment.ec-cart-step--current');
  if(!step)return null;
  const fields=[...step.querySelectorAll('input[type=text],input:not([type])')].filter(el=>
   el.getClientRects().length&&!el.disabled&&(
    el.autocomplete==='billing name'||el.closest('.ec-form__cell--name,.form-control--type-name')||
    [el.placeholder,el.getAttribute('aria-label'),el.closest('label')?.textContent,el.closest('.ec-form__cell')?.querySelector('.ec-form__label,.ec-header-h6')?.textContent].some(v=>/^(first and last name|full name)\s*\*?$/i.test(v?.trim()||''))));
  return fields.length===1?fields[0]:null;
 }
 function compareName(){
  const field=billingField();
  if(!field||!safe()){billingCheck=null;nameNotice.remove();return;}
  const name=cleanName(field.value);
  if(checkingName||!name||billingCheck?.field===field&&billingCheck.name===name&&Date.now()-billingCheck.time<1500)return;
  checkingName=true;
  const source=api;
  const deadline=setTimeout(()=>{checkingName=false;},1300);
  try{source.Cart.get(cart=>{
   clearTimeout(deadline);checkingName=false;
   if(api!==source||field!==billingField()||name!==cleanName(field.value))return;
   const person=cart?.billingPerson;
   const saved=cleanName(person?.name);
   const separate=person?.firstName&&person?.lastName?cleanName(person.firstName+' '+person.lastName):'';
   const conflict=!!((saved&&saved!==name)||(separate&&separate!==name));
   billingCheck={field,name,time:Date.now(),conflict};
   if(conflict&&!nameNotice.isConnected)field.closest('.ec-cart-step--payment').prepend(nameNotice);
   if(!conflict)nameNotice.remove();
  });}catch{clearTimeout(deadline);checkingName=false;}
 }
 function guardName(e){
  if(!billingCheck?.conflict||billingField()!==billingCheck.field)return;
  const step=billingCheck.field.closest('.ec-cart-step--payment');
  if(!step.contains(e.target)||e.type==='click'&&!e.target.closest('.ec-form__row--continue button,button[data-magma-pay-theme-submit],button[type=submit]'))return;
  e.preventDefault();e.stopImmediatePropagation();
  nameNotice.scrollIntoView({block:'center'});
  billingCheck.time=0;compareName();
 }
 document.addEventListener('click',guardName,true);
 document.addEventListener('submit',guardName,true);
 function sync(){
  const next=window.Ecwid;
  if(next!==api&&next?.Cart?.get&&next.OnCartChanged?.add&&Number(next.getOwnerId?.())===owner){
   api=next;last=armed=null;
   next.OnCartChanged.add(c=>{if(api===next)receive(c,true)});
   const tag=++seq;
   next.Cart.get(c=>{if(tag===seq)receive(c,false)});
  }
  paint();compareName();
 }
 document.addEventListener('click',e=>{
  if(page()||!last||!safe()||document.querySelector('.ec-store__checkout-page'))return;
  const btn=e.target.closest?.('button,[role=button],[data-magma-signature-native]');
  if(!btn)return;
  armed=null;
  if(/buy now/i.test(btn.innerText))return;
  if(btn.closest('.details-product-purchase__add-to-bag,.grid-product__button,[data-magma-signature-native]')||/^add to (cart|bag)$/i.test(btn.innerText.trim()))
   armed={qty:count(last),path:location.href,until:Date.now()+8000};
 },true);
 new MutationObserver(()=>{if(page()!==root||original&&!original.isConnected||!original&&root)paint();else updateContact();}).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['class','data-mh-access','checked','required','aria-required','aria-label']});
 setInterval(sync,400);sync();
})();
