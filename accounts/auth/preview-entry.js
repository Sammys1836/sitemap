import {matchPreview} from './preview-match.js';
import {cartPreview} from './cart-preview.js';
import {accountMenu} from './account-menu.js';
import {googlePicture,properField} from './preferences.js';
import {accountClient,readAccount} from './customer.js';
import {checkCheckout} from './checkout-access.js';
import {connectStore} from './store-session.js';
import font from './preview/Sora.woff2';
import {mountCustomerArea,valid,action} from './site.js';
const here=()=>window===top&&location.origin==='https://www.magmahookah.com'&&location.pathname.replace(/\/$/,'')==='/online-store/account';
const dest='/online-store/account';
async function message(op,key,value){
 const r=await chrome.runtime.sendMessage({kind:'mh-preview-storage',op,key,value});
 if(!r?.ok)throw Error('Preview session unavailable');
 return r.value;
}
const sessionStore=globalThis.chrome?.runtime?.id?{
 getItem:key=>message('read',key),
 setItem:(key,value)=>message('write',key,value),
 removeItem:key=>message('remove',key)
}:undefined;
const client=accountClient({preview:true,sessionStore});
const shipping=cartPreview(client);
const slotId='TPASection_mhdutxbi';
const marker='data-mh-v3-account';
const style=document.createElement('style');
style.textContent='#'+slotId+'['+marker+']{height:auto!important;min-height:0!important;overflow:visible!important}#'+slotId+'['+marker+'="account"]>iframe{position:absolute!important;inset:0 auto auto 0!important;visibility:hidden!important;pointer-events:none!important}';
const shell=document.createElement('div');
// Ecwid repaints its own label. Leave that label intact for session teardown.
const shortcut='#SITE_HEADER .mh29-tools a[title="Account"]';
style.textContent+=`
${shortcut}[data-mh-preview-user]{width:auto!important;flex-direction:row-reverse!important;gap:7px!important;padding-inline:6px!important}
${shortcut}[data-mh-preview-user] span{display:none!important}
${shortcut} .mh-preview-hello{font:500 13px/18px Sora,Arial,sans-serif;color:inherit;max-width:min(145px,16vw);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#SITE_HEADER[data-mh26="compact"]:not([data-mh-tight]) .mh29-tools a[data-mh-preview-user]{flex-direction:column!important;gap:4px!important}
#SITE_HEADER[data-mh26="compact"] .mh-preview-hello{max-width:clamp(56px,50vw - 438px,96px);font-size:10px;line-height:13px}
`;
const mobile='#QUICK_ACTION_BAR a[href$="/online-store/account"],#QUICK_ACTION_BAR a[href$="/online-store/account/"]';
style.textContent+=`
html[data-mh-account-task] #masterPage #QUICK_ACTION_BAR,html[data-mh-account-task] #QUICK_ACTION_BAR{display:none!important}
#QUICK_ACTION_BAR a[data-mh-preview-user] [data-quick-action=text]{display:none!important}
#QUICK_ACTION_BAR .mh-preview-hello{display:block;max-width:18vw;white-space:nowrap;text-overflow:ellipsis;overflow:hidden;font:500 10px/14px Sora,Arial,sans-serif;color:#fff}
`;
const phoneLink=document.createElement('a');
phoneLink.innerHTML='<svg class="mh-guest-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-9 16-9 16 0"/></svg>';
phoneLink.addEventListener('click',e=>{
 if(greeting||!e.isTrusted||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
 e.preventDefault();e.stopImmediatePropagation();
 if(here()&&unit){view(false);unit.navigate('signin');}
 else location.assign(dest);
},true);
phoneLink.href=dest;phoneLink.className='mh-phone-account';
style.textContent+=`
#SITE_HEADER[data-mh-phone] .mh-phone-account{position:absolute;top:50%;transform:translateY(-50%);left:3px;width:44px;height:44px;display:grid;place-items:center;z-index:7;pointer-events:auto;text-decoration:none;color:white}
#SITE_HEADER[data-mh-phone] .mh-phone-account .mh-guest-icon{display:block;box-sizing:border-box;width:34px;height:34px;padding:5px;border:1px solid #ffffff18;border-radius:50%;background:#ffffff0c;color:#ff4169}
#SITE_HEADER[data-mh-phone] .mh-phone-account:focus-visible{outline:2px solid #ff6685;border-radius:50%}
#SITE_HEADER[data-mh-phone] .mh-phone-account[data-mh-preview-user] .mh-guest-icon,
#SITE_HEADER[data-mh-phone] .mh-phone-account em{display:none!important}
#SITE_HEADER[data-mh-phone] .mh-phone-account .mh-preview-avatar{width:34px;height:34px;font-size:13px}
html[data-mh-landscape] #SITE_HEADER[data-mh-phone] .mh-phone-account{left:calc(10px + var(--mh-inset,0px))}
`;
style.textContent+=`
${shortcut}[data-mh-preview-user]>svg,#QUICK_ACTION_BAR a[data-mh-preview-user] [data-quick-action=icon]{display:none!important}
#SITE_HEADER .mh-preview-avatar,#QUICK_ACTION_BAR .mh-preview-avatar{
 display:grid;place-items:center;position:relative;box-sizing:border-box;overflow:hidden;
 width:26px;height:26px;flex:none;border-radius:50%;border:1px solid #e14a69;
 color:#fff;background:linear-gradient(145deg,#7b203a,#230f19);font:600 12px/1 Sora,Arial,sans-serif;
 pointer-events:none;transition:border-color .18s,box-shadow .18s
}
.mh-preview-avatar::before{content:attr(data-initial)}
#SITE_HEADER .mh-preview-avatar img,#QUICK_ACTION_BAR .mh-preview-avatar img{
 position:absolute;inset:0;width:100%;height:100%;object-fit:cover;border-radius:50%;background:#25121a
}
#SITE_HEADER a:is(:hover,:focus-visible) .mh-preview-avatar{border-color:#ff819a;box-shadow:0 0 8px #ff275355}
#SITE_HEADER[data-mh-phone] .mh-preview-avatar,#SITE_HEADER[data-mh26="compact"] .mh-preview-avatar,#QUICK_ACTION_BAR .mh-preview-avatar{width:23px;height:23px}
`;
let greeting=null,picture='';
const avatar=document.createElement('i');
avatar.className='mh-preview-avatar';
avatar.setAttribute('aria-hidden','true');
function setPicture(url){
 if(picture===url)return;
 picture=url;avatar.replaceChildren();
 if(!url)return;
 const img=document.createElement('img');
 img.alt='';img.referrerPolicy='no-referrer';
 img.onerror=()=>img.remove();
 img.src=url;avatar.append(img);
}
const hello=document.createElement('em');
hello.className='mh-preview-hello';
const bindMenu=accountMenu(async key=>{
 if(here()&&unit){view(false);unit.navigate(key);return;}
 if(key==='logout'){
  // Only the extension can request logout. Never trigger it from a URL.
  await message('queueLogout','mh-preview-v1');
  location.assign(dest);return;
 }
 location.assign(dest+(key==='home'?'':'?mhTab='+key));
});
addEventListener('message',e=>{
 const frame=document.querySelector('#'+slotId+' > iframe');
 if(e.origin!=='https://wix.ecwid.com'||!valid(frame)||e.source!==frame.contentWindow||
    e.data?.type!=='mh:account-route'||!['home','orders','wishlist','addresses','details'].includes(e.data.tab))return;
 const key=e.data.tab;
 if(here()&&unit){view(false);unit.navigate(key);}
 else location.assign(dest+(key==='home'?'':'?mhTab='+key));
});
function syncGreeting(){
 const header=!stopped&&document.querySelector('#SITE_HEADER[data-mh-phone]');
 const name=greeting?'My Account':'Sign In Or Create Account';
 if(phoneLink.getAttribute('aria-label')!==name)phoneLink.setAttribute('aria-label',name);
 if(header){if(phoneLink.parentElement!==header)header.append(phoneLink);}
 else if(phoneLink.isConnected)phoneLink.remove();
 const a=greeting&&(header?phoneLink:document.querySelector(shortcut)||document.querySelector(mobile));
 bindMenu(a||null);
 if(hello.parentElement&&hello.parentElement!==a){
  const old=hello.parentElement;

  old.removeAttribute('data-mh-preview-user');
  old.removeAttribute('aria-description');
  hello.remove();avatar.remove();
 }
 if(!a)return;
 const label=greeting;
 if(hello.textContent!==label)hello.textContent=label;
 if(avatar.parentElement!==a)a.insertBefore(avatar,hello.parentElement===a?hello:null);
 if(hello.parentElement!==a){
  a.setAttribute('data-mh-preview-user','');
  a.append(hello);

 }
 if(a.getAttribute('aria-description')!==greeting)a.setAttribute('aria-description',greeting);
}
function onGreeting(first,url=''){
 const name=first?.trim().split(/\s+/)[0];
 if(first===null)shipping.clear();
 greeting=first===null?null:name&&!name.includes('@')?'Hi, '+name:'Signed In';
 avatar.dataset.initial=greeting?.startsWith('Hi, ')?Array.from(name)[0].toUpperCase():'M';
 setPicture(url);
 syncGreeting();
}
shell.id='mh-private-preview';
const root=shell.attachShadow({mode:'open'});
root.innerHTML=`<style>:host,:host(:focus),:host(:focus-visible),:host(:focus-within){outline:none!important;box-shadow:none!important}:host{display:block;position:relative;max-width:100%;background:#080709;color:white;font:500 13px Sora,Arial,sans-serif;padding:10px 0 16px;scroll-margin-top:150px}header{display:flex;align-items:center;justify-content:space-between;gap:10px;color:#dbbcc4;margin-bottom:14px}button{font:inherit;cursor:pointer;color:white;background:#29141c;border:1px solid #964058;border-radius:10px;padding:9px 13px}button[hidden],section[hidden]{display:none}@media(max-width:835px){:host{padding:0 0 8px}header{font-size:11px;margin-bottom:4px;color:#b6a9b1}button{min-height:44px;background:none;border:none;color:#ff859e;padding:0 4px}}</style><header><span>Private Preview · ${globalThis.chrome?.runtime?.getManifest?.().version||'1.22.9'}</span><button type="button" hidden>Back To My Account</button></header><section></section>`;
const button=root.querySelector('button');
if(new URL(location.href).searchParams.get('mhFrom')==='cart'){
 const back=document.createElement('a');
 back.textContent='← Back To Cart';back.href='/online-store/cart';
 back.style.cssText='display:inline-flex;align-items:center;min-height:44px;color:#ff91ab;text-decoration:none;font-weight:600';
 button.before(back);
}
let area=root.querySelector('section');
const face=new FontFace('Sora','url('+font+')',{weight:'400 800'});
let slot,unit,timer,stopped=false,revision=0;
async function restoreGreeting(){
 const tag=++revision;
 try{
  const {data:{session}}=await client.auth.getSession();
  if(!session||tag!==revision||stopped||unit)return;
  const {data:{user}}=await readAccount(client.auth,()=>tag===revision&&!stopped&&!unit);
  if(!user||tag!==revision||stopped||unit)return;
  const {data}=await client.from('profiles').select('first_name,photo_webp').eq('id',user.id).maybeSingle();
  if(tag===revision&&!unit&&!stopped)onGreeting(properField('first_name',data?.first_name||user.user_metadata?.given_name||''),
   data?.photo_webp?.startsWith('data:image/webp;base64,UklGR')?data.photo_webp:googlePicture(user));
 }catch{/* A failed lookup leaves the guest shortcut available. */}
}
client.auth.onAuthStateChange(event=>{
 if(event==='SIGNED_OUT'){++revision;onGreeting(null);}
});
function detach(){
 if(!unit)return;
 const saved=greeting,savedPhoto=picture,initial=avatar.dataset.initial;
 slot?.removeAttribute(marker);
 unit.dispose();unit=null;shell.remove();
 const next=document.createElement('section');area.replaceWith(next);area=next;
 button.hidden=true;
 greeting=saved;avatar.dataset.initial=initial||'';setPicture(savedPhoto);syncGreeting();
}
function frame(){
 const f=slot?.querySelector(':scope > iframe');
 if(!here()||!valid(f))throw Error('Store unavailable');
 return f;
}
function view(store){
 if(!here()||!slot?.isConnected)return;
 slot.setAttribute(marker,store?'store':'account');
 area.hidden=store;button.hidden=!store;
 shell.scrollIntoView({block:'start'});
}
button.onclick=()=>view(false);
let redirecting=false;
function start(){
 if(stopped||redirecting)return;
 const native=location.pathname.match(/^\/online-store\/(?:account\/(settings|login|signin|sign-in|orders|addresses|register|signup|favorites|wishlist)|(~?favorites|wishlist|signin|sign-in|login|register))\/?$/i)||
  (/^\/online-store(?:\/|$)/.test(location.pathname)&&location.hash.match(/^#!?\/?~?(?:account(?:\/(login|signin|sign-in|settings|orders|addresses|favorites|register|signup))?|(favorites|wishlist))\/?(?:\?.*)?$/i));
 if(native){
  const route=(native[1]||native[2]||'').toLowerCase();
  const paths={settings:'?mhTab=details',orders:'?mhTab=orders',addresses:'?mhTab=addresses',favorites:'?mhTab=wishlist',wishlist:'?mhTab=wishlist',register:'?mhAuth=signup',signup:'?mhAuth=signup'};
  redirecting=true;location.replace(dest+(paths[route]||''));return;
 }
 if(unit&&(!here()||!shell.isConnected||!slot.isConnected))detach();
 syncGreeting();
 shipping.sync();
 // The fixed mobile shortcuts otherwise cover form controls and checkout buttons.
 const task=/^\/online-store\/!\/~\/checkoutPD\/?$/i.test(location.pathname)||/^\/online-store\/(?:cart|checkout)(?:[-/]|$)/i.test(location.pathname)||
  (here()&&!area.hidden&&(!greeting||area.shadowRoot?.querySelector('form')));
 document.documentElement.toggleAttribute('data-mh-account-task',!!(task&&document.querySelector('#SITE_HEADER[data-mh-phone]')));
 if(!here()||unit)return;
 slot=document.getElementById(slotId);
 if(!slot||!valid(slot.querySelector(':scope > iframe')))return;
 if(document.getElementById(shell.id))return stop();
 slot.prepend(shell);
 unit=mountCustomerArea(area,{preview:true,client,onGreeting,matchPreview,
  initialTab:new URL(location.href).searchParams.get('mhTab'),
  returnToCart:new URL(location.href).searchParams.get('mhReturn')==='cart',
  initialAuth:new URL(location.href).searchParams.get('mhAuth'),
  pendingLogout:sessionStore?()=>message('takeLogout','mh-preview-v1'):undefined,
  forgetSession:sessionStore?()=>sessionStore.removeItem("mh-preview-v1"):undefined,
  async connectStore(invoke,identity,validUser){
   const f=frame();return connectStore(f,()=>here()&&valid(f)&&f===slot.querySelector(':scope > iframe')&&validUser(),invoke,identity);
  },
  async openStore(op,email){await action(frame(),op,email);view(true);},
  async signOutStore(email){return action(frame(),'logout',email);},
  async reviewProduct(id){
   const f=frame();
   await new Promise((resolve,reject)=>{
    const {port1,port2}=new MessageChannel();
    const timeout=setTimeout(()=>{port1.close();reject();},3000);
    port1.onmessage=e=>{clearTimeout(timeout);port1.close();e.data==='opened'?resolve():reject();};
    f.contentWindow.postMessage({type:'mh:product-review',id},'https://wix.ecwid.com',[port2]);
   });
   if(here())view(true);
  },
  async useAddress(address){
   if(!here()||!address?.id)throw Error('Return to My Account.');
   // Keep the delivery details out of navigation URLs. Verify the row on the cart page.
   sessionStorage.setItem('mh-cart-selection',JSON.stringify({id:address.id,until:Date.now()+60000}));
   location.assign('/online-store/cart');
  },
 });
 if(!unit)return stop();
 slot.setAttribute(marker,'account');
}
function stop(){
 if(stopped)return;
 stopped=true;clearInterval(timer);++revision;
 document.documentElement.removeAttribute('data-mh-account-task');
 detach();onGreeting(null);style.remove();document.fonts.delete(face);
 client.auth.stopAutoRefresh();
}
function boot(){
 stopped=false;document.head.append(style);document.fonts.add(face);face.load().catch(()=>{});
 timer=setInterval(start,400);start();
 if(!unit)restoreGreeting();
}
// Other tabs may have signed out or switched accounts. Drop the old UI
// before restoring from the extension, without reloading the storefront.
if(sessionStore)chrome.runtime.onMessage.addListener((msg,sender)=>{
 if(sender.id!==chrome.runtime.id||sender.tab||msg?.kind!=='mh-preview-session-changed'||stopped)return;
 ++revision;detach();onGreeting(null);start();
 if(!unit)restoreGreeting();
});
addEventListener('pagehide',stop);
addEventListener('pageshow',e=>{if(e.persisted&&stopped){client.auth.startAutoRefresh();boot();}});
boot();
if(sessionStore)chrome.runtime.onMessage.addListener((msg,sender,reply)=>{
 if(sender.id!==chrome.runtime.id||sender.tab||stopped)return;
 if(msg?.kind==='mh-checkout-validate'){
  checkCheckout(client,msg.access).then(ok=>reply(ok&&!stopped),()=>reply(false));
  return true;
 }
 if(msg?.kind!=='mh-delivery-prepare')return;
 shipping.prepare().then(reply,()=>reply('unavailable'));
 return true;
});
