// Limit the loading guard to the Magma storefront inside Wix.
(()=>{
 const q=new URL(location.href).searchParams;
 if(top===window||parent!==top||location.ancestorOrigins?.[0]!=='https://www.magmahookah.com'||
    q.get('compId')!=='TPASection_mhdutxbi'||q.get('viewMode')!=='site'||
    !['desktop','mobile'].includes(q.get('deviceType')))return;
 const css=document.createElement('style');
 css.textContent=`
 @layer mhCartPending {
 .ec-store__cart-page:not(.ec-store__checkout-page) .ec-cart:not([data-mh-review]){display:none!important}
 .ec-store__cart-page:not(.ec-store__checkout-page):not(:has([data-mh-review]))::before{
 content:'Loading Shopping Cart…';display:block;color:#faf8fa;padding:20px;background:#1b1219;border-radius:14px;font:500 16px Sora,Arial,sans-serif}
 .ec-store__cart-page[data-mh-wait]:not(.ec-store__checkout-page):not(:has([data-mh-review]))::before{
 content:'Shopping Cart Could Not Load. Refresh This Page To Try Again.'}
 }
 `;
 const mount=()=>document.documentElement.append(css);
 if(document.documentElement)mount();
 else{
  const obs=new MutationObserver(()=>{if(document.documentElement){obs.disconnect();mount();}});
  obs.observe(document,{childList:true});
 }
})();
