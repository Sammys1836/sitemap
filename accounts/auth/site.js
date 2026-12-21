// Wix parent entry. Deliberately inert until the host site opts in.
import {mountCustomerArea} from './customer.js';
import {makeCheckout} from './checkout.js';
export {mountCustomerArea};
const account=()=>window===top&&location.origin==='https://www.magmahookah.com'&&
 location.pathname.replace(/\/$/,'')==='/online-store/account';
const ecwid='https://wix.ecwid.com';
export function valid(frame){
 if(frame?.hasAttribute('srcdoc')||!frame?.isConnected||frame.ownerDocument!==document||!(frame instanceof HTMLIFrameElement))return false;
 try{
  const u=new URL(frame.src),q=u.searchParams;
  const one=k=>q.getAll(k).length===1?q.get(k):null;
  return u.origin===ecwid&&/^\/wix\/app\/(?:store|mobile)(?:\/|$)/.test(u.pathname)&&
   one('compId')==='TPASection_mhdutxbi'&&one('viewMode')==='site'&&
   ['mobile','desktop'].includes(one('deviceType'));
 }catch{return false;}
}
export async function action(frame,operation,email){
 if(!account()||!valid(frame)||!email)throw Error('Store unavailable');
 const nonce=crypto.randomUUID(), bytes=new TextEncoder().encode(nonce+'|'+email.trim().toLowerCase());
 const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),v=>v.toString(16).padStart(2,'0')).join('');
 const status=await new Promise((resolve,reject)=>{
  const {port1,port2}=new MessageChannel();
  const timer=setTimeout(()=>{port1.close();reject(Error('Timed out'));},7500);
  port1.onmessage=ev=>{clearTimeout(timer);port1.close();resolve(ev.data);};
  frame.contentWindow.postMessage({kind:'mh-customer-action-1',nonce,digest,action:operation},ecwid,[port2]);
 });
 if(operation==='logout'&&status==='guest')return;
 if(status!=='ok')throw Error('Store session required');
 if(operation!=='logout'&&valid(frame))frame.scrollIntoView({block:'start'});
}
// Pass a dedicated, normal-flow host above the store. The store itself is
// kept mounted for fulfillment, age verification, native orders and checkout.
export function mountOnWix(host,frame,products={}){
 if(!account()||!valid(frame)||!host?.isConnected||host.contains(frame)||host.shadowRoot)return;
 const checkout=makeCheckout(frame);
 const unit=mountCustomerArea(host,{
  products,
  async useAddress(a,email){
   if(!account()||!valid(frame))throw Error('No store');
   await checkout.useAddress(a,email);
  },
  openStore:(op,email)=>action(frame,op,email),
  signOutStore:email=>action(frame,'logout',email)
 });
 if(!unit)return;
 let closed=false;
 const timer=setInterval(()=>{if(!host.isConnected||!account()||!valid(frame))dispose();},600);
 function dispose(){if(closed)return;closed=true;clearInterval(timer);unit.dispose();host.remove();removeEventListener('pagehide',dispose);}
 addEventListener('pagehide',dispose);
 return {dispose,favorite:unit.favorite};
}
