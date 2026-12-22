// The Wix slot must include both the address picker and the embedded checkout.
(()=>{
 const site='https://www.magmahookah.com',store='https://wix.ecwid.com';
 const id='TPASection_mhdutxbi',type='mh:checkout-fit';
 function valid(url){
  // Wix can create the frame before setting its URL.
  if(!url)return false;
  let u;
  try{u=new URL(url);}catch{return false;}
  const q=u.searchParams;
  return u.origin===store&&/^\/wix\/app\/(store|mobile)(\/|$)/.test(u.pathname)&&
   q.get('compId')===id&&q.get('viewMode')==='site'&&['desktop','mobile'].includes(q.get('deviceType'));
 }
 if(window===top){
  if(location.origin!==site)return;
  const style=document.createElement('style');
  const slot='#'+id+'[data-mh-fit]:not([data-mh-v3-account])';
  style.textContent=`
  ${slot}{display:flex!important;flex-direction:column!important;height:auto!important;max-height:none!important;min-height:0!important;box-sizing:border-box!important;padding-block:12px 32px!important;gap:16px!important}
  ${slot}>#mh-cart-preview{display:block!important;position:static!important;flex:none!important;padding:0!important;margin:0 auto!important;width:100%!important;box-sizing:border-box!important}
  ${slot}>iframe[data-mh-fit]{display:block!important;position:relative!important;inset:auto!important;margin:0!important;flex:none!important;width:100%!important;min-height:0!important;max-height:none!important;height:var(--mh-frame-h)!important}
  @media(max-width:760px){${slot}{gap:12px!important;padding-block:8px 32px!important}}
  `;
  document.head.append(style);
  let previous,box;
  function reset(){
   previous?.removeAttribute('data-mh-fit');previous?.style.removeProperty('--mh-frame-h');
   box?.removeAttribute('data-mh-fit');previous=box=null;
  }
  addEventListener('message',e=>{
   if(e.origin!==store||e.data?.type!==type)return;
   const f=document.querySelector('#'+id+' > iframe');
   if(!f||e.source!==f.contentWindow||!valid(f.src))return;
   const h=e.data.height;
   if(!Number.isSafeInteger(h)||h<0||h>100000)return;
   if(previous!==f||!h)reset();
   if(!h)return;
   previous=f;box=f.parentElement;
   box.setAttribute('data-mh-fit','');f.setAttribute('data-mh-fit','');
   f.style.setProperty('--mh-frame-h',h+'px','important');
  });
  let last,lastUrl;
  function connect(loaded){
   const f=document.querySelector('#'+id+' > iframe');
   const url=f?.src;
   if(last===f&&lastUrl===url&&loaded!==f)return;
   last=f;lastUrl=url;
   const allowed=valid(url);
   if(previous&&(previous!==f||!allowed))reset();
   if(allowed)f.contentWindow?.postMessage({type},store);
  }
  document.addEventListener('load',e=>{if(e.target.matches?.('#'+id+' > iframe'))connect(e.target);},true);
  connect();setInterval(connect,500);
  return;
 }
 if(parent!==top||location.ancestorOrigins?.[0]!==site||!valid(location.href))return;
 let queued=false,last,watched=[],deferred=false;
 function schedule(){if(!queued){queued=true;requestAnimationFrame(measure);}}
 const observer=new ResizeObserver(schedule);
 function measure(){
  queued=false;
  // Measure the in-flow content, never the iframe viewport or a 100% wrapper.
  // Some receipt layouts put totals and the return link after the order block.
  const boxes=[...document.querySelectorAll(
   '[data-mh-checkout-gate],[data-mh-cart-recovery],[data-mh-review],[data-mh-box=action],[data-mh-stage].ec-confirmation,'+
   '[data-mh-stage] :is(.ec-cart__body,.ec-cart__sidebar,.ec-cart-step--current,.ec-confirmation,.ec-cart__order,.ec-cart__body-inner,.ec-cart__sidebar-inner),'+
   '[data-mh-stage="4"] :is(section:has(>.ec-confirmation__title),.ec-cart-summary,.ec-confirmation__actions,.ec-confirmation__button),'+
   '[data-mh-stage="4"] :is(.ec-cart__order,.ec-cart-summary) ~ :is(a,button)'
  )];
  if(boxes.some((x,i)=>x!==watched[i])||boxes.length!==watched.length){
   observer.disconnect();watched=boxes;boxes.forEach(x=>observer.observe(x));
  }
  let bottom=0;
  for(const el of boxes){
   const r=el.getBoundingClientRect();
   if(r.width&&r.height)bottom=Math.max(bottom,r.bottom+scrollY);
  }
  const height=Math.ceil(bottom);
  // A new checkout step can mount one animation frame before the theme
  // marks its measurable content. Keep the previous height for that frame.
  if(!height&&last>0&&!deferred&&document.querySelector('.ec-store__checkout-page,.ec-confirmation')){
   deferred=true;schedule();return;
  }
  deferred=false;
  if(height!==last){last=height;parent.postMessage({type,height},site);}
 }
 addEventListener('message',e=>{if(e.source===parent&&e.origin===site&&e.data?.type===type){last=null;schedule();}});
 addEventListener('resize',schedule);
 addEventListener('pageshow',schedule);
 addEventListener('pagehide',()=>parent.postMessage({type,height:0},site));
 new MutationObserver(schedule).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['class','data-mh-stage','data-mh-review','data-mh-member','data-mh-signed-in']});
 schedule();
})();
