/* MAGMA desktop | verified Wix test and Feedback views only | revision 34 */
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
sheet.textContent="@media (min-width:980px) {\nhtml:has(#SITE_HEADER[data-mh26]){scrollbar-gutter:stable}\n@supports (animation-timeline:scroll(root block)) and (animation-range:-32px 32px){\n  @keyframes mh33first{\n    0%,100%{opacity:1}\n    10%,90%{opacity:.001}\n  }\n  /* Keep delayed tiles of the previous filter position out of the\n     gutters on the frame before the parent scroll event arrives. */\n  #TPASection_mhdutxbi > .mh30-track:has(>canvas.mh33-rest)::before{\n    content:\"\";position:absolute;inset:0;background:#000;pointer-events:none;opacity:.001\n  }\n  #TPASection_mhdutxbi > .mh30-track:has(>canvas.mh33-rest)::before,\n  #TPASection_mhdutxbi > .mh30-track > canvas.mh33-rest{\n    animation:mh33first auto linear both;\n    animation-timeline:scroll(root block);\n    animation-range:calc(var(--mh-rest) - 32px) calc(var(--mh-rest) + 32px);\n  }\n}\n#TPASection_mhdutxbi:has(> .mh30-track){overflow:clip!important}\n#SITE_HEADER[data-mh26]{min-height:133px!important}\n#SITE_HEADER[data-mh26=\"compact\"]{min-height:135px!important}\n/* Match the Ecwid surface behind its transparent frame as Wix switches\n   documents. The accessible input, focus ring and hit target stay native. */\n#SITE_HEADER[data-mh26] #comp-mi6mning::before{\n  content:\"Search products and brands...\" / \"\";\n  pointer-events:none;position:absolute;z-index:-1;inset:1px 1px auto;\n  display:flex;align-items:center;height:34px;box-sizing:border-box;\n  padding:0 13px 0 40px;color:#c5c4cc;font:400 12px/17px Sora,Arial,sans-serif;\n  white-space:nowrap;overflow:hidden;border:1px solid #414146;border-radius:24px;\n  background:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20' fill='none' stroke='%23adadb7' stroke-width='1.8'%3E%3Ccircle cx='8.5' cy='8.5' r='6.5'/%3E%3Cpath d='M13 13L18 18'/%3E%3C/svg%3E\") 13px center/16px 16px no-repeat,linear-gradient(#151518,#101012);\n}\n#SITE_HEADER[data-mh26] #comp-mi6mning iframe{width:100%!important}\n#SITE_HEADER[data-mh26] #comp-mi6mning{width:var(--mh-field,288px)!important}\n#SITE_HEADER[data-mh26] #comp-midmb74b p{box-sizing:border-box!important;text-align:right!important;padding-right:19px!important}\n#SITE_HEADER[data-mh26] #comp-mhdsu7u1:has(> .mh30-original) img{opacity:0!important}\n#SITE_HEADER[data-mh26] #comp-mhdsu7u1 > a.mh30-original::after{content:\"\";position:absolute;left:0;top:50%;width:100%;height:19.6667px;transform:translateY(-50%);background:var(--mh-original) center/100% auto no-repeat}\n#SITE_HEADER[data-mh26] #comp-mhdsu7u1 > a.mh30-original:hover::after{filter:brightness(1.3)}\n#SITE_HEADER[data-mh26] .mh29-tools a svg,#SITE_HEADER[data-mh26] .mh29-tools a svg *{stroke:#efeff2!important;fill:none!important}\n#SITE_HEADER[data-mh26] .mh29-tools a:is(:hover,:focus-visible) :is(svg,svg *){stroke:#ff2652!important}\n#SITE_HEADER[data-mh26] .mh29-tools a:is(:hover,:focus-visible){transform:translateY(-2px)}\n#SITE_HEADER[data-mh26] .mh29-tools a span{color:#efeff2!important}\n#SITE_HEADER[data-mh26] .mh29-tools a:is(:hover,:focus-visible) span{color:#ff2652!important}\n\n#SITE_HEADER[data-mh26] {--mh-accent:#ff1044;--mh-bar:36px;--mh-shift:4px;--mh-info-y:2px;--mh-logo-y:5px;--mh-line-y:4px;--mh-cut:11.5px;--mh-gradient:linear-gradient(90deg,transparent,#29292f 20%,#732338 44%,#ff1044 50%,#732338 56%,#29292f 80%,transparent);transition:box-shadow .2s ease}\n/* Keep native DOM order and native links. These transforms take priority only\n   in the approved review frame and only after the first width is available. */\n#SITE_HEADER[data-mh26] #comp-kmwas38r{transform:translateY(-144px)!important}\n#SITE_HEADER[data-mh26] #comp-mx6kjbsd{transform:translateY(144px)!important}\n#SITE_HEADER[data-mh26] #comp-kmwas3aw{transform:translate(var(--mh-logo),144px) scale(1.4745762712)!important}\n#SITE_HEADER[data-mh26] #comp-mx272mmc{transform:translateX(var(--mh-age))!important}\n#SITE_HEADER[data-mh26] #comp-mx274t66{transform:translateX(var(--mh-phone))!important}\n#SITE_HEADER[data-mh26] #comp-mxoucevd{transform:translate(var(--mh-tools),-15px)!important}\n#SITE_HEADER[data-mh26] #comp-kn7dbgzt{transform:translateX(var(--mh-nav-x,-204.5px))!important}\n#SITE_HEADER[data-mh26] #comp-mx6kjsac{transform:translate(var(--mh-rail),144px) scale(.5)!important}\n#SITE_HEADER[data-mh26] #comp-mi6mning{transform:translate(var(--mh-search),3px) scale(2)!important}\n#SITE_HEADER[data-mh26] #comp-kn7dbgztitemsContainer > li p{font-size:15px!important}\n#SITE_HEADER[data-mh26][data-glass] {-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);box-shadow:0 9px 22px #0008}\n#SITE_HEADER[data-mh26] > div:first-child:has(> #bgLayers_SITE_HEADER){background-color:#000!important;isolation:isolate!important;z-index:0!important}\n#SITE_HEADER[data-mh26][data-glass] > div:first-child:has(> #bgLayers_SITE_HEADER){background-color:rgba(0,0,0,.64)!important}\n#SITE_HEADER[data-mh26] > div:first-child:has(> #bgLayers_SITE_HEADER)::after{\n  content:\"\";position:absolute;inset:0 0 auto;height:var(--mh-bar);pointer-events:none;z-index:1;\n  background:radial-gradient(ellipse 34% 115% at 50% 115%,#28050e,transparent)}\n#SITE_HEADER[data-mh26][data-glass] > div:first-child:has(> #bgLayers_SITE_HEADER)::after{opacity:.62}\n#SITE_HEADER[data-mh26] #comp-mx38rf12{border-color:transparent!important;translate:0 var(--mh-line-y);pointer-events:none;\n  background:var(--mh-gradient) center top/min(100%,1440px) 1px no-repeat!important}\n#SITE_HEADER[data-mh26] :is(#comp-mx272mmc,#comp-mx274t66){translate:0 var(--mh-info-y)}\n#SITE_HEADER[data-mh26] #comp-kmwas3aw{translate:0 var(--mh-logo-y)}\n#SITE_HEADER[data-mh26] :is(#comp-mx6kjbsd,#comp-mx6kjsac){translate:0 var(--mh-shift)}\n#SITE_HEADER[data-mh26] :is(#comp-mx271qpk,#comp-midmb74b) :is(span,a){color:#bcbcc4!important}\n#SITE_HEADER[data-mh26] #comp-midmb74b a:hover{color:#fff!important}\n/* In the verified desktop review only, replace the iframe's buttons with\n   native links. Keep the original widget available for the unstyled view. */\n#SITE_HEADER[data-mh26] #comp-mxoucevd:has(.mh29-tools) iframe{visibility:hidden!important;pointer-events:none!important}\n#SITE_HEADER[data-mh26] .mh29-tools{position:absolute;top:-1px;right:-10px;display:flex;align-items:center;gap:3px;z-index:10;font-family:var(--mh-type,Arial),sans-serif;pointer-events:none}\n#SITE_HEADER[data-mh26] .mh29-tools::after{content:\"\";height:16px;border-left:1px solid #414146;margin:0 4px}\n#SITE_HEADER[data-mh26] .mh29-tools a{position:relative;display:flex;flex:none;align-items:center;justify-content:center;flex-direction:column;gap:5px;box-sizing:border-box;width:32px;height:32px;pointer-events:auto;cursor:pointer;text-decoration:none;color:#efeff2;border-radius:5px;transition:color .16s,transform .16s}\n#SITE_HEADER[data-mh26] .mh29-tools svg{display:block;flex:none;width:17px;height:17px}\n#SITE_HEADER[data-mh26] .mh29-tools span{display:none;font-family:inherit;font-weight:500;font-size:10px;line-height:13px;white-space:nowrap;text-align:center}\n#SITE_HEADER[data-mh26] .mh29-tools b{position:absolute;min-width:15px;height:15px;border-radius:15px;padding:0 3px;box-sizing:border-box;text-align:center;top:0;right:-2px;color:white;background:#ff1044;box-shadow:0 0 0 2px #000;font:600 9px/15px var(--mh-type,Arial),sans-serif}\n#SITE_HEADER[data-mh26] .mh29-tools b[hidden]{display:none!important}\n#SITE_HEADER[data-mh26] .mh29-tools a:is(:hover,:focus-visible){color:#ff2652}\n#SITE_HEADER[data-mh26] .mh29-tools a:focus-visible{outline:1px solid currentColor;outline-offset:-2px}\n#SITE_HEADER[data-mh26] #comp-kn7dbgzt:is(:hover,:focus-within) #comp-kn7dbgztitemsContainer > li:has(> [aria-expanded=true])::after{transform:scaleX(1)}\n#SITE_HEADER[data-mh26] #comp-mxoucevd{translate:0 2px;transition:filter .14s ease}\n#SITE_HEADER[data-mh26] #comp-mxoucevd:hover{filter:brightness(1.1)}\n#SITE_HEADER[data-mh26] #comp-mhdsu7u1 img{transition:filter .16s ease}\n#SITE_HEADER[data-mh26] #comp-mhdsu7u1:hover img{filter:brightness(1.12)}\n#SITE_HEADER[data-mh26] #comp-kn7dbgztitemsContainer{display:flex!important;align-items:center;justify-content:space-between;width:var(--mh-span,646px)!important;left:50%!important;translate:-50% 0}\n#SITE_HEADER[data-mh26] #comp-kn7dbgztitemsContainer > li{flex:none;position:relative;overflow:visible}\n#SITE_HEADER[data-mh26] #comp-kn7dbgztitemsContainer > li:has(> [aria-haspopup=true]){--mh-label-offset:-6px}\n#SITE_HEADER[data-mh26] #comp-kn7dbgztitemsContainer > li > [aria-haspopup=true] p,\n#SITE_HEADER[data-mh26] #comp-kn7dbgztitemsContainer > li:has(> [aria-haspopup=true])::after{translate:var(--mh-label-offset,-6px) 0}\n#SITE_HEADER[data-mh26] #comp-mhdsu7u1 > .mh28-home{position:absolute;inset:0;display:block;z-index:2;cursor:pointer;border-radius:4px;pointer-events:auto}\n#SITE_HEADER[data-mh26] #comp-mhdsu7u1 > .mh28-home:focus-visible{outline:2px solid #ff456a!important;outline-offset:-4px}\n\n/* The Wix test revisions use the shopping grid's minimum for all four\n   unrelated hosts. Keep the individual published minimums and allow growth. */\n#SITE_HEADER[data-mh26] ~ #PAGES_CONTAINER #comp-mw3wtea6 > magma-shopping{--custom-element-height:1668px}\n#SITE_HEADER[data-mh26] ~ #PAGES_CONTAINER #comp-mx3d3m92 > magma-instagram{--custom-element-height:376px}\n#SITE_HEADER[data-mh26] ~ #PAGES_CONTAINER #comp-mjinbomd > entangle-googlereview{--custom-element-height:360px}\n#SITE_HEADER[data-mh26] ~ #SITE_FOOTER #comp-mx3cssc3 > magma-footer{--custom-element-height:447px}\n#SITE_HEADER[data-mh26] #comp-kn7dbgztitemsContainer > li > [aria-haspopup=true]::before{position:absolute;pointer-events:none;content:\"\";width:5px;height:5px;top:8px;right:7px;transform:rotate(45deg);border:solid #bdbdc2;border-width:0 1px 1px 0;transition:transform .16s ease,border-color .16s}\n#SITE_HEADER[data-mh26] #comp-kn7dbgzt:is(:hover,:focus-within) #comp-kn7dbgztitemsContainer > li > [aria-expanded=true]::before{transform:translateY(3px) rotate(225deg);border-color:var(--mh-accent)}\n#SITE_HEADER[data-mh26] #comp-kn7dbgztitemsContainer > li::after{position:absolute!important;content:\"\";left:var(--mh-cut)!important;width:calc(100% - 2 * var(--mh-cut))!important;bottom:-10px!important;height:2px!important;background:var(--mh-accent)!important;pointer-events:none;border-radius:3px!important;transform:scaleX(0);transition:transform .16s ease;transform-origin:center}\n#SITE_HEADER[data-mh26] #comp-kn7dbgztitemsContainer > li:is([data-magma-active=true],[data-state~=selected],:hover,:focus-within)::after{transform:scaleX(1)}\n#SITE_HEADER[data-mh26] #comp-kn7dbgztitemsContainer > li:is([data-magma-active=true],[data-state~=selected],:hover,:focus-within) p{color:var(--mh-accent)!important}\n#SITE_HEADER[data-mh26] #comp-kn7dbgztdropWrapper[data-dropdown-shown=true]{top:24px!important;left:var(--mh-center,50%)!important;right:auto!important;transform:translateX(-50%);padding-top:4px!important;width:max-content!important;height:auto!important;box-sizing:border-box}\n#SITE_HEADER[data-mh26] #comp-kn7dbgztdropWrapper[data-dropdown-shown=true] > #comp-kn7dbgztmoreContainer{\n  box-sizing:border-box!important;background-color:rgba(14,14,17,.95)!important;min-width:178px;\n  border-radius:11px!important;outline:1px solid #55303b;outline-offset:-1px;padding:6px!important;\n  box-shadow:0 14px 24px #0007;max-height:calc(100vh - 147px);overflow-y:auto;overscroll-behavior:contain;scrollbar-color:#864456 #171418}\n#SITE_HEADER[data-mh26] #comp-kn7dbgztdropWrapper[data-dropdown-shown=true] > #comp-kn7dbgztmoreContainer[data-hover=\"2\"]:has(>li:nth-child(13)){\n  display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr));grid-auto-flow:column;grid-template-rows:repeat(var(--mh-rows,12),32px);\n  width:398px!important;background-image:linear-gradient(#ff174d45,#ffffff20)!important;background-size:1px calc(100% - 28px)!important;\n  background-position:center!important;background-repeat:no-repeat!important}\n#SITE_HEADER[data-mh26] #comp-kn7dbgztmoreContainer > li{box-sizing:border-box!important;line-height:32px!important;text-align:center!important;border-radius:6px;transition:background .14s ease}\n#SITE_HEADER[data-mh26] #comp-kn7dbgztmoreContainer[data-hover=\"2\"] > li{width:100%!important;min-width:0!important}\n#SITE_HEADER[data-mh26] #comp-kn7dbgztmoreContainer li p{line-height:32px!important}\n#SITE_HEADER[data-mh26] #comp-kn7dbgztmoreContainer li:is(:hover,:focus-within){background:#ff104418!important}\n#SITE_HEADER[data-mh26] #comp-kn7dbgztmoreContainer li:is(:hover,:focus-within) p{color:#ff476c!important}\n#SITE_HEADER[data-mh26] :is(#comp-kn7dbgzt,#comp-midmb74b,#comp-mhdsu7u1) :focus-visible{outline:2px solid #ff456a!important;outline-offset:1px;border-radius:4px}\n\n/* Confine column overflow at the sticky root. The strip itself is translated\n   above the viewport, so it must stay open for pointer hit testing. */\n#SITE_HEADER[data-mh26]{overflow-x:clip!important;overflow-y:visible!important}\n@supports (width:1cqw){\n  #SITE_HEADER[data-mh26]{container:mh26 / inline-size}\n  #SITE_HEADER[data-mh26] > div{\n    --mh-left:max(calc(50cqw - 680px),31px);\n    --mh-logo:calc(var(--mh-left) + 119.3305085px - 12.5cqw);\n    --mh-span:646px;\n    --mh-age:calc(var(--mh-left) + 604px - 50cqw);\n    --mh-phone:calc(50cqw - var(--mh-left) - 561px);\n    --mh-tools:calc(50cqw - var(--mh-left) - 360px);\n    --mh-rail:calc(6.25cqw - 1px);\n    --mh-field:288px;\n    --mh-search:calc(25cqw - 68px - 1.5 * var(--mh-field) - var(--mh-left) * 2);\n    --mh-nav-x:-204.5px;\n  }\n  @container mh26 (width < 1321px){\n    #SITE_HEADER[data-mh26] > div{\n      --mh-left:clamp(24px,calc(50cqw - 466px),31px);\n      --mh-logo:calc(37.5cqw - 19.1694915px);\n      --mh-field:clamp(285px,29cqw,352px);\n      --mh-span:max(630px,calc(100cqw - var(--mh-field) - 16px - var(--mh-left) * 2));\n      --mh-nav-x:calc(-211px - .5 * var(--mh-field));\n    }\n#SITE_HEADER[data-mh26] > div {--mh-bar:73px;--mh-shift:24px;--mh-info-y:20.5px;--mh-logo-y:21px;--mh-line-y:41px;--mh-cut:15.5px}\n#SITE_HEADER[data-mh26] #comp-kmwas3aw{transform:translate(var(--mh-logo),80px) scale(1.4745762712)!important}\n#SITE_HEADER[data-mh26] #comp-kn7dbgzt{transform:translateX(var(--mh-nav-x,-355px))!important}\n#SITE_HEADER[data-mh26]:not([data-glass]) #bgLayers_SITE_HEADER > div:first-child{\n  background-image:linear-gradient(to bottom,transparent var(--mh-bar),#09090b var(--mh-bar),#030304 100%)!important}\n#SITE_HEADER[data-mh26] #comp-mxoucevd{translate:-16px 13.5px}\n#SITE_HEADER[data-mh26] .mh29-tools{right:-37px;gap:0}\n#SITE_HEADER[data-mh26] .mh29-tools::after{height:27px;margin:0 7px}\n#SITE_HEADER[data-mh26] .mh29-tools a{width:55px;height:46px}\n#SITE_HEADER[data-mh26] .mh29-tools svg{width:19px;height:19px}\n#SITE_HEADER[data-mh26] .mh29-tools span{display:block}\n#SITE_HEADER[data-mh26] .mh29-tools a:is(:hover,:focus-visible){transform:translateY(-2px)}\n#SITE_HEADER[data-mh26] .mh29-tools b{right:3px}\n#SITE_HEADER[data-mh26] :is(#comp-mx271qpk,#comp-midmb74b) :is(span,p,a){font-size:11px!important;letter-spacing:.15px!important;color:#c4c3c9!important}\n#SITE_HEADER[data-mh26] #comp-mx27042d{translate:7px 0}\n#SITE_HEADER[data-mh26] #comp-mx271qpk{translate:0 1px}\n#SITE_HEADER[data-mh26] #comp-midmb74b{translate:0 1px}\n#SITE_HEADER[data-mh26] #comp-kn7dbgztitemsContainer>li[data-index=\"0\"]::after{bottom:-10px!important}\n\n  }\n}\n@supports not (width:1cqw){\n#SITE_HEADER[data-mh26=\"compact\"] {--mh-bar:73px;--mh-shift:24px;--mh-info-y:20.5px;--mh-logo-y:21px;--mh-line-y:41px;--mh-cut:15.5px}\n#SITE_HEADER[data-mh26=\"compact\"] #comp-kmwas3aw{transform:translate(var(--mh-logo),80px) scale(1.4745762712)!important}\n#SITE_HEADER[data-mh26=\"compact\"] #comp-kn7dbgzt{transform:translateX(var(--mh-nav-x,-355px))!important}\n#SITE_HEADER[data-mh26=\"compact\"]:not([data-glass]) #bgLayers_SITE_HEADER > div:first-child{\n  background-image:linear-gradient(to bottom,transparent var(--mh-bar),#09090b var(--mh-bar),#030304 100%)!important}\n#SITE_HEADER[data-mh26=\"compact\"] #comp-mxoucevd{translate:-16px 13.5px}\n#SITE_HEADER[data-mh26=\"compact\"] .mh29-tools{right:-37px;gap:0}\n#SITE_HEADER[data-mh26=\"compact\"] .mh29-tools::after{height:27px;margin:0 7px}\n#SITE_HEADER[data-mh26=\"compact\"] .mh29-tools a{width:55px;height:46px}\n#SITE_HEADER[data-mh26=\"compact\"] .mh29-tools svg{width:19px;height:19px}\n#SITE_HEADER[data-mh26=\"compact\"] .mh29-tools span{display:block}\n#SITE_HEADER[data-mh26=\"compact\"] .mh29-tools a:is(:hover,:focus-visible){transform:translateY(-2px)}\n#SITE_HEADER[data-mh26=\"compact\"] .mh29-tools b{right:3px}\n#SITE_HEADER[data-mh26=\"compact\"] :is(#comp-mx271qpk,#comp-midmb74b) :is(span,p,a){font-size:11px!important;letter-spacing:.15px!important;color:#c4c3c9!important}\n#SITE_HEADER[data-mh26=\"compact\"] #comp-mx27042d{translate:7px 0}\n#SITE_HEADER[data-mh26=\"compact\"] #comp-mx271qpk{translate:0 1px}\n#SITE_HEADER[data-mh26=\"compact\"] #comp-midmb74b{translate:0 1px}\n#SITE_HEADER[data-mh26=\"compact\"] #comp-kn7dbgztitemsContainer>li[data-index=\"0\"]::after{bottom:-10px!important}\n\n}\n@media (prefers-reduced-motion:no-preference){#SITE_HEADER[data-mh26] #comp-kn7dbgztdropWrapper[data-dropdown-shown=true] > ul{animation:mh26in .14s ease-out}@keyframes mh26in{from{opacity:0;translate:0 -3px}to{opacity:1;translate:0 0}}}\n@media (prefers-reduced-motion:reduce){#SITE_HEADER[data-mh26],#SITE_HEADER[data-mh26] *,#SITE_HEADER[data-mh26] *::after,#SITE_HEADER[data-mh26] *::before{transition:none!important;animation:none!important}}\n}\n";
document.head.append(sheet);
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
    if(!isReview()||![base,left,pin,travel,width,height].every(Number.isFinite)||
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
const mode=feedback?'feedback':'test';
const storePaths=new Map([['Account','account'],['Favorites','account/favorites'],['Cart','cart']]);
const shortcutOrigin='https://www-magmahookah-com.filesusr.com';
// During Wix navigation, the search widget can temporarily be unmounted.
// Retain only a previously verified desktop header, never a new or mismatched view.
function replacingSearch(){
  if(!root?.isConnected||root!==by('SITE_HEADER')||!root.hasAttribute('data-mh26')||
    !matchMedia('(min-width:980px)').matches||!group?.isConnected||
    !list?.isConnected||!root.contains(group)||!root.contains(list))return false;
  const input=by('comp-mi6mning')?.querySelector('iframe');
  if(input?.src&&input.src!=='about:blank')return false;
  try{
    if(new URL(group.querySelector('iframe').src).origin!==shortcutOrigin)return false;
    if(!feedback)return requestedTest();
    return parent.location.origin===location.origin&&parent.location.pathname.startsWith('/__partners-feedback/client/')&&
      frameElement?.title==='Proxied site preview'&&new URL(frameElement.src).searchParams.get('rc')==='FEEDBACK';
  }catch(_){return false}
}
// Give each verified desktop shortcut a real, keyboard-accessible href.
// Reuse the store's router when mounted. Wix handles the first entry.
function fallback(req){
  if(req!==lastRequest)return;
  lastRequest=null;clearTimeout(expired);
  if(!isReview()||!storePaths.has(req.name)||location.href!==req.from)return;
  const anchor=document.createElement('a');
  anchor.href='/online-store/'+storePaths.get(req.name)+'?rc='+(feedback?'FEEDBACK':'test-site');
  anchor.hidden=true;
  document.body.appendChild(anchor);anchor.click();anchor.remove();
}
addEventListener('message',event=>{
  const d=event.data;
  if(!d||!['mh29:bound','mh29:handled'].includes(d.type)||event.origin!==ecwid||d.mode!==mode)return;
  const frame=widgets.get('favorites');
  if(!frame?.isConnected||event.source!==frame.contentWindow)return;
  if(d.type==='mh29:bound'&&isReview()){boundStore=frame;frame.dataset.mh29='bound'}
  if(d.type==='mh29:handled'&&lastRequest&&lastRequest.seq===d.seq){
    if(d.accepted===true){clearTimeout(expired);frame.dataset.mh29='routed';lastRequest=null}
    else fallback(lastRequest);
  }
});
function openStore(event,name){
  if(event.button!==0||event.metaKey||event.ctrlKey||event.altKey||event.shiftKey||
    event.defaultPrevented||!storePaths.has(name)||!isReview())return;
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
    a.href='/online-store/'+path+'?rc='+(feedback?'FEEDBACK':'test-site');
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
function linkLogo(word) {
  if (homeLink?.parentElement===word) return;
  homeLink?.remove();
  if (word.closest('a[href]') || word.querySelector('a[href]')) return;
  homeLink=document.createElement('a');
  homeLink.className='mh28-home';
  homeLink.href=feedback?'/?rc=FEEDBACK':'/?rc=test-site';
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
  const enabled=root.isConnected&&root.hasAttribute('data-mh26')&&(feedback||requestedTest());
  if (!scrolling || frame!==lastFrame || viewportOrigin==null) {
    viewportOrigin=enabled?frame.getBoundingClientRect().top+scrollY:null;
    headerEdge=enabled?Math.max(0,root.getBoundingClientRect().bottom):0;
    windowHeight=document.documentElement.clientHeight;
  }
  const top=enabled?viewportOrigin-scrollY:0;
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
  if(!frame||!isReview())return;
  frame.contentWindow?.postMessage({type:feedback?'mh26:feedback':'mh27:test',header:30},ecwid);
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
  if(event.origin!==ecwid||!event.data||!['mh26:ready','mh26:count'].includes(event.data.type)||!isReview())return;
  for(const [kind,frame] of widgets){
    if(!frame?.isConnected||frame.contentWindow!==event.source)continue;
    const {type,value:v}=event.data;
    if(type==='mh26:ready'){activate(frame);return}
    if(kind!==event.data.kind||kind==='search')return;
    if(kind==='favorites'&&boundStore!==frame) sendViewport(true);
    counts[kind]=Number.isSafeInteger(v)&&v>=0?v:null;refreshBadges();return;
  }
});
function attach(h,g,menu,drop,logo){
  sizing?.disconnect();boxWidth=0;compact=undefined;
  watch?.disconnect();root?.removeAttribute('data-mh26');overlay?.remove();
  root=h;group=g;list=menu;panel=drop;lastMenu=null;
  overlay=shortcuts();
  g.append(overlay);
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
function sizeDesktop(h,w) {
  if(!w||w===boxWidth)return;
  boxWidth=w;
  compact=w<1321;
  if(!CSS.supports('width','1cqw')){
    const left=compact?Math.max(24,Math.min(31,w/2-466)):Math.max(31,(w-1360)/2);
    const field=compact?Math.max(285,Math.min(352,w*.29)):288;
    const span=compact?Math.max(630,w-field-2*left-16):646;
    const px=n=>Number(n.toFixed(4))+'px';
    const x={
      span,field,'nav-x':compact?-211-field/2:-204.5,
      logo:(compact?w/2:left+8+261/2)-w/8-13*261/177,
      age:left+604-w/2,
      phone:w/2-left-561,
      tools:w/2-left-360,
      rail:w/16-1,
      search:w/4-68-1.5*field-2*left
    };
    for(const [k,n] of Object.entries(x))value(h,'--mh-'+k,px(n));
  }
  h.dataset.mh26=compact?'compact':'wide';
}
function render(){
  pending=0;
  if(!isReview()){
    if(replacingSearch())return;
    dropSurface();
    boxWidth=0;boundStore=null;root?.removeAttribute('data-mh26');overlay?.remove();homeLink?.remove();sendViewport();return
  }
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
addEventListener('scrollend',()=>sendViewport(),{passive:true});
addEventListener('pageshow',schedule);
addEventListener('popstate',schedule);
document.fonts?.ready.then(schedule);
render();[300,1000,2500,5000].forEach(ms=>setTimeout(()=>{schedule();for(const frame of widgets.values())activate(frame)},ms));
})();
