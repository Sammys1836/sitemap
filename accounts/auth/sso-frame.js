;(()=>{
 const url=new URL(location.href),q=url.searchParams;
 const one=k=>q.getAll(k).length===1?q.get(k):null;
 if(window===parent||parent!==top||url.origin!=='https://wix.ecwid.com'||
    !/^\/wix\/app\/(store|mobile)(\/|$)/.test(url.pathname)||one('compId')!=='TPASection_mhdutxbi'||
    one('viewMode')!=='site'||!['mobile','desktop'].includes(one('deviceType'))||window.__mhPilot)return;
 window.__mhPilot=true;
 let busy=false;
 addEventListener('message',event=>{
  if(event.source!==parent||event.origin!=='https://www.magmahookah.com'||
     event.data?.kind!=='mh-sso-pilot'||event.ports.length!==1)return;
  const port=event.ports[0],api=window.Ecwid;
  const safe=()=>location.href===url.href&&api===window.Ecwid&&Number(api?.getOwnerId?.())===126092259&&
   !!api.Customer?.get&&typeof api.setSsoProfile==='function'&&
   document.querySelector('.ec-store__account-page')&&!document.querySelector('.ec-store__cart-page,.ec-store__checkout-page');
  if(busy||!safe()){port.postMessage('unavailable');port.close();return;}
  busy=true;
  let ended=false;
  function done(state='unavailable'){
   if(ended)return;
   ended=true;clearTimeout(timer);busy=false;port.postMessage(state);port.close();
  }
  const timer=setTimeout(()=>done(),10000);
  function read(fn){
   if(ended||!safe())return done();
   try{api.Customer.get(c=>{try{if(!ended&&safe())fn(c);else done();}catch{done();}});}catch{done();}
  }
  read(customer=>{
   if(customer)return done();
   port.onmessage=e=>{
    port.onmessage=null;
    read(active=>{
     if(active)return done();
     const {payload,id}=e.data;
     const [body,,stamp]=payload.split(' ');
     const data=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(body),c=>c.charCodeAt(0))));
     if(!/^[A-Za-z0-9+/]+=* [a-f0-9]{64} [0-9]{10}$/.test(payload)||Math.abs(Date.now()/1000-Number(stamp))>60||
        data.appClientId!=='custom-app-126092259-4'||!data.profile.email)return done();
     // Never initialize an empty SSO profile over a signed-in native customer.
     if(typeof window.ecwid_sso_profile==='undefined')window.ecwid_sso_profile='';
     api.setSsoProfile(payload);
     const confirm=()=>read(c=>{
      if(!c)return setTimeout(confirm,250);
      if(c.ownerId!==126092259||!Number.isSafeInteger(c.id)||c.id<=0||
         (id!==null&&id!==c.id)||c.email.trim().toLowerCase()!==data.profile.email)return done();
      window.__mhPilotCustomer=c.id;
      done('connected');
     });
     confirm();
    });
   };
   port.postMessage('guest');
  });
 });
})();
