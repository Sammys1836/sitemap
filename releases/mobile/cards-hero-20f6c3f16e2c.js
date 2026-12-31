// Mobile Wix homepage only. Keep the original hero artwork anchored at the bottom.
(() => {
  const d = document;
  if (window !== top || !d.body?.classList.contains('device-mobile-optimized') || d.getElementById('mh-card-fit')) return;
  const style = d.createElement('style');
  style.id = 'mh-card-fit';
  style.textContent = `
    @media (orientation:portrait) {
      html:not([data-mh-landscape]) body.device-mobile-optimized #masterPage #comp-mw3uy104[data-mh-hero]:has(#mh-fusion185,#mh-still) {
        height:min(clamp(332px,100svh - 182px,384px),max(354px,100svh - 235px))!important;
      }
    }`;
  d.head.append(style);
  let watched;
  const changes = new MutationObserver(() => { if (!watched.getElementById("mh-card-labels")) queue(); });
  function fit() {
    const root = d.querySelector('magma-shopping')?.shadowRoot;
    if (root && root !== watched) { changes.disconnect(); watched=root; changes.observe(root,{childList:true}); }
    if (!root || root.getElementById('mh-card-labels')) return;
    const css = d.createElement('style');
    css.id = 'mh-card-labels';
    css.textContent = `
      :host .site-shell.site-shell.site-shell :is(#arrivals,#hookahs) :is(.product-card,.hookah-card) :is(.product-info,.hookah-info) :is(.product-name,.product-name a) {
        font-size:12px!important;line-height:15px!important;letter-spacing:-.18px!important;
        white-space:normal!important;overflow-wrap:anywhere!important;text-wrap:balance!important;
      }
      :host .site-shell.site-shell.site-shell :is(#arrivals,#hookahs) :is(.product-card,.hookah-card) :is(.product-info,.hookah-info) .product-brand {
        font-size:9.5px!important;line-height:14px!important;letter-spacing:-.2px!important;
      }
      :host .site-shell.site-shell.site-shell :is(#arrivals,#hookahs) :is(.product-card,.hookah-card) :is(.product-photo,.hookah-photo):is(.product-photo,.hookah-photo) {
        padding:4px!important;box-sizing:border-box!important;
      }
      :host .site-shell.site-shell.site-shell :is(#arrivals,#hookahs) :is(.product-photo,.hookah-photo) img.catalog-photo {
        width:100%!important;height:100%!important;object-fit:contain!important;transform:none!important;
      }`;
    root.append(css);
  }
  let scheduled = false;
  function queue() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => { scheduled = false; fit(); });
  }
  new MutationObserver(records => {
    if (records.some(r => [...r.addedNodes].some(n => n.nodeType===1 && (n.matches('magma-shopping,#mh-phone-home') || n.querySelector('magma-shopping'))))) queue();
  }).observe(d.body,{childList:true,subtree:true});
  customElements.whenDefined('magma-shopping').then(queue);
  queue();
  addEventListener('pageshow',queue);
  addEventListener('resize',queue,{passive:true});
  [600,2200,5500].forEach(delay => setTimeout(queue,delay));
})();
