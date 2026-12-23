// Installed on the Wix host before it can paint a server-rendered store frame.
// Visibility only. Membership and checkout still require the server checks.
(()=>{
 if(self!==top||location.origin!=='https://www.magmahookah.com')return;
 const slot='#TPASection_mhdutxbi';
 const style=document.createElement('style');
 style.textContent=`
 @layer mhStart {
 html[data-mh-start="account"] ${slot}:not([data-mh-v3-account="store"])>iframe,
 html[data-mh-start="checkout"] ${slot}>iframe:not([data-mh-themed]),
 html[data-mh-start] ${slot}>:is(.ec-store,.ecwid-productBrowser){
  visibility:hidden!important;pointer-events:none!important;opacity:0!important}
 html[data-mh-start="account"] ${slot}:not([data-mh-v3-account])::before,
 html[data-mh-start="checkout"] ${slot}:has(>iframe:not([data-mh-themed]))::before{
  display:block;padding:20px;border-radius:16px;background:#1b1219;color:#faf8fa;font:500 16px Sora,Arial,sans-serif;content:var(--mh-loading-message,"Loading…") }
 html[data-mh-start-error] ${slot}{--mh-loading-message:"Page unavailable. Refresh to try again."!important}
 }`;
 let previous,timer;
 function sync(){
  const root=document.documentElement;
  if(!root)return;
  if(!style.isConnected)root.append(style);
  const path=location.pathname.replace(/\/$/,'');
  const key=path+location.hash;
  if(previous===key&&root.hasAttribute('data-mh-start'))return;
  previous=key;
  const route=/^\/online-store(?:\/|$)/i.test(path)&&(
    /^\/online-store\/(account|login|signin|sign-in|register|favorites|wishlist)(\/|$)/i.test(path)||
    /^#!?\/?~?(account|favorites|wishlist)(\/|\?|$)/i.test(location.hash)?'account':
    /^\/online-store\/!\/~\/checkoutPD\/?$/i.test(location.pathname)||/^\/online-store\/(cart|checkout)([-/]|$)/i.test(path)||/^#!?\/?~?(cart|checkout)([-/?]|$)/i.test(location.hash)?'checkout':'');
  clearTimeout(timer);
  root.removeAttribute('data-mh-start-error');
  if(!route){root.removeAttribute('data-mh-start');return;}
  root.dataset.mhStart=route;
  timer=setTimeout(()=>root.setAttribute('data-mh-start-error',''),12000);
 }
 addEventListener('message',e=>{
  if(e.origin!=='https://wix.ecwid.com'||e.data?.type!=='mh:theme-mounted')return;
  const frame=document.querySelector(slot+'>iframe');
  if(frame&&frame.contentWindow===e.source)frame.setAttribute('data-mh-themed','');
 });
 for(const name of ['pageshow','popstate','hashchange'])addEventListener(name,sync);
 window.navigation?.addEventListener('currententrychange',sync);
 if(document.documentElement)sync();
 else{
  const obs=new MutationObserver(()=>{if(document.documentElement){obs.disconnect();sync();}});
  obs.observe(document,{childList:true});
 }
})();
