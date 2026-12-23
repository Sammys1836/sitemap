// Runs in the extension's isolated world. Only a shopper click can request
// the selected account address. The page receives no credentials.
(()=>{
 if(parent!==top||parent===window||location.ancestorOrigins?.[0]!=='https://www.magmahookah.com')return;
 document.addEventListener('click',async e=>{
  if(!e.isTrusted)return;
  const button=e.composedPath()[0];
  if(!button?.matches?.('button.go')||button.disabled||button.hidden||
     !button.getRootNode().host?.matches('[data-mh-review] > [data-mh-box="action"]'))return;
  let result='unavailable';
  try{
   const response=await chrome.runtime.sendMessage({kind:'mh-delivery-click'});
   if(response?.status==='ready'&&response.nonce){
    // Only arm on the actual native email button invoked synchronously by
    // Fusion after its own item, identity and required-field checks pass.
    setTimeout(()=>{
     const arm=event=>{
      const native=document.querySelectorAll('.ec-store__cart-page .ec-cart-step--email.ec-cart-step--current .ec-cart__button--checkout > button.form-control__button');
      if(!event.isTrusted&&native.length===1&&event.target===native[0]&&!native[0].disabled){
       chrome.runtime.sendMessage({kind:'mh-delivery-arm',nonce:response.nonce}).catch(()=>{});
      }
     };
     document.addEventListener('click',arm,true);
     button.dispatchEvent(new CustomEvent('mh-delivery-result',{detail:'ready'}));
     setTimeout(()=>document.removeEventListener('click',arm,true),0);
    },0);
    return;
   }
   if(['guest','phone','unit','unitSave','identity','empty','address','billing','changed','unavailable'].includes(response))result=response;
  }catch{}
  setTimeout(()=>button.dispatchEvent(new CustomEvent('mh-delivery-result',{detail:result})),0);
 },true);
})();
