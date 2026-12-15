/* MAGMA desktop | verified Wix test and Feedback views only | revision 28 */
;(() => {
'use strict';
function requestedTest(){
  const rc=new URLSearchParams(location.search).getAll('rc');
  return window===window.top && location.origin==='https://www.magmahookah.com' &&
    rc.length===1 && rc[0]==='test-site';
}
function isTest(){
  try {
    if(!requestedTest()||!matchMedia('(min-width:980px)').matches)return false;
    const h=document.querySelector('header#SITE_HEADER');
    const shortcuts=h?.querySelector('#comp-mxoucevd iframe');
    const input=h?.querySelector('#comp-mi6mning iframe');
    if(!input||!shortcuts||!shortcuts.getBoundingClientRect().width||
       new URL(shortcuts.src).origin!=='https://www-magmahookah-com.filesusr.com'||
       !h.querySelector('#comp-kn7dbgzt')||!h.querySelector('#comp-mhdsu7u1'))return false;
    const u=new URL(input.src),p=u.searchParams;
    const only=(k,...v)=>p.getAll(k).length===1&&v.includes(p.get(k));
    return u.origin==='https://wix.ecwid.com'&&u.pathname==='/wix/app/search'&&
      only('deviceType','desktop')&&only('viewMode','site')&&only('compId','comp-mi6mning')&&
      only('siteRevision','1202','1205');
  }catch(_){return false}
}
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
const feedback = window !== window.parent;
const isReview = feedback ? isFeedback : isTest;
if (!isReview() || document.querySelector('#mh26-sheet,#mh27-sheet')) return;
const sheet=document.createElement('style');
sheet.id=feedback?'mh26-sheet':'mh27-sheet';
sheet.textContent="@media (min-width:980px) {\n#SITE_HEADER[data-mh26] {--mh-accent:#ff174d;--mh-bar:32px;--mh-shift:0px;--mh-icon:1;--mh-gradient:linear-gradient(90deg,transparent,#28282c 20%,#77203a 44%,#ff1044 50%,#77203a 56%,#28282c 80%,transparent);transition:box-shadow .2s ease}\n/* Keep native DOM order and native links. These transforms take priority only\n   in the approved review frame and only after the first width is available. */\n#SITE_HEADER[data-mh26] #comp-kmwas38r{transform:translateY(-144px)!important}\n#SITE_HEADER[data-mh26] #comp-mx6kjbsd{transform:translateY(144px)!important}\n#SITE_HEADER[data-mh26] #comp-kmwas3aw{transform:translate(var(--mh-logo),144px) scale(1.5310734463)!important}\n#SITE_HEADER[data-mh26] #comp-mx272mmc{transform:translateX(var(--mh-age))!important}\n#SITE_HEADER[data-mh26] #comp-mx274t66{transform:translateX(var(--mh-phone))!important}\n#SITE_HEADER[data-mh26] #comp-mxoucevd{transform:translate(var(--mh-tools),-15px)!important}\n#SITE_HEADER[data-mh26] #comp-kn7dbgzt{transform:translateX(-204.5px)!important}\n#SITE_HEADER[data-mh26] #comp-mx6kjsac{transform:translate(var(--mh-rail),144px) scale(.5)!important}\n#SITE_HEADER[data-mh26] #comp-mi6mning{transform:translate(var(--mh-search),5.8679245283px) scale(2.1735849057)!important}\n#SITE_HEADER[data-mh26] #comp-kn7dbgztitemsContainer > li p{font-size:15px!important}\n#SITE_HEADER[data-mh26][data-glass] {-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);box-shadow:0 9px 22px #0008}\n#SITE_HEADER[data-mh26] > div:first-child:has(> #bgLayers_SITE_HEADER){background-color:#000!important;isolation:isolate!important;z-index:0!important}\n#SITE_HEADER[data-mh26][data-glass] > div:first-child:has(> #bgLayers_SITE_HEADER){background-color:rgba(0,0,0,.64)!important}\n#SITE_HEADER[data-mh26] > div:first-child:has(> #bgLayers_SITE_HEADER)::after{\n  content:\"\";position:absolute;inset:0 0 auto;height:var(--mh-bar);pointer-events:none;z-index:1;\n  background:radial-gradient(ellipse 34% 100% at 50% 120%,#330410b0,transparent)}\n#SITE_HEADER[data-mh26] #comp-mx38rf12{border-color:transparent!important;translate:0 calc(2 * var(--mh-shift));pointer-events:none;\n  background:var(--mh-gradient) center top/min(100%,1440px) 1px no-repeat!important}\n#SITE_HEADER[data-mh26] :is(#comp-kmwas3aw,#comp-mx272mmc,#comp-mx274t66,#comp-mx6kjbsd,#comp-mx6kjsac){translate:0 var(--mh-shift)}\n#SITE_HEADER[data-mh26] :is(#comp-mx271qpk,#comp-midmb74b) :is(span,a){color:#d2d1d5!important}\n#SITE_HEADER[data-mh26] #comp-midmb74b a:hover{color:#fff!important}\n#SITE_HEADER[data-mh26] .mh26-overlay{position:absolute;inset:0;pointer-events:none;z-index:10;display:block;font-family:var(--mh-type,Arial),sans-serif}\n#SITE_HEADER[data-mh26] .mh26-overlay span{display:none}\n#SITE_HEADER[data-mh26] .mh26-overlay b{position:absolute;min-width:14px;border-radius:12px;padding:0 3px;box-sizing:border-box;text-align:center;top:0;color:white;background:#ee1043;box-shadow:0 0 0 1px #060408;font:700 9px/14px Arial}\n#SITE_HEADER[data-mh26] #comp-kn7dbgzt:is(:hover,:focus-within) #comp-kn7dbgztitemsContainer > li:has(> [aria-expanded=true])::after{transform:scaleX(1)}\n#SITE_HEADER[data-mh26] #comp-mxoucevd{transition:filter .14s ease}\n#SITE_HEADER[data-mh26] #comp-mxoucevd:hover{filter:brightness(1.1)}\n#SITE_HEADER[data-mh26] #comp-mhdsu7u1 img{transition:filter .16s ease}\n#SITE_HEADER[data-mh26] #comp-mhdsu7u1:hover img{filter:brightness(1.12)}\n#SITE_HEADER[data-mh26] #comp-kn7dbgztitemsContainer{display:flex!important;align-items:center;justify-content:space-between;width:var(--mh-span,640px)!important;left:50%!important;translate:-50% 0}\n#SITE_HEADER[data-mh26] #comp-kn7dbgztitemsContainer > li{flex:none;position:relative;overflow:visible}\n#SITE_HEADER[data-mh26] #comp-kn7dbgztitemsContainer > li:has(> [aria-haspopup=true]){--mh-label-offset:-6px}\n#SITE_HEADER[data-mh26] #comp-kn7dbgztitemsContainer > li > [aria-haspopup=true] p,\n#SITE_HEADER[data-mh26] #comp-kn7dbgztitemsContainer > li:has(> [aria-haspopup=true])::after{translate:var(--mh-label-offset,-6px) 0}\n#SITE_HEADER[data-mh26] #comp-mhdsu7u1 > .mh28-home{position:absolute;inset:0;display:block;z-index:2;cursor:pointer;border-radius:4px;pointer-events:auto}\n#SITE_HEADER[data-mh26] #comp-mhdsu7u1 > .mh28-home:focus-visible{outline:2px solid #ff456a!important;outline-offset:-4px}\n\n/* The Wix test revisions use the shopping grid's minimum for all four\n   unrelated hosts. Keep the individual published minimums and allow growth. */\n#SITE_HEADER[data-mh26] ~ #PAGES_CONTAINER #comp-mw3wtea6 > magma-shopping{--custom-element-height:1668px}\n#SITE_HEADER[data-mh26] ~ #PAGES_CONTAINER #comp-mx3d3m92 > magma-instagram{--custom-element-height:376px}\n#SITE_HEADER[data-mh26] ~ #PAGES_CONTAINER #comp-mjinbomd > entangle-googlereview{--custom-element-height:360px}\n#SITE_HEADER[data-mh26] ~ #SITE_FOOTER #comp-mx3cssc3 > magma-footer{--custom-element-height:447px}\n#SITE_HEADER[data-mh26] #comp-kn7dbgztitemsContainer > li > [aria-haspopup=true]::before{position:absolute;pointer-events:none;content:\"\";width:5px;height:5px;top:8px;right:7px;transform:rotate(45deg);border:solid #bdbdc2;border-width:0 1px 1px 0;transition:transform .16s ease,border-color .16s}\n#SITE_HEADER[data-mh26] #comp-kn7dbgzt:is(:hover,:focus-within) #comp-kn7dbgztitemsContainer > li > [aria-expanded=true]::before{transform:translateY(3px) rotate(225deg);border-color:var(--mh-accent)}\n#SITE_HEADER[data-mh26] #comp-kn7dbgztitemsContainer > li::after{position:absolute!important;content:\"\";left:12%!important;width:76%!important;bottom:-10px!important;height:2px!important;background:var(--mh-accent)!important;pointer-events:none;border-radius:3px!important;transform:scaleX(0);transition:transform .16s ease;transform-origin:center}\n#SITE_HEADER[data-mh26] #comp-kn7dbgztitemsContainer > li:is([data-magma-active=true],[data-state~=selected],:hover,:focus-within)::after{transform:scaleX(1)}\n#SITE_HEADER[data-mh26] #comp-kn7dbgztitemsContainer > li:is([data-magma-active=true],[data-state~=selected],:hover,:focus-within) p{color:var(--mh-accent)!important}\n#SITE_HEADER[data-mh26] #comp-kn7dbgztdropWrapper[data-dropdown-shown=true]{top:24px!important;left:var(--mh-center,50%)!important;right:auto!important;transform:translateX(-50%);padding-top:4px!important;width:max-content!important;height:auto!important;box-sizing:border-box}\n#SITE_HEADER[data-mh26] #comp-kn7dbgztdropWrapper[data-dropdown-shown=true] > #comp-kn7dbgztmoreContainer{\n  box-sizing:border-box!important;background-color:rgba(14,14,17,.95)!important;min-width:178px;\n  border-radius:11px!important;outline:1px solid #55303b;outline-offset:-1px;padding:6px!important;\n  box-shadow:0 14px 24px #0007;max-height:calc(100vh - 147px);overflow-y:auto;overscroll-behavior:contain;scrollbar-color:#864456 #171418}\n#SITE_HEADER[data-mh26] #comp-kn7dbgztdropWrapper[data-dropdown-shown=true] > #comp-kn7dbgztmoreContainer[data-hover=\"2\"]:has(>li:nth-child(13)){\n  display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr));grid-auto-flow:column;grid-template-rows:repeat(var(--mh-rows,12),32px);\n  width:398px!important;background-image:linear-gradient(#ff174d45,#ffffff20)!important;background-size:1px calc(100% - 28px)!important;\n  background-position:center!important;background-repeat:no-repeat!important}\n#SITE_HEADER[data-mh26] #comp-kn7dbgztmoreContainer > li{box-sizing:border-box!important;line-height:32px!important;text-align:center!important;border-radius:6px;transition:background .14s ease}\n#SITE_HEADER[data-mh26] #comp-kn7dbgztmoreContainer[data-hover=\"2\"] > li{width:100%!important;min-width:0!important}\n#SITE_HEADER[data-mh26] #comp-kn7dbgztmoreContainer li p{line-height:32px!important}\n#SITE_HEADER[data-mh26] #comp-kn7dbgztmoreContainer li:is(:hover,:focus-within){background:#ff104418!important}\n#SITE_HEADER[data-mh26] #comp-kn7dbgztmoreContainer li:is(:hover,:focus-within) p{color:#ff476c!important}\n#SITE_HEADER[data-mh26] :is(#comp-kn7dbgzt,#comp-midmb74b,#comp-mhdsu7u1) :focus-visible{outline:2px solid #ff456a!important;outline-offset:1px;border-radius:4px}\n\n/* Confine column overflow at the sticky root. The strip itself is translated\n   above the viewport, so it must stay open for pointer hit testing. */\n#SITE_HEADER[data-mh26]{overflow-x:clip!important;overflow-y:visible!important}\n@supports (width:1cqw){\n  #SITE_HEADER[data-mh26]{container:mh26 / inline-size}\n  #SITE_HEADER[data-mh26] > div{\n    --mh-left:max(calc(50cqw - 680px),clamp(24px,calc(10cqw - 105px),40px));\n    --mh-logo:calc(var(--mh-left) + 115.5960452px - 12.5cqw);\n    --mh-span:clamp(638px,calc(100cqw - 650px),663px);\n    --mh-age:calc(var(--mh-left) + 604px - 50cqw);\n    --mh-phone:calc(50cqw - var(--mh-left) - 561px);\n    --mh-tools:calc(50cqw - var(--mh-left) - 360px);\n    --mh-rail:calc(6.25cqw - 1px);\n    --mh-search:calc(25cqw - 488.5px - var(--mh-left) * 2);\n  }\n  @container mh26 (width < 1300px){\n    #SITE_HEADER[data-mh26] > div{\n      --mh-left:clamp(19px,calc(12px + (100cqw - 980px) / 3),26px);\n      --mh-logo:calc(37.5cqw - 19.9039548px);\n      --mh-span:max(634px,calc(100cqw - 306px - var(--mh-left) * 2));\n    }\n#SITE_HEADER[data-mh26] > div {--mh-bar:64px;--mh-shift:16px;--mh-icon:1.28}\n#SITE_HEADER[data-mh26] #comp-kmwas3aw{transform:translate(var(--mh-logo),80px) scale(1.5310734463)!important}\n#SITE_HEADER[data-mh26] #comp-kn7dbgzt{transform:translateX(-348px)!important}\n#SITE_HEADER[data-mh26]:not([data-glass]) #bgLayers_SITE_HEADER > div:first-child{\n  background-image:linear-gradient(to bottom,transparent var(--mh-bar),#09090b var(--mh-bar),#030304 100%)!important}\n#SITE_HEADER[data-mh26] #comp-mxoucevd{translate:-16px 9px}\n#SITE_HEADER[data-mh26] #comp-mxoucevd iframe{scale:var(--mh-icon);transform-origin:center}\n#SITE_HEADER[data-mh26] .mh26-overlay span{display:block;position:absolute;top:31px;font-size:10px;line-height:14px;color:#eee;white-space:nowrap;text-align:center;width:50px}\n#SITE_HEADER[data-mh26] .mh26-overlay b{top:-4px}\n  }\n}\n@supports not (width:1cqw){\n#SITE_HEADER[data-mh26=\"compact\"] {--mh-bar:64px;--mh-shift:16px;--mh-icon:1.28}\n#SITE_HEADER[data-mh26=\"compact\"] #comp-kmwas3aw{transform:translate(var(--mh-logo),80px) scale(1.5310734463)!important}\n#SITE_HEADER[data-mh26=\"compact\"] #comp-kn7dbgzt{transform:translateX(-348px)!important}\n#SITE_HEADER[data-mh26=\"compact\"]:not([data-glass]) #bgLayers_SITE_HEADER > div:first-child{\n  background-image:linear-gradient(to bottom,transparent var(--mh-bar),#09090b var(--mh-bar),#030304 100%)!important}\n#SITE_HEADER[data-mh26=\"compact\"] #comp-mxoucevd{translate:-16px 9px}\n#SITE_HEADER[data-mh26=\"compact\"] #comp-mxoucevd iframe{scale:var(--mh-icon);transform-origin:center}\n#SITE_HEADER[data-mh26=\"compact\"] .mh26-overlay span{display:block;position:absolute;top:31px;font-size:10px;line-height:14px;color:#eee;white-space:nowrap;text-align:center;width:50px}\n#SITE_HEADER[data-mh26=\"compact\"] .mh26-overlay b{top:-4px}\n}\n@media (prefers-reduced-motion:no-preference){#SITE_HEADER[data-mh26] #comp-kn7dbgztdropWrapper[data-dropdown-shown=true] > ul{animation:mh26in .14s ease-out}@keyframes mh26in{from{opacity:0;translate:0 -3px}to{opacity:1;translate:0 0}}}\n@media (prefers-reduced-motion:reduce){#SITE_HEADER[data-mh26],#SITE_HEADER[data-mh26] *,#SITE_HEADER[data-mh26] *::after,#SITE_HEADER[data-mh26] *::before{transition:none!important;animation:none!important}}\n}\n";
document.head.append(sheet);
const by=id=>document.getElementById(id), ecwid='https://wix.ecwid.com';
const roles={search:'comp-mi6mning',cart:'comp-mjackm91',favorites:'TPASection_mhdutxbi'};
const widgets=new Map(), counts={cart:null,favorites:null};
let root, group, overlay, list, panel, watch, pending, compact, lastMenu, sizing;
let boxWidth=0;
const schedule=()=>{if(!pending)pending=requestAnimationFrame(render)};
let homeLink, lastFrame, lastViewport;
function linkLogo(word) {
  if (homeLink?.parentElement===word) return;
  homeLink?.remove();
  if (word.closest('a[href]') || word.querySelector('a[href]')) return;
  homeLink=document.createElement('a');
  homeLink.className='mh28-home';
  homeLink.href=feedback?'/?rc=FEEDBACK':'/?rc=test-site';
  homeLink.setAttribute('aria-label','MAGMAHookah home');
  word.appendChild(homeLink);
}
// Keep the existing Ecwid panel in its own frame. Only the viewport and
// the two visible edges it needs to follow are sent to the verified store.
function sendViewport(force=false) {
  const frame=widgets.get('favorites');
  if (!frame?.isConnected || !root || !frame.contentWindow) return;
  const enabled=root.hasAttribute('data-mh26') && isReview();
  const mode=feedback?'feedback':'test';
  const top=enabled?frame.getBoundingClientRect().top:0;
  const header=enabled?Math.max(0,root.getBoundingClientRect().bottom):0;
  const height=document.documentElement.clientHeight;
  const signature=[top,header,height,enabled].join('/');
  if (!force && frame===lastFrame && signature===lastViewport) return;
  lastFrame=frame; lastViewport=signature;
  frame.contentWindow.postMessage({type:'mh28:catalog',mode,enabled,top,header,height},ecwid);
}
const scroll=()=>{if(root)root.toggleAttribute('data-glass',scrollY>0);sendViewport()};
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
  if(!frame||!isReview())return;
  frame.contentWindow?.postMessage({type:feedback?'mh26:feedback':'mh27:test'},ecwid);
  if(frame===widgets.get('favorites'))sendViewport(true);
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
  if(event.origin!==ecwid||!event.data||!['mh26:ready','mh26:count'].includes(event.data.type)||!isReview())return;
  for(const [kind,frame] of widgets){
    if(!frame?.isConnected||frame.contentWindow!==event.source)continue;
    const {type,value:v}=event.data;
    if(type==='mh26:ready'){activate(frame);return}
    if(kind!==event.data.kind||kind==='search')return;
    counts[kind]=Number.isSafeInteger(v)&&v>=0?v:null;refreshBadges();return;
  }
});
function attach(h,g,menu,drop,logo){
  sizing?.disconnect();boxWidth=0;compact=undefined;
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
  // ResizeObserver runs before paint. Ignore unrelated style changes from Classic's timelines.
  sizing=new ResizeObserver(()=>{if(root===h&&h.clientWidth!==boxWidth)render();else sendViewport()});
  sizing.observe(h);
  watch.observe(drop,{attributes:true,attributeFilter:['data-hover'],childList:true});
  watch.observe(menu,{childList:true});
  watch.observe(drop.parentElement,{attributes:true,attributeFilter:['data-dropdown-shown']});
  scroll();
}
// Container queries position the native controls. Older browsers use the
// identical measured geometry here, independent of Velo's resize interval.
function sizeDesktop(h,w) {
  if(!w||w===boxWidth)return;
  boxWidth=w;
  compact=w<1300;
  if(!CSS.supports('width','1cqw')){
    const side=compact?Math.max(19,Math.min(26,12+(w-980)/3)):Math.min(40,24+(w-1290)/10);
    const left=Math.max((w-1360)/2,side);
    const span=compact?Math.max(634,w-288-2*left-18):Math.max(638,Math.min(663,w-650));
    const px=n=>Number(n.toFixed(4))+'px';
    const x={
      span:Math.round(span),
      logo:(compact?w/2:left+271/2)-w/8-13*271/177,
      age:left+604-w/2,
      phone:w/2-left-561,
      tools:w/2-left-360,
      rail:w/16-1,
      search:w/4-488.5-2*left
    };
    for(const [k,n] of Object.entries(x))value(h,'--mh-'+k,px(n));
  }
  h.dataset.mh26=compact?'compact':'wide';
}
function render(){
  pending=0;
  if(!isReview()){boxWidth=0;root?.removeAttribute('data-mh26');overlay?.remove();homeLink?.remove();sendViewport();return}
  const h=by('SITE_HEADER'), g=by('comp-mxoucevd'), menu=by('comp-kn7dbgztitemsContainer'),
      drop=by('comp-kn7dbgztmoreContainer'), logo=by('comp-kmwas3aw'),word=by('comp-mhdsu7u1'),bar=by('comp-kn7dbgzt');
  if(!g||!menu||!drop||!logo||!word||!bar)return;
  if(root!==h||g!==group||menu!==list||drop!==panel||!overlay?.isConnected)attach(h,g,menu,drop,logo);
  linkLogo(word);
  const w=h.clientWidth;
  sizeDesktop(h,w);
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
  bindWidgets();refreshBadges();sendViewport();
}
// Native Tab, Enter, Escape and all link destinations stay with Wix.
document.addEventListener('keydown',ev=>{
  if(!root?.hasAttribute('data-mh26')||ev.defaultPrevented||ev.altKey||ev.metaKey||
      ev.ctrlKey||ev.shiftKey||!['ArrowUp','ArrowDown','ArrowRight','ArrowLeft'].includes(ev.key))return;
  const target=ev.target;
  if(!target.closest?.('#comp-kn7dbgzt'))return;
  const first=ev.key==='ArrowDown',vertical=first||ev.key==='ArrowUp';
  const links=()=>[...panel.querySelectorAll('li > a[href]')].filter(a=>a.getBoundingClientRect().height>0);
  // Let Wix own opening/closing its accessible toggle. On an already open
  // menu, arrow keys can move from its anchor directly into the list.
  if(list.contains(target)&&vertical&&panel.parentElement.dataset.dropdownShown==='true'&&
      target.closest('li')?.dataset.index===panel.dataset.hover){
    const a=links();
    if(a.length){ev.preventDefault();a[first?0:a.length-1].focus();}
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
    (n.matches('iframe,header,wix-dropdown-menu,#TPASection_mhdutxbi,#comp-mhdsu7u1')||n.querySelector('iframe,header,wix-dropdown-menu,#comp-mhdsu7u1')))))schedule();
});
observer.observe(document.body,{childList:true,subtree:true});
addEventListener('scroll',scroll,{passive:true});
addEventListener('resize',render,{passive:true});
addEventListener('pageshow',schedule);
addEventListener('popstate',schedule);
document.fonts?.ready.then(schedule);
render();[300,1000,2500,5000].forEach(ms=>setTimeout(()=>{schedule();for(const frame of widgets.values())activate(frame)},ms));
})();
