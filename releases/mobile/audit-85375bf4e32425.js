/* Phone layout only. Wix keeps control of the age prompt, buttons and navigation. */
(() => {
  'use strict';
  if (self !== top || location.origin !== 'https://www.magmahookah.com') return;
  const start = () => {
    const body = document.body;
    if (!body?.classList.contains('device-mobile-optimized') || document.getElementById('mh-phone-audit')) return;
    function style(root,css) {
      if (!root || root.querySelector('#mh-phone-audit')) return;
      const node = document.createElement('style');
      node.id = 'mh-phone-audit';
      node.textContent = css;
      root.append(node);
    }
    style(document.head,`
/* Keep the installed verification dialog and both of its original actions. */
body.device-mobile-optimized #ea-age-verification {
  box-sizing:border-box; overflow-y:auto; overscroll-behavior:contain;
  padding: max(8px,env(safe-area-inset-top)) max(10px,env(safe-area-inset-right)) max(8px,env(safe-area-inset-bottom)) max(10px,env(safe-area-inset-left));
}
body.device-mobile-optimized #ea-age-verification .ea-age-verification-main {
  box-sizing:border-box; width:min(100%,460px); max-width:100%; top:0;
  margin: min(5vh,26px) auto; padding:18px 14px;
}
body.device-mobile-optimized #ea-age-verification .ea-age-image img {width:auto;max-width:100%;height:clamp(52px,15vh,105px);object-fit:contain}
body.device-mobile-optimized #ea-age-verification .ea-age-image {margin:0 auto 8px;height:auto;line-height:0}
body.device-mobile-optimized #ea-age-verification .ea-age-title {font:600 21px/1.25 Sora,Arial,sans-serif;margin:0 0 8px}
body.device-mobile-optimized #ea-age-verification .ea-age-main-text {font:400 14px/1.42 Sora,Arial,sans-serif;margin:0 auto 14px}
body.device-mobile-optimized #ea-age-verification .ea-age-buttons {display:flex;flex-wrap:wrap;gap:9px;justify-content:center}
body.device-mobile-optimized #ea-age-verification .ea-age-buttons button {flex:1 1 143px;min-height:44px;height:auto;width:auto;margin:0;font:600 14px/1.25 Sora,Arial,sans-serif;padding:8px 3px}
@media (max-height:460px) {
  body.device-mobile-optimized #ea-age-verification .ea-age-verification-main {padding:10px 16px;margin:0 auto}
  body.device-mobile-optimized #ea-age-verification .ea-age-image img {height:42px}
  body.device-mobile-optimized #ea-age-verification .ea-age-main-text {margin-bottom:10px}
}
      html body.device-mobile-optimized #masterPage #BACK_TO_TOP_BUTTON.BACK_TO_TOP_BUTTON {
        position:fixed!important;inset:9px auto auto 46px!important;
        width:40px!important;height:40px!important;z-index:52!important;
        margin:0!important;transform:none!important;
      }
      body.device-mobile-optimized #masterPage #BACK_TO_TOP_BUTTON > div,
      body.device-mobile-optimized #masterPage #BACK_TO_TOP_BUTTON svg {width:100%!important;height:100%!important}
      html:not([data-mh-landscape]) body.device-mobile-optimized[data-mh-away] #SITE_HEADER [data-mh-word] {
        scale:.8!important;transform-origin:right center!important;translate:0 -15.5px!important;
      }
      html[data-mh-landscape] body.device-mobile-optimized #masterPage #BACK_TO_TOP_BUTTON.BACK_TO_TOP_BUTTON {
        inset:4px auto auto calc(59px + env(safe-area-inset-left,0px))!important;
      }
    `);
    const info = 'magma-about,magma-catering,magma-shipping,magma-support';
    function fit(el) {
      const wide = innerWidth >= 480 && innerWidth > innerHeight;
      if (wide) {
        el.style.setProperty('width','min(94vw,760px)','important');
        el.style.setProperty('max-width','none','important');
        const r = el.getBoundingClientRect();
        const delta=(innerWidth-r.width)/2-r.left;
        if (Math.abs(delta)>.6) el.style.translate=((parseFloat(el.style.translate)||0)+delta)+'px 0';
        el.dataset.mhFluid='';
      } else if (el.hasAttribute('data-mh-fluid')) {
        ['width','max-width','translate'].forEach(k=>el.style.removeProperty(k));
        delete el.dataset.mhFluid;
      }
    }
    function refresh() {
      pending=false;
      const field=document.querySelector('#mh-find68 input[name=keyword]');
      if (field && field.placeholder.startsWith('Search products and brands')) field.placeholder='Search products';
      for (const el of document.querySelectorAll(info)) {
        fit(el);
        if(el.matches('magma-about')) style(el.shadowRoot,`
          .shell {grid-template-columns:minmax(0,1fr)!important}
          .shell > *, .gallery, .story > *, .hero > * {min-width:0!important;max-width:100%!important}
          @container (max-width:620px) {
            .hero,.story {grid-template-columns:minmax(0,1fr)!important}
            .gallery {columns:1!important}
            .hero-copy {padding:18px!important}
          }`);
      }
      style(document.querySelector('magma-shopping')?.shadowRoot,`
        :host .site-shell #categories[data-mh-rail] .category-label:has(a+a) {padding:0!important;width:100%!important;min-height:44px!important}
        :host .site-shell #categories[data-mh-rail] .category-label:has(a+a) > svg {display:none!important}
        :host .site-shell #categories[data-mh-rail] .category-label > span:has(a+a) {display:flex!important;align-items:center;width:100%;font-size:0!important}
        :host .site-shell #categories[data-mh-rail] .category-label > span:has(a+a) a {
          flex:1;display:grid!important;place-items:center;min-height:44px!important;min-width:0;font-size:10.5px!important;
        }
        :host .site-shell #categories[data-mh-rail] .category-label a+a {border-left:1px solid #ffffff38}
        :host .site-shell #categories[data-mh-rail] .category-label a::before {content:none!important}
      `);
      const reels=document.getElementById('mh-reels')?.shadowRoot;
      if (reels) {
        for (const a of reels.querySelectorAll('article a')) {
          const src=a.querySelector('video')?.dataset.src;
          if (!src || !/^https:\/\/sitemap\.magmahookah\.com\/instagram\/reels-v1\/(?:Video)?\d+\.mp4(\?|$)/.test(src) || a.href===src) continue;
          a.href=src;
          a.setAttribute('aria-label',(a.getAttribute('aria-label')||'Magma').split(' — ')[0]+' — play video in a new tab');
        }
      }
    }
    let pending=false;
    function schedule() { if (!pending) {pending=true;requestAnimationFrame(refresh)} }
    function scrollState(){body.toggleAttribute('data-mh-away',scrollY>120)}
    scrollState();
    addEventListener('scroll',scrollState,{passive:true});
    addEventListener('resize',schedule);
    new MutationObserver(schedule).observe(body,{subtree:true,childList:true});
    refresh();
    [300,1200,3000,6000,12000,24000].forEach(ms=>setTimeout(schedule,ms));
  };
  if (document.readyState==='loading') addEventListener('DOMContentLoaded',start,{once:true});
  start();
})();
