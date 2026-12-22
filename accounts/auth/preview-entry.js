import {connectStore} from './store-session.js';
import font from './preview/Sora.woff2';
import {mountCustomerArea,valid,action} from './site.js';
import {makeCheckout} from './checkout.js';
const here=()=>window===top&&location.origin==='https://www.magmahookah.com'&&location.pathname.replace(/\/$/,'')==='/online-store/account';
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
let greeting=null;
const hello=document.createElement('em');
hello.className='mh-preview-hello';
function showAccount(e){
 if(!here()||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
 e.preventDefault();e.stopImmediatePropagation();view(false);
}
function syncGreeting(){
 const a=greeting&&document.querySelector(shortcut);
 if(hello.parentElement&&hello.parentElement!==a){
  const old=hello.parentElement;
  old.removeEventListener('click',showAccount,true);
  old.removeAttribute('data-mh-preview-user');
  old.removeAttribute('aria-description');
  hello.remove();
 }
 if(!a)return;
 if(hello.textContent!==greeting)hello.textContent=greeting;
 if(hello.parentElement!==a){
  a.setAttribute('data-mh-preview-user','');
  a.append(hello);
  a.addEventListener('click',showAccount,true);
 }
 if(a.getAttribute('aria-description')!==greeting)a.setAttribute('aria-description',greeting);
}
function onGreeting(first){
 const name=first?.trim().split(/\s+/)[0];
 greeting=first===null?null:name&&!name.includes('@')?'Hi, '+name:'Signed In';
 syncGreeting();
}
shell.id='mh-private-preview';
const root=shell.attachShadow({mode:'open'});
root.innerHTML=`<style>:host{display:block;position:relative;max-width:100%;background:#080709;color:white;font:500 13px Sora,Arial,sans-serif;padding:10px 0 16px;scroll-margin-top:150px}header{display:flex;align-items:center;justify-content:space-between;gap:10px;color:#dbbcc4;margin-bottom:14px}button{font:inherit;cursor:pointer;color:white;background:#29141c;border:1px solid #964058;border-radius:10px;padding:9px 13px}section[hidden]{display:none}</style><header><span>Private Preview · V3</span><button type="button">Open Ecwid</button></header><section></section>`;
const button=root.querySelector('button'),area=root.querySelector('section');
const face=new FontFace('Sora','url('+font+')',{weight:'400 800'});
let slot,unit,timer,stopped=false;
function frame(){
 const f=slot?.querySelector(':scope > iframe');
 if(!here()||!valid(f))throw Error('Store unavailable');
 return f;
}
function view(store){
 if(!here()||!slot?.isConnected)return;
 slot.setAttribute(marker,store?'store':'account');
 area.hidden=store;button.textContent=store?'Back To My Account':'Open Ecwid';
 shell.scrollIntoView({block:'start'});
}
button.onclick=()=>view(!area.hidden);
function start(){
 if(!here()||stopped)return stop();
 if(unit){if(!shell.isConnected||!slot.isConnected)return stop();syncGreeting();return;}
 slot=document.getElementById(slotId);
 if(!slot||!valid(slot.querySelector(':scope > iframe')))return;
 if(document.getElementById(shell.id))return stop();
 document.head.append(style);slot.prepend(shell);document.fonts.add(face);face.load().catch(()=>{});
 unit=mountCustomerArea(area,{preview:true,onGreeting,
  async connectStore(invoke,identity,validUser){
   const f=frame();return connectStore(f,()=>here()&&valid(f)&&f===slot.querySelector(':scope > iframe')&&validUser(),invoke,identity);
  },
  async openStore(op,email){await action(frame(),op,email);view(true);},
  async signOutStore(email){return action(frame(),'logout',email);},
  async useAddress(address,email){const f=frame();await makeCheckout(f).useAddress(address,email);view(true);},
 });
 if(!unit)return stop();
 slot.setAttribute(marker,'account');
}
function stop(){
 if(stopped)return;stopped=true;clearInterval(timer);removeEventListener('pagehide',stop);
 if(unit)slot?.removeAttribute(marker);
 unit?.dispose();shell.remove();style.remove();document.fonts.delete(face);
}
if(here()){addEventListener('pagehide',stop);timer=setInterval(start,400);start();}
