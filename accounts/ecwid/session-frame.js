// Native store actions only. Never relay order details, session tokens or credentials.
;(()=>{
 const u=new URL(location.href), q=u.searchParams;
 const single=k=>q.getAll(k).length===1?q.get(k):null;
 if(window===parent||parent!==top||u.origin!=='https://wix.ecwid.com'||
    !/^\/wix\/app\/(?:store|mobile)(?:\/|$)/.test(u.pathname)||
    single('compId')!=='TPASection_mhdutxbi'||single('viewMode')!=='site'||
    !['mobile','desktop'].includes(single('deviceType'))||window.__mhAccountSession)return;
 window.__mhAccountSession=true;
 const actions=['orders','wishlist','logout'];
 let pending=false;
 const owner=126092259;
 addEventListener('message',event=>{
  if(event.source!==parent||event.origin!=='https://www.magmahookah.com'||
     event.data?.kind!=='mh-customer-action-1'||event.ports.length!==1)return;
  const {action,nonce,digest}=event.data, port=event.ports[0], api=window.Ecwid;
  const done=outcome=>{port.postMessage(outcome);port.close();};
  if(!actions.includes(action)||pending||!api?.Customer?.get||
     !/^[a-f0-9-]{36}$/.test(nonce)||!/^[a-f0-9]{64}$/.test(digest)||
     Number(api.getOwnerId?.())!==owner||
     document.querySelector('.ec-store__cart-page,.ec-store__checkout-page')||
     !document.querySelector('.ec-store__account-page'))return done('unavailable');
  pending=true;
  let timer,finished=false;
  function finish(v){if(finished)return;finished=true;clearTimeout(timer);pending=false;done(v);}
  timer=setTimeout(()=>finish('unavailable'),6000);
  try{
   api.Customer.get(async c=>{
    try{
     if(finished)return;
     if(!c)return finish('guest');
     if(c.ownerId!==owner||!Number.isSafeInteger(c.id)||c.id<=0||!c.email)return finish('unavailable');
     const data=new TextEncoder().encode(nonce+'|'+c.email.trim().toLowerCase());
     const hashed=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)),v=>v.toString(16).padStart(2,'0')).join('');
     if(finished)return;
     if(hashed!==digest)return finish('different');
     api.Customer.get(active=>{
      try{
       if(finished)return;
       if(!active||active.id!==c.id||active.ownerId!==owner||active.email!==c.email||
          document.querySelector('.ec-store__cart-page,.ec-store__checkout-page'))return finish('different');
       if(action==='logout'&&window.__mhPilotCustomer===active.id&&typeof api.setSsoProfile==='function'){
        api.setSsoProfile('');
        const check=()=>{if(!finished)api.Customer.get(now=>{
         if(finished)return;
         if(!now){delete window.__mhPilotCustomer;finish('ok');}
         else if(now.id!==active.id)finish('different');
         else setTimeout(check,200);
        });};
        check();return;
       }
       if(action==='logout')return api.Customer.signOut(ok=>finish(ok===true?'ok':'unavailable'));
       if(action==='wishlist')api.openPage('account/favorites');
       else (document.querySelector('.ec-cart__body')||document.querySelector('.ec-store__account-page'))?.scrollIntoView({block:'start'});
       finish('ok');
      }catch{finish('unavailable');}
     });
    }catch{finish('unavailable');}
   });
  }catch{finish('unavailable');}
 });
})();
