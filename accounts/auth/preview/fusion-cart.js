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
 let api,last,armed,painted=-1,back,seq=0,root,host,original,oldStyle,review=true;
 const price=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'});
 const css=`
 :host{display:block!important;color:#fbf9fc;font:500 14px/1.5 Sora,Arial,sans-serif;text-align:left;padding:6px 0 24px}
 *{box-sizing:border-box;min-width:0}
 main{display:grid;grid-template-columns:minmax(0,1.65fr) minmax(285px,1fr);gap:20px;align-items:start}
 section,aside{border:1px solid #46323b;border-radius:20px;overflow:hidden;background:radial-gradient(ellipse at 90% -40%,#63182d,transparent 63%),linear-gradient(130deg,#211e24,#100f14 85%);padding:23px}
 h1,h2,p{margin:0}h1,h2{font-size:21px;line-height:1.2;letter-spacing:-.6px}
 h1:before,h2:before{content:'';display:inline-block;height:1em;width:3px;margin-right:10px;background:#ff2556;vertical-align:-.1em;border-radius:4px}
 header,footer{display:flex;align-items:center;justify-content:space-between;gap:10px}
 small{color:#ffadbe;border-radius:16px;padding:4px 10px;background:#ff375519;border:1px solid #fa436533;font-size:12px}
 article{display:grid;align-items:center;grid-template-columns:82px minmax(0,1fr) auto;gap:16px;padding:20px 0;border-bottom:1px solid #ffffff14}
 figure{margin:0;display:grid;place-items:center;background:linear-gradient(145deg,#ffffff0e,#09090d);border:1px solid #ffffff18;border-radius:14px;height:82px;color:#ff7391}
 img{width:100%;height:80px;object-fit:contain;padding:5px}
 b{font-size:16px;overflow-wrap:anywhere}p{font-size:13px;color:#d0c7ce;overflow-wrap:anywhere;margin-top:5px}
 footer{margin-top:21px;padding-top:15px;border-top:1px solid #ffffff20;font-size:16px}
 footer b{font-size:21px}
 a,button{font:inherit;color:#ff839f;cursor:pointer;background:none;border:0;padding:0;min-height:44px;display:inline-flex;align-items:center;justify-content:center;text-decoration:none}
 button:hover,a:hover{color:white}
 .go{margin-top:20px;background:linear-gradient(160deg,#b5183c,#4c0e20);color:white;border:1px solid #ff3863;border-radius:12px;min-height:52px;font-weight:600;width:100%}
 .go:hover{background:#a21336}
 nav{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-top:8px}
 nav button{color:#eee}aside button:last-child{width:100%}
 :focus-visible{outline:2px solid #ff7591;outline-offset:2px}
 @media(max-width:760px){main{grid-template-columns:1fr;gap:12px}section,aside{padding:16px}article{grid-template-columns:60px 1fr;gap:10px}figure{height:60px;grid-row:span 2}img{height:58px}article>b{grid-column:2}h1,h2{font-size:18px}nav{font-size:13px;gap:4px}b{font-size:15px}}
 `;
 function restore(){
  if(original){
   if(oldStyle)original.style.setProperty('display',...oldStyle);
   else original.style.removeProperty('display');
  }
  host?.remove();host=original=oldStyle=null;
 }
 function native(edit){
  const node=original;
  review=false;restore();
  if(node?.isConnected){
   back=document.createElement('div');
   const r=back.attachShadow({mode:'open'});
   r.innerHTML='<style>'+css+'</style><button type="button">← Back To Shopping Cart</button>';
   r.querySelector('button').onclick=()=>{back.remove();review=true;paint();host?.scrollIntoView({block:'start'});};
   node.before(back);
  }
  const dest=node?.querySelector(edit?'.ec-cart__sidebar':'.ec-cart__body')||node;
  dest?.scrollIntoView({block:'start'});
 }
 function paint(){
  const next=page();
  if(next!==root){back?.remove();restore();root=next;review=true;}
  if(!safe()||!root||document.querySelector('.ec-store__checkout-page'))back?.remove();
  if(!root||!review||!safe()||!last||document.querySelector('.ec-store__checkout-page'))return restore();
  const node=root.querySelector('.ec-cart');
  if(!node||!Array.isArray(last.items)||last.items.some(i=>!i.product?.name||!Number.isSafeInteger(i.quantity)||i.quantity<1))return restore();
  if(host?.isConnected&&original===node&&painted===seq)return;
  restore();
  const el=document.createElement('div'),s=el.attachShadow({mode:'open'});
  el.id='mh-fusion-cart';painted=seq;
  s.innerHTML='<style>'+css+'</style><main><section><header><h1>Shopping Cart</h1><small></small></header><div></div><nav><a href="https://www.magmahookah.com/online-store" target="_top">← Continue Shopping</a><button type="button">Edit Items</button></nav></section><aside><h2>Order Summary</h2><footer>Subtotal <b></b></footer><p>Shipping, taxes and discounts are calculated at checkout.</p><button type="button" class="go">Continue To Checkout →</button><button type="button">Apply Promo Code</button></aside></main>';
  const $=v=>s.querySelector(v);
  const n=count(last);
  $('small').textContent=n+(n===1?' Item':' Items');
  if(!n){
   $('aside').remove();$('nav button').remove();$('div').innerHTML='<p>Your cart is empty.</p>';
  }else{
   $('footer b').textContent=Number.isFinite(last.subtotal)?price.format(last.subtotal):'At Checkout';
   const totals=last.items.map(i=>i.quantity*i.product.price);
   const priced=Math.abs(totals.reduce((a,b)=>a+b,0)-last.subtotal)<.01;
   for(const [j,i] of last.items.entries()){
    const p=i.product,row=document.createElement('article');
    row.innerHTML='<figure><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 7h18l-1 14H4zM8 10V6a4 4 0 0 1 8 0v4"/></svg></figure><div><b></b><p></p><p></p></div>';
    row.querySelector('b').textContent=p.name;
    row.querySelector('p').textContent=Object.entries(i.options||{}).filter(([,v])=>['string','number'].includes(typeof v)).map(([k,v])=>k+': '+v).join(' · ');
    row.querySelector('p:last-child').textContent='Qty '+i.quantity;
    if(priced){const b=document.createElement('b');b.textContent=price.format(totals[j]);row.append(b);}
    const src=p.mediaItem?.image160pxUrl||p.mediaItem?.image400pxUrl;
    if(/^https:\/\/(?:d2j6dbq0eux0bg\.cloudfront\.net|[\w.-]+\.ecwid\.com)\//.test(src)){
     const img=new Image();img.alt='';img.referrerPolicy='no-referrer';
     img.onload=()=>row.querySelector('figure').replaceChildren(img);img.src=src;
    }
    $('div').append(row);
   }
   $('nav button').onclick=()=>native(true);
   $('aside button:last-child').onclick=()=>native(true);
   $('.go').onclick=()=>native(false);
  }
  original=node;host=el;
  if(node.style.display)oldStyle=[node.style.display,node.style.getPropertyPriority('display')];
  node.before(el);node.style.setProperty('display','none','important');
 }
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
 function sync(){
  const next=window.Ecwid;
  if(next!==api&&next?.Cart?.get&&next.OnCartChanged?.add&&Number(next.getOwnerId?.())===owner){
   api=next;last=armed=null;
   next.OnCartChanged.add(c=>{if(api===next)receive(c,true)});
   const tag=++seq;
   next.Cart.get(c=>{if(tag===seq)receive(c,false)});
  }
  paint();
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
 setInterval(sync,400);sync();
})();
