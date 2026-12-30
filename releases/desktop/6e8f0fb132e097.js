;(()=>{
if(window.__mhModelFirstHome)return;
window.__mhModelFirstHome=true;
function modelOnly(name,brand){
 const label=brand.trim().replace(/^brand:\s*/i,'').replace(/\s+/g,' ');
 if(!label)return name;
 const prefixes=[label];
 if(/ hookah$/i.test(label))prefixes.push(label.slice(0,-7));
 for(const prefix of prefixes){
   if(!prefix||name.slice(0,prefix.length).toLowerCase()!==prefix.toLowerCase())continue;
   const rest=name.slice(prefix.length);
   if(!/^(?:\s|[-–—])/.test(rest))continue;
   const model=rest.replace(/^\s*(?:[-–—]\s*)?/,'').trim();
   if(model&&!/^(?:\d+\s*(?:g|kg|mm)|hookah)$/i.test(model))return model;
 }
 return name;
}
function mhModelFirst(brand,model,shisha=false,card=null){
 const full=brand+' '+model;
 if(shisha)return true;
 if(/\b(?:charcoals?|coals?|coconut|burners?|bowls?|hmds?|heat management|tongs?|bases?|vases?|hoses?|mouthpieces?|grommets?|adapters?|trays?|foil|screens?|brushes?|bags?|cases?|accessories|replacement|diffusers?|valves?|connectors?|springs?|cleaners?|mats?|wind covers?|caps?|lids?|stands?|parts?|filters?|handles?|tips?)\b/i.test(full))return false;
 if(card?.matches?.('.hookah-card,[data-category="Hookahs" i],[data-category="Shisha" i]'))return true;
 return /\bhookahs?\b/i.test(full)||/^(?:AGNI|Alpha|AEON|El ?Bomber|Union|MattPear|Conceptic Design|Misha|Don|XKah|Steamulation|Wookah|Moze|Vyro|Amotion|Maklaud|MIG|Hoob|Zahrah|Khalil Mamoon|DSH|VZ|Geometry|Ocean|Blade|Regal|Mexanika Smoke|B2|Japona|Aladin|Shi Carver|Na Grani|Totem|Hooligan|Bodo|Koress|Tortuga|Avion|Karma|Shishabucks)$/i.test(brand.trim());
}
const seen=new WeakSet();
function attach(){
 for(const host of document.querySelectorAll('magma-shopping')){
 const root=host.shadowRoot;if(!root||seen.has(root))continue;
 seen.add(root);
 const style=document.createElement('style');
 style.textContent=`
 .site-shell :is(.product-card,.hookah-card) .product-name .mh-repeated-brand{display:none!important}
 .site-shell [data-mh-model-first] :is(.product-info,.hookah-info):has(> .product-brand:not(:empty)) > .product-name{order:-2!important;grid-row:1/2!important;min-height:0!important;margin:0 0 5px!important}
 .site-shell [data-mh-model-first] :is(.product-info,.hookah-info):has(> .product-name) > .product-brand{order:-1!important;grid-row:2/3!important;margin:0 0 6px!important}
 `;
 function render(){
 // Wix may detach the homepage before the last card mutation runs.
 // An attached style in a detached shadow tree is still owned by this root.
 if(style.parentNode!==root)root.append(style);
 if(!root.host.isConnected)return;
 for(const card of root.querySelectorAll('.product-card,.hookah-card')){
 const label=card.querySelector('.product-brand'),dest=card.querySelector('.product-name a')||card.querySelector('.product-name');
 if(dest&&label){
 const brand=label.textContent.trim(),name=dest.textContent.trim();
 const shisha=/\b\d+\s*g\b/i.test(name)&&/shisha|tobacco|sarma|tangiers|darkside|al fakher|adalya|starway|musthave|element|fumari/i.test(brand);
 card.toggleAttribute('data-mh-model-first',shisha);
 }
 if(!dest||!label||!label.textContent.trim()||dest.childNodes.length!==1||dest.firstChild.nodeType!==3||!label.getClientRects().length||getComputedStyle(label).visibility!=='visible')continue;
 const full=dest.textContent.trim(),model=modelOnly(full,label.textContent);
 if(model===full)continue;
 if(!dest.hasAttribute('aria-label'))dest.setAttribute('aria-label',full);
 const original=dest.firstChild,span=document.createElement('span');
 span.className='mh-repeated-brand';
 const rest=original.splitText(original.data.lastIndexOf(model));span.append(original);dest.insertBefore(span,rest);
 }
 }
 new MutationObserver(render).observe(root,{childList:true,subtree:true,characterData:true});render();
 }
}
customElements.whenDefined('magma-shopping').then(()=>{new MutationObserver(attach).observe(document.documentElement,{childList:true,subtree:true});attach()});
})();
/* MAGMAHookah · live desktop header and Premium homepage. Native Wix navigation and Ecwid data. */
;(() => {
'use strict';
function requestedLive(){
  return window===top && location.origin==='https://www.magmahookah.com' &&
    !new URLSearchParams(location.search).has('rc') && !location.pathname.startsWith('/__partners-feedback/');
}
function liveDesktop(){
  if(!requestedLive() || document.body?.classList.contains('device-mobile-optimized')) return false;
  const h=document.querySelector('header#SITE_HEADER');
  const input=h?.querySelector('#comp-mi6mning iframe');
  if(!input||!h.querySelector('#comp-kn7dbgzt')||!h.querySelector('#comp-mhdsu7u1'))return false;
  try {
    const u=new URL(input.src),p=u.searchParams;
    const only=(k,v)=>p.getAll(k).length===1&&p.get(k)===v;
    return u.origin==='https://wix.ecwid.com'&&u.pathname==='/wix/app/search'&&
      only('deviceType','desktop')&&only('viewMode','site')&&only('compId','comp-mi6mning');
  }catch(_){return false}
}
// Presentation can start on the server-rendered Classic desktop while
// Wix prepares the actual search frame. Never use this for widget messages.
function nativeDesktop(){
  if(!requestedLive()||!document.body||document.body.classList.contains('device-mobile-optimized'))return false;
  const h=document.querySelector('header#SITE_HEADER');
  const f=h?.querySelector('#comp-mi6mning iframe');
  return !!(f&&(!f.getAttribute('src')||f.src==='about:blank')&&
    h.querySelector('#comp-mhdsu7u1')&&h.querySelector('#comp-kn7dbgztitemsContainer>li[data-index="__more__"]'));
}

if ((!liveDesktop() && !nativeDesktop()) || document.querySelector('#mh26-sheet,#mh27-sheet,#mh35-sheet')) return;
const sheet=document.createElement('style');
sheet.id='mh35-sheet';
sheet.textContent="@media all {\nhtml:has(#SITE_HEADER[data-mh26]){scrollbar-gutter:stable}\n@supports (animation-timeline:scroll(root block)) and (animation-range:-32px 32px){\n  @keyframes mh33first{\n    0%,100%{opacity:1}\n    10%,90%{opacity:.001}\n  }\n  /* Keep delayed tiles of the previous filter position out of the\n     gutters on the frame before the parent scroll event arrives. */\n  #TPASection_mhdutxbi > .mh30-track:has(>canvas.mh33-rest)::before{\n    content:\"\";position:absolute;inset:0;background:#000;pointer-events:none;opacity:.001\n  }\n  #TPASection_mhdutxbi > .mh30-track:has(>canvas.mh33-rest)::before,\n  #TPASection_mhdutxbi > .mh30-track > canvas.mh33-rest{\n    animation:mh33first auto linear both;\n    animation-timeline:scroll(root block);\n    animation-range:calc(var(--mh-rest) - 32px) calc(var(--mh-rest) + 32px);\n  }\n}\n#TPASection_mhdutxbi:has(> .mh30-track){overflow:clip!important}\n#SITE_HEADER[data-mh26]{min-height:133px!important}\n#SITE_HEADER[data-mh26=\"compact\"]{min-height:135px!important}\n/* Match the Ecwid surface behind its transparent frame as Wix switches\n   documents. The accessible input, focus ring and hit target stay native. */\n#SITE_HEADER[data-mh26] #comp-mi6mning::before{\n  content:\"Search products and brands...\" / \"\";\n  pointer-events:none;position:absolute;z-index:-1;inset:1px 1px auto;\n  display:flex;align-items:center;height:34px;box-sizing:border-box;\n  padding:0 13px 0 40px;color:#c5c4cc;font:400 12px/17px Sora,Arial,sans-serif;\n  white-space:nowrap;overflow:hidden;border:1px solid #414146;border-radius:24px;\n  background:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20' fill='none' stroke='%23adadb7' stroke-width='1.8'%3E%3Ccircle cx='8.5' cy='8.5' r='6.5'/%3E%3Cpath d='M13 13L18 18'/%3E%3C/svg%3E\") 13px center/16px 16px no-repeat,var(--mh-ice,linear-gradient(#151518,#101012));\n}\n#SITE_HEADER[data-mh26] #comp-mi6mning iframe{width:100%!important}\n#SITE_HEADER[data-mh26] #comp-mi6mning{width:var(--mh-field,288px)!important}\n#SITE_HEADER[data-mh26] #comp-midmb74b p{box-sizing:border-box!important;text-align:right!important;padding-right:19px!important}\n#SITE_HEADER[data-mh26] #comp-mhdsu7u1:has(> .mh30-original) img{opacity:0!important}\n#SITE_HEADER[data-mh26] #comp-mhdsu7u1 > a.mh30-original::after{content:\"\";position:absolute;left:0;top:50%;width:100%;height:19.6667px;transform:translateY(-50%);background:var(--mh-original) center/100% auto no-repeat}\n#SITE_HEADER[data-mh26] #comp-mhdsu7u1 > a.mh30-original:hover::after{filter:brightness(1.3)}\n#SITE_HEADER[data-mh26] .mh29-tools a svg,#SITE_HEADER[data-mh26] .mh29-tools a svg *{stroke:#efeff2!important;fill:none!important}\n#SITE_HEADER[data-mh26] .mh29-tools a:is(:hover,:focus-visible) :is(svg,svg *){stroke:#ff2652!important}\n#SITE_HEADER[data-mh26] .mh29-tools a:is(:hover,:focus-visible){transform:translateY(-2px)}\n#SITE_HEADER[data-mh26] .mh29-tools a span{color:#efeff2!important}\n#SITE_HEADER[data-mh26] .mh29-tools a:is(:hover,:focus-visible) span{color:#ff2652!important}\n\n#SITE_HEADER[data-mh26] {--mh-accent:#ff1044;--mh-bar:36px;--mh-shift:4px;--mh-info-y:2px;--mh-logo-y:5px;--mh-line-y:4px;--mh-cut:11.5px;--mh-gradient:linear-gradient(90deg,transparent,#29292f 20%,#732338 44%,#ff1044 50%,#732338 56%,#29292f 80%,transparent);transition:box-shadow .2s ease}\n\n#SITE_HEADER[data-mh26] #comp-kn7dbgztitemsContainer > li p{font-size:15px!important}\n#SITE_HEADER[data-mh26][data-glass] {-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);box-shadow:0 9px 22px #0008}\n#SITE_HEADER[data-mh26] > div:first-child:has(> #bgLayers_SITE_HEADER){background-color:#000!important;isolation:isolate!important;z-index:0!important}\n#SITE_HEADER[data-mh26][data-glass] > div:first-child:has(> #bgLayers_SITE_HEADER){background-color:rgba(0,0,0,.64)!important}\n#SITE_HEADER[data-mh26] > div:first-child:has(> #bgLayers_SITE_HEADER)::after{\n  content:\"\";position:absolute;inset:0 0 auto;height:var(--mh-bar);pointer-events:none;z-index:1;\n  background:radial-gradient(ellipse 34% 115% at 50% 115%,#28050e,transparent)}\n#SITE_HEADER[data-mh26][data-glass] > div:first-child:has(> #bgLayers_SITE_HEADER)::after{opacity:.62}\n#SITE_HEADER[data-mh26] #comp-mx38rf12{border-color:transparent!important;translate:0 var(--mh-line-y);pointer-events:none;\n  background:var(--mh-gradient) center top/min(100%,1440px) 1px no-repeat!important}\n#SITE_HEADER[data-mh26] :is(#comp-mx272mmc,#comp-mx274t66){translate:0 var(--mh-info-y)}\n#SITE_HEADER[data-mh26] #comp-kmwas3aw{translate:0 var(--mh-logo-y)}\n#SITE_HEADER[data-mh26] :is(#comp-mx6kjbsd,#comp-mx6kjsac){translate:0 var(--mh-shift)}\n#SITE_HEADER[data-mh26] :is(#comp-mx271qpk,#comp-midmb74b) :is(span,a){color:#bcbcc4!important}\n#SITE_HEADER[data-mh26] #comp-midmb74b a:hover{color:#fff!important}\n/* In the verified desktop review only, replace the iframe's buttons with\n   native links. Keep the original widget available for the unstyled view. */\n#SITE_HEADER[data-mh26] #comp-mxoucevd:has(.mh29-tools) iframe{visibility:hidden!important;pointer-events:none!important}\n#SITE_HEADER[data-mh26] .mh29-tools{position:absolute;top:-1px;right:-10px;display:flex;align-items:center;gap:3px;z-index:10;font-family:var(--mh-type,Arial),sans-serif;pointer-events:none}\n#SITE_HEADER[data-mh26] .mh29-tools::after{content:\"\";height:16px;border-left:1px solid #414146;margin:0 4px}\n#SITE_HEADER[data-mh26] .mh29-tools a{position:relative;display:flex;flex:none;align-items:center;justify-content:center;flex-direction:column;gap:5px;box-sizing:border-box;width:32px;height:32px;pointer-events:auto;cursor:pointer;text-decoration:none;color:#efeff2;border-radius:5px;transition:color .16s,transform .16s}\n#SITE_HEADER[data-mh26] .mh29-tools svg{display:block;flex:none;width:17px;height:17px}\n#SITE_HEADER[data-mh26] .mh29-tools span{display:none;font-family:inherit;font-weight:500;font-size:10px;line-height:13px;white-space:nowrap;text-align:center}\n#SITE_HEADER[data-mh26] .mh29-tools b{position:absolute;min-width:15px;height:15px;border-radius:15px;padding:0 3px;box-sizing:border-box;text-align:center;top:0;right:-2px;color:white;background:#ff1044;box-shadow:0 0 0 2px #000;font:600 9px/15px var(--mh-type,Arial),sans-serif}\n#SITE_HEADER[data-mh26] .mh29-tools b[hidden]{display:none!important}\n#SITE_HEADER[data-mh26] .mh29-tools a:is(:hover,:focus-visible){color:#ff2652}\n#SITE_HEADER[data-mh26] .mh29-tools a:focus-visible{outline:1px solid currentColor;outline-offset:-2px}\n#SITE_HEADER[data-mh26] #comp-kn7dbgzt:is(:hover,:focus-within) #comp-kn7dbgztitemsContainer > li:has(> [aria-expanded=true])::after{transform:scaleX(1)}\n#SITE_HEADER[data-mh26] #comp-mxoucevd{translate:0 2px;transition:filter .14s ease}\n#SITE_HEADER[data-mh26] #comp-mxoucevd:hover{filter:brightness(1.1)}\n#SITE_HEADER[data-mh26] #comp-mhdsu7u1 img{transition:filter .16s ease}\n#SITE_HEADER[data-mh26] #comp-mhdsu7u1:hover img{filter:brightness(1.12)}\n#SITE_HEADER[data-mh26] #comp-kn7dbgztitemsContainer{display:flex!important;align-items:center;justify-content:space-between;width:var(--mh-span,646px)!important;left:50%!important;translate:-50% 0}\n#SITE_HEADER[data-mh26] #comp-kn7dbgztitemsContainer > li{flex:none;position:relative;overflow:visible}\n#SITE_HEADER[data-mh26] #comp-kn7dbgztitemsContainer > li:has(> [aria-haspopup=true]){--mh-label-offset:-6px}\n#SITE_HEADER[data-mh26] #comp-kn7dbgztitemsContainer > li > [aria-haspopup=true] p,\n#SITE_HEADER[data-mh26] #comp-kn7dbgztitemsContainer > li:has(> [aria-haspopup=true])::after{translate:var(--mh-label-offset,-6px) 0}\n#SITE_HEADER[data-mh26] #comp-mhdsu7u1 > .mh28-home{position:absolute;inset:0;display:block;z-index:2;cursor:pointer;border-radius:4px;pointer-events:auto}\n#SITE_HEADER[data-mh26] #comp-mhdsu7u1 > .mh28-home:focus-visible{outline:2px solid #ff456a!important;outline-offset:-4px}\n\n#SITE_HEADER[data-mh26] #comp-kn7dbgztitemsContainer > li > [aria-haspopup=true]::before{position:absolute;pointer-events:none;content:\"\";width:5px;height:5px;top:8px;right:7px;transform:rotate(45deg);border:solid #bdbdc2;border-width:0 1px 1px 0;transition:transform .16s ease,border-color .16s}\n#SITE_HEADER[data-mh26] #comp-kn7dbgzt:is(:hover,:focus-within) #comp-kn7dbgztitemsContainer > li > [aria-expanded=true]::before{transform:translateY(3px) rotate(225deg);border-color:var(--mh-accent)}\n#SITE_HEADER[data-mh26] #comp-kn7dbgztitemsContainer > li::after{position:absolute!important;content:\"\";left:var(--mh-cut)!important;width:calc(100% - 2 * var(--mh-cut))!important;bottom:-10px!important;height:2px!important;background:var(--mh-accent)!important;pointer-events:none;border-radius:3px!important;transform:scaleX(0);transition:transform .16s ease;transform-origin:center}\n#SITE_HEADER[data-mh26] #comp-kn7dbgztitemsContainer > li:is([data-magma-active=true],[data-state~=selected],:hover,:focus-within)::after{transform:scaleX(1)}\n#SITE_HEADER[data-mh26] #comp-kn7dbgztitemsContainer > li:is([data-magma-active=true],[data-state~=selected],:hover,:focus-within) p{color:var(--mh-accent)!important}\n#SITE_HEADER[data-mh26] #comp-kn7dbgztdropWrapper[data-dropdown-shown=true]{top:24px!important;left:var(--mh-center,50%)!important;right:auto!important;transform:translateX(-50%);padding-top:4px!important;width:max-content!important;height:auto!important;box-sizing:border-box}\n#SITE_HEADER[data-mh26] #comp-kn7dbgztdropWrapper[data-dropdown-shown=true] > #comp-kn7dbgztmoreContainer{\n  box-sizing:border-box!important;background-color:rgba(14,14,17,.95)!important;min-width:178px;\n  border-radius:11px!important;outline:1px solid #55303b;outline-offset:-1px;padding:6px!important;\n  box-shadow:0 14px 24px #0007;max-height:calc(100vh - 147px);overflow-y:auto;overscroll-behavior:contain;scrollbar-color:#864456 #171418}\n#SITE_HEADER[data-mh26] #comp-kn7dbgztdropWrapper[data-dropdown-shown=true] > #comp-kn7dbgztmoreContainer[data-hover=\"2\"]:has(>li:nth-child(13)){\n  display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr));grid-auto-flow:column;grid-template-rows:repeat(var(--mh-rows,12),32px);\n  width:398px!important;background-image:linear-gradient(#ff174d45,#ffffff20)!important;background-size:1px calc(100% - 28px)!important;\n  background-position:center!important;background-repeat:no-repeat!important}\n#SITE_HEADER[data-mh26] #comp-kn7dbgztmoreContainer > li{box-sizing:border-box!important;line-height:32px!important;text-align:center!important;border-radius:6px;transition:background .14s ease}\n#SITE_HEADER[data-mh26] #comp-kn7dbgztmoreContainer[data-hover=\"2\"] > li{width:100%!important;min-width:0!important}\n#SITE_HEADER[data-mh26] #comp-kn7dbgztmoreContainer li p{line-height:32px!important}\n#SITE_HEADER[data-mh26] #comp-kn7dbgztmoreContainer li:is(:hover,:focus-within){background:#ff104418!important}\n#SITE_HEADER[data-mh26] #comp-kn7dbgztmoreContainer li:is(:hover,:focus-within) p{color:#ff476c!important}\n#SITE_HEADER[data-mh26] :is(#comp-kn7dbgzt,#comp-midmb74b,#comp-mhdsu7u1) :focus-visible{outline:2px solid #ff456a!important;outline-offset:1px;border-radius:4px}\n\n/* Confine column overflow at the sticky root. The strip itself is translated\n   above the viewport, so it must stay open for pointer hit testing. */\n#SITE_HEADER[data-mh26]{overflow-x:clip!important;overflow-y:visible!important}\n@supports (width:1cqw){\n  #SITE_HEADER[data-mh26]{container:mh26 / inline-size}\n  #SITE_HEADER[data-mh26] > div{\n    --mh-left:max(calc(50cqw - 680px),31px);\n    --mh-logo:calc(var(--mh-left) + 119.3305085px - 12.5cqw);\n    --mh-span:646px;\n    --mh-age:calc(var(--mh-left) + 604px - 50cqw);\n    --mh-phone:calc(50cqw - var(--mh-left) - 561px);\n    --mh-tools:calc(50cqw - var(--mh-left) - 360px);\n    --mh-rail:calc(6.25cqw - 1px);\n    --mh-field:288px;\n    --mh-search:calc(25cqw - 68px - 1.5 * var(--mh-field) - var(--mh-left) * 2);\n    --mh-nav-x:-204.5px;\n  }\n  @container mh26 (width < 1321px){\n    #SITE_HEADER[data-mh26] > div{\n      --mh-left:clamp(24px,calc(50cqw - 466px),31px);\n      --mh-logo:calc(37.5cqw - 19.1694915px);\n      --mh-field:clamp(285px,29cqw,352px);\n      --mh-span:max(630px,calc(100cqw - var(--mh-field) - 16px - var(--mh-left) * 2));\n      --mh-nav-x:calc(-211px - .5 * var(--mh-field));\n    }\n#SITE_HEADER[data-mh26] > div {--mh-bar:73px;--mh-shift:24px;--mh-info-y:20.5px;--mh-logo-y:21px;--mh-line-y:41px;--mh-cut:15.5px}\n#SITE_HEADER[data-mh26]:not([data-glass]) #bgLayers_SITE_HEADER > div:first-child{\n  background-image:linear-gradient(to bottom,transparent var(--mh-bar),#09090b var(--mh-bar),#030304 100%)!important}\n#SITE_HEADER[data-mh26] #comp-mxoucevd{translate:-16px 13.5px}\n#SITE_HEADER[data-mh26] .mh29-tools{right:-37px;gap:0}\n#SITE_HEADER[data-mh26] .mh29-tools::after{height:27px;margin:0 7px}\n#SITE_HEADER[data-mh26] .mh29-tools a{width:55px;height:46px}\n#SITE_HEADER[data-mh26] .mh29-tools svg{width:19px;height:19px}\n#SITE_HEADER[data-mh26] .mh29-tools span{display:block}\n#SITE_HEADER[data-mh26] .mh29-tools a:is(:hover,:focus-visible){transform:translateY(-2px)}\n#SITE_HEADER[data-mh26] .mh29-tools b{right:3px}\n#SITE_HEADER[data-mh26] :is(#comp-mx271qpk,#comp-midmb74b) :is(span,p,a){font-size:11px!important;letter-spacing:.15px!important;color:#c4c3c9!important}\n#SITE_HEADER[data-mh26] #comp-mx27042d{translate:7px 0}\n#SITE_HEADER[data-mh26] #comp-mx271qpk{translate:0 1px}\n#SITE_HEADER[data-mh26] #comp-midmb74b{translate:0 1px}\n#SITE_HEADER[data-mh26] #comp-kn7dbgztitemsContainer>li[data-index=\"0\"]::after{bottom:-10px!important}\n\n  }\n}\n@supports not (width:1cqw){\n#SITE_HEADER[data-mh26=\"compact\"] {--mh-bar:73px;--mh-shift:24px;--mh-info-y:20.5px;--mh-logo-y:21px;--mh-line-y:41px;--mh-cut:15.5px}\n#SITE_HEADER[data-mh26=\"compact\"]:not([data-glass]) #bgLayers_SITE_HEADER > div:first-child{\n  background-image:linear-gradient(to bottom,transparent var(--mh-bar),#09090b var(--mh-bar),#030304 100%)!important}\n#SITE_HEADER[data-mh26=\"compact\"] #comp-mxoucevd{translate:-16px 13.5px}\n#SITE_HEADER[data-mh26=\"compact\"] .mh29-tools{right:-37px;gap:0}\n#SITE_HEADER[data-mh26=\"compact\"] .mh29-tools::after{height:27px;margin:0 7px}\n#SITE_HEADER[data-mh26=\"compact\"] .mh29-tools a{width:55px;height:46px}\n#SITE_HEADER[data-mh26=\"compact\"] .mh29-tools svg{width:19px;height:19px}\n#SITE_HEADER[data-mh26=\"compact\"] .mh29-tools span{display:block}\n#SITE_HEADER[data-mh26=\"compact\"] .mh29-tools a:is(:hover,:focus-visible){transform:translateY(-2px)}\n#SITE_HEADER[data-mh26=\"compact\"] .mh29-tools b{right:3px}\n#SITE_HEADER[data-mh26=\"compact\"] :is(#comp-mx271qpk,#comp-midmb74b) :is(span,p,a){font-size:11px!important;letter-spacing:.15px!important;color:#c4c3c9!important}\n#SITE_HEADER[data-mh26=\"compact\"] #comp-mx27042d{translate:7px 0}\n#SITE_HEADER[data-mh26=\"compact\"] #comp-mx271qpk{translate:0 1px}\n#SITE_HEADER[data-mh26=\"compact\"] #comp-midmb74b{translate:0 1px}\n#SITE_HEADER[data-mh26=\"compact\"] #comp-kn7dbgztitemsContainer>li[data-index=\"0\"]::after{bottom:-10px!important}\n\n}\n@media (prefers-reduced-motion:no-preference){#SITE_HEADER[data-mh26] #comp-kn7dbgztdropWrapper[data-dropdown-shown=true] > ul{animation:mh26in .14s ease-out}@keyframes mh26in{from{opacity:0;translate:0 -3px}to{opacity:1;translate:0 0}}}\n@media (prefers-reduced-motion:reduce){#SITE_HEADER[data-mh26],#SITE_HEADER[data-mh26] *,#SITE_HEADER[data-mh26] *::after,#SITE_HEADER[data-mh26] *::before{transition:none!important;animation:none!important}}\n}\n/* Production Classic uses full width layers. Place the original controls in those layers. */\n@media all{\n#SITE_HEADER[data-mh26]{\n --mh-left:max(calc(50% - 680px),31px);--mh-center-y:84px;--mh-span:646px;--mh-field:288px;--mh-bar:36px;--mh-h:133px;\n position:sticky!important;inset-block-start:0!important;transform:none!important;translate:none!important;opacity:1!important;visibility:visible!important;\n min-height:var(--mh-h)!important;height:var(--mh-h)!important;box-sizing:border-box!important;\n border-bottom:1px solid #ffffff1a;\n}\n#SITE_HEADER[data-mh26=\"compact\"]{\n --mh-left:clamp(24px,calc(50% - 466px),31px);--mh-center-y:104px;--mh-bar:73px;--mh-h:135px;--mh-cut:15.5px;\n}\n#SITE_HEADER[data-mh26] > div:first-child:has(> #bgLayers_SITE_HEADER){height:100%!important}\n#SITE_HEADER[data-mh26] #bgLayers_SITE_HEADER > *{background-color:transparent!important}\n#SITE_HEADER[data-mh26] :is(#comp-kmwas38r,#comp-mx6kjbsd,#comp-kmwas3aw,#comp-mx6kjsac){transform:none!important;translate:none!important}\n#SITE_HEADER[data-mh26] :is(#comp-mx38rf12,#comp-mx272mmc,#comp-mx274t66,#comp-mhdsu7u1,#comp-kn7dbgzt,#comp-mi6mning){\n position:absolute!important;inset:auto!important;grid-area:auto!important;justify-self:start!important;align-self:start!important;\n margin:0!important;transform:none!important;translate:none!important;scale:none!important;visibility:visible!important;\n}\n#SITE_HEADER[data-mh26] #comp-mx38rf12{left:0!important;top:calc(var(--mh-bar) - 1px)!important;width:100%!important;height:1px!important;border:none!important}\n#SITE_HEADER[data-mh26] #comp-mx272mmc{left:calc(var(--mh-left) + 8px)!important;top:calc(var(--mh-bar) / 2 - 12px)!important}\n#SITE_HEADER[data-mh26] #comp-mx274t66{left:calc(100% - var(--mh-left) - 127px)!important;top:calc(var(--mh-bar) / 2 - 9px)!important;width:144px!important}\n#SITE_HEADER[data-mh26] #comp-midmb74b p{padding-right:17px!important}\n#SITE_HEADER[data-mh26] #comp-mxoucevd{visibility:hidden!important;pointer-events:none!important}\n#SITE_HEADER[data-mh26] .mh35-shortcuts{position:absolute;inset:0;pointer-events:none;z-index:12}\n#SITE_HEADER[data-mh26] .mh35-shortcuts .mh29-tools{top:2px;right:calc(var(--mh-left) + 133px)}\n#SITE_HEADER[data-mh26=\"compact\"] .mh35-shortcuts .mh29-tools{top:13.5px;right:calc(var(--mh-left) + 119px)}\n#SITE_HEADER[data-mh26] #comp-mhdsu7u1{left:calc(var(--mh-left) + 8px)!important;top:47px!important;width:261px!important;height:74px!important;z-index:3}\n#SITE_HEADER[data-mh26] #comp-mhdsu7u1 :is(wow-image,img){width:100%!important;height:100%!important;object-fit:contain!important}\n#SITE_HEADER[data-mh26=\"compact\"] #comp-mhdsu7u1{left:calc(50% - 130.5px)!important;top:0!important}\n#SITE_HEADER[data-mh26] #comp-mhdsu7u1 > a.mh30-original::after{height:27px}\n#SITE_HEADER[data-mh26] #comp-mi6mning{\n left:calc(100% - var(--mh-left) - var(--mh-field))!important;top:calc(var(--mh-center-y) - 18px)!important;\n min-width:0!important;width:var(--mh-field)!important;height:39px!important;isolation:isolate;z-index:4;\n}\n#SITE_HEADER[data-mh26] #comp-mi6mning iframe{height:39px!important;display:block!important}\n#SITE_HEADER[data-mh26] #comp-kn7dbgzt{width:656px!important;left:calc(50% - 336.5px)!important;top:calc(var(--mh-center-y) - 12px)!important;height:24px!important;z-index:7}\n#SITE_HEADER[data-mh26=\"compact\"] #comp-kn7dbgzt{left:calc(var(--mh-left) + var(--mh-span) / 2 - 335px)!important}\n#SITE_HEADER[data-mh26] #comp-kn7dbgztitemsContainer{position:absolute!important;top:0!important;height:24px!important;overflow:visible!important}\n#SITE_HEADER[data-mh26] #comp-kn7dbgztitemsContainer > li{height:24px!important;line-height:24px!important;box-sizing:border-box!important}\n#SITE_HEADER[data-mh26] #comp-kn7dbgztitemsContainer > li p{line-height:24px!important;font-weight:600!important}\n#SITE_HEADER[data-mh26] #comp-kn7dbgztitemsContainer > li:is([data-index='5'],[data-index='6'],[data-index='7']){visibility:hidden!important;position:absolute!important;pointer-events:none!important}\n#SITE_HEADER[data-mh26] #comp-kn7dbgztitemsContainer > li:is([data-index='0'],[data-index='1'],[data-index='2'],[data-index='3'],[data-index='4'],[data-index='__more__']){position:relative!important;visibility:visible!important;overflow:visible!important}\n#SITE_HEADER[data-mh26] #comp-kn7dbgztitemsContainer > li:has(> [aria-haspopup=true]){--mh-label-offset:-6px}\n#SITE_HEADER[data-mh26] #comp-kn7dbgztitemsContainer > li p{white-space:nowrap!important;overflow:visible!important}\n#SITE_HEADER[data-mh26] #comp-kn7dbgztitemsContainer > li::after{bottom:-10px!important}\n#SITE_HEADER[data-mh26] #comp-kn7dbgztmoreContainer li p{font-size:14px!important}\n#SITE_HEADER[data-mh26] #comp-kn7dbgztmoreContainer li{display:block}\n#SITE_HEADER[data-mh26] #comp-kn7dbgztitemsContainer > li[data-index=\"0\"]{width:calc(var(--mh-base,646px) * 70 / 646)!important}\n#SITE_HEADER[data-mh26] #comp-kn7dbgztitemsContainer > li[data-index=\"1\"]{width:calc(var(--mh-base,646px) * 103 / 646)!important}\n#SITE_HEADER[data-mh26] #comp-kn7dbgztitemsContainer > li[data-index=\"2\"]{width:calc(var(--mh-base,646px) * 155 / 646)!important}\n#SITE_HEADER[data-mh26] #comp-kn7dbgztitemsContainer > li[data-index=\"3\"]{width:calc(var(--mh-base,646px) * 144 / 646)!important}\n#SITE_HEADER[data-mh26] #comp-kn7dbgztitemsContainer > li[data-index=\"4\"]{width:calc(var(--mh-base,646px) * 100 / 646)!important}\n#SITE_HEADER[data-mh26] #comp-kn7dbgztitemsContainer > li[data-index=\"__more__\"]{width:calc(var(--mh-base,646px) * 74 / 646)!important}\n#SITE_HEADER[data-mh26] #comp-kn7dbgztitemsContainer{--mh-base:min(646px,var(--mh-span))}\n#SITE_HEADER[data-mh26] #comp-kn7dbgztitemsContainer > li > :is(a,div){padding:0!important;text-align:center!important;width:100%!important}\n#SITE_HEADER[data-mh26] #comp-kn7dbgztitemsContainer > li p{padding:0!important;text-align:center!important}\n#SITE_HEADER[data-mh26] #comp-kn7dbgztitemsContainer > li:not(:is([data-index=\"0\"],[data-index=\"4\"]))::after{translate:-6px 0}\n}\n\n/* The Wix copy and destination links stay in place on the original page. */\n@media all{\n#comp-mw3uy104[data-mh-hero] #bgLayers_comp-mw3uy104{background:#040001!important}\n#comp-mw3uy104[data-mh-hero] #bgLayers_comp-mw3uy104 > :not(.mh-volcano){visibility:hidden!important}\n#comp-mw3uy104[data-mh-hero] :is(#comp-mwkr0buw,#comp-mwkr35sc,#comp-mwkr4p02){visibility:hidden!important;pointer-events:none!important}\n:is(#comp-mw3uy104,#mh45-banner)[data-mh-hero] .mh-volcano{\n position:absolute;inset:0;pointer-events:none;overflow:hidden;\n background:#040001 url('https://static.wixstatic.com/media/0415ee_7f96b0d8b7e84125a969392a91cb485c~mv2.webp') 50% 55% / cover no-repeat;\n}\n#comp-mw3uy104[data-mh-hero] :is(#comp-mw3v20fw,#comp-mw3vcsv7,#comp-mw3ve30e,#comp-mw3vjcqx){\n translate:var(--mh-copy-x,0) 0!important}\n#comp-mw3uy104[data-mh-hero] #comp-mw3v20fw :is(h1,span){font-size:clamp(43px,3.7vw,51px)!important;line-height:1.2!important;letter-spacing:-.043em!important;font-weight:500!important;text-shadow:0 2px 16px #000a}\n#comp-mw3uy104[data-mh-hero] #comp-mw3vcsv7{width:392px!important}\n#comp-mw3uy104[data-mh-hero] #comp-mw3vcsv7 :is(p,span){color:#f3edef!important;letter-spacing:-.014em!important;font-size:17px!important;line-height:1.55!important;text-shadow:0 1px 7px #000}\n#comp-mw3uy104[data-mh-hero] :is(#comp-mw3ve30e,#comp-mw3vjcqx) a{\n --mh-red:#ff1044;--mh-hover:#ff3261;\n border:1px solid var(--mh-red)!important;border-radius:7px!important;\n background:var(--mh-red)!important;color:white!important;box-sizing:border-box;\n font-weight:500!important;transition:background-color .16s,border-color .16s,box-shadow .16s\n}\n#comp-mw3uy104[data-mh-hero] :is(#comp-mw3ve30e,#comp-mw3vjcqx) a :is(span,[data-testid=\"stylablebutton-label\"]){\n color:white!important;font-weight:500!important\n}\n#comp-mw3uy104[data-mh-hero] :is(#comp-mw3ve30e,#comp-mw3vjcqx) a :is(svg,path){color:white!important;fill:currentColor!important}\n#comp-mw3uy104[data-mh-hero] #comp-mw3ve30e a{box-shadow:0 4px 20px #ff10442a}\n#comp-mw3uy104[data-mh-hero] #comp-mw3vjcqx a{background:#0e0e11ed!important}\n#comp-mw3uy104[data-mh-hero] #comp-mw3ve30e a:is(:hover,:focus-visible){background:var(--mh-hover)!important;border-color:var(--mh-hover)!important;box-shadow:0 5px 20px #ff104441}\n#comp-mw3uy104[data-mh-hero] #comp-mw3vjcqx a:is(:hover,:focus-visible){background:var(--mh-red)!important;border-color:var(--mh-red)!important}\n#comp-mw3uy104[data-mh-hero] :is(#comp-mw3ve30e,#comp-mw3vjcqx) a:focus-visible{outline:2px solid #fff!important;outline-offset:3px}\n#comp-mw3uy104[data-mh-hero] :is(#comp-mw3ve30e,#comp-mw3vjcqx) a:active{background:#d40c3a!important;border-color:#d40c3a!important}\n#comp-lsvsgiwx[data-mh-fade] #bgLayers_comp-lsvsgiwx{background:#000!important}\n#comp-lsvsgiwx[data-mh-fade] #bgLayers_comp-lsvsgiwx::after{\n content:\"\";position:absolute;inset:0;pointer-events:none;\n background:radial-gradient(ellipse at 67% 0,#601b2021,transparent 65%) top/100% 150px no-repeat,linear-gradient(180deg,#0005,transparent) top/100% 150px no-repeat, radial-gradient(ellipse 63% 62% at 49% 22%,#101012 0%,#09090b 54%,#040405 79%,#000 100%)\n}\n#comp-lsvsgiwx[data-mh-fade] #comp-mw3wtea6{width:var(--mh-market)!important;max-width:none!important;translate:calc((980px - var(--mh-market)) / 2) 0!important;overflow:visible!important}\n#comp-lsvsgiwx[data-mh-fade] #comp-mw3wtea6 > magma-shopping{background:transparent!important;max-width:none!important;width:100%!important;overflow:visible!important}\n}\n/* Match the approved red light on the lower edge. Leave link hit areas untouched. */\n#SITE_HEADER[data-mh26]{border-bottom-color:transparent!important}\n#SITE_HEADER[data-mh26]::after{\n content:\"\";position:absolute;bottom:-1px;left:0;width:100%;height:24px;\n pointer-events:none;z-index:0;\n background:var(--mh-gradient) center bottom/min(100%,1440px) 1px no-repeat,\n radial-gradient(ellipse 34% 115% at 50% 115%,#28050e,transparent);\n}\n#SITE_HEADER[data-mh26][data-glass]::after{\n background:var(--mh-gradient) center bottom/min(100%,1440px) 1px no-repeat,\n radial-gradient(ellipse 34% 115% at 50% 115%,#28050e9e,transparent)\n}\n#SITE_HEADER[data-mh26][data-mh-overflow] #comp-kn7dbgztdropWrapper:has(>ul[data-hover=\"__more__\"]){display:none!important}\n#SITE_HEADER[data-mh26][data-mh-expanded] #comp-kn7dbgztitemsContainer > li[data-index=\"__more__\"]::after{transform:scaleX(1)}\n#SITE_HEADER[data-mh26][data-mh-expanded] #comp-kn7dbgztitemsContainer > li[data-index=\"__more__\"] p{color:#ff1044!important}\n#SITE_HEADER[data-mh26][data-mh-expanded] #comp-kn7dbgztitemsContainer > li[data-index=\"__more__\"] > div::before{transform:translateY(3px) rotate(225deg);border-color:#ff1044}\n#SITE_HEADER[data-mh26] .mh-more[hidden]{display:none!important}\n#SITE_HEADER[data-mh26] .mh-more{\n position:absolute;z-index:20;pointer-events:auto;display:block;\n width:max-content;box-sizing:border-box;padding:12px 0 0;cursor:auto\n}\n#SITE_HEADER[data-mh26] .mh-more ul{\n width:max-content;min-width:178px;list-style:none;padding:6px;margin:0;\n background:rgba(14,14,17,.95);outline:1px solid #55303b;outline-offset:-1px;\n border-radius:11px;box-shadow:0 14px 24px #0007;box-sizing:border-box;\n max-height:calc(var(--mh-vh,100vh) - var(--mh-h) - 8px);overflow-y:auto;\n overscroll-behavior:contain;scrollbar-color:#864456 #171418;\n}\n#SITE_HEADER[data-mh26] .mh-more li{display:block;margin:0;padding:0}\n#SITE_HEADER[data-mh26] .mh-more a{\n display:flex;min-height:32px;align-items:center;justify-content:center;white-space:nowrap;\n margin:0;padding:0 10px;color:#f6f5f8;font:600 14px/32px var(--mh-type,Sora),sans-serif;\n text-decoration:none;border-radius:6px;box-sizing:border-box;transition:background-color .14s,color .14s\n}\n#SITE_HEADER[data-mh26] .mh-more a:is(:hover,:focus-visible){color:#ff476c;background:#ff104418}\n#SITE_HEADER[data-mh26] .mh-more a:focus-visible{outline:2px solid #ff456a;outline-offset:-2px}\n@media (prefers-reduced-motion:no-preference){\n #SITE_HEADER[data-mh26] .mh-more:not([hidden]) ul{animation:mh26in .14s ease-out}\n}\n/* Only a verified Wix desktop canvas can set these properties. */\n#site-root[data-mh-fit]{zoom:var(--mh-fit)}\n#site-root[data-mh-fit] #SITE_HEADER[data-mh26]{zoom:var(--mh-counter)}\n#site-root[data-mh-fit] #SITE_HEADER[data-mh26] #comp-kn7dbgztmoreContainer{\n max-height:calc(var(--mh-vh,100vh) - var(--mh-h) - 14px)\n}\n#SITE_HEADER[data-mh26][data-mh-tight]{\n --mh-bar:36px;--mh-center-y:125px;--mh-h:153px;--mh-cut:13px\n}\n#SITE_HEADER[data-mh26][data-mh-tight] > div{\n --mh-bar:36px;--mh-left:20px;--mh-cut:13px;\n --mh-field:clamp(285px,41cqw,352px);--mh-span:min(820px,100cqw - 32px);\n}\n#SITE_HEADER[data-mh26][data-mh-tight] #comp-mhdsu7u1{left:20px!important;top:32px!important}\n#SITE_HEADER[data-mh26][data-mh-tight] #comp-mi6mning{top:51px!important}\n#SITE_HEADER[data-mh26][data-mh-tight] #comp-kn7dbgzt{left:calc(50% - 328px)!important}\n#SITE_HEADER[data-mh26][data-mh-tight] .mh35-shortcuts .mh29-tools{top:2px;right:calc(var(--mh-left) + 130px);gap:3px}\n#SITE_HEADER[data-mh26][data-mh-tight] .mh35-shortcuts .mh29-tools a{width:32px;height:32px}\n#SITE_HEADER[data-mh26][data-mh-tight] .mh35-shortcuts .mh29-tools b{right:-1px}\n#SITE_HEADER[data-mh26][data-mh-tight] .mh35-shortcuts .mh29-tools svg{width:17px;height:17px}\n#SITE_HEADER[data-mh26][data-mh-tight] .mh35-shortcuts .mh29-tools span{display:none}\n#SITE_HEADER[data-mh26][data-mh-tight] .mh35-shortcuts .mh29-tools::after{height:16px;margin:0 4px}\n#SITE_HEADER[data-mh26][data-mh-tight] #comp-mx27042d{translate:none}\n#SITE_HEADER[data-mh26][data-mh-tight] #comp-kn7dbgztitemsContainer > li::after{bottom:-8px!important}\n\n:is(#comp-mw3uy104,#mh45-banner) .mh-volcano::before{\n content:\"\";position:absolute;inset:0;\n background:linear-gradient(90deg,#05010399,#07030685 24%,#0702054d 42%,#0c030412 62%,transparent 81%),linear-gradient(0deg,#020102be,transparent 16%),\n radial-gradient(ellipse 28% 44% at 68% 80%,#15050685,transparent)\n}\n:is(#comp-mw3uy104,#mh45-banner) .mh-art{\n position:absolute;width:min(1274px,100% - 40px);height:100%;left:50%;top:0;transform:translateX(-50%)\n}\n:is(#comp-mw3uy104,#mh45-banner) .mh-art .composition{\n width:min(53%,620px);right:4%;top:0;height:100%;position:absolute;pointer-events:none;isolation:isolate\n}\n:is(#comp-mw3uy104,#mh45-banner) .mh-art .composition::before{\n content:\"\";position:absolute;inset:73% 2% -1% 5%;background:radial-gradient(ellipse closest-side,#0a0204bc 17%,transparent 100%);filter:blur(6px)\n}\n:is(#comp-mw3uy104,#mh45-banner) .mh-art .piece{position:absolute;isolation:isolate}\n:is(#comp-mw3uy104,#mh45-banner) .mh-art .piece::before,:is(#comp-mw3uy104,#mh45-banner) .mh-art .piece::after{content:\"\";position:absolute;pointer-events:none}\n:is(#comp-mw3uy104,#mh45-banner) .mh-art .piece::before{\n height:10%;background:radial-gradient(ellipse closest-side,#000 2%,#000c 45%,#0000 100%);filter:blur(2px)\n}\n:is(#comp-mw3uy104,#mh45-banner) .mh-art .piece img{position:relative;display:block;width:100%;height:100%;object-fit:contain;object-position:center bottom}\n:is(#comp-mw3uy104,#mh45-banner) .mh-art .piece.pipe{left:20.5744%;width:45.6%;height:auto;aspect-ratio:5/6;bottom:53.8px;z-index:1}\n:is(#comp-mw3uy104,#mh45-banner) .mh-art .piece.xkah{left:47.4375%;width:37.5%;height:auto;aspect-ratio:1;bottom:34.98px;z-index:2}\n:is(#comp-mw3uy104,#mh45-banner) .mh-art .piece.cup{left:4.4772%;width:28.3%;height:auto;aspect-ratio:1;bottom:8.24px;z-index:3}\n:is(#comp-mw3uy104,#mh45-banner) .mh-art .piece.cosmo{left:76.103%;width:21.0%;height:auto;aspect-ratio:537/465;bottom:26.33px;z-index:4}\n:is(#comp-mw3uy104,#mh45-banner) .mh-art .piece.onmo{left:77.405%;width:12.39%;height:auto;aspect-ratio:454/549;bottom:26.33px;z-index:5;transform:translateY(-79.21707%)}\n:is(#comp-mw3uy104,#mh45-banner) .mh-art .pipe::before{left:17%;right:32%;bottom:-1%}\n:is(#comp-mw3uy104,#mh45-banner) .mh-art .pipe img{filter:brightness(.95) drop-shadow(-2px 5px 4px #000a)}\n:is(#comp-mw3uy104,#mh45-banner) .mh-art .xkah::before{left:22%;right:23%;bottom:1.3%;height:8%}\n:is(#comp-mw3uy104,#mh45-banner) .mh-art .xkah img{filter:brightness(1.07) drop-shadow(-1px 0 1px #ffb29450) drop-shadow(-3px 5px 4px #000a)}\n:is(#comp-mw3uy104,#mh45-banner) .mh-art .cup::before{left:12%;right:9%;bottom:5.5%;height:14%}\n:is(#comp-mw3uy104,#mh45-banner) .mh-art .cup img{filter:drop-shadow(-3px 4px 3px #000b)}\n:is(#comp-mw3uy104,#mh45-banner) .mh-art .cosmo::before{left:6%;right:34%;bottom:-3%;height:12%}\n:is(#comp-mw3uy104,#mh45-banner) .mh-art .cosmo img{filter:brightness(1.12) drop-shadow(-1px 0px 1px #ffb29438) drop-shadow(-3px 5px 4px #000b)}\n:is(#comp-mw3uy104,#mh45-banner) .mh-art .onmo::before{left:1%;right:1%;bottom:30%;height:7%}\n:is(#comp-mw3uy104,#mh45-banner) .mh-art .onmo img{filter:brightness(1.19) drop-shadow(0 1px 1px #000d)}\n@media(max-width:1150px){\n :is(#comp-mw3uy104,#mh45-banner)[data-mh-hero] .mh-volcano{background-position:84% 57%}\n :is(#comp-mw3uy104,#mh45-banner) .mh-art .composition{right:-.75%;width:54%}\n :is(#comp-mw3uy104,#mh45-banner) .mh-art .piece.pipe{bottom:65.28px}\n:is(#comp-mw3uy104,#mh45-banner) .mh-art .piece.xkah{bottom:47.33px}\n:is(#comp-mw3uy104,#mh45-banner) .mh-art .piece.cup{bottom:22.17px}\n:is(#comp-mw3uy104,#mh45-banner) .mh-art .piece.cosmo{bottom:36.81px}\n:is(#comp-mw3uy104,#mh45-banner) .mh-art .piece.onmo{bottom:36.81px}\n}\n@media(min-width:1620px){\n :is(#comp-mw3uy104,#mh45-banner)[data-mh-hero] .mh-volcano{background-position:50% 58%;background-size:min(100%,2050px) auto}\n :is(#comp-mw3uy104,#mh45-banner) .mh-art .composition{right:3%}\n :is(#comp-mw3uy104,#mh45-banner) .mh-volcano::after{content:\"\";position:absolute;inset:0;pointer-events:none;background:linear-gradient(to right,#000 calc(50% - 1024px),transparent calc(50% - 848px),transparent calc(50% + 848px),#000 calc(50% + 1024px))}\n}\n@media(min-width:1750px){:is(#comp-mw3uy104,#mh45-banner)[data-mh-hero] .mh-volcano{background-position:50% 53%}}\n\n/* Match the Wix main grid row. The site header, dialogs and footer stay in place. */\n#masterPage > #mh45-start{\n grid-area:3/1/4/2;z-index:1;position:relative;min-width:0;align-self:stretch;\n background:#000;color:#fff;font:400 14px Sora,Arial,sans-serif;\n}\n#masterPage:has(> #mh45-start) > #PAGES_CONTAINER{visibility:hidden}\n#mh45-start *{box-sizing:border-box}\n#mh45-start a{text-decoration:none;color:inherit;cursor:pointer}\n#mh45-start a:focus-visible{outline:2px solid white;outline-offset:2px}\n#mh45-banner{height:417px;position:relative;isolation:isolate;overflow:hidden}\n#mh45-start .mh45-content{position:relative;margin:auto;width:min(1274px,100% - 40px);container-type:inline-size}\n#mh45-start .mh45-copy{padding:74px 3cqw 0}\n#mh45-start h1{margin:0!important;font:500 clamp(43px,3.7vw,51px)/1.2 Sora,Arial,sans-serif;letter-spacing:-.043em;color:white;text-shadow:0 2px 16px #000a}\n#mh45-start h1 span{color:#ff174b}\n#mh45-start p{margin:12px 0 0;width:392px;color:#f3edef;font:400 17px/1.55 Sora,Arial,sans-serif;letter-spacing:-.014em;text-shadow:0 1px 7px #000}\n#mh45-start .mh45-actions{display:flex;gap:16px;margin:30px 0 0}\n#mh45-start .mh45-actions a{display:grid;place-items:center;width:160px;height:44px;border:1px solid #ff1044;border-radius:7px;font:500 14px/1.4 Sora,Arial,sans-serif;background:#ff1044;box-shadow:0 4px 20px #ff10442a}\n#mh45-start .mh45-actions a+a{background:#0e0e11ed;box-shadow:none}\n#mh45-start .mh45-actions a:is(:hover,:focus-visible){background:#ff3261}\n#mh45-start .mh45-band{background:radial-gradient(ellipse at 67% 0,#601b2021,transparent 65%) top/100% 150px no-repeat,linear-gradient(180deg,#0005,transparent) top/100% 150px no-repeat,radial-gradient(ellipse 63% 110% at 49% 50%,#101012,#09090b 54%,#040405 79%,#000)}\n#mh45-start .category-grid{display:grid;padding:25px 3cqw 32px;grid-template-columns:repeat(5,minmax(0,1fr));gap:clamp(13px,1.36cqw,16px)}\n#mh45-start .category{border:1px solid #302e32;border-radius:12px;background:linear-gradient(145deg,#1a191c,#111114);overflow:hidden}\n#mh45-start .category:hover{background:#191519;border-color:#733242}\n#mh45-start .category-photo{display:block;position:relative;padding:11px 20px 2px;height:clamp(124px,13.2cqw,160px);background:radial-gradient(ellipse at 55% 45%,#48404756,transparent 70%)}\n#mh45-start .category-photo:before{content:\"\";position:absolute;background:radial-gradient(ellipse,#0009,transparent 67%);bottom:-3px;left:13%;right:13%;height:15%}\n#mh45-start .category img{position:relative;width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 4px 5px #0004)}\n#mh45-start .category img[src*=Crown-25mm]{object-fit:cover}\n#mh45-start .category-label{display:flex;align-items:center;justify-content:space-between;padding:13px clamp(13px,1.5cqw,18px) 15px;letter-spacing:-.02em;font:500 clamp(12px,1.27cqw,15px)/1.4 Sora,Arial,sans-serif;white-space:nowrap}\n#mh45-start .category-label:after{content:\"\u2192\" / \"\";color:#ff3557;font-size:16px;line-height:1}\n#mh45-start .category-label a:hover{color:#ff3557}\n";
sheet.textContent+="@media screen and (forced-colors:none){:root{--mh-ice:linear-gradient(132deg,#fff1f331,#ffffff05 30%,transparent 55%,#ffffff08 80%,transparent),radial-gradient(ellipse 94% 72% at 102% 0,#f51b5466,transparent 87%),#1c111c78;--mh-ice-edge:inset 0 1px 0 #ffffff45,inset 1px 0 #ffffff0d,inset 0 -1px #ffffff0c,0 14px 34px #0005;}\n#comp-mi6gc3yp #comp-mi6gc3zx2 button :is(span,div){color:white!important}\n#comp-mjinbo8b .grp-entangle--root{background:transparent!important}\n#comp-mjinbo8b .grp-entangle--root :is(.grp-entangle-item,.grp-entangle-badge-button){background:var(--mh-ice)!important;border:1px solid #ff82985c!important;border-radius:16px!important;box-shadow:var(--mh-ice-edge)!important;background-clip:padding-box!important; box-sizing:border-box!important}\nhtml[data-mh39] #comp-mx3d3m92 magma-instagram [slot=\"instagram-native\"],html[data-mh39] #comp-mx3d3m92 magma-instagram [slot=\"instagram-native\"] iframe.instagram-media{border-radius:16px!important;color-scheme:dark}\n\n#SITE_HEADER[data-mh26][data-glass]{--mh-accent:#ff4568;-webkit-backdrop-filter:blur(24px) saturate(165%) brightness(.68)!important;backdrop-filter:blur(24px) saturate(165%) brightness(.68)!important;}\n#SITE_HEADER[data-mh26][data-glass]>div:first-child:has(> #bgLayers_SITE_HEADER){background:linear-gradient(105deg,#ffffff10,#ffffff03 45%,#95052f5c),#101016b8!important}\n#SITE_HEADER[data-mh26]:not([data-glass]) #bgLayers_SITE_HEADER>div:first-child{background:linear-gradient(105deg,#ffffff10,#ffffff03 45%,#95052f5c),#10101695!important}\n#SITE_HEADER[data-mh26] #comp-kn7dbgztdropWrapper[data-dropdown-shown=true]>#comp-kn7dbgztmoreContainer{background:var(--mh-ice)!important;border:1px solid #ff82985c!important;border-radius:16px!important;box-shadow:var(--mh-ice-edge)!important;background-clip:padding-box!important; -webkit-backdrop-filter:blur(26px) saturate(155%)!important;backdrop-filter:blur(26px) saturate(155%)!important; background-color:#190f19ed!important}\n:is(#comp-mw3uy104,#mh45-banner) .mh-volcano::before{background:linear-gradient(90deg,#030306 0%,#06040877 38%,transparent 75%),linear-gradient(0deg,#08070a5c,transparent 14%)!important}\n#comp-mw3uy104[data-mh-hero] #comp-mw3v20fw :is(h1,span),#mh45-start h1{font-weight:600!important;letter-spacing:-.045em!important}\n#comp-mw3uy104[data-mh-hero] :is(#comp-mw3ve30e,#comp-mw3vjcqx){background:transparent!important;border-radius:12px!important}\n#comp-mw3uy104[data-mh-hero] #comp-mw3ve30e a,#mh45-start .mh45-actions a:first-child,#comp-mi6gc3yp #comp-mi6gc3zx2 button{background:linear-gradient(160deg,#ffffff31,transparent 48%),linear-gradient(135deg,#f30d42,#b90432)!important;box-shadow:inset 0 1px #ffffff57,0 6px 22px #ef003f36!important;color:white!important;border-radius:12px!important;border-color:#ff71957d!important;}\n#comp-mw3uy104[data-mh-hero] #comp-mw3vjcqx a,#mh45-start .mh45-actions a+a,#comp-mi6gc3yp #comp-mi6gc3zw1 input{background:var(--mh-ice)!important;border:1px solid #ff82985c!important;border-radius:16px!important;box-shadow:var(--mh-ice-edge)!important;background-clip:padding-box!important; -webkit-backdrop-filter:blur(26px) saturate(155%)!important;backdrop-filter:blur(26px) saturate(155%)!important; border-radius:12px!important}\n#comp-mw3uy104[data-mh-hero] :is(#comp-mw3ve30e,#comp-mw3vjcqx) a:hover,#mh45-start .mh45-actions a:hover{filter:brightness(1.18)}\n#comp-lsvsgiwx[data-mh-fade] #bgLayers_comp-lsvsgiwx::after,#mh45-start .mh45-band{background:linear-gradient(transparent 80%,#050509),radial-gradient(ellipse 46% 390px at 88% min(7%,65px),#95052f5c,transparent),radial-gradient(ellipse 42% 360px at 18% min(52%,490px),#f51b5466,transparent),radial-gradient(ellipse 50% 420px at 85% 74%,#95052f40,transparent),linear-gradient(125deg,#11131b,#08080d 44%,#17131b 73%,#08080b)!important}\n#mh45-start .category{background:var(--mh-ice)!important;border:1px solid #ff82985c!important;border-radius:16px!important;box-shadow:var(--mh-ice-edge)!important;background-clip:padding-box!important; -webkit-backdrop-filter:blur(26px) saturate(155%)!important;backdrop-filter:blur(26px) saturate(155%)!important; overflow:hidden}\n:is(#comp-mi6gc3yp,#comp-mjinbo8b,#comp-mx3czqgl)>[id^=bgLayers_] > div:first-child{background:radial-gradient(ellipse at 72% 50%,#95052f30,transparent 65%),#050509!important}\n#comp-mi6gc3yp :is(h2,h2 span){font-size:38px!important;letter-spacing:-.04em!important}\n\n#SITE_HEADER[data-mh26]>div:first-child:has(> #bgLayers_SITE_HEADER)::after{background:linear-gradient(105deg,#101016,#95052f5c,#111117),#050507;box-shadow:inset 0 -1px #ff53754d}\n#SITE_HEADER[data-mh26] #comp-mx38rf12{background:linear-gradient(90deg,transparent,#ff537542,transparent)!important}\n#SITE_HEADER[data-mh26] .mh-more ul{background:var(--mh-ice);background-color:#190f19f5;outline-color:#ff82985c;border-radius:16px;box-shadow:var(--mh-ice-edge)}\n#SITE_HEADER[data-mh26] #comp-mi6mning form.mh-direct-search{background:var(--mh-ice);border-color:#ff82985c;box-shadow:inset 0 1px #ffffff45,inset 0 -1px #ffffff0c}\n#SITE_HEADER[data-mh26] #comp-mi6mning form.mh-direct-search:hover{border-color:#ff6888aa}\n#SITE_HEADER[data-mh26] #comp-mi6mning form.mh-direct-search:focus-within{border-color:#ff315e;box-shadow:inset 0 1px #ffffff30,0 0 0 2px #ff174d42}\n:is(#comp-mw3uy104,#mh45-banner) .mh-volcano::before{box-shadow:inset 0 -1px #ff53754d}\n#mh45-start h1 span{color:#ff2854}\n#comp-mw3uy104[data-mh-hero] #comp-mw3v20fw :is(h1,span){letter-spacing:-.05em!important}\n#comp-mi6gc3yp #comp-mi6gc3zw1 input:focus-visible{border-color:#ff6888!important;box-shadow:inset 0 1px #ffffff30,0 0 0 2px #ff174d42!important}\n}";document.head.append(sheet);
sheet.textContent+='html[data-mh39] #comp-mx3d3m92 magma-instagram:not([data-mh50-expanded]):has([slot="instagram-native"]) [slot="instagram-native"] iframe.instagram-media{height:100%!important;min-height:0!important;max-height:var(--mh-carousel-h,228px)!important;margin:0!important;box-sizing:border-box!important}';
sheet.textContent+="#comp-mw3uy104[data-mh-hero] .mh-volcano.mh-fusion{background:#030102 url(https://sitemap.magmahookah.com/releases/desktop/fusion-8087bcee61ef.webp) calc(50% + clamp(0px,125px - 10%,40px)) 23% / min(100%, 1330px, 120% - 250px) auto no-repeat!important}\n#comp-mw3uy104[data-mh-hero] .mh-volcano.mh-fusion::before{background:linear-gradient(0deg,#090a10 0%,transparent 8%)!important}\n#comp-mw3uy104[data-mh-hero] .mh-volcano.mh-fusion::after{content:\"\";position:absolute;inset:0;background:linear-gradient(to left,#030102 max(0px,50% - 665px),#03010288 max(3%,50% - 620px),transparent max(6%,50% - 566px))!important}\n@media(max-width:1249px){#comp-mw3uy104[data-mh-hero] .mh-volcano.mh-fusion{background-position:right 65%!important;mask-image:linear-gradient(transparent,black 15%,black 86%,transparent)}}\n@media(max-width:1130px){#comp-mw3uy104[data-mh-hero] #comp-mw3v20fw :is(h1,span){font-size:3.7vw!important}#comp-mw3uy104[data-mh-hero] #comp-mw3vcsv7 :is(p,span){font-size:15px!important}}";
const by=id=>document.getElementById(id), ecwid='https://wix.ecwid.com';
const roles={search:'comp-mi6mning',cart:'comp-mjackm91',favorites:'TPASection_mhdutxbi'};
const widgets=new Map(), counts={cart:null,favorites:null};
let root, group, overlay, list, panel, watch, pending, compact, lastMenu, sizing;
let boxWidth=0;
const schedule=()=>{if(!pending)pending=requestAnimationFrame(render)};
// A native sticky layer bridges only the short interval where the browser
// hasn't repainted the cross-origin frame. Never intercept focus or clicks.
let layer, fade, clearAfter, moving=false;
// During a rapid fling Chrome can scroll the document before the first JS
// event, before the embedded products have a new frame. Use the root scroll
// timeline to cover this single frame on browsers with a compositor timeline.
function restCanvas(canvas){
  canvas.style.opacity='.001';
  canvas.parentElement.style.setProperty('--mh-rest',Math.max(0,scrollY)+'px');
  canvas.classList.add('mh33-rest');
}
function endMotion(){
  moving=false;
  if(layer){
    layer.el.style.backgroundColor='transparent';
    restCanvas(layer.canvas);
  }
  clearTimeout(fade);clearTimeout(clearAfter);
}
function dropSurface(){
  endMotion();
  layer?.el.remove();layer=null;
}
function scrollSurface(top){
  if(!layer)return;
  const {el,frame,path,first,last,pin}=layer;
  if(!el.isConnected||frame!==widgets.get('favorites')||path!==location.pathname+location.search||
    !root?.hasAttribute('data-mh26')){dropSurface();return}
  if(top+last<pin-160||top+first>pin+windowHeight){endMotion();return}
  if(!moving){
    el.style.backgroundColor='#000';
    layer.canvas.classList.remove('mh33-rest');
    layer.canvas.style.opacity='1';
    moving=true;
  }
  clearTimeout(fade);clearTimeout(clearAfter);
  fade=setTimeout(endMotion,480);
}
// A passive first wheel event prepares the sticky layer, including when
// the gesture begins in the embedded product grid. Never consume scrolling.
function prepareMotion(){
  if(!layer||moving||!Number.isFinite(lastViewport)||
     lastViewport+layer.first>windowHeight||lastViewport+layer.last<layer.pin)return;
  scrollSurface(lastViewport);
  if(moving)clearAfter=setTimeout(endMotion,135);
}
addEventListener('wheel',e=>{
  if(!e.ctrlKey&&Math.abs(e.deltaY)>Math.abs(e.deltaX))prepareMotion();
},{passive:true});
addEventListener('message',e=>{
  if(e.origin!==ecwid||!e.data||e.data.mode!==mode||!['mh31:wheel','mh30:clear','mh30:surface','mh30:painted'].includes(e.data.type))return;
  const frame=widgets.get('favorites'),d=e.data;
  if(!frame?.isConnected||frame.contentWindow!==e.source)return;
  if(d.type==='mh31:wheel'){prepareMotion();return}
  if(d.type==='mh30:clear'){dropSurface();return}
  if(d.type==='mh30:painted'){
    if(moving&&d.top===lastViewport){
      clearTimeout(clearAfter);
      clearAfter=setTimeout(endMotion,130);
    }
    return;
  }
  const {image,base,left,pin,travel,width,height}=d;
  if(typeof ImageBitmap==='undefined'||!(image instanceof ImageBitmap))return;
  try{
    if(!liveDesktop()||![base,left,pin,travel,width,height].every(Number.isFinite)||
      width<160||width>360||height<80||height>1400||base<0||travel<=0||
      left<0||left+width>frame.clientWidth+1||base+height+travel>frame.clientHeight+4||
      image.width>750||image.height>2850||pin<10||pin>340||
      !frame.parentElement||frame.parentElement.id!==roles.favorites)return;
    dropSurface();
    const el=document.createElement('div'),canvas=document.createElement('canvas');
    el.className='mh30-track';el.inert=true;el.setAttribute('aria-hidden','true');
    el.style.cssText='position:absolute;left:'+left+'px;top:'+base+'px;width:'+width+
      'px;height:'+(travel+height)+'px;pointer-events:none;background:transparent;z-index:6;overflow:clip';
    canvas.width=image.width;canvas.height=image.height;
    // Prepaint the small sticky surface below the 8-bit alpha threshold.
    // Never allocate a catalog-height compositing layer.
    canvas.style.cssText='display:block;position:sticky;top:'+pin+'px;width:'+width+'px;height:'+height+
      'px;pointer-events:none;opacity:.001;will-change:transform,opacity';
    const ctx=canvas.getContext('2d');if(!ctx)return;
    ctx.drawImage(image,0,0);
    el.append(canvas);restCanvas(canvas);frame.parentElement.append(el);
    layer={el,canvas,frame,first:base,last:base+travel+height,pin,path:location.pathname+location.search};
  }finally{image.close()}
});
let refreshSize;
addEventListener('resize',()=>{
  dropSurface();clearTimeout(refreshSize);
  refreshSize=setTimeout(()=>sendViewport(true),140);
},{passive:true});
addEventListener('pagehide',dropSurface);
addEventListener('popstate',dropSurface);
document.addEventListener('click',e=>{
  if(e.target.closest?.('a[href]'))endMotion();
},true);

let homeLink, lastFrame, lastViewport;
let boundStore, lastRequest, seq=0, expired, viewportOrigin, headerEdge, windowHeight;
const mode='test'; // Existing direct-window Ecwid protocol, shared by live and review.
const storePaths=new Map([['Account','account'],['Favorites','account/favorites'],['Cart','cart']]);

// During Wix navigation, the search widget can temporarily be unmounted.
// Retain only a previously verified desktop header, never a new or mismatched view.
function replacingSearch(){
  if(!requestedLive()||document.body.classList.contains('device-mobile-optimized')||
      document.documentElement.getAttribute('data-mh39')!=='verified')return false;
  const frame=by('comp-mi6mning')?.querySelector('iframe');
  if(!frame?.getAttribute('src')||frame.src==='about:blank')return true;
  try{
    const u=new URL(frame.src);
    return u.origin===ecwid&&u.pathname==='/wix/app/search'&&u.searchParams.get('viewMode')==='site'&&
      u.searchParams.get('deviceType')==='desktop'&&u.searchParams.get('compId')==='comp-mi6mning';
  }catch(_){return false}
}
// Give each verified desktop shortcut a real, keyboard-accessible href.
// Reuse the store's router when mounted. Wix handles the first entry.
function fallback(req){
  if(req!==lastRequest)return;
  lastRequest=null;clearTimeout(expired);
  if(!liveDesktop()||!storePaths.has(req.name)||location.href!==req.from)return;
  const anchor=document.createElement('a');
  anchor.href='/online-store/'+storePaths.get(req.name);
  anchor.hidden=true;
  document.body.appendChild(anchor);anchor.click();anchor.remove();
}
addEventListener('message',event=>{
  const d=event.data;
  if(!d||!['mh29:bound','mh29:handled'].includes(d.type)||event.origin!==ecwid||d.mode!==mode)return;
  const frame=widgets.get('favorites');
  if(!frame?.isConnected||event.source!==frame.contentWindow)return;
  if(d.type==='mh29:bound'&&liveDesktop()){boundStore=frame;frame.dataset.mh29='bound'}
  if(d.type==='mh29:handled'&&lastRequest&&lastRequest.seq===d.seq){
    if(d.accepted===true){clearTimeout(expired);frame.dataset.mh29='routed';lastRequest=null}
    else fallback(lastRequest);
  }
});
function openStore(event,name){
  if(event.button!==0||event.metaKey||event.ctrlKey||event.altKey||event.shiftKey||
    event.defaultPrevented||!storePaths.has(name)||!liveDesktop())return;
  const frame=widgets.get('favorites');
  if(!frame?.isConnected||frame!==boundStore||!frame.contentWindow||
    !/^\/online-store(?:\/|$)/.test(location.pathname))return;
  event.preventDefault();event.stopPropagation();
  clearTimeout(expired);
  if(location.pathname.replace(/\/$/,'')==='/online-store/'+storePaths.get(name)){
    lastRequest=null;window.scrollTo(0,0);return;
  }
  const req=lastRequest={name,seq:++seq,from:location.href};
  frame.contentWindow.postMessage({type:'mh29:open',mode,name,seq:req.seq},ecwid);
  expired=setTimeout(()=>fallback(req),1800);
}

// Place a short, in-memory greeting on the existing native account link.
let customerHello='',helloRank=-1;
sheet.textContent+=`
#SITE_HEADER[data-mh26] .mh35-shortcuts .mh29-tools a.mh54-account{
  width:auto;min-width:32px;flex-direction:row-reverse;gap:8px;padding-inline:6px 7px
}
#SITE_HEADER[data-mh26] .mh35-shortcuts .mh29-tools a.mh54-account span{
  display:block;max-width:144px;text-overflow:ellipsis;overflow:hidden;white-space:nowrap;
  font-size:12px;line-height:17px;font-weight:500;letter-spacing:0;text-align:center
}
#SITE_HEADER[data-mh26="compact"]:not([data-mh-tight]) .mh35-shortcuts .mh29-tools a.mh54-account{
  width:auto;min-width:55px;flex-direction:column;gap:5px;padding-inline:4px
}
#SITE_HEADER[data-mh26="compact"]:not([data-mh-tight]) .mh35-shortcuts .mh29-tools a.mh54-account span{
  max-width:clamp(56px,calc(50vw - 438px),96px);font-size:10px;line-height:13px
}
#SITE_HEADER[data-mh26][data-mh-tight] .mh35-shortcuts .mh29-tools a.mh54-account span{max-width:clamp(64px,calc(100vw - 620px),120px)}
`;
function paintHello(){
  const a=overlay?.querySelector('a[title="Account"]');
  const label=a?.querySelector('span');
  if(!label)return;
  const copy=customerHello||'Account';
  const aria=customerHello?'Account, '+customerHello:'Account';
  if(label.textContent!==copy)label.textContent=copy;
  if(a.getAttribute('aria-label')!==aria)a.setAttribute('aria-label',aria);
  a.classList.toggle('mh54-account',!!customerHello);
}
function askHello(frame){
  frame?.contentWindow?.postMessage({type:'mh54:ask'},ecwid);
}
addEventListener('message',e=>{
  const msg=e.data;
  if(e.origin!==ecwid||!['mh54:ready','mh54:welcome'].includes(msg?.type)||!liveDesktop())return;
  const frame=[...widgets.values()].find(w=>w?.isConnected&&w.contentWindow===e.source);
  if(!frame)return;
  if(msg.type==='mh54:ready'){askHello(frame);return}
  if(msg.signed===false&&msg.reset===true){customerHello='';helloRank=-1;paintHello();return}
  if(msg.signed!==true||typeof msg.label!=='string'||msg.label.length>32||
     ![0,1,2,3].includes(msg.rank)||msg.rank<helloRank||
     (msg.label&&!/^\p{L}[\p{L}\p{M}’'\-]*$/u.test(msg.label)))return;
  helloRank=msg.rank;
  customerHello=msg.label?'Hi, '+msg.label:'Hi there';
  paintHello();
});
addEventListener('pagehide',()=>{helloRank=-1;customerHello='';paintHello()});
addEventListener('pageshow',()=>{if(liveDesktop())for(const frame of widgets.values())askHello(frame)});


// A Wix homepage search used to mount the entire catalog and then ask its
// iframe to search. Use the exact Ecwid keyword route for the first entry.
let searchRecipient55,direct55;
function firstSearch55(){
  return !/^\/online-store(?:\/|$)/.test(location.pathname);
}
function searchMode55(force=false){
  const f=widgets.get('search'),direct=firstSearch55();
  if(!f?.isConnected||!f.contentWindow||(!force&&searchRecipient55===f&&direct55===direct))return;
  searchRecipient55=f;direct55=direct;
  f.contentWindow.postMessage({type:'mh55:mode',direct},ecwid);
}
addEventListener('message',e=>{
  const m=e.data;
  if(e.origin!==ecwid||!['mh55:ready','mh55:query'].includes(m?.type))return;
  const f=widgets.get('search');
  if(!f?.isConnected||e.source!==f.contentWindow||!liveDesktop())return;
  if(m.type==='mh55:ready'){searchMode55(true);return}
  const term=typeof m.term==='string'?m.term.trim():'';
  if(!Number.isSafeInteger(m.id)||!term||term.length>256||/[\0-\x1f\x7f]/.test(term))return;
  const accept=firstSearch55();
  e.source.postMessage({type:'mh55:result',id:m.id,accepted:accept},ecwid);
  if(!accept){searchMode55(true);return}
  lastRequest=null;clearTimeout(expired);
  const params=new URLSearchParams({keyword:term});
  const route=document.createElement('a');
  route.href='/online-store/search?'+params.toString();
  route.target='_self';route.hidden=true;route.tabIndex=-1;
  route.setAttribute('aria-hidden','true');
  document.body.append(route);
  try{route.click()}finally{route.remove()}
});
addEventListener('popstate',()=>searchMode55(true));


// The live desktop form sits over the Wix search iframe. Keep the popup in
// the parent page so neither iframe clipping nor Wix canvas zoom limits it.
let instantFrame, instantSearch, instantSerial=0;
const searchPath=term=>term?'/online-store/search?'+new URLSearchParams({keyword:term}).toString():'/online-store/search';
function attachInstantSearch(form,input,clear){
  const controller=new AbortController();
  const on=(el,type,fn,capture=false)=>el?.addEventListener(type,fn,{capture,signal:controller.signal});
  function node(tag,cls,label){
    const el=document.createElement(tag);
    if(cls)el.className=cls;
    if(label)el.textContent=label;
    return el;
  }
  const panel=node('div'),list=node('div','mh-options'),footer=node('a','mh-all');
  const status=node('span','mh-sr');
  panel.id='mh-instant';panel.hidden=true;
  list.id='mh-options';list.setAttribute('role','listbox');list.setAttribute('aria-label','Search suggestions');
  status.setAttribute('role','status');
  footer.tabIndex=-1;footer.target='_self';
  panel.append(list,footer,status);document.body.append(panel);
  input.setAttribute('role','combobox');input.setAttribute('aria-autocomplete','list');
  input.setAttribute('aria-controls',list.id);input.setAttribute('aria-expanded','false');
  let timer,timeout,layout,active,term='',serial=0,openedAt,live=[],loading=false,pending=false,sentFrame,slow=false;
  const historyKey='mh-desktop.recent';
  function history(){
    try{
      const values=JSON.parse(sessionStorage.getItem(historyKey));
      if(Array.isArray(values))return values.filter(s=>typeof s==='string'&&s.trim()&&s.length<=95).slice(0,4);
    }catch{}
    return [];
  }
  function remember(q){
    if(!q||q.length>95)return;
    try{sessionStorage.setItem(historyKey,JSON.stringify([q,...history().filter(x=>x.toLowerCase()!==q.toLowerCase())].slice(0,4)))}catch{}
  }
  function cancel(){
    clearTimeout(timer);clearTimeout(timeout);serial=0;loading=false;pending=false;sentFrame=null;slow=false;
  }
  function deselect(){
    active?.setAttribute('aria-selected','false');active=null;input.removeAttribute('aria-activedescendant');
  }
  function close(){
    cancel();cancelAnimationFrame(layout);layout=0;live=[];previous=[];expanding=false;term='';deselect();
    panel.hidden=true;input.setAttribute('aria-expanded','false');status.textContent='';
  }
  function place(){
    layout=0;
    if(panel.hidden)return;
    if(!form.isConnected||!liveDesktop()||openedAt!==location.href){close();return}
    const r=form.getBoundingClientRect(),width=document.documentElement.clientWidth;
    const top=Math.ceil(r.bottom+9),room=window.innerHeight-top-12;
    if(room<90||r.bottom<1||!r.width){close();return}
    const w=Math.min(388,width-24);
    panel.style.width=w+'px';panel.style.maxHeight=room+'px';
    panel.style.top=top+'px';panel.style.left=Math.max(12,Math.min(width-w-12,Math.round(r.right-w)))+'px';
  }
  function reposition(){if(!panel.hidden&&!layout)layout=requestAnimationFrame(place)}
  // Only the quick list is ranked here. Keep the shopper's original spelling
  // and Ecwid's ordinary results page for form submission and "See all".
  const normalize=s=>s.normalize('NFKD').replace(/\p{M}|[\u200B-\u200D\uFEFF]/gu,'')
    .toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim()
    .replace(/\b(charcoal|hookah|bowl|coal|hose|base|brush|tong)s\b/g,'$1');
  const fields=p=>[normalize(p.name),normalize(p.brand.replace(/^brand:\s*/i,''))];
  function rank(p,q){
    if(!q)return 0;
    const names=fields(p),parts=q.split(' '),joined=names.join(' ');
    if(names.includes(q))return 0;
    if(names.some(v=>v.startsWith(q+' ')))return 1;
    if(names.some(v=>v.startsWith(q)))return 2;
    if(!parts.every(w=>joined.includes(w)))return Infinity;
    // Keep multiword lookups such as a brand followed by a size together.
    if(names.some(v=>v.startsWith(parts[0])))return 3;
    if(names.some(v=>v.includes(' '+q)))return 4;
    if(parts.every(w=>joined.includes(' '+w)))return 5;
    return 6;
  }
  let previous=[],expanding=false;
  function matches(){
    const local=new Map();
    try{
      const feed=JSON.parse(document.querySelector('magma-shopping')?.getAttribute('ecwid-products')||'{}');
      for(const group of ['featured','hookahs']){
        if(feed?.error||!Array.isArray(feed?.[group]))continue;
        for(const row of feed[group]){
          const p=publicModel(row);if(p)local.set(p.id,p);
        }
      }
    }catch{}
    for(const item of observedPool.values())local.set(item.id,item);
    // Never truncate before merging and scoring. Fresh Ecwid results take
    // precedence over a matching product from an earlier keystroke or feed.
    const q=normalize(term),pool=new Map();
    for(const p of [...live,...previous,...local.values()]){
      if(p.inStock&&!pool.has(p.id))pool.set(p.id,p);
    }
    const scored=[...pool.values()].map(p=>({p,score:rank(p,q)}))
      .filter(x=>Number.isFinite(x.score)).sort((a,b)=>a.score-b.score);
    // If the match exists in descriptions only, retain Ecwid's own order.
    return scored.length?scored.slice(0,5).map(x=>x.p):[...new Map(live.map(p=>[p.id,p])).values()].slice(0,5);
  }
  function draw(){
    deselect();
    const products=matches(),recent=term?[]:history();
    const content=document.createDocumentFragment();
    let index=0;
    function option(el){
      el.id='mh-option-'+(++index);el.tabIndex=-1;
      el.setAttribute('role','option');el.setAttribute('aria-selected','false');content.append(el);
    }
    if(recent.length){
      const label=node('div','mh-label','Recent searches');
      const reset=node('button','mh-reset','Clear');reset.type='button';reset.tabIndex=-1;
      reset.setAttribute('aria-label','Clear recent searches');label.append(reset);content.append(label);
      for(const q of recent){
        const button=node('button','mh-recent',q);
        button.type='button';button.setAttribute('aria-keyshortcuts','Delete');
        button.setAttribute('aria-label',q+', recent search. Delete to remove.');option(button);
      }
    }
    if(products.length){
      content.append(node('div','mh-label',term?'Suggested products':'Explore products'));
      for(const p of products){
        const a=node('a','mh-product'),photo=node('img'),copy=node('span','mh-copy');
        a.href=p.url;a.target='_self';
        photo.alt='';photo.decoding='async';photo.onerror=()=>photo.style.visibility='hidden';photo.src=p.image;
        let brand=p.brand.replace(/^brand:\s*/i,'').trim();
        if(brand!==p.name)brand=brand.replace(/\s+(?:(?:shisha )?hookah tobacco|shisha tobacco|hookah charcoals?)$/i,'');
        let title=p.name.trim();
        if(brand&&title.toLowerCase().startsWith(brand.toLowerCase())&&/^[\s–—-]/.test(title.slice(brand.length))){
          title=title.slice(brand.length).replace(/^[\s–—-]+/,'')||title;
        }
        if(brand&&brand.toLowerCase()!==title.toLowerCase())copy.append(node('small','',brand));
        copy.append(node('span','',title));a.append(photo,copy,node('strong','',p.priceText));option(a);
      }
    }
    let message='';
    if(!products.length&&!recent.length){
      message=!term?'Search by product or brand':loading?'Searching the catalog…':slow?'Suggestions are taking longer. Try the full search.':
        term.length===1?'Type another character to search the catalog':'No quick matches. Try the full search.';
      content.append(node('div','mh-note',message));
    }
    list.replaceChildren(content);list.scrollTop=0;
    footer.href=searchPath(term);
    const label=term?'See all results for “'+term+'”':'Browse the full catalog';
    footer.setAttribute('aria-label',label);
    footer.replaceChildren(node('span','',label),node('b','','→'));
    status.textContent=message||(products.length===1?'1 product suggestion':products.length+' product suggestions');
    place();
  }
  // The form may be interactive before the Ecwid frame has installed its
  // message listener. Keep exactly one pending request for the latest text.
  function send(){
    if(!serial||!pending||panel.hidden||inFlight||input.value.trim()!==term||openedAt!==location.href)return;
    const frame=channel49();
    if(!frame||instantFrame!==frame||sentFrame===frame)return;
    sentFrame=frame;
    ask49('suggest',{term,serial,rankCandidates:true});
  }
  function update(){
    if(!liveDesktop()||!input.isConnected)return;
    const next=input.value.trim(),q=normalize(next);
    previous=term&&q&&q.startsWith(normalize(term))?
      [...new Map([...previous,...live].map(p=>[p.id,p])).values()].filter(p=>rank(p,q)<=3).slice(0,5):[];
    cancel();live=[];expanding=false;term=next;openedAt=location.href;
    panel.hidden=false;input.setAttribute('aria-expanded','true');
    if(term.length>=2&&term.length<=95&&!/[\x00-\x1F\x7F]/.test(term)){
      const ticket=serial=++instantSerial;
      loading=true;
      timer=setTimeout(()=>{
        if(serial!==ticket||panel.hidden)return;
        pending=true;send();
        timeout=setTimeout(()=>{
          if(ticket!==serial)return;
          loading=false;slow=true;
          if(!active&&!list.querySelector('.mh-product'))draw();
        },8000);
      },330);
    }
    draw();
  }
  function receive(m){
    if(!serial||panel.hidden||serial!==m.serial||term!==input.value.trim()||!Array.isArray(m.items)||
       openedAt!==location.href||document.activeElement!==input)return;
    cancel();
    // The active option must never change under a keyboard or mouse selection.
    if(active||list.scrollTop>0||list.querySelector('.mh-product:hover'))return;
    const incoming=m.items.slice(0,60).map(publicModel).filter(p=>p?.inStock);
    const q=normalize(term);
    if(expanding){
      // A broader lookup may only add verified prefixes of the original word.
      live.push(...incoming.filter(p=>rank(p,q)<=2));
    }else live=incoming;
    draw();
    // A full page of later-word matches may conceal a brand. One shorter
    // prefix lookup can recover it, even for pasted words and cached widgets.
    // Keep the first results visible, and ignore stale replies after typing.
    if(!expanding&&!inFlight&&/^[a-z0-9]{4,}$/.test(q)&&live.length>=5&&
       !live.some(p=>rank(p,q)<=2)&&live.some(p=>rank(p,q)===4)){
      expanding=true;serial=++instantSerial;
      ask49('suggest',{term:q.slice(0,-1),serial,rankCandidates:true});
    }
  }
  on(input,'focus',update);
  on(input,'click',()=>{if(panel.hidden)update()});
  on(input,'input',e=>{if(!e.isComposing)update()});
  on(input,'compositionstart',close);on(input,'compositionend',update);
  on(clear,'click',()=>{if(document.activeElement===input&&term)update()});
  on(input,'keydown',e=>{
    if(e.isComposing||e.keyCode===229||e.altKey||e.ctrlKey||e.metaKey)return;
    if(e.key==='Escape'&&!panel.hidden){e.preventDefault();e.stopPropagation();close();return}
    if(e.key==='Tab'){close();return}
    if(e.key==='Enter'&&active){e.preventDefault();active.click();return}
    if(e.key==='Enter'&&!panel.hidden&&!term){e.preventDefault();footer.click();return}
    if(e.key==='Delete'&&active?.classList.contains('mh-recent')){
      e.preventDefault();
      const q=active.textContent;
      try{sessionStorage.setItem(historyKey,JSON.stringify(history().filter(x=>x!==q)))}catch{}
      update();return;
    }
    if(e.key!=='ArrowDown'&&e.key!=='ArrowUp')return;
    e.preventDefault();
    if(panel.hidden)update();
    const options=[...list.querySelectorAll('[role=option]')];
    if(!options.length)return;
    const n=options.length,i=options.indexOf(active),step=e.key==='ArrowDown'?1:-1;
    deselect();active=options[i<0?(step>0?0:n-1):(i+step+n)%n];
    active.setAttribute('aria-selected','true');input.setAttribute('aria-activedescendant',active.id);
    active.scrollIntoView({block:'nearest',behavior:'instant'});
  });
  on(panel,'mousedown',e=>{if(e.button===0)e.preventDefault()});
  on(panel,'click',e=>{
    if(e.target.closest('.mh-reset')){
      try{sessionStorage.removeItem(historyKey)}catch{}
      update();return;
    }
    const recent=e.target.closest('.mh-recent');
    if(recent){input.value=recent.textContent;clear.hidden=false;input.focus();update();return}
    if(e.target.closest('a')){remember(term);close()}
  });
  on(form,'submit',()=>{remember(input.value.trim());close()},true);
  function outside(e){if(!panel.hidden&&!form.contains(e.target)&&!panel.contains(e.target))close()}
  on(document,'pointerdown',outside,true);on(document,'focusin',outside,true);
  on(window,'resize',reposition);on(window,'scroll',reposition);
  on(window.visualViewport,'resize',reposition);
  // Wix updates history in place during hydration and widget refreshes.
  // A same-address refresh must not dismiss the customer's active query.
  function changedPage(){if(!panel.hidden&&openedAt!==location.href)close()}
  on(window,'pagehide',close);
  on(window,'blur',()=>{if(document.activeElement?.tagName==='IFRAME')close()});
  on(window,'popstate',changedPage);on(window,'hashchange',changedPage);
  on(window.navigation,'currententrychange',changedPage);
  return {receive,send,close,reposition,dispose(){close();controller.abort();panel.remove()}};
}

sheet.textContent+=`#mh-instant[hidden]{display:none!important}
#mh-instant{
  position:fixed;z-index:2147480;display:flex;flex-direction:column;overflow:hidden;
  border-radius:19px;border:1px solid #ffffff30;box-sizing:border-box;
  color:#faf9fc;font:400 13px/1.4 Sora,Arial,sans-serif;letter-spacing:normal;text-align:left;
  background:radial-gradient(110% 125px at 104% -15%,#cd194750,transparent 85%),linear-gradient(142deg,#262228ef,#111015f7 65%);
  -webkit-backdrop-filter:blur(24px) saturate(145%);backdrop-filter:blur(24px) saturate(145%);
  box-shadow:inset 0 1px #ffffff24,0 16px 50px #0009,0 2px 8px #0004;
}
#mh-instant *{box-sizing:border-box}
#mh-instant .mh-options{padding:5px 8px 8px;min-height:0;overflow-y:auto;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:#ffffff40 transparent}
#mh-instant a,#mh-instant button{margin:0;font:inherit;text-decoration:none;text-align:left;background:none;color:inherit;border:0;cursor:pointer}
#mh-instant .mh-label{padding:10px 9px 7px;display:flex;align-items:center;justify-content:space-between;font-size:12px;font-weight:600;color:#ede7ec}
#mh-instant .mh-reset{padding:0 2px;color:#ff8099;font-weight:500;font-size:11px}
#mh-instant .mh-reset:hover{text-decoration:underline}
#mh-instant [role=option]{display:flex;align-items:center;gap:12px;width:100%;padding:7px 9px;border-radius:12px}
#mh-instant [role=option]:is(:hover,[aria-selected=true]){background:linear-gradient(105deg,#ff315e2b,#ffffff09);box-shadow:inset 0 0 0 1px #ff658538}
#mh-instant .mh-product img{width:48px;height:48px;object-fit:contain;flex:none;border-radius:9px;background:#ffffff08;padding:3px}
#mh-instant .mh-copy{display:grid;min-width:0;gap:2px;flex:1;font-size:13px;font-weight:600;color:white}
#mh-instant .mh-copy small{font-size:11px;color:#c1bbc6;font-weight:400}
#mh-instant .mh-copy span{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:anywhere}
#mh-instant .mh-product strong{margin-left:auto;font-size:12px;font-weight:600;white-space:nowrap;font-variant-numeric:tabular-nums}
#mh-instant .mh-recent{font-size:12px;padding-block:8px;color:#ddd9e1}
#mh-instant .mh-copy small,#mh-instant .mh-recent,#mh-instant .mh-all span{overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
#mh-instant .mh-note{padding:14px 9px 10px;color:#ded9e0;font-size:12px}
#mh-instant .mh-all{display:flex;align-items:center;justify-content:space-between;gap:10px;flex:none;padding:12px 18px;border-top:1px solid #ffffff18;background:#ff174d0c;font-size:12px;font-weight:600}
#mh-instant .mh-all:hover{background:#ff174d1f}
#mh-instant .mh-all b{color:#ff476f;font:20px/1 Arial,sans-serif}
#mh-instant .mh-sr{position:absolute;clip-path:inset(50%);height:1px;width:1px;overflow:hidden}
@media (forced-colors:active){#mh-instant{background:Canvas;color:CanvasText}#mh-instant [aria-selected=true]{outline:1px solid Highlight}}
`;
let searchForm56;
function ensureDirectSearch(){
  const box=by('comp-mi6mning');
  // Preserve native store search while the Ecwid widget initializes or if
  // a cached widget lacks the suggestions protocol. Keep checkout native.
  const available=instantFrame&&instantFrame===widgets.get('search');
  if(!box||!liveDesktop()||(!firstSearch55()&&(!available||/^\/online-store\/checkout/i.test(location.pathname)))){
    instantSearch?.dispose();instantSearch=null;
    searchForm56?.remove();searchForm56=null;return;
  }
  if(searchForm56?.parentElement===box){instantSearch?.reposition();return}
  if(!firstSearch55()&&document.activeElement===instantFrame){
    instantFrame.addEventListener('blur',schedule,{once:true});return;
  }
  instantSearch?.dispose();instantSearch=null;
  searchForm56?.remove();
  const form=document.createElement('form');
  form.className='mh-direct-search';form.setAttribute('role','search');
  form.setAttribute('aria-label','Find products');form.action='/online-store/search';form.method='get';
  form.innerHTML='<button aria-label="Search" type="submit"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="7.3"/><path d="m16 16 5 5"/></svg></button><input name="keyword" type="search" aria-label="Search products and brands" maxlength="256" placeholder="Search products and brands..." enterkeyhint="search" spellcheck="false" autocomplete="off"><button type="button" aria-label="Clear search" hidden>×</button>';
  const input=form.querySelector('input'),clear=form.lastElementChild;
  input.addEventListener('input',()=>clear.hidden=!input.value);
  clear.addEventListener('click',()=>{input.value='';clear.hidden=true;input.focus()});
  let pendingURL='',stamp=0;
  form.addEventListener('submit',e=>{
    e.preventDefault();e.stopPropagation();
    const term=input.value.trim();
    if(!term){input.focus();return}
    const url=searchPath(term);
    if(pendingURL===url&&Date.now()-stamp<1600)return;
    pendingURL=url;stamp=Date.now();
    lastRequest=null;clearTimeout(expired);
    const route=document.createElement('a');route.hidden=true;route.tabIndex=-1;
    route.href=url;route.target='_self';route.setAttribute('aria-hidden','true');
    document.body.append(route);try{route.click()}finally{route.remove()}
    requestAnimationFrame(schedule);
  });
  box.append(form);searchForm56=form;
  instantSearch=attachInstantSearch(form,input,clear);
}
sheet.textContent+=`
#SITE_HEADER[data-mh26] #comp-mi6mning:has(> form.mh-direct-search) iframe{visibility:hidden!important;pointer-events:none!important}
#SITE_HEADER[data-mh26] #comp-mi6mning:has(> form.mh-direct-search)::before{content:none!important}
#SITE_HEADER[data-mh26] form.mh-direct-search{display:flex;align-items:center;overflow:hidden;box-sizing:border-box;position:absolute;inset:0 0 auto;z-index:6;pointer-events:auto;height:36px;width:100%;padding:0;margin:0;border:1px solid #414146;border-radius:24px;background:linear-gradient(#151518,#101012);box-shadow:inset 0 1px #ffffff08;transition:border-color .16s ease}
#SITE_HEADER[data-mh26] form.mh-direct-search:hover{border-color:#bd3151}
#SITE_HEADER[data-mh26] form.mh-direct-search:focus-within{border-color:#ff174d;box-shadow:0 0 0 1px #ff174d55}
#SITE_HEADER[data-mh26] form.mh-direct-search input{display:block;min-width:0;flex:1 1 auto;height:34px;box-sizing:border-box;background:transparent;border:0;box-shadow:none;color:#fff;font:500 12px/normal Sora,Arial,sans-serif;margin:0;padding:0 9px 0 1px;outline:none;appearance:none}
#SITE_HEADER[data-mh26] form.mh-direct-search input::-webkit-search-cancel-button{display:none}
#SITE_HEADER[data-mh26] form.mh-direct-search input::placeholder{color:#d6d5da;opacity:1}
#SITE_HEADER[data-mh26] form.mh-direct-search button{background:none;border:0;display:grid;place-items:center;flex:0 0 35px;height:34px;padding:0;color:#dedde1;cursor:pointer;outline-offset:-4px;font:400 18px Arial}
#SITE_HEADER[data-mh26] form.mh-direct-search button[hidden]{display:none!important}
#SITE_HEADER[data-mh26] form.mh-direct-search button:hover,#SITE_HEADER[data-mh26] form.mh-direct-search:focus-within svg{color:#ff2652}
#SITE_HEADER[data-mh26] form.mh-direct-search button:focus-visible{outline:1px solid #fff}
#SITE_HEADER:not([data-mh26]) form.mh-direct-search{display:none!important}
`;
function shortcuts(){
  const nav=document.createElement('nav');
  nav.className='mh26-overlay mh29-tools';
  nav.setAttribute('aria-label','Shopping shortcuts');
  // SVG geometry and the compact 55 x 46 rhythm from MAGMA-36.
  const icons=[
    '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-9 16-9 16 0"/>',
    '<path d="M12 21 3 12C-3 4 7 0 12 7 17 0 27 4 21 12Z"/>',
    '<path d="M2 3h3l3 13h11l3-9H6"/><circle cx="10" cy="20" r="1"/><circle cx="18" cy="20" r="1"/>'
  ];
  for(const [name,path] of storePaths){
    const a=document.createElement('a');
    a.href='/online-store/'+path;
    a.setAttribute('aria-label',name);
    a.title=name;
    a.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">'+icons[nav.children.length]+'</svg>';
    const text=document.createElement('span');text.textContent=name;a.append(text);
    if(name!=='Account'){
      const badge=document.createElement('b');
      badge.dataset.kind=name.toLowerCase();badge.hidden=true;
      badge.setAttribute('aria-hidden','true');a.append(badge);
    }
    a.addEventListener('click',ev=>openStore(ev,name));
    nav.append(a);
  }
  return nav;
}
// Keep one real Wix navigation. Warm public photos without inserting a second hero.
let homeWarm,homeIntent;
function prepareHome(){
  if(homeWarm||by('comp-mw3uy104')||navigator.connection?.saveData||!requestedLive())return;
  homeWarm=['https://sitemap.magmahookah.com/releases/desktop/fusion-8087bcee61ef.webp'].map(src=>{
    const img=new Image();img.decoding='async';img.fetchPriority='low';img.src=src;
    return img;
  });
}
function goHome(ev){
  if(ev.defaultPrevented||ev.button||ev.metaKey||ev.ctrlKey||ev.shiftKey||ev.altKey||
     !requestedLive()||!(liveDesktop()||replacingSearch()||nativeDesktop()))return;
  if(location.pathname==='/'||homeIntent===location.href){
    ev.preventDefault();
    ev.stopPropagation();
    if(location.pathname==='/' && by('comp-mw3uy104'))window.scrollTo({top:0,left:0,behavior:'instant'});
    return;
  }
  // Only the native anchor bubbles to the Wix router. Ignore double taps while
  // the destination is pending, without taking over either history method.
  homeIntent=location.href;
  lastRequest=null;clearTimeout(expired);
  const clear=()=>{homeIntent=null};
  setTimeout(clear,3000);
  prepareHome();
}
addEventListener('popstate',()=>{homeIntent=null});
addEventListener('pageshow',()=>{homeIntent=null});
function linkLogo(word) {
  if (homeLink?.parentElement===word) return;
  homeLink?.remove();
  if (word.closest('a[href]') || word.querySelector('a[href]')) return;
  homeLink=document.createElement('a');
  homeLink.className='mh28-home';
  homeLink.href=location.origin+'/';
  homeLink.target='_self';
  homeLink.addEventListener('pointerenter',prepareHome);
  homeLink.addEventListener('focus',prepareHome);
  homeLink.addEventListener('click',goHome);
  homeLink.setAttribute('aria-label','MAGMAHookah home');
  word.appendChild(homeLink);
  // MAGMA-36 uses the uncropped source of the existing Wix logo. Keep
  // the native image until the full resolution version is available.
  const src='https://static.wixstatic.com/media/0415ee_19521555824048abb4b7970249eee009~mv2.png';
  if(word.querySelector('img')?.src.startsWith(src+'/')){
    const link=homeLink,image=new Image();
    image.onload=()=>{
      if(link.isConnected&&image.naturalWidth>=522){
        link.style.setProperty('--mh-original','url("'+src+'")');
        link.classList.add('mh30-original');
      }
    };
    image.src=src;
  }
}
// Keep the existing Ecwid panel in its own frame. Only the viewport and
// the two visible edges it needs to follow are sent to the verified store.
function sendViewport(force=false,scrolling=false) {
  const frame=widgets.get('favorites');
  if (!frame?.isConnected || !root || !frame.contentWindow) return;
  const enabled=root.isConnected&&root.hasAttribute('data-mh26')&&requestedLive();
  if (!scrolling || frame!==lastFrame || viewportOrigin==null) {
    viewportOrigin=enabled?frame.getBoundingClientRect().top+scrollY:null;
    headerEdge=enabled?Math.max(0,root.getBoundingClientRect().bottom/fit):0;
    windowHeight=document.documentElement.clientHeight/fit;
  }
  const top=enabled?(viewportOrigin-scrollY)/fit:0;
  if(!enabled)dropSurface();else if(scrolling)scrollSurface(top);
  if (!force&&scrolling&&frame===lastFrame&&lastViewport===top)return;
  lastFrame=frame; lastViewport=top;
  frame.contentWindow.postMessage({type:'mh28:catalog',mode,enabled,top,
    header:headerEdge,height:windowHeight,handshake:force,surface:true},ecwid);
}
function scroll(){
  if(!root)return;
  if(root.hasAttribute('data-glass')!==(scrollY>0))root.toggleAttribute('data-glass',scrollY>0);
  sendViewport(false,true);
}
function value(el,name,v){
  const t=String(v);
  if(el.style.getPropertyValue(name)!==t)el.style.setProperty(name,t);
}
function refreshBadges(){
  if(!overlay)return;
  for(const key of ['cart','favorites']){
    const n=counts[key], badge=overlay.querySelector('b[data-kind="'+key+'"]');
    const label=n>0?(n>99?'99+':String(n)):'';
    if(badge.textContent!==label)badge.textContent=label;
    badge.hidden=!label;
    const a=badge.parentElement;
    a.setAttribute('aria-label',a.title+(label?' ('+label+')':''));
  }
}
function activate(frame){
  if(!frame||!liveDesktop())return;
  frame.contentWindow?.postMessage({type:'mh35:live',header:30},ecwid);
  askHello(frame);
  if(frame===widgets.get("search")){searchMode55(true);ask49('hello')}
  if(frame===widgets.get('favorites'))sendViewport(true);
}
function bindWidgets(){
  for(const [kind,id] of Object.entries(roles)){
    const frame=by(id)?.querySelector('iframe');
    if(widgets.get(kind)===frame)continue;
    if(kind==='favorites'){
      dropSurface();boundStore=null;viewportOrigin=null;
      if(widgets.get(kind))sizing?.unobserve(widgets.get(kind));
      if(frame)sizing?.observe(frame);
    }
    widgets.set(kind,frame);
    if(!frame)continue;
    frame.addEventListener('load',()=>{if(frame.isConnected&&widgets.get(kind)===frame){
      if(kind==='favorites'){dropSurface();boundStore=null;delete frame.dataset.mh29}
      activate(frame);
    }});
    activate(frame);
  }
}
addEventListener('message',event=>{
  if(event.origin!==ecwid||!event.data||!['mh26:ready','mh26:count'].includes(event.data.type)||!liveDesktop())return;
  for(const [kind,frame] of widgets){
    if(!frame?.isConnected||frame.contentWindow!==event.source)continue;
    const {type,value:v}=event.data;
    if(type==='mh26:ready'){activate(frame);return}
    if(kind!==event.data.kind||kind==='search')return;
    if(kind==='favorites'&&boundStore!==frame) sendViewport(true);
    if(kind==='favorites'&&!v&&!inFlight)savedIds.clear();
    counts[kind]=Number.isSafeInteger(v)&&v>=0?v:null;refreshBadges();return;
  }
});
function attach(h,g,menu,drop,logo){
  sizing?.disconnect();boxWidth=0;compact=undefined;
  const keep=root===h&&g===group&&overlay?.isConnected;
  watch?.disconnect();if(!keep){root?.removeAttribute('data-mh26');overlay?.remove()}
  root=h;group=g;list=menu;panel=drop;lastMenu=null;
  if(!keep){overlay=shortcuts();g.append(overlay)}
  const font=menu.querySelector('p');if(font)value(h,'--mh-type',getComputedStyle(font).fontFamily);
  const img=logo.querySelector('img');
  // Retain Wix's exact image URLs. The original density descriptors
  // describe a 177px element, while the displayed box is 261px wide.
  if(img&&img.srcset.includes('w_354')&&img.srcset.includes('w_177')&&img.srcset.includes(' 2x')){
    img.sizes='261px';
    img.srcset=img.srcset.replace(' 1x,',' 177w,').replace(' 2x',' 354w');
  }
  watch=new MutationObserver(records=>{if(records.some(r=>r.target===drop||r.target===drop.parentElement))render();else schedule()});
  // ResizeObserver runs before paint. Ignore unrelated style changes from Classic's timelines.
  sizing=new ResizeObserver(()=>{if(root===h&&h.clientWidth!==boxWidth)render();else sendViewport(!layer)});
  sizing.observe(h);
  watch.observe(drop,{attributes:true,attributeFilter:['data-hover'],childList:true});
  watch.observe(menu,{childList:true});
  watch.observe(drop.parentElement,{attributes:true,attributeFilter:['data-dropdown-shown']});
  scroll();
}
// Container queries position the native controls. Older browsers use the
// identical measured geometry here, independent of Velo's resize interval.
// Fit Wix Classic's 980px desktop canvas inside a resized browser. Retain
// 15px navigation and full-size search as long as the six labels fit.
let fit=1, headScale=1, fittedRoot;
function fitCanvas(header) {
  const page=header?.closest('#site-root');
  const width=Math.min(document.documentElement.clientWidth || window.innerWidth,document.body.clientWidth || window.innerWidth);
  if(fittedRoot&&fittedRoot!==page)fittedRoot.removeAttribute('data-mh-fit');
  fittedRoot=page;
  const squeeze=!!page&&width>0&&width<980&&CSS.supports('zoom','1');
  fit=squeeze?width/980:1;
  headScale=squeeze?Math.min(1,width/672):1;
  if(squeeze){
    value(page,'--mh-fit',fit);
    value(page,'--mh-counter',headScale/fit);
    value(header,'--mh-vh',Math.floor(document.documentElement.clientHeight/headScale)+'px');
  }
  page?.toggleAttribute('data-mh-fit',squeeze);
}
// The native overflow list gets rebuilt on every Wix hover. Keep this
// disclosure independent of that short-lived list, using the live Wix URLs.
let overflowMenu;
function completeMore(menu,drop){
  const trigger=menu.querySelector('[data-index="__more__"]');
  const toggle=trigger?.querySelector('[aria-haspopup]');
  if(!toggle)return;
  if(overflowMenu?.toggle===toggle&&overflowMenu.box.isConnected){
    if(!overflowMenu.box.hidden)overflowMenu.position();
    return;
  }
  overflowMenu?.dispose();
  const h=root;
  const box=document.createElement('div'),nav=document.createElement('ul');
  const ctl=new AbortController(), signal=ctl.signal;
  box.className='mh-more';box.hidden=true;box.id='mh-more-destinations';
  nav.setAttribute('aria-label','More destinations');box.append(nav);
  group.append(box);
  const on=(el,name,fn,capture=false)=>el.addEventListener(name,fn,{signal,capture});
  let timer,signature='';
  const inside=e=>!!(e&&e.nodeType&&(trigger.contains(e)||box.contains(e)));
  function position(){
    const r=trigger.getBoundingClientRect(),edge=h.getBoundingClientRect();
    const x=(r.left+r.width/2-edge.left)/headScale;
    const w=nav.offsetWidth || 178;
    box.style.left=Math.round(Math.max(10,Math.min(h.clientWidth-w-10,x-w/2)))+'px';
    box.style.top=(Math.round((r.bottom-edge.y)/headScale)-1)+'px';
  }
  function setExpanded(open){
    box.hidden=!open;
    h.toggleAttribute('data-mh-expanded',open);
    toggle.setAttribute('aria-expanded',String(open));
  }
  function close(){clearTimeout(timer);setExpanded(false)}
  function leave(e){
    if(inside(e.relatedTarget))return;
    clearTimeout(timer);
    timer=setTimeout(()=>{
      if(!box.matches(':hover')&&!trigger.matches(':hover')&&!box.contains(document.activeElement))close();
    },165);
  }
  function populate(){
    const sources=new Map();
    for(const li of menu.children){
      if(!/^\d+$/.test(li.dataset.index)||Number(li.dataset.index)<5)continue;
      for(const a of li.querySelectorAll('a[href]')){
        if(!a.textContent.trim()||a.origin!==location.origin||sources.has(a.href))continue;
        sources.set(a.href,a);
      }
    }
    if(!sources.size)return false;
    const key=JSON.stringify([...sources].map(([url,el])=>[url,el.textContent,el.target]));
    if(key===signature)return true;
    signature=key;
    const rows=document.createDocumentFragment();
    for(const [url,src] of sources){
      const row=document.createElement('li'),a=document.createElement('a');
      a.href=url;a.target=src.target||'_self';a.rel=src.rel||'noopener';
      a.textContent=src.textContent.trim();row.append(a);rows.append(row);
      a.addEventListener('click',e=>{
        if(e.defaultPrevented||e.button!==0||e.ctrlKey||e.altKey||e.metaKey||e.shiftKey)return;
        close();
        if(src.isConnected&&src.href===url&&a.target==='_self'){
          e.preventDefault();src.click();
        }
      });
    }
    nav.replaceChildren(rows);
    return true;
  }
  function open(){
    clearTimeout(timer);
    if(!populate())return;
    h.setAttribute('data-mh-overflow','');
    if(box.hidden){nav.scrollTop=0;setExpanded(true)}
    position();
  }
  function key(e){
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    const inMenu=box.contains(e.target);
    const k=e.key;
    if(k==='Escape'&&!box.hidden){
      e.preventDefault();e.stopPropagation();close();toggle.focus({preventScroll:true});return;
    }
    if(!inside(e.target))return;
    if(k==='Tab'){
      if(!inMenu&&!box.hidden&&!e.shiftKey){e.preventDefault();nav.querySelector('a')?.focus();return}
      if(inMenu&&e.shiftKey&&e.target===nav.querySelector('a')){e.preventDefault();toggle.focus();return}
      return;
    }
    if(!['ArrowDown','ArrowUp','Home','End'].includes(k)&&!(!inMenu&&['Enter',' '].includes(k)))return;
    e.preventDefault();e.stopPropagation();open();
    const links=[...nav.querySelectorAll('a')],n=links.length;
    if(!n)return;
    const i=links.indexOf(e.target);
    const next=k==='Home'?0:k==='End'?n-1:i===-1?(k==='ArrowUp'?n-1:0):(i+(k==='ArrowUp'?-1:1)+n)%n;
    links[next].focus({preventScroll:true});
    const a=links[next].getBoundingClientRect(),b=nav.getBoundingClientRect();
    if(a.top<b.top)nav.scrollTop-=(b.top-a.top)/headScale+5;
    if(a.bottom>b.bottom)nav.scrollTop+=(a.bottom-b.bottom)/headScale+5;
  }
  toggle.setAttribute('role','button');
  toggle.setAttribute('aria-controls',box.id);
  toggle.setAttribute('aria-expanded','false');
  if(populate())h.setAttribute('data-mh-overflow','');
  on(trigger,'pointerenter',e=>{if(e.pointerType!=='touch')open()});
  on(trigger,'click',e=>{
    if(!nav.children.length&&!populate())return;
    e.preventDefault();e.stopPropagation();
    if(!box.hidden&&e.pointerType==='touch')close();else open();
  },true);
  on(box,'pointerenter',()=>clearTimeout(timer));
  on(trigger,'pointerleave',leave);on(box,'pointerleave',leave);
  on(menu,'pointerover',e=>{if(!box.hidden&&!inside(e.target)&&e.target.closest('li'))close()});
  on(document,'pointerdown',e=>{if(!box.hidden&&!inside(e.target))close()},true);
  on(document,'focusin',e=>{if(!box.hidden&&!inside(e.target))close()},true);
  on(document,'keydown',key,true);
  on(window,'blur',close);
  on(window,'popstate',close);
  overflowMenu={box,toggle,position,dispose(){clearTimeout(timer);ctl.abort();box.remove();h.removeAttribute('data-mh-overflow');h.removeAttribute('data-mh-expanded');toggle.removeAttribute('aria-controls');toggle.removeAttribute('aria-expanded')}};
  if(trigger.matches(':hover'))open();
}

function sizeDesktop(h,w) {
  if(!w||(w===boxWidth&&h.hasAttribute('data-mh26')))return;
  boxWidth=w;
  compact=w<1321;
  h.toggleAttribute('data-mh-tight',w<980);
  {
    const left=compact?Math.max(24,Math.min(31,w/2-466)):Math.max(31,(w-1360)/2);
    const field=compact?Math.max(285,Math.min(352,w*.29)):288;
    const span=compact?Math.max(630,w-field-2*left-16):646;
    const px=n=>Number(n.toFixed(4))+'px';
    const x=w<980?{span:Math.min(820,w-32),field:Math.max(285,Math.min(352,w*.41)),left:20}:{span,field,left};
    for(const [k,n] of Object.entries(x))value(h,'--mh-'+k,px(n));
  }
  h.dataset.mh26=compact?'compact':'wide';
}
function render(){
  pending=0;
  if(!liveDesktop()){
    instantSearch?.dispose();instantSearch=null;searchForm56?.remove();searchForm56=null;instantFrame=null;
    if(!root && nativeDesktop()){
      const pre=by('SITE_HEADER');
      fitCanvas(pre);
      sizeDesktop(pre,pre.clientWidth);
      homepage(fittedRoot?.clientWidth||pre.clientWidth,true);
      return;
    }
    if(replacingSearch()){
      if(root?.isConnected){fitCanvas(root);sizeDesktop(root,root.clientWidth)}
      homepage(fittedRoot?.clientWidth||document.documentElement.clientWidth);
      return;
    }
    if(document.body.classList.contains('device-mobile-optimized')||document.querySelector('#comp-mi6mning iframe[src*="deviceType=mobile"]')){
      const h=by('SITE_HEADER');
      h?.removeAttribute('data-mh26');h?.removeAttribute('data-mh-tight');fitCanvas(null);
      document.documentElement.removeAttribute('data-mh39');
      by('comp-lsvsgiwx')?.removeAttribute('data-mh-fade');
      by('comp-mw3uy104')?.removeAttribute('data-mh-hero');
      by('bgLayers_comp-mw3uy104')?.querySelector('.mh-volcano')?.remove();
      cardObserver?.disconnect();
      resetCardLinks(storeRoot);
      storeRoot?.getElementById('mh35-premium')?.remove();
      storeRoot?.querySelectorAll('.mh-save').forEach(el=>el.remove());
      boxWidth=0;
    }
    if(!root)return;
    dropSurface();
    overflowMenu?.dispose();overflowMenu=null;
    fitCanvas(null);
    root?.removeAttribute('data-mh-tight');
    boxWidth=0;boundStore=null;root?.removeAttribute('data-mh26');overlay?.remove();homeLink?.remove();sendViewport();return
  }
  if(document.documentElement.dataset.mh39!=='verified')document.documentElement.dataset.mh39='verified';
  const h=by('SITE_HEADER');
  let g=h.querySelector('.mh35-shortcuts');
  if(!g){g=document.createElement('div');g.className='mh35-shortcuts';h.append(g)}
  const menu=by('comp-kn7dbgztitemsContainer'),
      drop=by('comp-kn7dbgztmoreContainer'), logo=by('comp-mhdsu7u1'),word=by('comp-mhdsu7u1'),bar=by('comp-kn7dbgzt');
  if(!g||!menu||!drop||!logo||!word||!bar)return;
  if(root!==h||g!==group||menu!==list||drop!==panel||!overlay?.isConnected)attach(h,g,menu,drop,logo);
  linkLogo(word);
  fitCanvas(h);
  const w=h.clientWidth;
  sizeDesktop(h,w);
  homepage(fittedRoot?.clientWidth || w);
  completeMore(menu,drop);
  const idx=drop.getAttribute('data-hover');
  if(idx!=null && drop.parentElement.dataset.dropdownShown==='true'){
    const item=[...menu.children].find(x=>x.dataset.index===idx);
    if(item){
      const r=item.getBoundingClientRect(),wrap=bar.getBoundingClientRect();
      const half=idx==='2'?199:Math.max(89,drop.offsetWidth/2);
      const center=Math.max(half+6,Math.min(w-half-6,(r.x+r.width/2)/headScale));
      value(h,'--mh-center',(center-wrap.x/headScale).toFixed(2)+'px');
      value(h,'--mh-rows',Math.max(1,Math.ceil(drop.children.length/2)));
      if(idx!==lastMenu)drop.scrollTop=0;
      lastMenu=idx;
    }
  }else lastMenu=null;
  bindWidgets();searchMode55();ensureDirectSearch();refreshBadges();paintHello();sendViewport();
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
// Preserve the existing Ecwid actions and Wix component structure.
const productSkin="@media all{\n:host{background:none!important}\n.site-shell{container:site / inline-size;max-width:none!important;width:100%!important;margin:auto!important;box-shadow:none!important;background:transparent!important}\n.site-shell .site-main{padding:25px 3% 32px!important;background:transparent!important}\n.site-shell :is(.category-grid,.product-grid){grid-template-columns:repeat(5,minmax(0,1fr))!important;gap:clamp(13px,1.36cqw,16px)!important;margin-bottom:0}\n.site-shell .hookah-grid{grid-template-columns:repeat(4,minmax(0,1fr));gap:clamp(13px,1.36cqw,16px)}\n.site-shell .category{display:block;padding:0;overflow:hidden}\n.site-shell .category .category-photo img{width:100%;height:100%;object-fit:contain}\n.site-shell .category .category-label{font-weight:500;white-space:nowrap;gap:2px}\n.site-shell .section-link{color:#ff4565!important}\n.site-shell .section-link:hover{color:#fff!important}\n.site-shell .section-heading h2{line-height:1.3}\n.site-shell :is(.product-card,.hookah-card){position:relative;isolation:isolate;display:flex;flex-direction:column;align-items:stretch;overflow:hidden;min-width:0;transform:none!important}\n.site-shell :is(.product-card,.hookah-card) :is(.product-photo,.hookah-photo){display:block;overflow:hidden;position:relative;width:100%!important;height:auto!important;flex:none;padding:13px!important}\n.site-shell .hookah-card .hookah-photo{aspect-ratio:1.27!important}\n.site-shell :is(.product-photo,.hookah-photo) a{display:block;position:relative;width:100%;height:100%;z-index:1}\n.site-shell :is(.product-photo,.hookah-photo) img.catalog-photo{width:100%!important;height:100%!important;object-fit:contain!important;position:relative;display:block;max-height:none}\n.site-shell .product-info{display:flex;flex-direction:column;flex:1;min-width:0}\n.site-shell :is(.product-info,.hookah-info) .product-name{overflow-wrap:anywhere;display:block;max-height:none;height:auto}\n.site-shell .hookah-info{display:grid;grid-template-columns:minmax(0,1fr) 33px;align-items:start;grid-template-rows:auto auto 1fr auto;flex:1;min-width:0}\n.site-shell .hookah-info .product-brand{grid-area:1/1/2/3}\n.site-shell .hookah-info .product-name{grid-area:2/1/3/3}\n.site-shell .hookah-info .ecwid-price{grid-area:3/1/4/2;align-self:end;line-height:33px;margin:0}\n.site-shell .hookah-info .mini-cart{grid-area:3/2/4/3;align-self:end}\n.site-shell .hookah-info .catalog-stock{grid-area:4/1/5/3}\n.site-shell #arrivals .product-bottom{display:flex;align-items:center;justify-content:space-between!important;margin-top:auto;min-height:33px;gap:5px}\n.site-shell :is(.price,.ecwid-price){color:#fff;font-size:clamp(15px,1.55cqw,18px)!important;font-weight:600;letter-spacing:-.035em}\n.site-shell .mini-cart{transition:background .2s,border-color .2s;display:grid;place-items:center}\n.site-shell :is(.product-card,.hookah-card) .mini-cart span{font:400 18px/1 Arial,sans-serif;translate:0 -1px}\n.site-shell .mh-save{place-items:center;align-items:center;transition:background .2s,color .2s}\n.site-shell a:focus-visible{outline:2px solid #ff4565;outline-offset:-2px}\n.site-shell .category-grid,.site-shell .product-grid{gap:clamp(13px,1.36cqw,16px)}\n.site-shell .category{background:linear-gradient(145deg,#1a191c,#111114);border-radius:12px;border-color:#302e32;box-shadow:0 2px 10px #0002;transition:border-color .2s,background .2s}\n.site-shell .category:hover{background:#191519;border-color:#733242}\n.site-shell .category .category-photo{position:relative;padding:11px 20px 2px;height:clamp(124px,13.2cqw,160px);background:radial-gradient(ellipse at 55% 45%,#48404756,transparent 70%)}\n.site-shell .category .category-photo:before{content:\"\";position:absolute;background:radial-gradient(ellipse,#0009,transparent 67%);bottom:-3px;left:13%;right:13%;height:15%}\n.site-shell .category img{position:relative;filter:drop-shadow(0 4px 5px #0004)}\n.site-shell .category .category-label{padding:13px clamp(13px,1.5cqw,18px) 15px;color:#fff;font-size:clamp(12px,1.27cqw,15px);letter-spacing:-.02em}\n.site-shell .category .category-label svg{width:16px;height:16px;color:#ff3557}\n.site-shell .section-heading{margin:34px 0 16px}\n.site-shell .section-heading h2{font-size:clamp(25px,2.55cqw,30px);letter-spacing:-.045em;color:#faf9fb;font-weight:600}\n.site-shell .section-link{font-size:12px;font-weight:500;color:#ff4565}\n.site-shell .section-link:hover{color:#fff}\n.site-shell :is(.product-card,.hookah-card){border-radius:13px;background:#141417;border-color:#343438;box-shadow:0 7px 16px #0002;transition:border-color .25s,box-shadow .25s}\n.site-shell :is(.product-card,.hookah-card) :is(.product-photo,.hookah-photo){padding:13px;aspect-ratio:1.04;background:radial-gradient(ellipse at 45% 32%,#36363b 0,#252529 39%,#1a1a1e 72%,#17171a);border-bottom:1px solid #ffffff0b}\n.site-shell :is(.product-card,.hookah-card) :is(.product-photo,.hookah-photo):before{content:\"\";position:absolute;inset:0;box-shadow:inset 0 1px #ffffff07;background:radial-gradient(ellipse at 50% 88%,#ffffff08,transparent 30%),linear-gradient(115deg,#ffffff03,transparent 40%)}\n.site-shell :is(.product-card,.hookah-card) :is(.product-photo,.hookah-photo):after{content:\"\";position:absolute;width:68%;bottom:5%;height:14%;left:16%;background:radial-gradient(ellipse,#000b,transparent 68%);filter:blur(3px);opacity:.8;pointer-events:none;z-index:0}\n.site-shell :is(.product-card,.hookah-card) :is(.product-photo,.hookah-photo) img{filter:drop-shadow(0 7px 6px #0007);z-index:1;transform:scale(var(--scale,1));transition:transform .3s cubic-bezier(.2,.65,.35,1)}\n.site-shell :is(.product-card,.hookah-card) :is(.product-info,.hookah-info){padding:16px clamp(13px,1.48cqw,18px) 15px;background:linear-gradient(120deg,#18181b,#131316)}\n.site-shell .product-brand{text-transform:uppercase;font-size:10px;font-weight:600;letter-spacing:.115em;color:#b9b7bf;margin-bottom:6px}\n.site-shell .product-name{min-height:38px;color:#f8f7f8;font-size:clamp(13px,1.27cqw,15px);font-weight:500;line-height:1.38;letter-spacing:-.02em;margin-bottom:12px}\n.site-shell .product-bottom{justify-content:space-between;font-size:clamp(15px,1.55cqw,18px);font-weight:600;letter-spacing:-.035em;color:white}\n.site-shell .mini-cart{border-radius:50%;width:33px;height:33px;background:#ffffff06;border-color:#ffffff36;color:white}\n.site-shell .mini-cart svg{width:17px;height:17px;stroke-width:1.7}\n.site-shell .mh-save{display:flex;position:absolute;z-index:3;top:10px;right:10px;justify-content:center;width:30px;height:30px;color:#e0dfe2;background:#12121488;border:1px solid #ffffff1a;border-radius:50%}\n.site-shell .mh-save svg{width:16px;height:16px}\n.site-shell .mh-save:hover,.site-shell .mh-save[aria-pressed=true]{color:#ff3456;border-color:#ff315450;background:#2a121ad9}\n.site-shell .brand-tile{background:linear-gradient(135deg,#1b1b1f,#141417);color:#e7e6e9;border-radius:9px;letter-spacing:-.025em;font-size:clamp(11px,1.16cqw,14px)}\n.site-shell :is(.product-card,.hookah-card):is(:hover,:focus-within){border-color:#893347;box-shadow:0 10px 24px #0005}\n.site-shell :is(.product-card,.hookah-card):is(:hover,:focus-within) img.catalog-photo{transform:scale(1.045)}\n.site-shell :is(.product-card,.hookah-card):is(:hover,:focus-within) .mini-cart{border-color:#e61b44;background:#e61b44;color:white}\n.site-shell :is(.product-info,.hookah-info) .mini-cart{width:33px;height:33px}\n.site-shell :is(.product-info,.hookah-info) .product-brand{text-transform:uppercase;font-size:10px;line-height:1.3;letter-spacing:.115em;font-weight:600;color:#b9b7bf;margin:0 0 6px}\n.site-shell :is(.product-info,.hookah-info) .product-name{min-height:38px;color:#f8f7f8;font-size:clamp(13px,1.27cqw,15px);font-weight:500;line-height:1.38;letter-spacing:-.02em;margin:0 0 12px}\n.site-shell .category .category-label svg{flex:none}\n.site-shell .category:hover .category-photo img{transform:translateY(-3px)}\n.site-shell .category .category-photo img{transition:transform .24s ease}\n.site-shell .brand-tile{color:#e7e6e9!important;border-color:#302e32}\n.site-shell .brand-tile:hover{border-color:#893347}\n}\n@media all and (prefers-reduced-motion:reduce){\n .site-shell :is(.category,.product-card,.hookah-card) *{transition:none!important;transform:none!important}\n}",assets=["https://static.wixstatic.com/media/0415ee_7f96b0d8b7e84125a969392a91cb485c~mv2.webp", "https://static.wixstatic.com/media/0415ee_a412a0e6105c461ca79d46d3ace49701~mv2.png", "https://static.wixstatic.com/media/0415ee_a8d8279370234c338f242019af5fb07f~mv2.webp", "https://static.wixstatic.com/media/0415ee_dc1fbbb10f21459faba40712e6ba2f91~mv2.webp", "https://static.wixstatic.com/media/0415ee_f6611fee33ac434d80cf13adf6438c89~mv2.png", "https://static.wixstatic.com/media/0415ee_0fe9547339824c1f97a8fdc855a6958f~mv2.png"];
let artPromise, heroTarget, storeRoot, cardObserver;
const imageFor=src=>new Promise((resolve,reject)=>{
  const img=new Image();
  img.alt='';img.decoding='async';img.fetchPriority='high';
  img.onload=()=>resolve(img);img.onerror=reject;img.src=src;
});
function applyHero(host){
  if(!host||heroTarget===host)return;
  if(host.querySelector('.mh-volcano')){
    const hero=host.closest('#comp-mw3uy104');
    if(hero&&!hero.hasAttribute('data-mh-hero'))hero.setAttribute('data-mh-hero','volcano');
    return;
  }
  heroTarget=host;
  if(!artPromise)artPromise=imageFor('https://sitemap.magmahookah.com/releases/desktop/fusion-8087bcee61ef.webp').then(()=>null,()=>Promise.all(assets.map(imageFor)));
  artPromise.then(fallback=>{
    if(!host.isConnected||heroTarget!==host||(!liveDesktop()&&!replacingSearch()))return;
    const hero=host.closest('#comp-mw3uy104');if(!hero)return;
    const stage=document.createElement('div');
    stage.className='mh-volcano';stage.setAttribute('aria-hidden','true');
    if(!fallback)stage.classList.add('mh-fusion');
    else {
    const [,xkah,pipe,cup,cosmo,onmo]=fallback;
    const rail=document.createElement('div'),art=document.createElement('div');
    rail.className='mh-art';art.className='composition';rail.append(art);stage.append(rail);
    for(const [name,img] of Object.entries({xkah,pipe,cup,cosmo,onmo})){
      const piece=document.createElement('div');piece.className='piece '+name;
      piece.append(img.cloneNode());art.append(piece);
    }
    }
    host.append(stage);hero.setAttribute('data-mh-hero','volcano');hero.removeAttribute('data-art-failed');
  }).catch(()=>{
    // Keep every remaining image in the original CSS composite on error.
    setTimeout(()=>{artPromise=null},30000);
  }).finally(()=>{if(heroTarget===host)heroTarget=null});
}
// Use the Wix page router for the shopping component's ordinary internal links.
// Outside the shadow tree a click targets <magma-shopping>, so Wix otherwise
// never sees the link and the browser follows target="_top" with a page load.
function openHomeCard(ev){
  const shadow=ev.currentTarget;
  if(ev.defaultPrevented || ev.button!==0 || ev.metaKey || ev.ctrlKey || ev.altKey || ev.shiftKey ||
     shadow!==storeRoot || !shadow.host.isConnected || !(liveDesktop() || nativeDesktop() || replacingSearch()))return;
  const origin=ev.target;
  if(!origin.closest?.('.site-shell') ||
     origin.closest('button,input,select,textarea,[contenteditable],[role="button"],[download]'))return;
  let a=origin.closest('a[href]');
  if(!a){
    // The price, padding, and brand are part of the card as well.
    if(!window.getSelection()?.isCollapsed)return;
    a=origin.closest('.product-card,.hookah-card,.category')?.querySelector('.product-name a[href],a.category-image-link[href]');
  }
  if(!a || (a.target && !['_top','_self'].includes(a.target)) ||
     !/^https:\/\/(www\.)?magmahookah\.com$/.test(a.origin) ||
     !/^\/(online-store|catering)(?:\/|$)/.test(a.pathname))return;
  // Keep explicit HMD, Bowl, View All, and product links distinct.
  const route=document.createElement('a');
  route.href=location.origin+a.pathname+a.search+a.hash;
  route.target='_self';
  route.hidden=true;
  route.tabIndex=-1;
  route.setAttribute('aria-hidden','true');
  document.body.append(route);
  ev.preventDefault();
  ev.stopPropagation();
  try{route.click()}finally{route.remove()}
}

// Desktop Lotus I+ feature. The catalog PNGs have different transparent margins.
// Image ID, finish, horizontal center, vertical center, and square width (%).
const lotusPhotos=[
  ['6088608208','Brown',7.5,38,34],
  ['6088677601','Purple',19.5,43,37.5],
  ['6088678555','Gold Ceramic Coating',33.9,49,36.5],
  ['6405567041','Aluminum',49.45,54,42],
  ['6088608214','Blue',65.6,49,36.5],
  ['6088678549','Green',77.8,43,37.5],
  ['6088608202','Black',90.5,38,29]
];
const lotusPending=new WeakSet();
async function showLotus(shadow){
  const deal=shadow.querySelector('.site-shell .deal a.action[href*="p799232761"]')?.closest('.deal');
  const art=deal?.querySelector('.deal-art');
  if(!art||art.querySelector('.mh-lotus')||lotusPending.has(art)||!liveDesktop())return;
  lotusPending.add(art);
  try{
    // Leave the native silver photo in place until the entire group is ready.
    const photos=await Promise.all(lotusPhotos.map(([id,finish,x,y,w])=>new Promise((resolve,reject)=>{
      const photo=new Image();
      photo.alt=finish;photo.decoding='async';photo.fetchPriority='low';
      photo.style.cssText='left:'+x+'%;top:'+y+'%;width:'+w+'%';
      photo.onload=()=>resolve(photo);photo.onerror=reject;
      photo.src='https://d2j6dbq0eux0bg.cloudfront.net/images/126092259/products/799232761/'+id+'.png';
    })));
    if(!art.isConnected||shadow!==storeRoot||!shadow.getElementById('mh35-premium')||
      !liveDesktop()||deal.querySelector('.deal-art')!==art||!deal.querySelector('a.action[href*="p799232761"]'))return;
    const group=document.createElement('div');
    group.className='mh-lotus';group.setAttribute('role','img');
    group.setAttribute('aria-label','Kaloud Lotus I+ finishes — '+photos.map(p=>p.alt).join(', '));
    group.append(...photos);art.append(group);
  }catch{
    // Keep the original banner on a catalog image failure. Avoid retrying on every resize.
    setTimeout(()=>lotusPending.delete(art),60000);
    return;
  }
  lotusPending.delete(art);
}

const crownPhoto='https://static.wixstatic.com/media/0415ee_35964f99d93a4d6ab9f676562b208f65~mv2.png/v1/fit/w_480,h_480,q_90,enc_auto/Crown-25mm.png';
function applyCrown(shadow){
  const image=shadow.querySelector('a.category[href*="Charcoals-c191487083"] .category-photo img.catalog-photo');
  if(!image || image.hasAttribute('data-mh-original-charcoal'))return;
  image.dataset.mhOriginalCharcoal=image.getAttribute('src');
  image.addEventListener('error',()=>{
    if(image.getAttribute('src')===crownPhoto && image.dataset.mhOriginalCharcoal)
      image.src=image.dataset.mhOriginalCharcoal;
  },{once:true});
  image.src=crownPhoto;
}
// Brand links stay native. Leave the existing text visible until the artwork loads.
const brandArt={
  Alpha:    ['191931044/6088682681.png',59],
  Blackburn:['191485071/6457498480.png',108],
  Darkside: ['191140823/6457512803.png',96],
  ElBomber: ['192620287/6088682408.png',75],
  MustHave: ['191486318/6088682396.png',78],
  Sarma:    ['https://static.wixstatic.com/media/0415ee_09b1635a188d4f43ac1a544a0d8abfa0~mv2.webp',92],
  Sebero:   ['https://static.wixstatic.com/media/0415ee_daf6e1bb949b43578fbd4b092996cdfd~mv2.webp',70],
  Tangiers: ['191487103/6457512909.png',109]
};
const brandLoading=new WeakSet();
function showBrandStrip(shadow){
  if(!liveDesktop()||!shadow)return;
  for(const tile of shadow.querySelectorAll('#brands .brand-grid > a.brand-tile[data-brand]')){
    const key=tile.dataset.brand,entry=brandArt[key];
    if(!Array.isArray(entry)||brandLoading.has(tile)||tile.querySelector('.mh-mark'))continue;
    const [source,width]=entry;
    const photo=new Image();
    brandLoading.add(tile);
    photo.alt='';photo.fetchPriority='low';photo.decoding='async';
    photo.onerror=()=>brandLoading.delete(tile);
    photo.onload=()=>{
      brandLoading.delete(tile);
      if(!tile.isConnected||tile.dataset.brand!==key||tile.querySelector('.mh-mark')||
         storeRoot!==shadow||!shadow.getElementById('mh35-premium')||!liveDesktop())return;
      const mark=document.createElement('span'),label=document.createElement('span');
      mark.className='mh-mark';mark.setAttribute('aria-hidden','true');
      photo.style.width=width+'px';mark.append(photo);
      label.className='mh-brand-name';label.append(...Array.from(tile.childNodes));
      tile.append(label);tile.prepend(mark);
    };
    photo.src=source.startsWith('https://')?source:catalogPhotos+'categories/'+source;
  }
}
function clearBrandStrip(shadow){
  for(const mark of shadow.querySelectorAll('#brands .brand-tile > .mh-mark')){
    const label=mark.parentElement.querySelector('.mh-brand-name');
    mark.remove();
    if(label)label.replaceWith(...Array.from(label.childNodes));
  }
}

function resetCardLinks(shadow){
  if(!shadow)return;
  shadow.removeEventListener('click',openHomeCard);
  clearBrandStrip(shadow);
  shadow.querySelector('.deal-art > .mh-lotus')?.remove();
  const image=shadow.querySelector('img[data-mh-original-charcoal]');
  if(image){
    if(image.getAttribute('src')===crownPhoto)image.src=image.dataset.mhOriginalCharcoal;
    delete image.dataset.mhOriginalCharcoal;
  }
}

// Match the published Google Reviews section. Preserve the full original
// Instagram embed on request, without forcing its portrait height on the page.
let feedWatch,feedHost,feedReview;
function fitFeeds(){
  const host=document.querySelector('#comp-mx3d3m92 magma-instagram'),ig=host?.shadowRoot;
  if(!ig?.querySelector('.shell')||!host.clientWidth){
    if(!host&&feedHost){feedWatch?.disconnect();feedWatch=feedHost=feedReview=null}
    return;
  }
  let style=ig.getElementById('mh48-feed');
  if(!style){
    style=document.createElement('style');style.id='mh48-feed';
    style.textContent=`
.shell{box-sizing:border-box!important;width:100%!important;max-width:none!important;padding-inline:var(--mh-feed-inset,15px)!important}
.shell .panel{width:100%!important;box-sizing:border-box!important}
.shell .native{width:100%!important;max-width:100%!important}
.shell ::slotted([slot="instagram-native"]){width:100%!important;max-width:100%!important}

/* Match the actual Google review widget, including its heading, action row
   and carousel. The wider Wix section includes space outside the widget. */
:host(:not([data-mh50-expanded])) .shell{
 height:var(--mh-review-h,480px)!important;padding-block:0!important;background:#000!important;
}
:host(:not([data-mh50-expanded])) .shell .panel{
 display:grid!important;position:relative!important;grid-template-columns:minmax(0,1fr);
 grid-template-rows:var(--mh-heading-h,100px) var(--mh-widget-h,360px);
 gap:0!important;height:auto!important;margin:0!important;padding:0!important;
 border:none!important;background:transparent!important;box-shadow:none!important;border-radius:0!important;
}
:host(:not([data-mh50-expanded])) .shell .header{grid-row:1;position:static!important;display:block!important;margin:0!important;padding:0!important}
:host(:not([data-mh50-expanded])) .shell .heading{position:static!important;display:block!important;text-align:left!important;margin:18px 0 0 var(--mh-feed-title,0px)!important}
:host(:not([data-mh50-expanded])) .shell .kicker{font:500 10px/14px Sora,Arial,sans-serif!important;letter-spacing:.02em!important;margin:0 0 8px!important}
:host(:not([data-mh50-expanded])) .shell h2{font:400 30px/42px Sora,Arial,sans-serif!important;letter-spacing:-.025em!important;margin:0!important}
:host(:not([data-mh50-expanded])) .shell .handle,:host(:not([data-mh50-expanded])) .shell .follow{
 position:absolute!important;top:calc(var(--mh-heading-h,100px) + var(--mh-track-y,73px) - 53px)!important;z-index:2;margin:0!important;
}
:host(:not([data-mh50-expanded])) .shell .handle{left:0;height:44px;display:inline-flex;align-items:center;font-size:14px}
:host(:not([data-mh50-expanded])) .shell .follow{right:0}
:host(:not([data-mh50-expanded])) .shell .note{display:none!important}
:host(:not([data-mh50-expanded])) .shell .native:has(.mh-feed-open):not([hidden]){
 grid-area:2/1;box-sizing:border-box;width:100%;height:100%;min-height:0;position:relative;
 display:grid!important;grid-template-columns:1fr auto;grid-template-rows:var(--mh-track-y,73px) var(--mh-carousel-h,228px) 1fr;
 align-items:center;column-gap:10px;row-gap:0!important;margin:0!important;padding:0!important;
}
:host(:not([data-mh50-expanded])) .shell .native:has(.mh-feed-open) ::slotted([slot="instagram-native"]){
 grid-area:2/1/3/-1;box-sizing:border-box;min-height:0!important;max-height:none!important;
 height:var(--mh-carousel-h,228px)!important;width:100%!important;margin:0!important;border-radius:10px;
}
:host(:not([data-mh50-expanded])) .shell .native .native-status{grid-area:3/1;text-align:left;margin:0!important;justify-self:start;font-size:12px}
:host(:not([data-mh50-expanded])) .shell .mh-feed-actions{grid-area:3/2;margin:0!important;gap:10px}
:host(:not([data-mh50-expanded])) .shell .mh-feed-actions button{height:36px;min-height:36px;padding:0 12px!important}
:host(:not([data-mh50-expanded])) .gallery:not([hidden]):has(> *){
 grid-area:2/1;align-self:start;height:var(--mh-carousel-h,228px)!important;
 margin:var(--mh-track-y,73px) 0 0!important;grid-auto-flow:column;grid-template-rows:100%;grid-auto-columns:minmax(180px,1fr);overflow-x:auto;
}
:host(:not([data-mh50-expanded])) .gallery > *{max-height:100%;min-height:0}
:host(:not([data-mh50-expanded])) .shell .empty:not([hidden]){grid-area:2/1;align-self:center}
.native .native-status{flex:none;margin:8px 0 0!important}
.mh-feed-actions{display:flex;align-items:center;justify-content:center;gap:12px;flex:none;margin-top:8px}
.mh-feed-actions button{margin:0!important;cursor:pointer}
button.mh-feed-open:focus-visible{outline:2px solid #ff2756;outline-offset:2px}
@media screen and (forced-colors:none){:host{--mh-ice:linear-gradient(132deg,#fff1f331,#ffffff05 30%,transparent 55%,#ffffff08 80%,transparent),radial-gradient(ellipse 94% 72% at 102% 0,#f51b5466,transparent 87%),#1c111c78;--mh-ice-edge:inset 0 1px 0 #ffffff45,inset 1px 0 #ffffff0d,inset 0 -1px #ffffff0c,0 14px 34px #0005;}:host(:not([data-mh50-expanded])) .shell{background:transparent!important}.shell .gallery>* ,.shell .native iframe{border-radius:16px!important}.shell .follow,.shell .mh-feed-actions button{background:var(--mh-ice)!important;border:1px solid #ff82985c!important;border-radius:16px!important;box-shadow:var(--mh-ice-edge)!important;background-clip:padding-box!important; border-radius:12px!important}}`;
    ig.append(style);
  }
  const preview=ig.querySelector('.native'),retry=preview?.querySelector('button.retry:not(.mh-feed-open)');
  if(preview?.offsetWidth&&retry&&host.querySelector('iframe')&&!preview.querySelector('.mh-feed-open')){
    const controls=document.createElement('div'),toggle=document.createElement('button');
    controls.className='mh-feed-actions';
    toggle.className='retry mh-feed-open';toggle.type='button';toggle.textContent='Expand preview';
    toggle.setAttribute('aria-expanded','false');
    toggle.addEventListener('click',()=>{
      const expanded=host.toggleAttribute('data-mh50-expanded');
      toggle.setAttribute('aria-expanded',String(expanded));
      toggle.textContent=expanded?'Collapse preview':'Expand preview';
      if(!expanded)host.scrollIntoView({block:'center',behavior:'instant'});
    });
    retry.before(controls);controls.append(retry,toggle);
  }
  const section=by('comp-mjinbo8b');
  const reviews=section?.querySelector('.grp-entangle-swiper-main');
  if(reviews?.clientWidth){
    const pad=(host.clientWidth-reviews.offsetWidth)/2;
    if(pad>=0&&pad<=host.clientWidth/3)value(host,'--mh-feed-inset',pad+'px');
    if(section.offsetHeight>=386)value(host,'--mh-review-h',section.offsetHeight+'px');
    if(reviews.offsetHeight>=145)value(host,'--mh-carousel-h',reviews.offsetHeight+'px');

    const widget=section.querySelector('#comp-mjinbomd');
    const title=section.querySelector('#comp-mw5caoj8');
    if(widget?.offsetHeight>=reviews.offsetHeight){
      const scale=host.getBoundingClientRect().width/host.offsetWidth||1;
      const inset=(el,base,k='top')=>Math.round((el.getBoundingClientRect()[k]-base.getBoundingClientRect()[k])/scale);
      const head=inset(widget,section),track=inset(reviews,widget);
      if(head>=76&&head<=180)value(host,'--mh-heading-h',head+'px');
      if(track>=55&&track<=140)value(host,'--mh-track-y',track+'px');
      value(host,'--mh-widget-h',widget.offsetHeight+'px');
      if(title?.clientWidth)value(host,'--mh-feed-title',Math.max(0,inset(title,reviews,'left'))+'px');
    }
    if(feedHost!==host||reviews!==feedReview){
      feedWatch?.disconnect();feedHost=host;feedReview=reviews;
      feedWatch=new ResizeObserver(schedule);feedWatch.observe(reviews);feedWatch.observe(section);if(widget)feedWatch.observe(widget);
    }
  }
}
customElements.whenDefined('magma-instagram').then(schedule);

// Desktop Hookahs only. The published Wix feed includes four unsorted items,
// so supplement it with the public Hookahs category. Reuse the store's card
// factory, product links and cart actions. Do not re-roll on a resize/hover.
const hookahSeed=[["AGNI-Hookah-Rock-Premium-p800926155","5439154310","AGNI Hookah - Rock Premium","179.00","AGNI Hookah"],
["AGNI-PacMan-Hookah-PacM-p800926165","5439026246","AGNI PacMan Hookah (PacM)","99.00","AGNI Hookah"],
["Aeon-Vyro-Penta-Hookah-p800987003","5438903459","Aeon - Vyro Penta Hookah","199.00","Aeon Hookah"],
["Aeon-Vyro-Versa-Hookah-Stem-&-Tray-p800926151","5438937317","Aeon - Vyro Versa Hookah (Stem & Tray)","179.00","Aeon Hookah"],
["Alpha-Hookah-ORO-Light-p800916796","5437587958","Alpha Hookah - ORO Light","349.99","Alpha Hookah"],
["Alpha-Hookah-ORO-Prime-Gold-Edition-p800826074","5437689293","Alpha Hookah - ORO Prime (Gold Edition)","389.00","Alpha Hookah"],
["Alpha-Hookah-SMART-EXZO-p799103655","5410363563","Alpha Hookah - SMART + EXZO","330.00","Alpha Hookah"],
["Alpha-Hookah-Echo-p800826075","5437587868","Alpha Hookah – Echo","360.00","Alpha Hookah"],
["Alpha-Hookah-Echo-GOLD-p800926035","5437610346","Alpha Hookah – Echo GOLD","399.99","Alpha Hookah"],
["Alpha-Hookah-Model-X-p797060722","5404537868","Alpha Hookah – Model X","269.99","Alpha Hookah"],
["Alpha-Hookah-Model-X-REVERSE-p800936567","5437656242","Alpha Hookah – Model X REVERSE","299.00","Alpha Hookah"],
["Amotion-Roam-Hookah-Kit-p800916850","5438105983","Amotion Roam Hookah + Kit","239.00","Amotion Hookah"],
["Conceptic-Design-Conceptual-Hookah-p849815777","6411617952","Conceptic Design - Conceptual Hookah","299.99","Conceptic Design"],
["Darkside-Hookah-Intro-p800783246","5438831995","Darkside Hookah - Intro","269.99","Darkside Hookah"],
["Darkside-Hookah-Neo-p800784489","5438920000","Darkside Hookah - Neo","299.00","Darkside Hookah"],
["Don-Hookah-Stem-p800926150","5439122938","Don Hookah – Stem","99.00","Don Hookah"],
["El-Bomber-Hookah-24-Hours-p800826081","5437859169","El Bomber Hookah - 24 Hours","290.00","El Bomber Hookah"],
["El-Bomber-Hookah-DJ-p800784479","5437831696","El Bomber Hookah - DJ","320.00","El Bomber Hookah"],
["El-Bomber-Hookah-Dust-2-p800826079","5437874194","El Bomber Hookah - Dust 2","320.00","El Bomber Hookah"],
["El-Bomber-Hookah-Moto-p800784480","5437859236","El Bomber Hookah - Moto","320.00","El Bomber Hookah"],
["El-Bomber-Hookah-Off-Roard-4x4-p800783223","5437874176","El Bomber Hookah - Off Roard 4x4","290.00","El Bomber Hookah"],
["El-Bomber-Igla-Hookah-Aztec-p800784484","5437831726","El Bomber Igla Hookah - Aztec","259.00","El Bomber Hookah"],
["El-Bomber-Igla-Hookah-Machine-p800784481","5437968766","El Bomber Igla Hookah - Machine","249.00","El Bomber Hookah"],
["El-Bomber-Igla-Hookah-Mihendi-p800826189","6411616187","El Bomber Igla Hookah - Mihendi","260.00","El Bomber Hookah"],
["El-Bomber-Igla-Hookah-Poker-Club-p800784482","5437933548","El Bomber Igla Hookah - Poker Club","259.00","El Bomber Hookah"],
["El-Bomber-Midnight-Hookah-p800783224","5437714922","El Bomber Midnight Hookah","320.00","El Bomber Hookah"],
["Hoob-Hookah-Go-p800916904","5438163863","Hoob Hookah - Go","239.00","Hoob Hookah"],
["Hoob-Hookah-Mars-p800916905","5438135668","Hoob Hookah - Mars","260.00","Hoob Hookah"],
["Misha-Hookah-Revolt-p799714453","5423309322","Misha Hookah - Revolt","175.00","Misha Hookah"],
["Misha-Hookah-Revolt-Hero-p800151798","5428094929","Misha Hookah - Revolt Hero","185.00","Misha Hookah"],
["Misha-Hookah-Revolt-Rebel-p800143322","5428139479","Misha Hookah - Revolt Rebel","145.00","Misha Hookah"],
["Union-Hookah-Argument-p800826086","5439382128","Union Hookah - Argument","345.00","Union Hookah"],
["Union-Hookah-Argument-3X-p801042751","5439440757","Union Hookah - Argument 3X","399.99","Union Hookah"],
["Union-Hookah-Argument-PVD-p801015129","5439422615","Union Hookah - Argument PVD","429.99","Union Hookah"],
["Union-Hookah-Sleek-Coffee-p800916753","5437975168","Union Hookah - Sleek Coffee","199.00","Union Hookah"],
["Union-Hookah-Sleek-Volt-p800783234","5437968944","Union Hookah - Sleek Volt","199.00","Union Hookah"],
["Y-K-A-P-Hookah-Eco-p800936616","5438135606","Y.K.A.P. Hookah - Eco","89.00","Y.K.A.P. Hookah"],
["Y-K-A-P-Hookah-Neo-Mod-p800926152","5438137851","Y.K.A.P. Hookah - Neo Mod","99.00","Y.K.A.P. Hookah"]];
const catalogPhotos='https://d2j6dbq0eux0bg.cloudfront.net/images/126092259/';
const hookahChoices=new WeakMap();
const brandKey48=b=>String(b||'').normalize('NFKC').toLowerCase().replace(/&/g,'and')
  .replace(/(?:[\s-]+(?:hookahs?|shisha|tobacco))+$/ig,'').replace(/[^a-z0-9]+/g,'')
  .replace(/^concepticdesign$/,'conceptic');
function publicModel(item){
  if(!item||!item.brand||!item.name||!item.priceText||!item.image)return;
  try{
    const url=new URL(item.url,location.origin),photo=new URL(item.image);
    const id=url.pathname.match(/^\/online-store\/[^/]+-p(\d+)\/?$/)?.[1];
    const key=brandKey48(item.brand);
    if(!id||!key||url.origin!==location.origin||photo.protocol!=='https:'||
      ![catalogPhotos.split('/')[2],'static.wixstatic.com','images-cdn.ecwid.com'].includes(photo.hostname))return;
    return {id,key,url:url.origin+url.pathname,image:photo.href,name:String(item.name),brand:String(item.brand),
      priceText:String(item.priceText),inStock:item.inStock!==false};
  }catch(_){}
}
const initialPool=hookahSeed.map(([slug,photo,name,price,brand])=>{
  const id=slug.split('-p').pop(),dir=['797060722','800916850','800826189','849815777'].includes(id)?'products/'+id+'/':'';
  return publicModel({url:'/online-store/'+slug,image:catalogPhotos+dir+photo+'.png',brand,name,priceText:'$'+price});
}).filter(Boolean);
const observedPool=new Map();
let activeCatalog;
addEventListener('message',event=>{
  if(event.origin!==ecwid||event.data?.type!=='mh48:hookahs'||!liveDesktop()||
     event.source!==widgets.get('favorites')?.contentWindow||!Array.isArray(event.data.items))return;
  for(const item of event.data.items.slice(0,100)){
    const p=publicModel(item);
    if(p)observedPool.set(p.id,p);
  }
});
function randomFour(products,excluded){
  const brands=new Map();
  for(const p of products){
    if(!p?.inStock||!p.key)continue;
    if(!brands.has(p.key))brands.set(p.key,[]);
    brands.get(p.key).push(p);
  }
  const groups=[...brands.values()];
  for(let i=groups.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [groups[i],groups[j]]=[groups[j],groups[i]];
  }
  const fresh=groups.map(items=>items.filter(p=>!excluded.has(p.id))).filter(items=>items.length);
  const selected=fresh.length>=4?fresh:groups;
  return selected.slice(0,4).map(items=>items[Math.floor(Math.random()*items.length)]);
}
function hookahTile(host,grid,item){
  if(typeof host._makeProductCard==='function')return host._makeProductCard(item,true);
  const card=grid.querySelector('.hookah-card').cloneNode(true);
  card.querySelectorAll('.mh-save,.catalog-stock').forEach(el=>el.remove());
  for(const a of card.querySelectorAll('a')){
    a.href=item.url;
    if(a.classList.contains('mini-cart'))a.setAttribute('aria-label','View '+item.name);
  }
  const name=card.querySelector('.product-name a'),img=card.querySelector('img');
  name.textContent=name.title=item.name;
  name.removeAttribute('aria-label');
  card.querySelector('.product-brand').textContent=item.brand;
  card.querySelector('.ecwid-price').textContent=item.priceText;
  img.removeAttribute('srcset');img.alt=item.name;img.src=item.image;
  return card;
}
function rotateHookahs(shadow){
  const host=shadow.host,grid=shadow.querySelector('#hookahs .hookah-grid');
  if(!grid||!grid.querySelector('.hookah-card')||
     grid.firstElementChild?.hasAttribute('data-mh48-hookah'))return;
  let feed;
  try{feed=JSON.parse(host.getAttribute('ecwid-products'))}catch(_){return}
  if(!Array.isArray(feed?.hookahs)||!feed.hookahs.length||feed.error)return;
  const products=new Map(initialPool.map(p=>[p.id,p]));
  const featured=new Set();
  for(const p of observedPool.values())products.set(p.id,p);
  for(const item of (Array.isArray(feed.featured)?feed.featured:[])){
    const p=publicModel(item);
    if(p){featured.add(p.id);if(products.has(p.id))products.set(p.id,p)}
  }
  for(const item of feed.hookahs){
    const p=publicModel(item);
    if(p)products.set(p.id,p);
  }
  if(activeCatalog)for(const p of initialPool)if(!activeCatalog.has(p.id))products.delete(p.id);
  const prior=hookahChoices.get(grid);
  let selection=prior?.map(id=>products.get(id));
  if(!selection||selection.some(p=>!p?.inStock)||new Set(selection.map(p=>p.key)).size!==4)
    selection=randomFour(products.values(),featured);
  if(!selection.length)return;
  const cards=selection.map(item=>{
    const card=hookahTile(host,grid,item);
    card.setAttribute('data-mh48-hookah',item.key);
    return card;
  });
  hookahChoices.set(grid,selection.map(p=>p.id));
  grid.replaceChildren(...cards);
}

// Intent is explicit, idempotent and always tied to the visible product link.
// Show a filled heart only after native Ecwid confirmation.
const savedIds=new Set();
let actionFrame,readyFrame,inFlight,requestSerial=0,previousScope,alertTimer,prepareObserver;
const cardId=a=>a?.pathname.match(/-p(\d{6,13})\/?$/)?.[1];
function announce49(message){
  let box=by('mh49-notice');
  if(!box){
    box=document.createElement('div');box.id='mh49-notice';box.setAttribute('role','status');
    box.style.cssText='position:fixed;left:50%;bottom:28px;transform:translateX(-50%);z-index:2147483000;pointer-events:none;max-width:90vw;box-sizing:border-box;background:#18181deF;color:#fff;font:500 14px/1.5 Sora,Arial,sans-serif;border-radius:12px;padding:13px 21px;box-shadow:0 6px 26px #0009;border:1px solid #ffffff29';
    document.body.append(box);
  }
  box.textContent=message;
  clearTimeout(alertTimer);alertTimer=setTimeout(()=>box.remove(),3500);
}
function paint49(){
  if(!storeRoot?.host.isConnected)return;
  for(const button of storeRoot.querySelectorAll('button.mh-save')){
    const {product,caption}=button.dataset;
    const saved=savedIds.has(product),sending=inFlight?.id===product;
    button.setAttribute('aria-pressed',String(saved));
    button.setAttribute('aria-busy',String(sending));
    button.title=sending?'Updating Favorites…':saved?'Remove '+caption+' from Favorites':'Add '+caption+' to Favorites';
    button.setAttribute('aria-label',button.title);
  }
}
function channel49(){
  const fr=by('comp-mi6mning')?.querySelector('iframe');
  if(!liveDesktop()||!fr?.contentWindow)return;
  if(fr!==actionFrame){actionFrame=fr;readyFrame=null}
  return fr;
}
function ask49(type,body={}){
  const fr=channel49();if(!fr)return;
  fr.contentWindow.postMessage({type:'mh49:'+type,...body},ecwid);
}
function sendFavorite49(){
  const job=inFlight;
  if(!job||job.sent)return;
  if(!readyFrame||channel49()!==readyFrame){ask49('hello');return}
  job.sent=true;
  ask49('favorite',{id:job.id,seq:job.seq,save:job.save});
}
function settle49(saved,count,reason){
  const job=inFlight;if(!job)return;
  clearTimeout(job.end);clearInterval(job.poll);inFlight=null;instantSearch?.send();
  if(typeof saved==='boolean'){
    if(saved)savedIds.add(job.id);else savedIds.delete(job.id);
    if(Number.isSafeInteger(count)&&count>=0)counts.favorites=count;
    else if(counts.favorites!=null)counts.favorites=Math.max(0,counts.favorites+(saved?1:-1));
    else if(saved)counts.favorites=savedIds.size;
    refreshBadges();
    announce49(saved?'Added to Favorites':'Removed from Favorites');
  }else if(!reason||reason!=='away'){
    announce49('Couldn’t update Favorites. Please try again.');
  }
  paint49();
}
function favorite49(ev){
  ev.stopPropagation();ev.preventDefault();
  const button=ev.currentTarget,card=button.closest('.product-card,.hookah-card');
  const id=cardId(card?.querySelector('.product-name a[href]'));
  if(!id||id!==button.dataset.product||!card.isConnected)return;
  if(inFlight){if(inFlight.id!==id)announce49('Updating Favorites…');return}
  inFlight={id,seq:++requestSerial,save:!savedIds.has(id)};
  paint49();sendFavorite49();
  inFlight.poll=setInterval(sendFavorite49,700);
  inFlight.end=setTimeout(()=>settle49(),21500);
}
addEventListener('message',event=>{
  if(event.origin!==ecwid||!event.data||typeof event.data.type!=='string'||!event.data.type.startsWith('mh49:'))return;
  const fr=channel49(),d=event.data;
  if(!fr||event.source!==fr.contentWindow)return;
  if(d.type==='mh49:suggestions'){instantSearch?.receive(d);return}
  if(d.type==='mh49:ready'){
    const allowed=d.instant===true?fr:null;
    if(instantFrame!==allowed){instantFrame=allowed;schedule()}
    readyFrame=fr;sendFavorite49();instantSearch?.send();if(previousScope?.host.isConnected&&previousScope.querySelector('#arrivals')?.getBoundingClientRect().top<innerHeight+170)ask49('prepare');return}
  if(d.type==='mh49:prices'&&Array.isArray(d.items)){
    const visible=[];
    for(const item of d.items.slice(0,100)){
      const base=initialPool.find(p=>p.id===item.id);
      if(!base||typeof item.inStock!=='boolean'||!/^\$[\d,]+\.\d\d$/.test(item.priceText))continue;
      const live={...base,priceText:item.priceText,inStock:item.inStock};
      observedPool.set(live.id,live);visible.push(live);
    }
    if(visible.length>=4&&storeRoot?.host.isConnected){
      const grid=storeRoot.querySelector('#hookahs .hookah-grid');
      if(!grid)return;
      if(visible.length>=Math.ceil(initialPool.length*.85))activeCatalog=new Set(visible.map(p=>p.id));
      const ids=hookahChoices.get(grid);
      if(ids?.some(id=>observedPool.get(id)?.inStock===false||(activeCatalog&&!activeCatalog.has(id)))){
        grid.firstElementChild?.removeAttribute('data-mh48-hookah');
        hookahChoices.delete(grid);wireCards(storeRoot);
      }else for(const c of grid.querySelectorAll('.hookah-card')){
        const p=observedPool.get(cardId(c.querySelector('.product-name a'))),price=c.querySelector('.ecwid-price');
        if(p?.inStock&&price&&price.textContent!==p.priceText)price.textContent=p.priceText;
      }
    }
    return;
  }
  if(d.type!=='mh49:result'||!inFlight||d.seq!==inFlight.seq||d.id!==inFlight.id)return;
  settle49(d.status==='done'&&d.saved===inFlight.save?d.saved:undefined,d.count,d.status);
});
function watchHome49(shadow){
  if(previousScope===shadow)return;
  prepareObserver?.disconnect();
  if(previousScope&&!shadow)ask49('away');
  previousScope=shadow;
  if(!shadow)return;
  ask49('hello');
  const target=shadow.querySelector('#arrivals');
  if(!target||!window.IntersectionObserver||navigator.connection?.saveData)return;
  prepareObserver=new IntersectionObserver(entries=>{
    if(!entries.some(e=>e.isIntersecting))return;
    prepareObserver.disconnect();ask49('prepare');
  },{rootMargin:'170px'});
  prepareObserver.observe(target);
}
function wireCards(shadow){
  rotateHookahs(shadow);
  for(const card of shadow.querySelectorAll('.product-card,.hookah-card')){
    const dest=card.querySelector('.product-name a[href]'),id=cardId(dest);
    if(!id)continue;
    const prior=card.querySelector('.mh-save');
    if(prior?.dataset.product===id)continue;
    prior?.remove();
    const a=document.createElement('button');a.type='button';a.className='mh-save';
    a.dataset.product=id;a.dataset.caption=dest.title||dest.textContent.trim();
    a.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="M20.4 5.7a5.5 5.5 0 0 0-7.9-.2L12 6l-.5-.5a5.5 5.5 0 0 0-7.9 7.7L12 21l8.4-7.8a5.4 5.4 0 0 0 0-7.5Z"/></svg>';
    a.addEventListener('click',favorite49);
    card.append(a);
  }
  watchHome49(shadow);
  paint49();
}
function homepage(w,preparing=false){
  fitFeeds();
  const hero=by('comp-mw3uy104'),section=by('comp-lsvsgiwx');
  const width=Math.max(925,Math.min(1274,w-40));
  if(hero){
    if(location.pathname==='/')homeIntent=null;
    value(hero,'--mh-copy-x',((980-width*.94)/2).toFixed(2)+'px');
    if(!preparing)applyHero(by('bgLayers_comp-mw3uy104'));
  }
  const host=section?.querySelector('#comp-mw3wtea6 magma-shopping');
  const shadow=host?.shadowRoot;
  if(storeRoot!==shadow){cardObserver?.disconnect();resetCardLinks(storeRoot);watchHome49(null);storeRoot=shadow}
  if(!shadow||!shadow.querySelector('.site-shell')){
    if(section?.hasAttribute('data-mh-fade')&&host)section.removeAttribute('data-mh-fade');
    return;
  }
  value(section,'--mh-market',width+'px');
  if(!shadow.getElementById('mh35-premium')){
    const css=document.createElement('style');css.id='mh35-premium';
    css.textContent='.site-shell .mh-save{display:none}'+productSkin+"@media screen and (forced-colors:none){.site-shell{--mh-ice:linear-gradient(132deg,#fff1f331,#ffffff05 30%,transparent 55%,#ffffff08 80%,transparent),radial-gradient(ellipse 94% 72% at 102% 0,#f51b5466,transparent 87%),#1c111c78;--mh-ice-edge:inset 0 1px 0 #ffffff45,inset 1px 0 #ffffff0d,inset 0 -1px #ffffff0c,0 14px 34px #0005;}\n.site-shell .deal .deal-art .deal-product{border-radius:18px!important;-webkit-mask-image:radial-gradient(circle closest-side,#000 66%,transparent 99%);mask-image:radial-gradient(circle closest-side,#000 66%,transparent 99%)}\n\n.site-shell :is(.category,.brand-tile,.product-card,.hookah-card,.benefit,.deal,.magma-catering-teaser){background:var(--mh-ice)!important;border:1px solid #ff82985c!important;border-radius:16px!important;box-shadow:var(--mh-ice-edge)!important;background-clip:padding-box!important; -webkit-backdrop-filter:blur(26px) saturate(155%)!important;backdrop-filter:blur(26px) saturate(155%)!important; overflow:hidden!important}\n.site-shell :is(.product-card,.hookah-card,.category,.brand-tile):is(:hover,:focus-within){border-color:#ff6888aa!important;box-shadow:var(--mh-ice-edge),0 4px 32px #95052f5c!important}\n.site-shell :is(.product-card,.hookah-card,.category) :is(.product-photo,.hookah-photo,.category-photo){border-radius:15px 15px 0 0!important;background:linear-gradient(121deg,transparent 7%,#ffffff09 26%,transparent 26.4%),radial-gradient(ellipse at 48% 37%,#ffffff16,transparent 70%)!important}\n.site-shell :is(.product-card,.hookah-card) :is(.product-info,.hookah-info){background:linear-gradient(143deg,#ffffff0d,transparent 70%),#0708106b!important;border-top:1px solid #ffffff24!important;border-radius:0 0 15px 15px!important}\n.site-shell :is(.price,.ecwid-price){color:#ff5777!important}\n.site-shell .product-brand{color:#cdc8d2!important}\n.site-shell :is(.product-card,.hookah-card):not(:hover,:focus-within) .mini-cart{background:#ff214521;color:#ff5777;border-color:#ff53754d}\n.site-shell button.mh-save:not(:hover,[aria-pressed=true]){background:var(--mh-ice);color:white;border-color:#ff82985c;box-shadow:inset 0 1px #ffffff45,0 4px 10px #0003}\n.site-shell :is(.product-info,.hookah-info){box-shadow:inset 0 1px #ffffff09}\n.site-shell :is(.product-card,.hookah-card) :is(.product-photo,.hookah-photo) img.catalog-photo{filter:drop-shadow(0 12px 11px #0007)}\n.site-shell :is(.deal-copy,.magma-catering-teaser) a{background:linear-gradient(160deg,#ffffff31,transparent 48%),linear-gradient(135deg,#f30d42,#b90432)!important;box-shadow:inset 0 1px #ffffff57,0 6px 22px #ef003f36!important;color:white!important;border-radius:12px!important;border-color:#ff71957d!important;}\n}";
    css.textContent+='.site-shell :is(.product-card,.hookah-card,div.category){cursor:pointer}.site-shell .category .category-photo img[data-mh-original-charcoal][src*=Crown-25mm]{object-fit:cover!important}';
    css.textContent+='.site-shell button.mh-save{cursor:pointer;padding:0;appearance:none;box-sizing:border-box}.site-shell button.mh-save[aria-pressed=true] svg{fill:currentColor}.site-shell button.mh-save:focus-visible{outline:2px solid #ff4565;outline-offset:2px}.site-shell button.mh-save[aria-busy=true]{cursor:progress}.site-shell button.mh-save[aria-busy=true] svg{visibility:hidden}.site-shell button.mh-save[aria-busy=true]::before{content:"";box-sizing:border-box;position:absolute;width:15px;height:15px;border:2px solid #ffffff55;border-top-color:#ff2758;border-radius:50%;animation:mh49spin .7s linear infinite}@keyframes mh49spin{to{transform:rotate(1turn)}}@media(prefers-reduced-motion:reduce){.site-shell button.mh-save[aria-busy=true]::before{animation:none}}';
    css.textContent+=`
.site-shell .deal .deal-art:has(> .mh-lotus){inset:0 4.1% 0 max(31.4%,365px)!important;width:auto!important;pointer-events:none;isolation:isolate}
.site-shell .deal .deal-art:has(> .mh-lotus)::after,
.site-shell .deal .deal-art:has(> .mh-lotus) > .deal-product{display:none!important}
.site-shell .deal .mh-lotus{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse 52% 41% at 52% 54%,#f6436330,transparent)}
.site-shell .deal .mh-lotus > img{position:absolute;display:block;max-width:none;height:auto!important;aspect-ratio:1;object-fit:contain;transform:translate(-50%,-50%);mix-blend-mode:normal;filter:drop-shadow(0 10px 7px #050108b3) drop-shadow(0 2px 2px #0007)}
`;
    css.textContent+=`
/* Fusion Extra Glass, scoped to the desktop homepage shopping component. */
@media screen and (hover:hover) and (pointer:fine) and (forced-colors:none){
  .site-shell :is(.category,.product-card,.hookah-card) :is(.category-photo,.product-photo,.hookah-photo){background:radial-gradient(ellipse at 48% 37%,#ffffff16,transparent 70%)!important}
  .site-shell :is(.category,.product-card,.hookah-card){position:relative;isolation:isolate}
  .site-shell :is(.category,.product-card,.hookah-card)::after{
    content:"";position:absolute;inset:0;pointer-events:none;z-index:2;
    background:linear-gradient(121deg,transparent 7%,#ffffff0c 26%,transparent 26.4%);
    opacity:.65;
  }
  .site-shell :is(.product-card,.hookah-card):hover :is(.product-name,.product-name a){color:#ff2854!important}
  .site-shell :is(.product-card,.hookah-card):hover .mini-cart{background:#ef1546!important;color:white!important}
  @media (prefers-reduced-motion:no-preference){
    .site-shell :is(.category,.product-card,.hookah-card){
      transform:none!important;
      transition:transform .23s,border-color .23s,box-shadow .23s;
    }
    .site-shell :is(.category,.product-card,.hookah-card):hover{transform:translateY(-4px)!important}
    .site-shell :is(.category,.product-card,.hookah-card)::after{transition:transform .55s}
    .site-shell :is(.category,.product-card,.hookah-card):hover::after{transform:translateX(65%)}
    .site-shell :is(.product-card,.hookah-card) :is(.product-photo,.hookah-photo) img.catalog-photo{transition:transform .3s}
    .site-shell :is(.product-card,.hookah-card):hover :is(.product-photo,.hookah-photo) img.catalog-photo{transform:scale(1.04)}
    .site-shell :is(.product-card,.hookah-card) :is(.product-name,.product-name a,.mini-cart){transition:color .2s,background-color .2s,border-color .2s}
  }
}
`;
    css.textContent+=`
/* One glass panel for the eight original Shop Top Brands links. */
@media screen and (forced-colors:none){
  .site-shell #brands{overflow:visible}
  .site-shell #brands .brand-grid{
    position:relative;isolation:isolate;display:grid;grid-template-columns:repeat(8,minmax(0,1fr))!important;
    gap:0!important;padding:0;box-sizing:border-box;overflow:visible!important;border-radius:16px;
    background:linear-gradient(140deg,#ffffff1f,transparent 23%),radial-gradient(ellipse 60% 200% at 91% -35%,#bd093b4a,transparent),linear-gradient(105deg,#231921bc,#15141dd9 45%,#27131dc9);
    border:1px solid #ff829849;box-shadow:var(--mh-ice-edge);
  }
  .site-shell #brands .brand-grid > a.brand-tile[data-brand]{
    box-sizing:border-box;display:flex;align-items:center;justify-content:center;
    min-width:0;height:62px;min-height:62px;padding:0;position:relative;
    background:none!important;box-shadow:none!important;border:1px solid transparent!important;
    border-radius:16px!important;transform:none!important;overflow:visible!important;
    -webkit-backdrop-filter:none!important;backdrop-filter:none!important;
    transition:box-shadow .24s,border-color .24s;
  }
  #brands .brand-tile+.brand-tile::before{
    content:"";position:absolute;left:-1px;top:25%;height:50%;width:1px;
    background:linear-gradient(transparent,#ffacbb60,transparent);pointer-events:none;
  }
  #brands .brand-tile > .mh-mark{
    position:absolute;inset:0;display:flex;align-items:center;justify-content:center;
    overflow:hidden;border-radius:inherit;pointer-events:none;
  }
  #brands .brand-tile > .mh-mark img{
    display:block;max-width:80%;height:auto;max-height:none;flex-shrink:0;transition:transform .24s;
  }
  #brands .brand-tile:is([data-brand="ElBomber"],[data-brand="Sebero"]) .mh-mark{mix-blend-mode:screen}
  #brands .mh-mark::after{
    content:"";position:absolute;inset:0;opacity:.65;transform:translateX(-55%);
    background:linear-gradient(121deg,transparent 7%,#ffffff0c 26%,transparent 26.4%);transition:transform .55s;
  }
  .site-shell #brands .brand-grid > a.brand-tile[data-brand]:is(:hover,:focus-visible){
    z-index:2;background:linear-gradient(150deg,#fff1f313,transparent 68%),#d114421c!important;
    box-shadow:inset 0 1px #ffffff19!important;border-color:#ff688862!important;
  }
  #brands .brand-tile:focus-visible{outline:2px solid #ff5579;outline-offset:2px}
  #brands .brand-tile:is(:hover,:focus-visible) .mh-mark::after{transform:translateX(65%)}
  #brands .brand-tile:is(:hover,:focus-visible) .mh-mark img{transform:scale(1.04)}
  #brands .brand-tile > .mh-brand-name{
    position:absolute;left:50%;top:calc(100% + 8px);transform:translate(-50%,-2px);
    padding:5px 10px;font:400 12px/1.3 Sora,sans-serif;letter-spacing:normal;white-space:nowrap;pointer-events:none;
    color:#faf9fb;opacity:0;transition:opacity .14s ease,transform .14s ease;background:#19151dfc;
    border:1px solid #ff829850;border-radius:8px;box-shadow:0 3px 12px #0007;
  }
  #brands .brand-tile:is(:hover,:focus-visible) .mh-brand-name{opacity:1;transform:translate(-50%,0);transition-delay:.17s}
  @media (prefers-reduced-motion:reduce){
    .site-shell #brands .brand-grid > a.brand-tile[data-brand],#brands .mh-mark::after,
    #brands .mh-mark img,#brands .mh-brand-name{transition:none!important}
    #brands .mh-mark::after{display:none}
    #brands .mh-mark img{transform:none!important}
  }
}
@media (forced-colors:active){#brands .brand-tile > .mh-mark{display:none!important}}
`;
    shadow.append(css);wireCards(shadow);
    shadow.addEventListener('click',openHomeCard);
    applyCrown(shadow);
    cardObserver?.disconnect();
    cardObserver=new MutationObserver(records=>{
      if(!shadow.getElementById('mh35-premium')){
        section.removeAttribute('data-mh-fade');
        schedule();return;
      }
      if(records.some(r=>Array.from(r.addedNodes).some(n=>n.nodeType===1 && (n.matches('.category,.category-grid')||n.querySelector('.category')))))applyCrown(shadow);
      if(records.some(r=>Array.from(r.addedNodes).some(n=>n.nodeType===1 && (n.matches('.product-card,.hookah-card')||n.querySelector('.product-card,.hookah-card')))))wireCards(shadow);
      if(records.some(r=>Array.from(r.addedNodes).some(n=>n.nodeType===1 && (n.matches('.deal,.deal-art,.deal-copy,.deal a.action')||n.querySelector('.deal')))))showLotus(shadow);
      if(records.some(r=>Array.from(r.addedNodes).some(n=>n.nodeType===1 && (n.matches('.brand-grid,.brand-tile')||n.querySelector('.brand-tile')))))showBrandStrip(shadow);
    });
    cardObserver.observe(shadow,{subtree:true,childList:true});
  }
  if(!preparing){showLotus(shadow);showBrandStrip(shadow)}
  section.setAttribute('data-mh-fade','soft');
}
customElements.whenDefined('magma-shopping').then(schedule);

const observer=new MutationObserver(events=>{
  if(events.some(e=>e.type==='attributes'?e.target.matches('#comp-mi6mning iframe'):[...e.addedNodes,...e.removedNodes].some(n=>n.nodeType===1 &&
    (n.matches('iframe,header,wix-dropdown-menu,magma-instagram,entangle-googlereview,.grp-entangle-swiper-main,magma-shopping,#bgLayers_comp-mw3uy104,#comp-lsvsgiwx,.mh35-shortcuts,#TPASection_mhdutxbi,#comp-mhdsu7u1')||n.querySelector('iframe,header,wix-dropdown-menu,magma-instagram,entangle-googlereview,.grp-entangle-swiper-main,magma-shopping,#bgLayers_comp-mw3uy104,#comp-lsvsgiwx,.mh35-shortcuts,#comp-mhdsu7u1')))))schedule();
});
observer.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['src']});
addEventListener('scroll',scroll,{passive:true});
addEventListener('resize',render,{passive:true});
addEventListener('scrollend',()=>sendViewport(),{passive:true});
addEventListener('pageshow',schedule);
addEventListener('popstate',schedule);
document.fonts?.ready.then(schedule);
render();[300,1000,2500,5000].forEach(ms=>setTimeout(()=>{schedule();for(const frame of widgets.values())activate(frame)},ms));

})();

;(() => {
  'use strict';
  const SHOP = 'https://www.magmahookah.com', STORE = 'https://wix.ecwid.com';
  const BASE = '/online-store/search', CHANNEL = 'mh-search-101-v1';
  const installed = Symbol.for(CHANNEL);
  if (self !== top || location.origin !== SHOP || self[installed]) return;
  const okText = text => typeof text === 'string' && text.trim().length > 0 &&
    text.length <= 256 && !/[\u0000-\u001f\u007f\ufffd]/u.test(text);
  function read(raw) {
    try {
      const u = new URL(raw, location.href);
      if (u.origin !== SHOP || u.username || u.password) return;
      const encoded = /^\/online-store\/search%3f/i.test(u.pathname);
      if (!encoded && u.pathname !== BASE && u.pathname !== BASE + '/') return;
      const query = encoded ? decodeURIComponent(u.pathname.slice(BASE.length)) : u.search;
      if (/%(?![0-9a-f]{2})/i.test(query)) return;
      const p = new URLSearchParams(query);
      if (p.getAll('keyword').length !== 1 || !okText(p.get('keyword'))) return;
      const keyword = p.get('keyword').trim();
      const sorted = p.get('sort') || 'relevance';
      if (p.getAll('sort').length > 1 || !/^(relevance|priceAsc|priceDesc|nameAsc|nameDesc|addedTimeDesc)$/.test(sorted)) return;
      const brands = p.getAll('attribute_Brand').flatMap(s=>s.split(','));
      if (brands.length > 16 || !brands.every(okText)) return;
      const facets = {};
      const rules = {
        priceFrom:/^\d{1,8}(?:\.\d{1,2})?$/, priceTo:/^\d{1,8}(?:\.\d{1,2})?$/,
        categories:/^\d{1,13}(?:,\d{1,13}){0,15}$/, offset:/^\d{1,6}$/
      };
      for (const [k, pattern] of Object.entries(rules)) {
        if (!p.has(k)) continue;
        if (p.getAll(k).length !== 1 || !pattern.test(p.get(k))) return;
        facets[k]=p.get(k);
      }
      if (+facets.priceFrom > +facets.priceTo) return;
      // Preserve unfamiliar Ecwid facets in the native route. Never discard a filter.
      if (encoded && (u.search || [...p.keys()].some(k => !['keyword','sort','attribute_Brand',...Object.keys(rules)].includes(k)))) return;
      const safe = new URLSearchParams({keyword});
      if (brands.length) safe.set('attribute_Brand',brands.join(','));
      for (const [k,v] of Object.entries(facets)) safe.set(k,v);
      if (sorted !== 'relevance') safe.set('sort', sorted);
      return {keyword, sort:sorted, brands, facets, href:BASE + '?' + safe + u.hash, encoded};
    } catch { return; }
  }
  function active(sender) {
    return [...document.querySelectorAll('iframe[src]')].find(frame => {
      try {
        const src = new URL(frame.src);
        return (!sender || frame.contentWindow === sender) && src.origin === STORE &&
          /^\/wix\/app\/(store|mobile)(?:\/|$)/.test(src.pathname) &&
          src.searchParams.get('compId') === 'TPASection_mhdutxbi' &&
          src.searchParams.get('viewMode') === 'site';
      } catch {return false;}
    });
  }
  let lastWindow, sent = '', timer, landing = read(location.href);
  // A bare route can be emitted during the initial Ecwid bootstrap.
  // Retain the initial request until its own result or a real navigation.
  const bare = raw => {
    try {
      const u = new URL(raw, location.href);
      return u.origin === SHOP && u.pathname === BASE && !u.search && !u.hash;
    } catch {return false;}
  };
  function sync(force = false) {
    const state = read(location.href) || (bare(location.href) && landing);
    if (!state) {sent = ''; return;}
    const target = active()?.contentWindow;
    if (!target || (!force && target === lastWindow && state.href === sent)) return;
    const {keyword, sort, brands, facets} = state;
    target.postMessage({channel:CHANNEL, type:'open', keyword, sort, brands, facets}, STORE);
    lastWindow = target;
    sent = state.href;
  }
  function queue(force = false) {
    clearTimeout(timer);
    timer = setTimeout(() => sync(force), 45);
  }
  addEventListener('message', e => {
    if (e.origin === STORE && e.source && e.data?.channel === CHANNEL &&
        active(e.source)) {
      if (e.data.type === 'ready') sync(true);
      if (e.data.type === 'arrived' && landing && e.data.keyword === landing.keyword) {
        if (bare(location.href) && landing) replace.call(history,history.state,'',landing.href);
        landing = null;
      }
    }
  });
  // Ecwid asks Wix to write search%3Fkeyword%3D... after openPage.
  // Normalize only those same-site search writes. Collapse only the initial
  // echo of the current query so Back cannot land on a duplicate search.
  const push = history.pushState, replace = history.replaceState;
  const wrap = fn => function(state, title, url) {
    if (this !== history || url == null) return Reflect.apply(fn,this,arguments);
    const next = read(url);
    if (landing && bare(url) && read(location.href)?.href === landing.href) {
      return replace.call(history,state,title,landing.href);
    }
    if (!next?.encoded) {
      if (!bare(url)) landing = next;
      const result = Reflect.apply(fn, this, arguments);
      if (next || sent) queue();
      return result;
    }
    const current = read(location.href);
    const method = current?.href === next.href ? replace : fn;
    const result = Reflect.apply(method, history, [state, title, next.href]);
    // The storefront initiated this update. No second search request.
    landing = null;
    sent = next.href;
    lastWindow = active()?.contentWindow;
    return result;
  };
  history.pushState = wrap(push);
  history.replaceState = wrap(replace);
  addEventListener('popstate', () => {landing=read(location.href);queue(true);});
  addEventListener('pageshow', () => queue(true));
  addEventListener('pagehide', () => clearTimeout(timer));
  self[installed] = true;
  queue();
})();
