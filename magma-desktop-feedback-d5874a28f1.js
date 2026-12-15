/* MAGMA desktop header. Wix Feedback only. */
;(() => {
'use strict';
function isFeedback() {
  try {
    const home = 'https://www.magmahookah.com';
    const outer = window.parent.location;
    const frame = window.frameElement;
    if (window === parent || location.origin !== home || outer.origin !== home ||
        !outer.pathname.startsWith('/__partners-feedback/client/') ||
        !frame || frame.title !== 'Proxied site preview' ||
        new URL(frame.src).searchParams.get('rc') !== 'FEEDBACK' ||
        !matchMedia('(min-width:980px)').matches) return false;
    const h = document.querySelector('header#SITE_HEADER');
    const shortcuts = h?.querySelector('#comp-mxoucevd iframe');
    const search = h?.querySelector('#comp-mi6mning iframe');
    if (!shortcuts || !search || !h.querySelector('#comp-kn7dbgzt') ||
        !shortcuts.getBoundingClientRect().width ||
        new URL(shortcuts.src).origin !== 'https://www-magmahookah-com.filesusr.com') return false;
    const u = new URL(search.src);
    return u.origin === 'https://wix.ecwid.com' && u.pathname === '/wix/app/search' &&
      u.searchParams.get('deviceType') === 'desktop' && u.searchParams.get('compId') === 'comp-mi6mning' &&
      u.searchParams.get('viewMode') === 'site' && u.searchParams.get('siteRevision') === '1205';
  } catch (_) { return false; }
}
if (!isFeedback() || document.getElementById('mh26-sheet')) return;
const sheet=document.createElement('style');
sheet.id='mh26-sheet';
sheet.textContent="@media (min-width:980px) {\n#SITE_HEADER[data-mh26] {--mh-accent:#ff174d;--mh-bar:32px;--mh-shift:0px;--mh-icon:1;--mh-gradient:linear-gradient(90deg,transparent,#28282c 20%,#77203a 44%,#ff1044 50%,#77203a 56%,#28282c 80%,transparent);transition:box-shadow .2s ease}\n#SITE_HEADER[data-mh26=\"compact\"] {--mh-bar:64px;--mh-shift:16px;--mh-icon:1.28}\n#SITE_HEADER[data-mh26][data-glass] {-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);box-shadow:0 9px 22px #0008}\n#SITE_HEADER[data-mh26] > div:first-child:has(> #bgLayers_SITE_HEADER){background-color:#000!important;isolation:isolate!important;z-index:0!important}\n#SITE_HEADER[data-mh26][data-glass] > div:first-child:has(> #bgLayers_SITE_HEADER){background-color:rgba(0,0,0,.64)!important}\n#SITE_HEADER[data-mh26] > div:first-child:has(> #bgLayers_SITE_HEADER)::after{\n  content:\"\";position:absolute;inset:0 0 auto;height:var(--mh-bar);pointer-events:none;z-index:1;\n  background:radial-gradient(ellipse 34% 100% at 50% 120%,#330410b0,transparent)}\n#SITE_HEADER[data-mh26=\"compact\"]:not([data-glass]) #bgLayers_SITE_HEADER > div:first-child{\n  background-image:linear-gradient(to bottom,transparent var(--mh-bar),#09090b var(--mh-bar),#030304 100%)!important}\n#SITE_HEADER[data-mh26] #comp-mx38rf12{border-color:transparent!important;translate:0 calc(2 * var(--mh-shift));pointer-events:none;\n  background:var(--mh-gradient) center top/min(100%,1440px) 1px no-repeat!important}\n#SITE_HEADER[data-mh26] :is(#comp-kmwas3aw,#comp-mx272mmc,#comp-mx274t66,#comp-mx6kjbsd,#comp-mx6kjsac){translate:0 var(--mh-shift)}\n#SITE_HEADER[data-mh26] :is(#comp-mx271qpk,#comp-midmb74b) :is(span,a){color:#d2d1d5!important}\n#SITE_HEADER[data-mh26] #comp-midmb74b a:hover{color:#fff!important}\n#SITE_HEADER[data-mh26=\"compact\"] #comp-mxoucevd{translate:-16px 9px}\n#SITE_HEADER[data-mh26=\"compact\"] #comp-mxoucevd iframe{scale:var(--mh-icon);transform-origin:center}\n#SITE_HEADER[data-mh26] .mh26-overlay{position:absolute;inset:0;pointer-events:none;z-index:10;display:block;font-family:var(--mh-type,Arial),sans-serif}\n#SITE_HEADER[data-mh26] .mh26-overlay span{display:none}\n#SITE_HEADER[data-mh26=\"compact\"] .mh26-overlay span{display:block;position:absolute;top:31px;font-size:10px;line-height:14px;color:#eee;white-space:nowrap;text-align:center;width:50px}\n#SITE_HEADER[data-mh26] .mh26-overlay b{position:absolute;min-width:14px;border-radius:12px;padding:0 3px;box-sizing:border-box;text-align:center;top:0;color:white;background:#ee1043;box-shadow:0 0 0 1px #060408;font:700 9px/14px Arial}\n#SITE_HEADER[data-mh26=\"compact\"] .mh26-overlay b{top:-4px}\n#SITE_HEADER[data-mh26] #comp-kn7dbgzt:is(:hover,:focus-within) #comp-kn7dbgztitemsContainer > li:has(> [aria-expanded=true])::after{transform:scaleX(1)}\n#SITE_HEADER[data-mh26] #comp-mxoucevd{transition:translate .14s ease}\n#SITE_HEADER[data-mh26=\"wide\"] #comp-mxoucevd:hover{translate:0 -1px}\n#SITE_HEADER[data-mh26=\"compact\"] #comp-mxoucevd:hover{translate:-16px 8px}\n#SITE_HEADER[data-mh26] #comp-mhdsu7u1 img{transition:filter .16s ease}\n#SITE_HEADER[data-mh26] #comp-mhdsu7u1:hover img{filter:brightness(1.12)}\n#SITE_HEADER[data-mh26] #comp-kn7dbgztitemsContainer{display:flex!important;align-items:center;justify-content:space-between;width:var(--mh-span,640px)!important;left:50%!important;translate:-50% 0}\n#SITE_HEADER[data-mh26] #comp-kn7dbgztitemsContainer > li{flex:none;position:relative;overflow:visible}\n#SITE_HEADER[data-mh26] #comp-kn7dbgztitemsContainer > li > [aria-haspopup=true] p{translate:-6px 0}\n#SITE_HEADER[data-mh26] #comp-kn7dbgztitemsContainer > li > [aria-haspopup=true]::before{position:absolute;pointer-events:none;content:\"\";width:5px;height:5px;top:8px;right:7px;transform:rotate(45deg);border:solid #bdbdc2;border-width:0 1px 1px 0;transition:transform .16s ease,border-color .16s}\n#SITE_HEADER[data-mh26] #comp-kn7dbgzt:is(:hover,:focus-within) #comp-kn7dbgztitemsContainer > li > [aria-expanded=true]::before{transform:translateY(3px) rotate(225deg);border-color:var(--mh-accent)}\n#SITE_HEADER[data-mh26] #comp-kn7dbgztitemsContainer > li::after{position:absolute!important;content:\"\";left:12%!important;width:76%!important;bottom:-10px!important;height:2px!important;background:var(--mh-accent)!important;pointer-events:none;border-radius:3px!important;transform:scaleX(0);transition:transform .16s ease;transform-origin:center}\n#SITE_HEADER[data-mh26] #comp-kn7dbgztitemsContainer > li:is([data-magma-active=true],[data-state~=selected],:hover,:focus-within)::after{transform:scaleX(1)}\n#SITE_HEADER[data-mh26] #comp-kn7dbgztitemsContainer > li:is([data-magma-active=true],[data-state~=selected],:hover,:focus-within) p{color:var(--mh-accent)!important}\n#SITE_HEADER[data-mh26] #comp-kn7dbgztdropWrapper[data-dropdown-shown=true]{top:24px!important;left:var(--mh-center,50%)!important;right:auto!important;transform:translateX(-50%);padding-top:4px!important;width:max-content!important;height:auto!important;box-sizing:border-box}\n#SITE_HEADER[data-mh26] #comp-kn7dbgztdropWrapper[data-dropdown-shown=true] > #comp-kn7dbgztmoreContainer{\n  box-sizing:border-box!important;background-color:rgba(14,14,17,.95)!important;min-width:178px;\n  border-radius:11px!important;outline:1px solid #55303b;outline-offset:-1px;padding:6px!important;\n  box-shadow:0 14px 24px #0007;max-height:calc(100vh - 147px);overflow-y:auto;overscroll-behavior:contain;scrollbar-color:#864456 #171418}\n#SITE_HEADER[data-mh26] #comp-kn7dbgztdropWrapper[data-dropdown-shown=true] > #comp-kn7dbgztmoreContainer[data-hover=\"2\"]:has(>li:nth-child(13)){\n  display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr));grid-auto-flow:column;grid-template-rows:repeat(var(--mh-rows,12),32px);\n  width:398px!important;background-image:linear-gradient(#ff174d45,#ffffff20)!important;background-size:1px calc(100% - 28px)!important;\n  background-position:center!important;background-repeat:no-repeat!important}\n#SITE_HEADER[data-mh26] #comp-kn7dbgztmoreContainer > li{box-sizing:border-box!important;line-height:32px!important;text-align:center!important;border-radius:6px;transition:background .14s ease}\n#SITE_HEADER[data-mh26] #comp-kn7dbgztmoreContainer[data-hover=\"2\"] > li{width:100%!important;min-width:0!important}\n#SITE_HEADER[data-mh26] #comp-kn7dbgztmoreContainer li p{line-height:32px!important}\n#SITE_HEADER[data-mh26] #comp-kn7dbgztmoreContainer li:is(:hover,:focus-within){background:#ff104418!important}\n#SITE_HEADER[data-mh26] #comp-kn7dbgztmoreContainer li:is(:hover,:focus-within) p{color:#ff476c!important}\n#SITE_HEADER[data-mh26] :is(#comp-kn7dbgzt,#comp-midmb74b,#comp-mhdsu7u1) :focus-visible{outline:2px solid #ff456a!important;outline-offset:1px;border-radius:4px}\n@media (prefers-reduced-motion:no-preference){#SITE_HEADER[data-mh26] #comp-kn7dbgztdropWrapper[data-dropdown-shown=true] > ul{animation:mh26in .14s ease-out}@keyframes mh26in{from{opacity:0;translate:0 -3px}to{opacity:1;translate:0 0}}}\n@media (prefers-reduced-motion:reduce){#SITE_HEADER[data-mh26],#SITE_HEADER[data-mh26] *,#SITE_HEADER[data-mh26] *::after,#SITE_HEADER[data-mh26] *::before{transition:none!important;animation:none!important}}\n}\n";
document.head.append(sheet);
const by=id=>document.getElementById(id), ecwid='https://wix.ecwid.com';
const roles={search:'comp-mi6mning',cart:'comp-mjackm91',favorites:'TPASection_mhdutxbi'};
const widgets=new Map(), counts={cart:null,favorites:null};
let root, group, overlay, list, panel, watch, pending, compact, lastMenu;
const schedule=()=>{if(!pending)pending=requestAnimationFrame(render)};
const scroll=()=>{if(root)root.toggleAttribute('data-glass',scrollY>0)};
function value(el,name,v){
  const t=String(v);
  if(el.style.getPropertyValue(name)!==t)el.style.setProperty(name,t);
}
function refreshBadges(){
  if(!overlay)return;
  for(const key of ['cart','favorites']){
    const n=counts[key], badge=overlay.querySelector('b[data-kind="'+key+'"]');
    const x=key==='cart'?95:56;
    badge.style.left=(Math.round((x-63)*(compact?1.28:1)+63)+(compact?8:5))+'px';
    const label=n>0?(n>99?'99+':String(n)):'';
    if(badge.textContent!==label)badge.textContent=label;
    badge.hidden=!label;
    badge.setAttribute('aria-label',key+' '+(label||'empty'));
  }
}
function activate(frame){
  if(!frame||!isFeedback())return;
  frame.contentWindow?.postMessage({type:'mh26:feedback'},ecwid);
}
function bindWidgets(){
  for(const [kind,id] of Object.entries(roles)){
    const frame=by(id)?.querySelector('iframe');
    if(widgets.get(kind)===frame)continue;
    if(kind!=='search')counts[kind]=null;
    widgets.set(kind,frame);
    if(!frame)continue;
    frame.addEventListener('load',()=>{if(frame.isConnected)activate(frame)});
    activate(frame);
  }
}
addEventListener('message',event=>{
  if(event.origin!==ecwid||!event.data||!['mh26:ready','mh26:count'].includes(event.data.type)||!isFeedback())return;
  for(const [kind,frame] of widgets){
    if(!frame?.isConnected||frame.contentWindow!==event.source)continue;
    const {type,value:v}=event.data;
    if(type==='mh26:ready'){activate(frame);return}
    if(kind!==event.data.kind||kind==='search')return;
    counts[kind]=Number.isSafeInteger(v)&&v>=0?v:null;refreshBadges();return;
  }
});
function attach(h,g,menu,drop,logo){
  watch?.disconnect();root?.removeAttribute('data-mh26');overlay?.remove();
  root=h;group=g;list=menu;panel=drop;lastMenu=null;
  overlay=document.createElement('div');overlay.className='mh26-overlay';
  for(const [i,s] of ['Account','Favorites','Cart'].entries()){
    const label=document.createElement('span');label.textContent=s;label.setAttribute('aria-hidden','true');
    label.style.left=(Math.round((17+i*39-63)*1.28+63)-25)+'px';overlay.append(label);
    if(i){const b=document.createElement('b');b.dataset.kind=s.toLowerCase();b.hidden=true;overlay.append(b)}
  }
  g.append(overlay);
  const font=menu.querySelector('p');if(font)value(h,'--mh-type',getComputedStyle(font).fontFamily);
  const img=logo.querySelector('img');
  // Retain Wix's exact image URLs. The original density descriptors
  // describe a 177px element, while the displayed box is 271px wide.
  if(img&&img.srcset.includes('w_354')&&img.srcset.includes('w_177')&&img.srcset.includes(' 2x')){
    img.sizes='271px';
    img.srcset=img.srcset.replace(' 1x,',' 177w,').replace(' 2x',' 354w');
  }
  watch=new MutationObserver(records=>{if(records.some(r=>r.target===drop||r.target===drop.parentElement))render();else schedule()});
  watch.observe(logo,{attributes:true,attributeFilter:['style']});
  watch.observe(drop,{attributes:true,attributeFilter:['data-hover'],childList:true});
  watch.observe(menu,{childList:true});
  watch.observe(drop.parentElement,{attributes:true,attributeFilter:['data-dropdown-shown']});
  scroll();
}
function render(){
  pending=0;
  if(!isFeedback()){root?.removeAttribute('data-mh26');overlay?.remove();return}
  const h=by('SITE_HEADER'), g=by('comp-mxoucevd'), menu=by('comp-kn7dbgztitemsContainer'),
      drop=by('comp-kn7dbgztmoreContainer'), logo=by('comp-kmwas3aw'),word=by('comp-mhdsu7u1'),bar=by('comp-kn7dbgzt');
  if(!g||!menu||!drop||!logo||!word||!bar)return;
  if(root!==h||g!==group||menu!==list||drop!==panel||!overlay?.isConnected)attach(h,g,menu,drop,logo);
  const mark=word.getBoundingClientRect(),hr=h.getBoundingClientRect(),w=hr.width;
  compact=mark.y+mark.height/2-hr.y < 51;
  const mode=compact?'compact':'wide';
  if(h.dataset.mh26!==mode)h.dataset.mh26=mode;
  const inset=Math.max((w-1360)/2,Math.min(26,12+(w-980)/3));
  const span=compact?Math.max(634,w-288-2*inset-18):Math.max(638,Math.min(663,w-650));
  value(h,'--mh-span',Math.round(span)+'px');
  const idx=drop.getAttribute('data-hover');
  if(idx!=null && drop.parentElement.dataset.dropdownShown==='true'){
    const item=[...menu.children].find(x=>x.dataset.index===idx);
    if(item){
      const r=item.getBoundingClientRect(),wrap=bar.getBoundingClientRect();
      const half=idx==='2'?199:Math.max(89,drop.offsetWidth/2);
      const center=Math.max(half+6,Math.min(w-half-6,r.x+r.width/2));
      value(h,'--mh-center',(center-wrap.x).toFixed(2)+'px');
      value(h,'--mh-rows',Math.max(1,Math.ceil(drop.children.length/2)));
      if(idx!==lastMenu)drop.scrollTop=0;
      lastMenu=idx;
    }
  }else lastMenu=null;
  bindWidgets();refreshBadges();
}
// Native Tab, Enter, Escape and all link destinations stay with Wix.
document.addEventListener('keydown',ev=>{
  if(!root?.hasAttribute('data-mh26')||ev.defaultPrevented||ev.altKey||ev.metaKey||
      ev.ctrlKey||ev.shiftKey||!['ArrowUp','ArrowDown','ArrowRight','ArrowLeft'].includes(ev.key))return;
  const target=ev.target;
  if(!target.closest?.('#comp-kn7dbgzt'))return;
  const first=ev.key==='ArrowDown',vertical=first||ev.key==='ArrowUp';
  const links=()=>[...panel.querySelectorAll('li > a[href]')].filter(a=>a.getBoundingClientRect().height>0);
  if(list.contains(target)&&vertical){
    const item=target.closest('li'),trigger=item?.querySelector(':scope > [aria-haspopup=true]');
    if(!trigger)return;
    const toggle=item.querySelector(':scope > button[aria-label]')||item.querySelector(':scope > [role=button]');
    if(!toggle)return;
    ev.preventDefault();
    if(trigger.getAttribute('aria-expanded')!=='true'||panel.dataset.hover!==item.dataset.index)toggle.click();
    requestAnimationFrame(()=>{
      if(!item.contains(document.activeElement)||panel.dataset.hover!==item.dataset.index)return;
      const a=links();a[first?0:a.length-1]?.focus({preventScroll:true});
    });
    return;
  }
  if(!panel.contains(target))return;
  const a=links(),i=a.indexOf(target.closest('a'));
  if(i<0)return;
  const step=vertical?(first?1:-1):Math.ceil(a.length/2)*(ev.key==='ArrowRight'?1:-1);
  if(!vertical&&getComputedStyle(panel).display!=='grid')return;
  const next=vertical?(i+step+a.length)%a.length:i+step;
  if(!a[next])return;
  ev.preventDefault();a[next].focus({preventScroll:true});
  const r=a[next].getBoundingClientRect(),box=panel.getBoundingClientRect();
  if(r.top<box.top)panel.scrollTop+=r.top-box.top-4;
  if(r.bottom>box.bottom)panel.scrollTop+=r.bottom-box.bottom+4;
});
const observer=new MutationObserver(events=>{
  if(events.some(e=>[...e.addedNodes,...e.removedNodes].some(n=>n.nodeType===1 &&
    (n.matches('iframe,header,wix-dropdown-menu,#TPASection_mhdutxbi')||n.querySelector('iframe,header,wix-dropdown-menu')))))schedule();
});
observer.observe(document.body,{childList:true,subtree:true});
addEventListener('scroll',scroll,{passive:true});
addEventListener('resize',schedule,{passive:true});
addEventListener('pageshow',schedule);
document.fonts?.ready.then(schedule);
render();[300,1000,2500,5000].forEach(ms=>setTimeout(()=>{schedule();for(const frame of widgets.values())activate(frame)},ms));
})();
