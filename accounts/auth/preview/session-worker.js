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
// Nothing from this handoff survives a browser or extension worker restart.
const reviews=new Map();
chrome.runtime.onMessage.addListener((msg,sender,reply)=>{
 if(sender.id!==chrome.runtime.id||!['mh-delivery-click','mh-delivery-arm','mh-delivery-probe','mh-delivery-take','mh-delivery-final','mh-delivery-cancel'].includes(msg?.kind)||!sender.tab||
    sender.tab.incognito||!(sender.frameId>0)||sender.origin!=='https://wix.ecwid.com')return;
 const u=new URL(sender.url),q=u.searchParams;
 if(!/^\/wix\/app\/(store|mobile)(\/|$)/.test(u.pathname)||
    q.get('compId')!=='TPASection_mhdutxbi'||q.get('viewMode')!=='site')return;
 const tab=sender.tab.id,frame=sender.frameId;
 async function handle(){
  const old=reviews.get(tab);
  if(msg.kind==='mh-delivery-click'){
   reviews.delete(tab);
   const result=await chrome.tabs.sendMessage(tab,{kind:'mh-delivery-prepare'},{frameId:0});
   if(!result?.review||result.status!=='ready')return result||'unavailable';
   const review={...result.review,expires:Date.now()+25000,armed:false,sourceFrame:frame};
   reviews.set(tab,review);
   setTimeout(()=>{if(reviews.get(tab)===review)reviews.delete(tab);},25000);
   return {status:'ready',nonce:review.nonce};
  }
  if(!old||old.expires<=Date.now())return null;
  if(msg.kind==='mh-delivery-arm'){
   if(frame===old.sourceFrame&&msg.nonce===old.nonce)old.armed=true;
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
  await ready;
  const session=JSON.parse((await store.get(sessionKey))[sessionKey]||'null');
  if(reviews.get(tab)!==old||session?.user?.id!==old.uid||session.user.email?.trim().toLowerCase()!==old.email||
     !session.user.email_confirmed_at||expires<=Date.now())return null;
  if(msg.kind==='mh-delivery-final'){
   if(old.reviewFrame!==frame)return null;
   reviews.delete(tab);
   return true;
  }
  old.reviewFrame=frame;
  return {person:old.person,cart,receipt,nonce,noUnit:old.noUnit,expires};
 }
 handle().then(reply,()=>reply('unavailable'));
 return true;
});
