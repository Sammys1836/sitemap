// Never sync sessions to other devices or expose storage directly to content scripts.
const store=chrome.storage.local;
const ready=store.setAccessLevel({accessLevel:'TRUSTED_CONTEXTS'});
const sessionKey='mh-preview-v1';
async function notify(except){
 // No credentials or account identifiers in notifications.
 const tabs=await chrome.tabs.query({});
 await Promise.allSettled(tabs.filter(t=>t.id!=null&&t.id!==except&&!t.incognito)
  .map(t=>chrome.tabs.sendMessage(t.id,{kind:'mh-preview-session-changed'},{frameId:0})));
}
chrome.runtime.onMessage.addListener((msg,sender,reply)=>{
 if(sender.id!==chrome.runtime.id||sender.frameId!==0||!sender.tab||sender.tab.incognito||
    sender.origin!=='https://www.magmahookah.com'||msg?.kind!=='mh-preview-storage'||
    !/^mh-preview-v1(?:-user|-(?:(?:flows|flow-[a-zA-Z0-9_-]+)-)?code-verifier)?$/.test(msg.key))return;
 async function run(){
  await ready;
  const k=msg.key;
  const old=(await store.get(k))[k]??null;
  if(msg.op==='queueLogout'||msg.op==='takeLogout'){
   const slot='signout:'+sender.tab.id;
   const uid=old&&JSON.parse(old).user?.id;
   if(msg.op==='queueLogout'){
    if(uid)await chrome.storage.session.set({[slot]:{uid,until:Date.now()+30000}});
    return null;
   }
   const request=(await chrome.storage.session.get(slot))[slot];
   if(request)await chrome.storage.session.remove(slot);
   return request&&request.until>Date.now()&&uid===request.uid?uid:null;
  }
  if(msg.op==='read')return old;
  const next=msg.op==='remove'?null:msg.value;
  if(msg.op==='write'&&typeof next==='string')await store.set({[k]:next});
  else if(msg.op==='remove')await store.remove(k);
  else throw Error('Unsupported operation');
  if(k===sessionKey&&old!==next){
   const user=value=>value&&JSON.parse(value).user?.id;
   if(!old||!next||user(old)!==user(next)){
    reviews.clear();
    checkouts.clear();
    if(chrome.storage.session){
     const keys=Object.keys(await chrome.storage.session.get(null)||{}).filter(k=>k.startsWith('mh-checkout:'));
     if(keys.length)await chrome.storage.session.remove(keys);
    }
    await notify(sender.tab.id);
   }
  }
  return null;
 }
 run().then(value=>reply({ok:true,value}),()=>reply({ok:false}));
 return true;
});

// One shopper click, one tab, one address advance. Wix may replace the store
// frame during navigation. A replacement first proves it has the same cart.
// The short-lived delivery review is held only in worker memory.
const reviews=new Map(),checkouts=new Map();
// Only a tab that actually continued from the verified cart can show delivery
// or payment. Retain opaque cart/receipt fingerprints across worker sleeps.
const checkoutKey=tab=>'mh-checkout:'+tab;
async function forgetCheckout(tab){
 checkouts.delete(tab);
 await chrome.storage.session?.remove(checkoutKey(tab));
}
chrome.tabs.onRemoved?.addListener(tab=>{reviews.delete(tab);void forgetCheckout(tab);});
// A fresh server decision is required on entry to each checkout stage.
// Only the top-level Magma content script can make the authenticated RPC.
async function recheck(tab,{ticket,cart,receipt}){
 if(!ticket)return false;
 // On refresh the child frame can start before Wix's top-level receiver.
 // Only retry a missing receiver. Never retry a denial or a checkout write.
 for(const delay of [0,120,240,480,800,1200]){
  if(delay)await new Promise(resolve=>setTimeout(resolve,delay));
  try{
   return await chrome.tabs.sendMessage(tab,{kind:'mh-checkout-validate',access:{ticket,cart,receipt}},{frameId:0})===true;
  }catch(error){
   if(!/receiving end does not exist/i.test(error?.message||''))return false;
  }
 }
 return false;
}
async function member(){
 await ready;
 const session=JSON.parse((await store.get(sessionKey))[sessionKey]||'null');
 if(!session?.user?.id||!session.user.email_confirmed_at||!session.user.email?.trim()||
    (session.expires_at&&session.expires_at*1000<=Date.now()))return null;
 return session.user;
}
chrome.runtime.onMessage.addListener((msg,sender,reply)=>{
 if(sender.id!==chrome.runtime.id||!['mh-delivery-click','mh-delivery-arm','mh-delivery-probe','mh-delivery-take','mh-delivery-final','mh-delivery-cancel','mh-checkout-proof'].includes(msg?.kind)||!sender.tab||
    sender.tab.incognito||!(sender.frameId>0)||sender.origin!=='https://wix.ecwid.com')return;
 const u=new URL(sender.url),q=u.searchParams;
 if(!/^\/wix\/app\/(store|mobile)(\/|$)/.test(u.pathname)||
    q.get('compId')!=='TPASection_mhdutxbi'||q.get('viewMode')!=='site')return;
 const tab=sender.tab.id,frame=sender.frameId;
 async function handle(){
  const old=reviews.get(tab);
  if(msg.kind==='mh-checkout-proof'){
   const key=checkoutKey(tab);
   const access=checkouts.get(tab)||(await chrome.storage.session?.get(key))?.[key];
   if(!access||access.until<=Date.now())return null;
   const user=await member();
   if(!user||user.id!==access.uid)return null;
   if(!await recheck(tab,access))return {denied:true};
   const fresh=await member();
   const latest=checkouts.get(tab)||(await chrome.storage.session?.get(key))?.[key];
   if(!fresh||access.uid!==fresh.id||access.ticket!==latest?.ticket||access.until<=Date.now())return null;
   const {nonce,cart,receipt}=access;
   return {nonce,cart,receipt,billingMatch:access.billingMatch,summaryMatch:access.summaryMatch,streetMatch:access.streetMatch};
  }
  if(msg.kind==='mh-delivery-click'){
   await forgetCheckout(tab);
   reviews.delete(tab);
   const result=await chrome.tabs.sendMessage(tab,{kind:'mh-delivery-prepare'},{frameId:0});
   if(!result?.review||result.status!=='ready')return result==='ready'?'unavailable':result||'unavailable';
   if(!result.review.ticket)return 'unavailable';
   const owner=await member();
   if(!owner||result.review.uid!==owner.id||owner.email.trim().toLowerCase()!==result.review.email)return 'guest';
   const review={...result.review,expires:Date.now()+25000,armed:false,sourceFrame:frame};
   reviews.set(tab,review);
   setTimeout(()=>{if(reviews.get(tab)===review)reviews.delete(tab);},25000);
   return {status:'ready',nonce:review.nonce};
  }
  if(!old||old.expires<=Date.now())return null;
  if(msg.kind==='mh-delivery-arm'){
   if(frame===old.sourceFrame&&msg.nonce===old.nonce){
    const user=await member();
    if(!user||user.id!==old.uid||user.email.trim().toLowerCase()!==old.email||reviews.get(tab)!==old)return null;
    old.armed=true;
    const {nonce,cart,receipt,uid,ticket}=old;
    const access={nonce,cart,receipt,uid,ticket,until:Date.now()+30*60*1000};
    // Keep only a comparison for a flattened billing street across reloads.
    const lines=old.person?.street?.split(/\r?\n/);
    if(lines?.length===2&&lines.every(v=>v.trim())){
     const normalized=lines.map(v=>v.trim().replace(/\s+/g,' '));
     const encoded=new TextEncoder().encode(JSON.stringify([nonce,...normalized.map(v=>v.toUpperCase())]));
     access.streetMatch={length:normalized[0].length,digest:Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',encoded)))};
     if(reviews.get(tab)!==old)return null;
    }
    if(old.person){
     const canon=v=>v.trim().replace(/\s+/g,' ').toUpperCase();
     const a=old.person;
     const number=a.phone.replace(/\D/g,'').replace(/^1(?=\d{10}$)/,'');
     const contact=[nonce,canon(a.name),number,canon(a.street),canon(a.city),canon(a.postalCode).replace(/[ -]/g,'')];
     const bytes=new TextEncoder().encode(JSON.stringify(contact));
     // Ecwid's same-as-shipping summary omits phone and expands state names.
     const compact=v=>canon(v).replace(/[\s,.-]/g,'');
     const prefix=compact(a.name+a.street+a.city),zip=compact(a.postalCode);
     const summary=new TextEncoder().encode(JSON.stringify([nonce,prefix,zip]));
     access.summaryMatch={length:prefix.length,zip:zip.length,digest:Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',summary)))};
     access.billingMatch=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)));
     if(reviews.get(tab)!==old)return null;
    }
    checkouts.set(tab,access);
    await chrome.storage.session?.set({[checkoutKey(tab)]:access});
   }
   return null;
  }
  if(msg.kind==='mh-delivery-cancel'){
   if(frame===old.sourceFrame||frame===old.reviewFrame)reviews.delete(tab);
   return null;
  }
  if(!old.armed)return null;
  const {cart,nonce,receipt,expires}=old;
  if(msg.kind==='mh-delivery-probe')return {cart,nonce,receipt,expires};
  if(msg.nonce!==nonce)return null;
  const user=await member();
  if(!user||reviews.get(tab)!==old||user.id!==old.uid||user.email.trim().toLowerCase()!==old.email||expires<=Date.now())return null;
  if(msg.kind==='mh-delivery-final'){
   if(old.reviewFrame!==frame||!await recheck(tab,old))return null;
   if(reviews.get(tab)!==old||(await member())?.id!==old.uid||expires<=Date.now())return null;
   reviews.delete(tab);
   return true;
  }
  old.reviewFrame=frame;
  return {person:old.person,cart,receipt,nonce,noUnit:old.noUnit,expires};
 }
 handle().then(reply,()=>reply('unavailable'));
 return true;
});
