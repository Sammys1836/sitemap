import logo from './preview/logo.png';
import font from './preview/Sora.woff2';
import {mountCustomerArea} from './customer.js';
const here=()=>window===top&&location.origin==='https://www.magmahookah.com'&&location.pathname.replace(/\/$/,'')==='/online-store/account';
if(here()&&!document.querySelector('#mh-private-preview')){
 const shell=document.createElement('dialog');
 shell.id='mh-private-preview';
 shell.style.cssText='width:100vw;max-width:100vw;height:100dvh;max-height:100dvh;margin:0;padding:0;border:0;background:#09080b;color:white;overflow:auto';
 const root=shell.appendChild(document.createElement('div')).attachShadow({mode:'open'});
 root.innerHTML=`<style>header{display:flex;align-items:center;justify-content:space-between;gap:20px;padding:16px 4%;background:linear-gradient(110deg,#221c22,#450e1f);font:600 15px Sora,Arial,sans-serif}small{display:block;font:400 13px/1.6 Sora,Arial,sans-serif;color:#f3cbd5;margin-top:4px}button{border:1px solid #ff5379;background:#250b14;border-radius:10px;color:white;cursor:pointer;padding:10px 15px;font:inherit}section{width:min(1160px,92%);margin:28px auto}</style><header><div><img style="display:block;width:min(195px,48vw);margin-bottom:10px" src="${logo}" alt="MagmaHookah.com">Private Preview<small>Real account sign-in. Use a test account. Profile changes are saved. Store checkout is separate.</small></div><button type="button">Close</button></header><section></section>`;
 document.body.append(shell);
 shell.showModal();
 const face=new FontFace("Sora","url("+font+")",{weight:"400 800"});document.fonts.add(face);face.load().catch(()=>{});
 const unit=mountCustomerArea(root.querySelector('section'),{preview:true,photos:{
  async get(uid){const key='photo-'+uid;return (await globalThis.chrome?.storage?.local?.get(key))?.[key];},
  async set(uid,value){const key='photo-'+uid;const store=globalThis.chrome?.storage?.local;if(!store)return;
   if(value)await store.set({[key]:value});else await store.remove(key);}
 }});
 const timer=setInterval(()=>{if(!here()||!shell.isConnected)stop()},500);
 function stop(){document.fonts.delete(face);clearInterval(timer);removeEventListener('pagehide',stop);unit?.dispose();shell.remove();}
 root.querySelector('button').onclick=stop;
 shell.oncancel=stop;
 addEventListener('pagehide',stop);
}
