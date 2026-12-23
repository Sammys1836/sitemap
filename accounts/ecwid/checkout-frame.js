// Optional handoff from the signed-in first-party dashboard. Never sign a guest
// in or submit checkout. An explicit cart address selection can also start billing from the
// verified member’s selected shipping address. Manual address edits stay separate.
;(() => {
  'use strict';
  const site = 'https://www.magmahookah.com', owner = 126092259;
  const protocol = 'mh:shipping-address:1';
  const selector = '.ec-store__cart-page:not(.ec-store__checkout-page) .ec-cart-step--email.ec-cart-step--current .ec-cart__email :is(input#ec-cart-email-input,input[type=email])';
  const validFrame = () => {
    const u = new URL(location.href), p = u.searchParams;
    const exact = k => p.getAll(k).length === 1 && p.get(k);
    return parent !== window && parent === top && u.origin === 'https://wix.ecwid.com' &&
      exact('viewMode') === 'site' && exact('compId') === 'TPASection_mhdutxbi' &&
      ['desktop','mobile'].includes(exact('deviceType')) &&
      (/^\/wix\/app\/store(?:\/|$)/.test(u.pathname) ||
        (exact('deviceType') === 'mobile' && /^\/wix\/app\/mobile(?:\/|$)/.test(u.pathname)));
  };
  const guard = Symbol.for(protocol);
  if (!validFrame() || window[guard]) return;
  window[guard] = true;
  const normalize = s => typeof s === 'string' ? s.trim().toLowerCase() : '';
  const positive = n => Number.isSafeInteger(n) && n > 0;
  const ensure = condition => { if (!condition) throw new Error('Cart unavailable'); };
  function shippingPerson(a) {
    for (const [name, size] of Object.entries({ recipient:180, line1:180, line2:180, city:90,
      state:90, zip:20, country:2, phone:40 })) {
      const v = a?.[name];
      ensure(typeof v === 'string' && v.length <= size && !/[\u0000-\u001f\u007f]/.test(v) &&
        (v.trim() || name === 'line2' || name === 'phone'));
    }
    ensure(/^[A-Z]{2}$/.test(a.country));
    if (a.country === 'US' || a.country === 'CA') ensure(/^[A-Z]{2}$/.test(a.state));
    return { name: a.recipient, street: [a.line1, a.line2].filter(Boolean).join('\n'),
      city: a.city, stateOrProvinceCode: a.state, postalCode: a.zip, countryCode: a.country, phone: a.phone };
  }
  // Bind a shortcut to this exact cart, profile and receipt address. Only the
  // opaque comparison goes back to the extension, never a store customer ID.
  async function fingerprint(nonce,cart,c,email) {
    ensure(cart?.cartId && cart.items?.length && c!==undefined);
    const items=cart.items.map(i=>[i.product?.id,i.product?.variation??null,i.quantity,
      Object.entries(i.options||{}).sort(([a],[b])=>a.localeCompare(b))]);
    const value=JSON.stringify([nonce,cart.cartId,items,c?.id||null,email]);
    const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value));
    return Array.from(new Uint8Array(hash)).join('.');
  }
  addEventListener('message',async event=>{
    if(event.origin!==location.origin||event.source!==window||!validFrame()||
       !['mh:match-delivery','mh:match-checkout'].includes(event.data?.type)||event.ports.length!==1)return;
    const port=event.ports[0],api=window.Ecwid;
    let matched=false;
    try{
      if(!api?.Cart?.get||!api?.Customer?.get||!api.getOwnerId?.()){
        port.postMessage('loading');port.close();return;
      }
      ensure(Number(api.getOwnerId())===owner && /^[0-9a-f-]{36}$/.test(event.data.nonce));
      const verifyRoute=event.data.type==='mh:match-checkout';
      const step=document.querySelector(verifyRoute?'.ec-store__checkout-page':'.ec-store__checkout-page .ec-cart-step--address.ec-cart-step--current');
      ensure(step);
      const [c,cart]=await Promise.all([new Promise(ok=>api.Customer.get(ok)),new Promise(ok=>api.Cart.get(ok))]);
      if(!cart?.cartId||!cart?.items?.length||c===undefined){
        port.postMessage('loading');port.close();return;
      }
      // Cart.get may omit the email entirely. It was verified on the native
      // email button. Require the original cart/profile proof and reject any
      // conflicting receipt, editable contact field, or changed customer.
      const receipts=document.querySelectorAll('.ec-store__checkout-page .ec-cart-step--email.ec-cart-step--done:not(.ec-cart-step--current)');
      ensure(!document.querySelector('.ec-store__checkout-page .ec-cart-step--email.ec-cart-step--current'));
      const emails=[cart?.email,cart?.customerEmail,c?.email].map(normalize).filter(Boolean);
      for(const block of receipts){
        ensure(!block.querySelector('input:not([type=hidden]):not([disabled]),[aria-invalid=true]'));
        const addresses=(block.querySelector('.ec-cart-step__text')||block).textContent.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi)||[];
        ensure(addresses.length||!block.textContent.includes('@'));
        emails.push(...addresses.map(normalize));
      }
      ensure(c===null||c?.ownerId===owner&&positive(c.id)&&normalize(c.email));
      ensure(new Set(emails).size<=1);
      if(emails.length)ensure(await fingerprint(event.data.nonce,cart,c,emails[0])===event.data.receipt);
      matched=(await fingerprint(event.data.nonce,cart,c))===event.data.cart&&
        step.isConnected&&(verifyRoute||step.matches('.ec-cart-step--address.ec-cart-step--current'))&&api===window.Ecwid;
    }catch{}
    port.postMessage(matched);
    port.close();
  });
  // Reorders start on the current product page. Never infer historical variants.
  addEventListener('message', event => {
    const api=window.Ecwid;
    if(event.source!==parent||event.origin!==site||!validFrame()||
       event.data?.type!=='mh:product-review'||!positive(event.data.id)||event.ports.length!==1||
       Number(api?.getOwnerId?.())!==owner||!document.querySelector('.ec-store__account-page')||
       document.querySelector('.ec-store__cart-page,.ec-store__checkout-page'))return;
    const port=event.ports[0];
    try{api.openPage('product',{id:event.data.id});port.postMessage('opened');}
    catch{port.postMessage('unavailable');}
    finally{port.close();}
  });
  let active, boundApi;
  addEventListener('pagehide', () => active?.stop());
  addEventListener('message', event => {
    if (event.source !== parent || event.origin !== site || !validFrame() ||
        event.data?.type !== protocol || !/^[0-9a-f-]{36}$/.test(event.data.id)) return;
    const id = event.data.id, api = window.Ecwid;
    const {port1:port, port2} = new MessageChannel();
    parent.postMessage({ type: protocol + ':connected', id }, site, [port2]);
    if (active || !api?.Cart?.get || !api.Cart.setAddress || !api.Customer?.get || !api.OnSetProfile?.add) {
      port.postMessage({ type: 'declined' }); port.close(); return;
    }
    const deadline = Date.now() + 14000;
    let binding;
    let phase = 'new', signedId, cartId, proof, allowGuest=false, orderEmail;
    const stop = (ok = false, reason) => {
      if (active?.stop !== stop) return;
      active = null;
      clearTimeout(timer);
      port.postMessage({ type: ok ? 'applied' : 'declined', reason, ...(ok&&binding?{binding}:{}) });
      port.close();
    };
    // Ecwid may replay the current profile during registration. Compare it
    // with each independent Customer.get read, including while a write is in flight.
    let profile;
    function observe(c) {
      const snapshot = c === null ? 'guest' :
        c?.ownerId === owner && positive(c.id) && normalize(c.email) ? c.id + ':' + normalize(c.email) : null;
      if (!snapshot || (profile !== undefined && snapshot !== profile)) return stop(false, 'identity');
      profile = snapshot;
    }
    active = { stop, observe };
    const timer = setTimeout(() => stop(), 14000);
    if (boundApi !== api) {
      try {
        api.OnSetProfile.add(c => { if (api === window.Ecwid) active?.observe(c); });
        boundApi = api;
      } catch { stop(); return; }
    }
    function check() {
      ensure(active?.stop === stop && Date.now() < deadline && validFrame() && window.Ecwid === api &&
        (!api.getOwnerId || Number(api.getOwnerId()) === owner) &&
        !document.querySelector('.ec-store__checkout-page'));
    }
    let applyBilling=false,replaceRemembered=false,previous='',previousInput='',writing=false,cartSignature;
    async function inspect() {
      check();
      const [c, cart] = await Promise.all([
        new Promise(ok => api.Customer.get(ok)), new Promise(ok => api.Cart.get(ok))
      ]);
      observe(c);
      check();
      // The preview shopper explicitly confirmed a delivery address. This
      // never signs in to Ecwid or grants access to native account data.
      const guest = allowGuest && c===null && Number(api.getOwnerId?.())===owner;
      const inputEmail=normalize(document.querySelector(selector)?.value);
      const email = guest?(orderEmail||inputEmail):normalize(c?.email);
      const contacts=[inputEmail,normalize(cart?.email),normalize(cart?.customerEmail)].filter(Boolean);
      if(replaceRemembered&&!writing&&guest&&orderEmail&&signedId===undefined&&
         contacts.length&&new Set(contacts).size===1&&contacts[0]!==orderEmail){
        previous=contacts[0];previousInput=inputEmail;
      }
      if(previous&&!writing&&(!guest||previousInput!==inputEmail||contacts.some(v=>v!==previous)))throw Error('identity');
      if(orderEmail&&((inputEmail&&inputEmail!==orderEmail&&inputEmail!==previous)||email!==orderEmail))throw Error('identity');
      const identity = guest?'guest':c?.id;
      if((!guest&&(c?.ownerId!==owner||!positive(identity)))||!/^\S+@\S+$/.test(email))throw Error('identity');
      if(cart?.items?.length===0)throw Error('empty');
      ensure(typeof cart?.cartId === 'string' && cart.cartId.trim() && Array.isArray(cart.items) &&
        cart.items.some(item => positive(item?.quantity) && positive(item.product?.id)));
      if (![cart.email, cart.customerEmail].every(v => v == null || (typeof v === 'string' &&
        (!v.trim() || normalize(v) === email || (!!previous&&normalize(v)===previous))))) throw Error('identity');
      if (signedId !== undefined) ensure(identity === signedId && cart.cartId === cartId);
      signedId = identity; cartId = cart.cartId;
      const bytes = new TextEncoder().encode(id + '\n' + email);
      const expected = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
      if(!expected.every((x,i) => x === proof[i]))throw Error('identity');
      if(orderEmail&&allowGuest){
        const fingerprintNow=await fingerprint(id,cart,c);
        if(cartSignature&&cartSignature!==fingerprintNow)throw Error('identity');
        cartSignature=fingerprintNow;
        binding={nonce:id,cart:fingerprintNow,receipt:await fingerprint(id,cart,c,email)};
      }
      check();
      return email;
    }
    // Cart.get() does not guarantee a checkout email. Only a matching current
    // native cart input confirms the shopper has not entered another email.
    function matchingInput(email) {
      check();
      const inputs = document.querySelectorAll(selector);
      ensure(inputs.length <= 1);
      const input = inputs[0];
      if (!input || !normalize(input.value)) return false;
      if (normalize(input.value) !== email) throw Error('identity');
      ensure(input instanceof HTMLInputElement && input.validity.valid && input.getAttribute('aria-invalid') !== 'true' && document.activeElement !== input);
      return true;
    }
    port.onmessageerror = () => stop();
    port.onmessage = async ({ data }) => {
      try {
        if (phase === 'new' && data?.type === 'verify') {
          phase = 'checking';
          proof = data.proof;
          allowGuest = data.guest===true && !!document.querySelector('.ec-store__cart-page');
          if(allowGuest&&data.orderEmail)orderEmail=normalize(data.orderEmail);
          replaceRemembered=!!orderEmail&&data.replaceRemembered===true;
          applyBilling=replaceRemembered||!!orderEmail&&data.applyBilling===true;
          ensure(proof instanceof Uint8Array && proof.length === 32);
          const email = await inspect();
          if (!document.querySelector('.ec-store__cart-page')) {
            ensure(document.querySelector('.ec-store__account-page') && api.openPage);
            api.openPage('cart');
          }
          if(previous){
            const fields=document.querySelectorAll(selector),input=fields[0];
            ensure(fields.length===1&&input instanceof HTMLInputElement&&!input.disabled&&!input.readOnly&&
              document.activeElement!==input&&api.Cart.setCustomerEmail);
            await inspect();
            check();
            ensure(input===document.querySelector(selector)&&normalize(input.value)===previousInput&&document.activeElement!==input);
            writing=true;
            await new Promise((ok,fail)=>api.Cart.setCustomerEmail(orderEmail,ok,fail));
            check();
            const current=document.querySelectorAll(selector),field=current[0];
            ensure(current.length===1&&field instanceof HTMLInputElement&&!field.disabled&&!field.readOnly&&document.activeElement!==field);
            if(!normalize(field.value)||normalize(field.value)===previous){
              field.value=orderEmail;
              field.dispatchEvent(new Event('input',{bubbles:true}));
              if(field.isConnected&&normalize(field.value)===email)field.dispatchEvent(new Event('change',{bubbles:true}));
            }
            previous='';
            ensure(matchingInput(await inspect()));
          }else if(orderEmail&&!matchingInput(email)){
            const input=document.querySelector(selector);
            ensure(input instanceof HTMLInputElement && !input.value.trim() && !input.disabled &&
              !input.readOnly && document.activeElement!==input && api.Cart.setCustomerEmail);
            await inspect();
            check();
            ensure(input===document.querySelector(selector)&&!input.value.trim()&&document.activeElement!==input);
            await new Promise((ok,fail)=>api.Cart.setCustomerEmail(orderEmail,ok,fail));
            check();
            // The store can replace the entire input during the callback. A new
            // or edited value always takes priority over automatic filling.
            if(!matchingInput(email)){
              await inspect();
              check();
              const fields=document.querySelectorAll(selector),field=fields[0];
              if(fields.length===1 && !field.value.trim() && !field.disabled && !field.readOnly &&
                 document.activeElement!==field && (field.type==='email'||field.type==='text')){
                field.value=orderEmail;
                field.dispatchEvent(new Event('input',{bubbles:true}));
                if(field.isConnected && normalize(field.value)===email)
                  field.dispatchEvent(new Event('change',{bubbles:true}));
              }
            }
          }
          while (!matchingInput(email)) await new Promise(ok => setTimeout(ok, 100));
          ensure(matchingInput(await inspect()));
          phase = 'ready';
          port.postMessage({ type: 'ready' });
        } else if (phase === 'ready' && data?.type === 'apply') {
          phase = 'applying';
          if(data.shipping===null&&allowGuest&&orderEmail){
            ensure(matchingInput(await inspect()));
            return stop(true);
          }
          const person = shippingPerson(data.shipping);
          ensure(matchingInput(await inspect()));
          if(applyBilling && typeof api.Cart.setBillingAddress!=='function')return stop(false,'billing');
          api.Cart.setAddress({...person}, async () => {
            try{
              if(applyBilling){
                ensure(matchingInput(await inspect()));
                try{
                  api.Cart.setBillingAddress({...person},async()=>{
                    try{
                      ensure(matchingInput(await inspect()));
                      stop(true);
                    }catch{stop(false,'identity');}
                  },()=>stop(false,'billing'));
                }catch{stop(false,'billing');}
                return;
              }
              stop(true);
            }catch{stop(false,'identity');}
          }, () => stop(false,'address'));
        } else stop();
      } catch(e) { stop(false, ['identity','empty'].includes(e?.message)?e.message:undefined); }
    };
  });
})();
