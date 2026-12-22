import {icon} from './shared.js';
const items=[['home','My Account'],['wishlist','My Wishlist'],['orders','My Orders'],['addresses','Addresses'],['details','Account Details'],['logout','Sign Out']];
export function accountMenu(select){
 const host=document.createElement('div');
 host.id='mh-account-menu';
 const root=host.attachShadow({mode:'open'});
 root.innerHTML=`<style>
 :host{position:fixed;z-index:2147483646;width:min(244px,calc(100vw - 20px));margin:0;padding:0;border:0;color:#fff;background:transparent}
 nav{padding:7px;border:1px solid #653044;border-radius:17px;box-shadow:inset 0 1px #ffffff0d,0 14px 36px #0009;background:radial-gradient(ellipse at 100% 0,#571328a6,transparent 68%),linear-gradient(140deg,#231e25,#100f14 78%);overflow:auto;overscroll-behavior:contain;box-sizing:border-box;max-height:inherit}
 button{display:flex;align-items:center;gap:13px;width:100%;min-height:44px;padding:9px 13px;border:1px solid transparent;border-radius:10px;background:none;color:#f7f5f8;font:500 14px/20px Sora,Arial,sans-serif;cursor:pointer}
 button:hover,button:focus-visible{background:linear-gradient(110deg,#97233f99,#50132b66);border-color:#b83452;outline:none}
 svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
 hr{margin:6px 9px;border:none;border-top:1px solid #ffffff21}
 header{font:600 16px/1.4 Sora,Arial,sans-serif;color:#fff;padding:11px 13px 14px;overflow-wrap:anywhere;border-bottom:1px solid #ffffff20;margin-bottom:5px}
 button:last-child{color:#ff829c}
 </style><nav aria-label="Account Shortcuts"><header hidden></header>${items.map(([key,text])=>(key==='logout'?'<hr>':'')+'<button type="button" data-tab="'+key+'">'+icon(key)+text+'</button>').join('')}</nav>`;
 const buttons=[...root.querySelectorAll('button')];
 let anchor,timer,pinned=false;
 function position(){
  const r=anchor.getBoundingClientRect(),w=host.offsetWidth;
  const below=innerHeight-r.bottom-14,above=r.top-14,up=below<360&&above>below;
  const left=r.left<innerWidth/2?r.left:r.right-w;
  host.style.left=Math.max(10,Math.min(innerWidth-w-10,left))+'px';
  host.style.maxHeight=Math.max(50,up?above:below)+'px';
  host.style.top=(up?r.top-host.offsetHeight-5:r.bottom+5)+'px';
 }
 function close(){
  clearTimeout(timer);pinned=false;
  anchor?.setAttribute('aria-expanded','false');host.remove();
 }
 function open(){
  clearTimeout(timer);
  if(!anchor?.isConnected)return;
  const greeting=root.querySelector('header');
  greeting.hidden=!anchor.classList.contains('mh-phone-account');
  greeting.textContent=anchor.getAttribute('aria-description')||'My Account';
  if(!host.isConnected)document.body.append(host);
  anchor.setAttribute('aria-expanded','true');position();
 }
 function leave(e){
  if(!pinned&&e.pointerType==='mouse'){clearTimeout(timer);timer=setTimeout(close,240);}
 }
 function enter(e){
  if(e.pointerType==='mouse'){clearTimeout(timer);if(!host.isConnected)open();}
 }
 function click(e){
  if(!e.isTrusted||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  e.preventDefault();e.stopImmediatePropagation();
  // The portrait is the direct dashboard link. The greeting keeps its shortcut menu.
  if(anchor.classList.contains('mh-phone-account')||!e.target.closest('.mh-preview-hello')){
   close();select('home');return;
  }
  if(pinned)return close();
  pinned=true;open();
  if(!e.detail)buttons[0].focus();
 }
 function key(e){
  if(!['ArrowDown','ArrowUp',' '].includes(e.key))return;
  e.preventDefault();pinned=true;open();buttons[e.key==='ArrowUp'?5:0].focus();
 }
 host.onpointerenter=()=>clearTimeout(timer);
 host.onpointerleave=leave;
 root.addEventListener('keydown',e=>{
  const i=buttons.indexOf(e.target);
  if(['ArrowDown','ArrowUp','Home','End'].includes(e.key)){
   e.preventDefault();buttons[e.key==='Home'?0:e.key==='End'?5:(i+(e.key==='ArrowDown'?1:5))%6].focus();
  }
 });
 for(const b of buttons)b.onclick=e=>{
  if(!e.isTrusted)return;
  close();select(b.dataset.tab);
 };
 function outside(e){
  if(host.isConnected&&!e.composedPath().includes(host)&&!e.composedPath().includes(anchor))close();
 }
 document.addEventListener('pointerdown',outside,true);
 document.addEventListener('focusin',outside,true);
 document.addEventListener('keydown',e=>{
  if(host.isConnected&&e.key==='Escape'){close();anchor?.focus({preventScroll:true});}
 },true);
 for(const event of ['scroll','resize'])window.addEventListener(event,()=>{if(host.isConnected)position();},{passive:true});
 return function bind(next){
  if(anchor===next)return;
  close();
  if(anchor){
   anchor.removeEventListener('pointermove',enter);
   anchor.removeEventListener('pointerleave',leave);
   anchor.removeEventListener('click',click,true);
   anchor.removeEventListener('keydown',key);
   anchor.removeAttribute('aria-expanded');
   anchor.removeAttribute('aria-controls');
  }
  anchor=next;
  if(!anchor)return;
  anchor.setAttribute('aria-expanded','false');
  anchor.setAttribute('aria-controls',host.id);
  anchor.addEventListener('pointermove',enter);
  anchor.addEventListener('pointerleave',leave);
  anchor.addEventListener('click',click,true);
  anchor.addEventListener('keydown',key);
 };
}
