/* MAGMA desktop catalog startup, v3. Only the full store needs the
 * product, account and checkout modules. The two Wix header widget routes
 * still run their own native widgets and all the dedicated bridges below.
 */
;(function magmaStoreStartup(){
  if (parent !== window && parent === top && location.origin === 'https://wix.ecwid.com' &&
      /^\/wix\/app\/(?:search|cart_v2)\/?$/.test(location.pathname)) {
    const params = new URLSearchParams(location.search);
    if (params.get('deviceType') === 'desktop' && params.get('viewMode') === 'site') {
      if (/\/search\/?$/.test(location.pathname)) {
        const addBase = () => {
          if (!document.head || document.getElementById('magma-widget-search-base')) return;
          const style = document.createElement('style');
          style.id = 'magma-widget-search-base';
          style.textContent = "/* MAGMA Header Search V1.0 — approved desktop header search colors.\n * The search widget has its own narrow iframe, so use input capabilities\n * rather than iframe viewport width. Ordinary touch/mobile layouts excluded.\n * Keep all existing widget sizing, typography and storefront filters intact.\n */\n@media (hover: hover) and (pointer: fine) {\n  html#ecwid_html body#search_panel .ecwid-search-widget {\n    border-color: #FF1044 !important;\n    background-color: #0E0E11 !important;\n    transition: background-color 0.2s ease !important;\n  }\n\n  html#ecwid_html body#search_panel .ecwid-search-widget:focus-within {\n    border-color: #FF1044 !important;\n    background-color: #291218 !important;\n    box-shadow: none !important;\n  }\n\n  html#ecwid_html body#search_panel .ecwid-search-widget input.ecwid-search-widget__input {\n    background: transparent !important;\n    caret-color: #FF1044 !important;\n  }\n\n  html#ecwid_html body#search_panel .ecwid-search-widget button {\n    background-color: transparent !important;\n  }\n}\n\n@media (hover: hover) and (pointer: fine) and (prefers-reduced-motion: reduce) {\n  html#ecwid_html body#search_panel .ecwid-search-widget {\n    transition: none !important;\n  }\n}";
          document.head.appendChild(style);
        };
        if (document.head) addBase();
        else document.addEventListener('DOMContentLoaded', addBase, {once:true});
      }
      return;
    }
  }

/* MAGMA native address line 2 + required unit confirmation.
 * Set before the existing startup refreshConfig calls. No refresh during checkout.
 */
(function(){
 'use strict';
 window.ec=window.ec||{};
 window.ec.storefront=window.ec.storefront||{};
 // The mobile storefront can initialize in either orientation. The phone toolbar owns opening filters.
 if((innerWidth>470 || (screen.width>screen.height && screen.height<=540) || Math.abs(window.orientation)===90) && parent===top && parent!==window && location.origin==='https://wix.ecwid.com' &&
    /^\/wix\/app\/(?:mobile|store)(?:\/|$)/.test(location.pathname) &&
    ['deviceType=mobile','viewMode=site','compId=TPASection_mhdutxbi'].every(s=>location.search.slice(1).split('&').includes(s))){
   window.ec.storefront.product_filters_opened_by_default_on_catalog_pages=false;
 }
 window.ec.storefront.checkout_show_address_line_2=true;
 window.ec.order=window.ec.order||{};
 window.ec.order.extraFields=window.ec.order.extraFields||{};
 window.ec.order.extraFields.magma_address_unit_confirmation={
  title:'Apt / Suite / Unit Confirmation',
  type:'checkbox',required:false,checkoutDisplaySection:'shipping_address',
  orderDetailsDisplaySection:'shipping_info',
  options:[{title:'I confirm that my address has no apartment, suite, or unit number.'}]
 };
})();

/* Native mobile list expansion, set before storefront initialization.
 * Mobile-only: no refreshConfig calls during checkout steps or cart mutations.
 */
(function magmaMobileNativeOrder19(){
 'use strict';
 if(window.__magmaMobileNativeOrder19)return;
 const mobile=matchMedia('(max-width:767px)');
 if(!mobile.matches)return;
 window.ec=window.ec||{};window.ec.storefront=window.ec.storefront||{};
 window.ec.storefront.shopping_cart_products_collapsed_on_mobile=false;
 let refreshed=false,timer=0,attempts=0,registered=false;
 function apply(){
   if(refreshed||!mobile.matches)return;
   const api=window.Ecwid;
   if(typeof api?.refreshConfig!=='function'){
     if(!registered&&typeof api?.OnAPILoaded?.add==='function'){registered=true;api.OnAPILoaded.add(apply);}
     return;
   }
   refreshed=true;if(timer){clearInterval(timer);timer=0;}
   try{api.refreshConfig();}catch(_){}
 }
 window.__magmaMobileNativeOrder19={version:'mobile-native-order-v1.9',diagnostics:()=>({mobile:mobile.matches,collapsed:window.ec?.storefront?.shopping_cart_products_collapsed_on_mobile,refreshed})};
 apply();if(!refreshed)timer=setInterval(()=>{apply();if(refreshed||!mobile.matches||++attempts>=40){clearInterval(timer);timer=0;}},250);
})();

/* MAGMA Desktop full order list — official Ecwid desktop design config.
 * The mobile collapse setting is deliberately not changed.
 * Refresh config once on desktop startup, never on cart mutations or step changes.
 */
(function magmaDesktopFullOrder15(){
 'use strict';
 if(window.__magmaDesktopFullOrder15)return;
 const key='shopping_cart_products_collapsed_on_desktop';
 const desktop=matchMedia('(min-width:768px)');
 window.ec=window.ec||{};
 window.ec.storefront=window.ec.storefront||{};
 window.ec.storefront[key]=false;
 let refreshed=false,registered=false,attempts=0,timer=null;
 function apply(){
   if(refreshed||!desktop.matches||typeof window.Ecwid?.refreshConfig!=='function')return;
   refreshed=true;
   if(timer!==null){clearInterval(timer);timer=null;}
   try{window.Ecwid.refreshConfig();}catch(_){}
 }
 function ready(){
   if(refreshed||!desktop.matches)return;
   const api=window.Ecwid;
   if(typeof api?.refreshConfig==='function'){apply();return;}
   if(!registered&&typeof api?.OnAPILoaded?.add==='function'){
     registered=true;api.OnAPILoaded.add(apply);
   }
 }
 function start(){
   if(!desktop.matches||refreshed)return;
   ready();
   if(!refreshed&&timer===null){
     attempts=0;
     timer=setInterval(()=>{ready();if(refreshed||++attempts>=40||!desktop.matches){clearInterval(timer);timer=null;}},250);
   }
 }
 window.__magmaDesktopFullOrder15={version:'desktop-full-order-v1.0',diagnostics:()=>({desktop:desktop.matches,collapse:window.ec?.storefront?.[key],refreshed})};
 desktop.addEventListener?.('change',start);
 start();
})();

/*
 * MAGMAHOOKAH — Sticky Filter v4.9, storefront install edition
 * Based on the V4.9 console test approved by store owner.
 * Installation: host this file over HTTPS, connect it to an Ecwid private
 * app as its customJsUrl (requires customize_storefront scope).
 * DO NOT paste JavaScript into Ecwid Design > CSS Themes.
 * Uses the Wix iframe SDK already present in the Ecwid-on-Wix storefront.
 * No new product scrollbars; no inner filter scrollbars; desktop only.
 * Re-initializes when Ecwid replaces the category DOM during navigation.
 */
(function () {
  'use strict';
  var KEY = '__magmaStickyFilterV49';
  try { window[KEY]?.dispose?.(); } catch (_) {}

  var active = null;
  var disposed = false;
  var checks = 0;
  var interval = null;
  var SELECTOR = '.ec-filters.ec-filters--inline.ec-filters--left';
  var TOP = 12, BOTTOM = 22;

  // Desktop header bridge. Only this store's Wix parent can supply its viewport.
  // The Ecwid iframe alone can be as tall as the entire catalog.
  var view = null, viewStyle = null, disconnectView = null;
  function listenForHeader() {
    if (parent === window || location.origin !== 'https://wix.ecwid.com' ||
        !/^\/wix\/app\/store(?:\/|$)/.test(location.pathname)) return;
    const q = new URLSearchParams(location.search);
    const exact = (key, val) => q.getAll(key).length === 1 && q.get(key) === val;
    if (!exact('deviceType','desktop') || !exact('viewMode','site') ||
        !exact('compId','TPASection_mhdutxbi')) return;
    const direct = parent === window.top;
    if (!direct && !exact('siteRevision','1205')) return;
    const origin = 'https://www.magmahookah.com';
    const mode = direct ? 'test' : 'feedback';
    const pages = new Map([['Cart','cart'],['Favorites','account/favorites'],['Account','account']]);
    let observer, invalid, lastOpen = 0;
    let checkReady, tries=0;
    function options() {
      clearTimeout(checkReady);
      if (!view) return;
      if(typeof window.Ecwid?.openPage === 'function'){
        parent.postMessage({type:'mh29:bound',mode},origin);
        tries=0;
      }else if(++tries<45)checkReady=setTimeout(options,400);
    }
    function watchCatalog() {
      if (observer || !document.body) return;
      // A changed category can replace the entire filter before the next timer tick.
      observer = new MutationObserver(records => {
        if (invalid || (active && active.filter.isConnected)) return;
        if (!active && !records.some(r => [...r.addedNodes].some(n => n.nodeType === 1 &&
          (n.matches(SELECTOR) || n.querySelector(SELECTOR))))) return;
        invalid = requestAnimationFrame(() => { invalid = 0; if (view) refresh(); });
      });
      observer.observe(document.body,{childList:true,subtree:true});
    }
    function endWatch() {
      clearTimeout(checkReady);tries=0;
      observer?.disconnect(); observer = null;
      cancelAnimationFrame(invalid); invalid = 0;
    }
    function receive(e) {
      if (e.source !== parent || e.origin !== origin || e.data?.mode !== mode) return;
      if (e.data.type === 'mh29:open') {
        const {name,seq} = e.data;
        if (!view || !pages.has(name) || !Number.isSafeInteger(seq) || seq <= lastOpen) return;
        lastOpen = seq;
        let accepted = false;
        try {
          if (typeof window.Ecwid?.openPage === 'function') {
            window.Ecwid.openPage(pages.get(name));
            accepted = true;
          }
        } catch (_) {}
        parent.postMessage({type:'mh29:handled',mode,seq,accepted},origin);
        return;
      }
      if (e.data.type !== 'mh28:catalog') return;
      const {top, header, height, enabled} = e.data;
      if (enabled === false) {
        if (!view) return;
        endWatch();
        view = null;
        active?.followHeader(true);
        viewStyle?.remove();
        viewStyle = null;
        return;
      }
      if (enabled !== true || ![top, header, height].every(Number.isFinite) ||
          header < 0 || header > 320 || height <= header + TOP + BOTTOM || height > 20000) return;
      const resized = !view || view.height !== height || view.header !== header;
      view = {top, header, height};
      if (!viewStyle) {
        viewStyle = document.createElement('style');
        viewStyle.id = 'mh28-filter-layout';
        viewStyle.textContent = `
          html#ecwid_html body#ecwid_body .ec-filters--inline[data-mh28-panel] > .ec-filters__wrap {
            box-sizing:border-box!important; max-height:var(--mh28-room)!important;
            overflow-y:auto!important; overflow-x:hidden!important;
            scrollbar-width:thin; scrollbar-color:#b61a40 #1d1d20;
          }
          /* Ecwid caps both the clipped outer box and its scrolling child.
             Only the child should constrain a multi-brand list. */
          @layer mhBrandSpace {
            .ec-filters--inline[data-mh28-panel] .ec-filter--attribute-Brand .ec-filter__items {
              max-height:none!important;
            }
            .ec-filters--inline[data-mh28-panel] .ec-filter--attribute-Brand .ec-filter__items-inner {
              max-height:var(--mh28-list,200px)!important;
              overflow-y:auto!important;overflow-x:hidden!important;
            }
            .ec-filters--inline[data-mh28-brands] .ec-filter--attribute-Brand .ec-form-choice-group__item {
              box-sizing:border-box!important;min-height:var(--mh28-row,34px)!important;
              padding-block:1px!important;margin-block:0!important;flex-shrink:0!important;
            }
          }
          html#ecwid_html body#ecwid_body .ec-filters--inline[data-mh28-panel] .ec-filter--price .ec-filter__items-inner {
            overflow-x:hidden!important;
          }`;
        document.head.appendChild(viewStyle);
      }
      if (resized || e.data.handshake === true) {
        options();
        watchCatalog();
        if (!active || !active.filter.isConnected) refresh();
      }
      active?.followHeader(resized || e.data.handshake === true);
    }
    window.addEventListener('message',receive);
    disconnectView = () => {
      endWatch();
      window.removeEventListener('message',receive);
      viewStyle?.remove();
    };
  }
  listenForHeader();

  function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }
  function number(v) { return v == null ? NaN : Number(v); }
  function viewportHeight() {
    // Preserve the size estimate from the owner's successful V4.9 test.
    var a = Number(screen.availHeight) || 800;
    var b = Number(window.outerHeight) || a;
    return Math.max(420, Math.min(a, b) - 85);
  }

  function attach(filter) {
    var grid = filter.closest('.grid__list') || filter.parentElement;
    var wix = window.Wix;
    if (!grid || typeof wix?.addEventListener !== 'function') return null;

    var saved = filter.getAttribute('style');
    var evt = wix.Events?.SCROLL || 'SCROLL';
    function set(k, v) { filter.style.setProperty(k, v, 'important'); }
    function restore() {
      if (saved == null) filter.removeAttribute('style');
      else filter.setAttribute('style', saved);
    }

    // Keep the exact full-length, no-scrollbar behavior from successful V4.9.
    Object.entries({
      position: 'relative', top: '0px', 'align-self': 'start',
      height: 'auto', 'min-height': '0', 'max-height': 'none',
      overflow: 'visible', 'overflow-x': 'visible', 'overflow-y': 'visible',
      transition: 'none', animation: 'none', 'z-index': '5',
      'will-change': 'transform', transform: 'translate3d(0,0,0)'
    }).forEach(function (pair) { set(pair[0], pair[1]); });

    var base = 0, panelHeight = 0, travelLimit = 0;
    var current = 0, target = 0;
    var iframeTop = NaN, lastScroll = NaN;
    var direction = 1, debt = 0, lastWheel = 0;
    var lastFrame = 0, raf = 0, alive = true;
    var measuring = false;

    // Keep the actual controls on a separate composited layer. A paused
    // animation can be positioned without a style mutation on every tick.
    // Keep Ecwid's own panel visible throughout scrolling. A separate canvas
    // cannot preserve the layered glass background or native text wrapping.
    var motion = null;

    function clearHeader() {
      if (motion) {
        motion.cancel(); motion = null;
        set('transform','translate3d(0,' + current + 'px,0)');
      }
      filter.removeAttribute('data-mh28-panel');
      filter.style.removeProperty('--mh28-room');
      resetBrandRoom();
    }

    var observedContent = null;
    function resetBrandRoom() {
      filter.removeAttribute('data-mh28-brands');
      filter.style.removeProperty('--mh28-list');
      filter.style.removeProperty('--mh28-row');
    }
    function fitBrands(room) {
      const wrap = filter.querySelector('.ec-filters__wrap');
      const content = wrap?.querySelector('.ec-filters__wrap-inner');
      // The outer panel can stay at its height limit as sections or chips change.
      if (content !== observedContent) {
        if (observedContent) observer?.unobserve(observedContent);
        observedContent = content;
        if (content) observer?.observe(content);
      }
      const list = content?.querySelector('.ec-filter--attribute-Brand .ec-openable-block--opened .ec-filter__items-inner');
      if (!list || !list.offsetHeight) return;
      const choices = Array.from(list.querySelectorAll('.ec-form-choice-group__item')).filter(el => el.offsetHeight);
      if (!choices.length) return;
      const keepEnd = list.scrollTop > 0 && list.scrollTop + list.clientHeight >= list.scrollHeight - 1;
      const long = choices.length > 5;
      filter.toggleAttribute('data-mh28-brands', long);
      // Subtract the other controls and applied filters from the parent's viewport.
      // The iframe's own document height includes the entire catalog.
      const fixed = wrap.scrollHeight + wrap.offsetHeight - wrap.clientHeight - list.offsetHeight;
      const available = Math.max(68, room - fixed - 1);
      const rows = Math.min(choices.length, Math.floor(available / 34));
      const row = long ? Math.min(38, Math.floor(available / rows)) + 'px' : '';
      const rowChanged = filter.style.getPropertyValue('--mh28-row') !== row;
      if (rowChanged) set('--mh28-row', row);
      // Use the actual edges, since the theme can wrap and reorder labels.
      const scroll = list.scrollTop;
      const start = list.getBoundingClientRect().top - scroll;
      let edge = 0, nearest = 0;
      for (const option of choices) {
        const rect = option.getBoundingClientRect();
        const top = rect.top - start, bottom = rect.bottom - start;
        if (bottom <= available + .01) edge = Math.max(edge, bottom);
        if (Math.abs(top - scroll) < Math.abs(nearest - scroll)) nearest = top;
      }
      const limit = list.scrollHeight <= available ? 'none' : Math.ceil(edge || available) + 'px';
      const resized = filter.style.getPropertyValue('--mh28-list') !== limit;
      if (resized) set('--mh28-list', limit);
      // A newly selected filter adds a chip above the list. Keep a scrolled
      // list aligned to full choices on resize, without intercepting scrolling.
      if ((resized || rowChanged) && (scroll || keepEnd)) {
        list.scrollTop = keepEnd ? list.scrollHeight : nearest;
      }
    }
    function followHeader(resized) {
      if (!alive || !filter.isConnected) return;
      if (raf) cancelAnimationFrame(raf);
      raf = lastFrame = debt = 0;
      if (!view) {
        clearHeader();
        measure(); retarget(); schedule();
        return;
      }
      if (resized) {
        const room = Math.floor(view.height - view.header - TOP - BOTTOM);
        if (!filter.hasAttribute('data-mh28-panel')) filter.setAttribute('data-mh28-panel','');
        if (filter.style.getPropertyValue('--mh28-room') !== room + 'px') set('--mh28-room',room+'px');
        fitBrands(room);
        // The grid and panel ResizeObservers, not scroll events, invalidate geometry.
        const rect = filter.getBoundingClientRect();
        base = rect.top - current;
        panelHeight = rect.height;
        travelLimit = Math.max(0,grid.getBoundingClientRect().bottom - base - panelHeight - 16);
        if (!motion && filter.animate) {
          try {
            const animation = filter.animate([{transform:'translate3d(0,0,0)'},
              {transform:'translate3d(0,1000000px,0)'}],{duration:1000000,fill:'both',easing:'linear'});
            animation.pause();
            animation.currentTime = current;
            filter.style.removeProperty('transform');
            motion = animation;
          } catch (_) {}
        }
      }
      iframeTop = view.top;
      target = clamp(view.header + TOP - iframeTop - base, 0, travelLimit);
      const next = Math.round(target * 100) / 100;
      if (current === next) return;
      if (motion && next <= 1000000) motion.currentTime = next;
      else set('transform','translate3d(0,' + next + 'px,0)');
      current = next;
    }

    function measure() {
      base = filter.getBoundingClientRect().top - current;
      panelHeight = filter.offsetHeight;
      travelLimit = Math.max(0,
        grid.getBoundingClientRect().bottom - base - panelHeight - 16);
      current = clamp(current, 0, travelLimit);
      target = clamp(target, 0, travelLimit);
    }

    function retarget() {
      if (!Number.isFinite(iframeTop)) return;
      var natural = iframeTop - debt + base;
      var bottom = viewportHeight() - BOTTOM;
      var available = bottom - TOP;

      if (panelHeight <= available) {
        target = clamp(TOP - natural, 0, travelLimit);
      } else {
        if (direction >= 0) {
          target = Math.max(target, bottom - natural - panelHeight);
        } else {
          target = Math.min(target, TOP - natural);
        }
        // Limit excessive blank space above the sidebar.
        target = Math.min(target, Math.max(0, TOP - natural));
        target = clamp(target, 0, travelLimit);
      }
    }

    function paint(t) {
      raf = 0;
      if (!alive) return;
      var dt = lastFrame ? clamp(t - lastFrame, 1, 40) : 16.7;
      lastFrame = t;
      if (debt && t - lastWheel > 165) {
        debt *= Math.exp(-dt / 160);
        if (Math.abs(debt) < .2) debt = 0;
        retarget();
      }
      var fast = t - lastWheel < 105;
      var delta = target - current;
      var step = clamp(
        delta * (fast ? .97 : 1 - Math.exp(-dt / 14)),
        -dt * (fast ? 4 : 1.9),
         dt * (fast ? 4 : 1.9)
      );
      if (Math.abs(delta) < .25) step = delta;
      current += step;
      set('transform', 'translate3d(0,' + current.toFixed(2) + 'px,0)');
      if (Math.abs(current - target) > .25 || (debt && t - lastWheel > 165)) {
        raf = requestAnimationFrame(paint);
      } else {
        lastFrame = 0;
      }
    }
    function schedule() { if (alive && !raf) raf = requestAnimationFrame(paint); }

    function onWheel(e) {
      if (view) return;
      if (e.ctrlKey || filter.contains(e.target) ||
          Math.abs(e.deltaX) > Math.abs(e.deltaY) * 1.5 ||
          !Number.isFinite(iframeTop)) return;
      var factor = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? viewportHeight() : 1;
      var delta = clamp(e.deltaY * factor, -75, 75);
      if (Math.abs(delta) < .35) return;
      if (debt && Math.sign(delta) !== Math.sign(debt)) debt = 0;
      debt = clamp(debt + delta, -115, 115);
      direction = Math.sign(delta);
      lastWheel = performance.now();
      retarget();
      schedule();
    }

    function onScroll(e) {
      if (view) return;
      var top = number(e?.top), scroll = number(e?.scrollTop), y = number(e?.y);
      var incomingTop = Number.isFinite(top) ? top : y - scroll;
      if (!Number.isFinite(incomingTop)) return;
      var delta = Number.isFinite(lastScroll) && Number.isFinite(scroll)
        ? scroll - lastScroll
        : Number.isFinite(iframeTop) ? iframeTop - incomingTop : 0;
      if (Math.abs(delta) > .25) {
        if (debt && Math.sign(delta) === Math.sign(debt)) {
          debt -= Math.sign(debt) * Math.min(Math.abs(debt), Math.abs(delta));
        } else if (performance.now() - lastWheel > 120) {
          debt = 0;
        }
        if (performance.now() - lastWheel > 115) direction = Math.sign(delta);
      }
      iframeTop = incomingTop;
      if (Number.isFinite(scroll)) lastScroll = scroll;
      retarget();
      schedule();
    }

    measure();
    var listenerId;
    try {
      listenerId = wix.addEventListener(evt, onScroll);
    } catch (err) {
      restore();
      console.warn('[MAGMA] Wix scroll bridge unavailable:', err);
      return null;
    }
    document.addEventListener('wheel', onWheel, {capture: true, passive: true});
    function resize() {
      if (measuring || !alive) return;
      measuring = true;
      requestAnimationFrame(function () {
        measuring = false;
        if (!alive) return;
        if (view) { followHeader(true); return; }
        measure(); retarget(); schedule();
      });
    }
    window.addEventListener('resize', resize);
    var observer = typeof ResizeObserver === 'function'
      ? new ResizeObserver(resize) : null;
    observer?.observe(filter); observer?.observe(grid);
    if (view) followHeader(true);

    console.info('[MAGMA] Approved V4.9 sticky filter enabled.');
    return {
      filter: filter,
      followHeader: followHeader,
      undo: function () {
        if (!alive) return;
        alive = false;
        cancelAnimationFrame(raf);
        observer?.disconnect();
        if (filter.hasAttribute('data-mh28-panel')) clearHeader();
        document.removeEventListener('wheel', onWheel, true);
        window.removeEventListener('resize', resize);
        try { wix.removeEventListener?.(evt, listenerId ?? onScroll); } catch (_) {}
        if (filter.isConnected) restore();
      }
    };
  }

  function refresh() {
    if (disposed) return;
    var filter = document.querySelector(SELECTOR);
    var desktop = window.matchMedia('(min-width: 801px)').matches && !(parent===top && parent!==window && location.origin==='https://wix.ecwid.com' &&
    /^\/wix\/app\/(?:mobile|store)(?:\/|$)/.test(location.pathname) &&
    ['deviceType=mobile','viewMode=site','compId=TPASection_mhdutxbi'].every(s=>location.search.slice(1).split('&').includes(s)));
    var wixReady = typeof window.Wix?.addEventListener === 'function';
    if (active && (!filter || filter !== active.filter || !desktop || !wixReady)) {
      active.undo(); active = null;
    }
    if (!active && filter && desktop && wixReady) active = attach(filter);
    checks++;
  }

  function dispose() {
    disposed = true;
    disconnectView?.();
    if (interval) clearInterval(interval);
    window.removeEventListener('pagehide', dispose);
    window.removeEventListener('resize', refresh);
    if (active) { active.undo(); active = null; }
    if (window[KEY]?.dispose === dispose) delete window[KEY];
    if (window.magmaStickyUndo === dispose) delete window.magmaStickyUndo;
  }

  window[KEY] = {dispose: dispose};
  window.magmaStickyUndo = dispose; // Emergency rollback for this browser session.
  interval = setInterval(refresh, 1000);
  window.addEventListener('resize', refresh);
  window.addEventListener('pagehide', dispose);
  refresh();
})();

/*
 * MAGMAHOOKAH — Sidebar cleanup
 * Hide duplicate sidebar Sort by and its leftover bottom divider.
 * The top-right product sorting control is untouched.
 * Wait for Ecwid's asynchronously rendered filter before installing.
 */
(() => {
  'use strict';

  window.magmaSidebarCleanUndo?.();

  const root = '.ec-filters.ec-filters--inline.ec-filters--left';
  const saved = new Map();
  const marked = new Set();
  let stopped = false;
  let frame = 0;
  let scheduled = false;

  const style = document.createElement('style');
  style.id = 'magma-sidebar-sort-cleanup';
  style.textContent = `
    ${root} .magma-sort-gone {
      display: none !important;
    }

    ${root} .magma-search-last {
      border-bottom: 0 !important;
    }

    ${root} .magma-search-last::after {
      content: none !important;
      display: none !important;
    }

    ${root} .magma-end-divider::before,
    ${root} .magma-end-divider::after {
      content: none !important;
      display: none !important;
    }
  `;
  document.head.appendChild(style);

  const text = s => (s || '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();

  function heading(panel, name) {
    return [...panel.querySelectorAll('*')].find(el =>
      [...el.childNodes].some(node =>
        node.nodeType === 3 &&
        text(node.textContent) === name
      )
    );
  }

  function branch(el, parent) {
    while (
      el &&
      el.parentElement &&
      el.parentElement !== parent
    ) {
      el = el.parentElement;
    }
    return el;
  }

  function override(el, property, value) {
    if (!saved.has(el)) {
      saved.set(el, el.getAttribute('style'));
    }
    el.style.setProperty(property, value, 'important');
  }

  function mark(el, name) {
    if (!el.classList.contains(name)) el.classList.add(name);
    marked.add(el);
  }

  function removeDivider(panel, search, input) {
    const panelRect = panel.getBoundingClientRect();
    const inputBottom =
      (input || search).getBoundingClientRect().bottom;

    const start = inputBottom + 8;
    const end = panelRect.bottom - 10;
    if (start >= end) return;

    for (const el of panel.querySelectorAll('*')) {
      if (
        el.closest('.magma-sort-gone') ||
        el === input
      ) continue;

      const rect = el.getBoundingClientRect();
      if (rect.width < panelRect.width * 0.62) continue;

      const topIn = rect.top >= start && rect.top <= end;
      const bottomIn = rect.bottom >= start && rect.bottom <= end;
      if (!topIn && !bottomIn) continue;

      const css = getComputedStyle(el);
      const topBorder =
        topIn &&
        parseFloat(css.borderTopWidth) > 0 &&
        css.borderTopStyle !== 'none';

      const bottomBorder =
        bottomIn &&
        parseFloat(css.borderBottomWidth) > 0 &&
        css.borderBottomStyle !== 'none';

      if (topBorder) override(el, 'border-top', '0');
      if (bottomBorder) override(el, 'border-bottom', '0');
      if (rect.height <= 3 && topIn) {
        override(el, 'visibility', 'hidden');
      }

      if (
        topBorder ||
        bottomBorder ||
        (rect.height <= 3 && topIn)
      ) {
        mark(el, 'magma-end-divider');
      }
    }
  }

  function apply() {
    if (stopped) return;
    const panel = document.querySelector(root);
    if (!panel) return;

    const sort = heading(panel, 'sort by');
    const search = heading(panel, 'search by phrase');
    if (!sort || !search) return;

    let common = sort.parentElement;
    while (common && !common.contains(search)) {
      common = common.parentElement;
    }
    if (!common || common === panel.parentElement) return;

    const sortGroup = branch(sort, common);
    const searchGroup = branch(search, common);
    if (!sortGroup || sortGroup === searchGroup) return;

    const protectedNames = [
      'refine by', 'brand', 'brand line', 'price',
      'category', 'search by phrase'
    ];

    if (protectedNames.some(name => {
      const h = heading(panel, name);
      return h && sortGroup.contains(h);
    })) return;

    mark(sortGroup, 'magma-sort-gone');
    mark(searchGroup, 'magma-search-last');

    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      const livePanel = document.querySelector(root);
      if (!livePanel || !livePanel.contains(search)) return;

      const input = [...searchGroup.querySelectorAll('input')]
        .find(el => /keyword|phrase/i.test(el.placeholder || ''));

      removeDivider(livePanel, search, input);
    });
  }

  const observer = new MutationObserver(() => {
    if (scheduled || stopped) return;
    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      apply();
    });
  });

  // In a custom Ecwid app the JS may execute before filters are created.
  // Keep watching until Ecwid renders them, including category changes.
  if (document.body) {
    observer.observe(document.body, {childList: true, subtree: true});
  } else {
    document.addEventListener('DOMContentLoaded', () => {
      if (!stopped) {
        observer.observe(document.body, {childList: true, subtree: true});
        apply();
      }
    }, {once: true});
  }

  const interval = setInterval(apply, 1000);
  apply();

  window.magmaSidebarCleanUndo = () => {
    stopped = true;
    observer.disconnect();
    clearInterval(interval);
    cancelAnimationFrame(frame);

    marked.forEach(el => {
      el.classList.remove(
        'magma-sort-gone',
        'magma-search-last',
        'magma-end-divider'
      );
    });

    saved.forEach((original, el) => {
      if (original === null) {
        el.removeAttribute('style');
      } else {
        el.setAttribute('style', original);
      }
    });

    style.remove();
    delete window.magmaSidebarCleanUndo;
    console.info('[MAGMA] Sidebar cleanup removed.');
  };

  console.info('[MAGMA] Sidebar Sort by + divider cleanup installed.');
})();

/*
 * MAGMAHOOKAH — Category single-scrollbar fix V2 (persistent addon)
 * Append this block to the END of magmahookah-sticky-filter-v4.9.js.
 * Do not replace the existing V4.9 sticky script or Sort-by cleanup.
 * Preserves the browser-tested Category V2 scrolling behavior and re-applies
 * it when Ecwid changes category pages without a full browser reload.
 */
(() => {
  'use strict';

  const KEY = '__magmaCategorySingleScrollbarV2';
  window[KEY]?.dispose?.();

  let active = null;
  let observer = null;
  let interval = null;
  let queued = false;
  let stopped = false;

  const PANEL = '.ec-filters.ec-filters--inline.ec-filters--left';
  const CATEGORY = '.ec-filter--category';
  const CHECKBOX = 'input[type="checkbox"], [role="checkbox"]';
  const LISTS = '.ec-form-choice-group, .ec-filter__items-inner, .ec-filter__items';

  function apply() {
    if (stopped) return;
    if (!window.matchMedia('(min-width: 801px)').matches) return;

    const panel = document.querySelector(PANEL);
    const section = panel?.querySelector(CATEGORY);
    if (!section) {
      if (active && !active.section.isConnected) {
        active.undo();
        active = null;
      }
      return;
    }

    const visible = el =>
      el.getBoundingClientRect().width > 0 &&
      getComputedStyle(el).display !== 'none';

    let choices = [...section.querySelectorAll(CHECKBOX)].filter(visible);
    if (choices.length < 3) {
      choices = [...section.querySelectorAll('.ec-form-choice-group__item')].filter(visible);
    }
    if (choices.length < 3) return;

    const lastChoice = choices[choices.length - 1];
    if (
      active && active.section === section && active.scroller.isConnected &&
      active.lastChoice === lastChoice && active.choiceCount === choices.length &&
      getComputedStyle(active.scroller).overflowY === 'auto'
    ) return;

    if (active) {
      active.undo();
      active = null;
    }

    // This is the exact list-selection approach from the confirmed V2 test.
    const possible = [...section.querySelectorAll(LISTS)]
      .filter(el => choices.every(choice => el.contains(choice)));
    possible.sort((a, b) => a.contains(b) ? 1 : b.contains(a) ? -1 : 0);
    let scroller = possible[0];

    if (!scroller) {
      scroller = choices[0].parentElement;
      while (scroller && !choices.every(choice => scroller.contains(choice))) {
        scroller = scroller.parentElement;
      }
    }

    if (!scroller || scroller === section || !section.contains(scroller)) {
      console.warn('[MAGMA] Category list could not be isolated. Skipped.');
      return;
    }

    const saved = new Map();
    function set(el, property, value) {
      if (!saved.has(el)) saved.set(el, el.getAttribute('style'));
      el.style.setProperty(property, value, 'important');
    }

    // Release conflicting scrollbar/height restrictions only within Category.
    const wrappers = [...section.querySelectorAll(LISTS)];
    wrappers.forEach(el => {
      set(el, 'max-height', 'none');
      set(el, 'height', 'auto');
      set(el, 'min-height', '0');
      set(el, 'overflow-y', 'visible');
      set(el, 'overflow-x', 'visible');
      set(el, 'padding-bottom', '0');
      set(el, 'scroll-padding-bottom', '0');
    });

    for (const el of section.querySelectorAll('*')) {
      if (el === scroller || wrappers.includes(el)) continue;
      if (el.querySelectorAll(CHECKBOX).length < 3) continue;
      const css = getComputedStyle(el);
      if (
        el.clientHeight < 45 ||
        !['auto', 'scroll'].includes(css.overflowY) ||
        el.scrollHeight <= el.clientHeight + 5
      ) continue;
      set(el, 'max-height', 'none');
      set(el, 'height', 'auto');
      set(el, 'overflow-y', 'visible');
      set(el, 'overflow-x', 'visible');
    }

    // Only this checkbox list scrolls; no wheel interception or sidebar changes.
    set(scroller, 'box-sizing', 'border-box');
    set(scroller, 'height', 'auto');
    set(scroller, 'max-height', '270px');
    set(scroller, 'overflow-y', 'auto');
    set(scroller, 'overflow-x', 'hidden');
    set(scroller, 'overscroll-behavior-y', 'contain');
    set(scroller, 'padding-bottom', '0');
    set(scroller, 'scroll-padding-bottom', '0');
    set(scroller, 'scrollbar-width', 'thin');
    set(scroller, 'scrollbar-color', '#ff1747 #211e24');

    active = {
      section, scroller, lastChoice, choiceCount: choices.length,
      undo() {
        saved.forEach((original, el) => {
          if (original === null) el.removeAttribute('style');
          else el.setAttribute('style', original);
        });
      }
    };
    console.info('[MAGMA] Category V2: single-scrollbar fix applied.');
  }

  function schedule() {
    if (stopped || queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      apply();
    });
  }

  function dispose() {
    stopped = true;
    observer?.disconnect();
    if (interval) clearInterval(interval);
    window.removeEventListener('resize', schedule);
    window.removeEventListener('pagehide', dispose);
    if (active) active.undo();
    active = null;
    if (window[KEY]?.dispose === dispose) delete window[KEY];
    if (window.magmaCategorySingleScrollbarUndo === dispose) {
      delete window.magmaCategorySingleScrollbarUndo;
    }
  }

  window[KEY] = {dispose};
  window.magmaCategorySingleScrollbarUndo = dispose;

  function start() {
    if (stopped) return;
    observer = new MutationObserver(schedule);
    observer.observe(document.body, {childList: true, subtree: true});
    interval = setInterval(apply, 1200);
    window.addEventListener('resize', schedule);
    window.addEventListener('pagehide', dispose);
    schedule();
  }

  if (document.body) start();
  else document.addEventListener('DOMContentLoaded', start, {once: true});
})();

/* MAGMA V8.6 - Dynamic Product Breadcrumbs */
(function () {
  'use strict';

  if (window.__magmaBreadcrumbV86) return;
  window.__magmaBreadcrumbV86 = true;

  const currentClass = 'magma-current-crumb-v86';
  const normalize = value =>
    (value || '').replace(/\s+/g, ' ').trim();

  let queued = false;
  let connected = false;
  let observer;
  let rootObserver;
  let observedRoot;

  function render() {
    queued = false;

    const store = document.querySelector(
      '.ec-store.ec-store__product-page'
    );

    if (!store) {
      document.querySelectorAll('.' + currentClass)
        .forEach(el => el.remove());
      return;
    }

    const title = store.querySelector(
      '.product-details__product-title'
    );

    const name = normalize(title && title.textContent);
    if (!name) return;

    const trails = [
      ...store.querySelectorAll(
        '.ec-breadcrumbs, .breadcrumbs'
      )
    ].filter(el =>
      !el.parentElement.closest(
        '.ec-breadcrumbs, .breadcrumbs'
      ) && el.querySelector('a')
    );

    for (const trail of trails) {
      const old = trail.querySelector('.' + currentClass);

      const native = [
        ...trail.querySelectorAll(
          '[aria-current="page"], .ec-breadcrumbs__item, .breadcrumbs__item, a, li'
        )
      ].some(el =>
        !el.closest('.' + currentClass) &&
        normalize(el.textContent) === name
      );

      if (native) {
        if (old) old.remove();
        continue;
      }

      if (old) {
        if (normalize(old.textContent) !== name) {
          old.textContent = name;
        }
        continue;
      }

      const list = trail.matches('ol,ul')
        ? trail
        : trail.querySelector('ol,ul');

      const parent = list || trail;
      const item = document.createElement(
        list ? 'li' : 'span'
      );

      item.className = currentClass;
      item.setAttribute('aria-current', 'page');
      item.textContent = name;
      parent.appendChild(item);
    }
  }

  function schedule() {
    if (queued) return;
    queued = true;
    window.requestAnimationFrame(render);
  }

  function attachRoot() {
    const root = document.querySelector('.ec-size') ||
                 document.querySelector('.ec-store');

    if (root !== observedRoot) {
      if (observer) observer.disconnect();
      observedRoot = root;

      if (root) {
        observer = new MutationObserver(schedule);
        observer.observe(root, {
          childList: true,
          subtree: true,
          characterData: true
        });
      }
    }

    const event = window.Ecwid &&
                  window.Ecwid.OnPageLoaded;

    if (!connected &&
        event &&
        typeof event.add === 'function') {
      connected = true;

      event.add(function () {
        attachRoot();
        schedule();
      });
    }

    schedule();
  }

  function start() {
    attachRoot();

    rootObserver = new MutationObserver(function () {
      const root = document.querySelector('.ec-size') ||
                   document.querySelector('.ec-store');

      if (root !== observedRoot || !connected) {
        attachRoot();
      }
    });

    rootObserver.observe(document.body, {
      childList: true,
      subtree: true
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener(
      'DOMContentLoaded', start, { once: true }
    );
  } else {
    start();
  }
})();

/* MAGMA external CSS delivery diagnostic v1 — no visual changes. */
(function () {
  'use strict';
  var id = 'magma-external-css-diagnostic-v1';
  var url = 'https://sitemap.magmahookah.com/magmahookah-signature-v2.css?v=signature-2.1.7-stage5-v2.0-cart-v3.6-desktop-v2.1-checkout-v1.9-shortcut-v1.0-favorites-v1.2-account-v1.12';
  function load() {
    if (!document.head || document.getElementById(id)) return;
    const link = document.createElement('link');
    link.id = id;
    link.rel = 'stylesheet';
    link.href = url;
    const params = new URLSearchParams(location.search);
    const store = parent !== window && parent === top && location.origin === 'https://wix.ecwid.com' &&
      /^\/wix\/app\/store(?:\/|$)/.test(location.pathname) && params.get('deviceType') === 'desktop' &&
      params.get('viewMode') === 'site' && params.get('compId') === 'TPASection_mhdutxbi';
    let alternate;
    if (store) {
      const grid = '.ec-store__category-page,.ec-store__search-page,.ec-store__product-page';
      const other = '.ec-store__cart-page,.ec-store__checkout-page,.ec-store__favorites-page,.ec-store__orders-page,.ec-store__account-page,.ec-store__account-settings-page,.ecwid-productBrowser-AccountSettingsPage';
      const direct = /(?:-[cp]\d+|\/search)\/?$/i.test(location.pathname);
      let roots = Array.from(document.querySelectorAll('.ec-store'));
      const catalog = el => el.matches(grid) && !el.matches(other);
      let seen = roots.some(catalog);
      // Ecwid also creates a .ec-store for notifications. Only page roots
      // decide the stylesheet, and cart or account always take priority.
      const useGrid = () => {
        if (roots.some(el => el.matches(other))) return false;
        if (roots.some(catalog)) return true;
        return !seen && direct && roots.every(el => el.matches('.ec-store--no-transition'));
      };
      let active = useGrid();
      // Keep both links at the original cascade position. The full sheet already includes all grid rules.
      alternate = document.createElement('link');
      alternate.rel = 'stylesheet';
      alternate.media = 'not all';
      alternate.fetchPriority = 'low';
      const lite = active ? link : alternate;
      const full = active ? alternate : link;
      lite.href = 'https://sitemap.magmahookah.com/magma-catalog-5d3502b7ee91.css';
      full.href = url;
      link.media = 'all';
      let fullReady = false, liteReady = false, reported = false;
      function sync() {
        if (roots.some(catalog)) seen = true;
        active = useGrid();
        const showFull = active ? 'not all' : 'all';
        const showLite = active || !fullReady ? 'all' : 'not all';
        if (full.media !== showFull) full.media = showFull;
        if (lite.media !== showLite) lite.media = showLite;
        if (liteReady && active && !reported && roots.some(catalog)) {
          reported = true;
          console.info('[MAGMA] Catalog v3 stylesheet active');
        }
      }
      const watch = new MutationObserver(records => {
        for (const record of records) {
          const target = record.target;
          if (record.type === 'attributes') {
            if (!roots.includes(target) && !target.classList.contains('ec-store')) continue;
          } else if (roots.some(root => root.contains(target)) && roots.every(root => root.isConnected)) {
            continue;
          } else if (roots.every(root => root.isConnected) && !Array.from(record.addedNodes).some(el =>
            el.nodeType === 1 && (el.classList.contains('ec-store') || el.querySelector('.ec-store')))) {
            continue;
          }
          roots = Array.from(document.querySelectorAll('.ec-store'));
          sync();
          break;
        }
      });
      watch.observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] });
      let failed = false;
      lite.addEventListener('load', () => { if (!failed) { liteReady = true; sync(); } }, { once: true });
      full.addEventListener('load', () => { if (!failed) { fullReady = true; sync(); } }, { once: true });
      function fallback() {
        if (failed) return;
        failed = true;
        watch.disconnect();
        alternate.remove();
        link.media = 'all';
        link.href = url;
      }
      full.addEventListener('error', fallback, { once: true });
      lite.addEventListener('error', fallback, { once: true });
    }
    link.addEventListener('load', function () {
      const marker = getComputedStyle(document.documentElement).getPropertyValue('--magma-external-css-test').trim();
      console.info('[MAGMA CSS TEST] stylesheet loaded; marker:', marker || '(missing)');
    }, { once: true });
    document.head.appendChild(link);
    if (alternate) link.after(alternate);
  }
  if (document.head) load();
  else document.addEventListener('DOMContentLoaded', load, { once: true });
})();

/* MAGMA Stage 2 mobile text refinements. */
(function () {
  'use strict';
  if (window.__magmaStage2TextV1) return;
  window.__magmaStage2TextV1 = true;
  const mobile = matchMedia('(max-width: 767px)');
  const categoryMap = {"191136590":["Hookah Tobacco & Shisha","SHISHA BRANDS · FLAVOR PROFILES · COLLECTIONS","Brands and Flavor Collections"],"191140823":["Darkside Shisha Tobacco","200G COLLECTION • DARK LEAF","Dark Leaf · 200g"],"191485071":["Blackburn Shisha Tobacco","100G COLLECTION","Blackburn · 100g Collection"],"191485085":["Element Water Shisha Tobacco","ELEMENT COLLECTION • WATER LINE","Water Line"],"191485086":["Element Earth Shisha Tobacco","ELEMENT COLLECTION • EARTH LINE","Earth Line"],"191485087":["Bonche Shisha Tobacco","30G COLLECTION • CIGAR LEAF","Cigar Leaf · 30g"],"191485088":["Serbetli Shisha Tobacco","250G COLLECTION","Serbetli · 250g Collection"],"191485832":["Banger Shisha Tobacco","100G COLLECTION","Banger · 100g Collection"],"191485857":["Fumari Shisha Tobacco","FUMARI COLLECTION","Fumari Tobacco Collection"],"191486318":["MustHave Shisha Tobacco","125G COLLECTION • DARK LEAF","Dark Leaf · 125g"],"191486332":["Darkside Shake Shisha Tobacco","200G COLLECTION • DARK LEAF","Dark Leaf · 200g"],"191486349":["Hookahs","HOOKAH DESIGNS · MATERIALS · CRAFTSMANSHIP","From Compact to Full-Size Designs"],"191487083":["Hookah Charcoals","COCONUT SHELL CHARCOAL · VARIOUS SIZES","Coconut Charcoal Sizes and Formats"],"191487102":["Element Air Shisha Tobacco","ELEMENT COLLECTION • AIR LINE","Air Line"],"191487103":["Tangiers Shisha Tobacco","TANGIERS COLLECTION • AMERICAN TOBACCO","Tangiers Tobacco Collections"],"191487105":["Adalya Shisha Tobacco","250G COLLECTION","Adalya · 250g Collection"],"191931044":["Alpha Hookahs","HOOKAH COLLECTION","Signature Designs and Collections"],"192212502":["Starline Shisha Tobacco","STARLINE COLLECTION","Starline Tobacco Collections"],"192212507":["Sebero Shisha Tobacco","SEBERO COLLECTION","Sebero Tobacco Collections"],"192242651":["Eternal Smoke Shisha Tobacco","250G COLLECTION","Eternal Smoke · 250g Collection"],"192242658":["Darkside Hookahs","HOOKAH COLLECTION","Darkside Hookah Designs"],"192257947":["Al Fakher Shisha Tobacco","250G COLLECTION • BLONDE LEAF","Blonde Leaf · 250g"],"192268634":["Nakhla Shisha Tobacco","TRADITIONAL SHISHA • EGYPTIAN TOBACCO","Traditional Egyptian Tobacco"],"192268636":["Element Shisha Tobacco","ELEMENT COLLECTION","Element Tobacco Collections"],"192272611":["Heat Management Devices (HMDs)","DESIGN · MATERIALS · COMPATIBILITY","Heat Management Designs and Materials"],"192272729":["Sebero Black Shisha Tobacco","SEBERO COLLECTION • BLACK LINE","Black Line · 200g"],"192272864":["Hookah Accessories","ESSENTIALS · COMPONENTS · ACCESSORIES","Components and Replacement Parts"],"192273989":["Tangiers Burley Shisha Tobacco","100G COLLECTION • BURLEY LEAF","Burley Leaf · 100g"],"192286003":["Sebero Classic Shisha Tobacco","SEBERO COLLECTION • CLASSIC LINE","Classic Line · 200g"],"192286077":["Tangiers Noir Shisha Tobacco","100G COLLECTION • DARK LEAF","Dark Leaf · 100g"],"192286255":["Sebero Arctic Mix Shisha Tobacco","SEBERO COLLECTION • ARCTIC MIX LINE","Arctic Mix Line · 200g"],"192286261":["Tangiers F-Line Shisha Tobacco","100G COLLECTION • F-LINE","F-Line · 100g"],"192286381":["Severniy Shisha Tobacco","100G COLLECTION","Severnyi · 100g Collection"],"192288964":["Misha Hookahs","HOOKAH COLLECTION","Misha Hookah Designs"],"192288965":["Charcoal Baskets","CHARCOAL CARRIERS & HANDLING ACCESSORIES","Charcoal Baskets and Carriers"],"192288969":["Electric Charcoal Burners","ELECTRIC BURNERS & HEATING EQUIPMENT","Electric Charcoal Burners"],"192288970":["Hookah Cleaning Brushes","CLEANING & MAINTENANCE","Cleaning and Maintenance Tools"],"192288971":["Hookah Hoses","SILICONE HOSES & REPLACEMENT ACCESSORIES","Hoses and Replacement Accessories"],"192288972":["Hookah Bases","GLASSWARE · COLORS · DISTINCTIVE DESIGNS","Glass Bases and Color Options"],"192289080":["Vadra Shisha Tobacco","250G COLLECTION","Vadra · 250g Collection"],"192289189":["Hookah Bowls","PHUNNEL · TRADITIONAL · CLAY","Traditional and Modern Bowl Designs"],"192298605":["Hookah Tongs","CHARCOAL TONGS & HANDLING ACCESSORIES","Charcoal Handling Tools"],"192298606":["Hookah Mouth Tips","PERSONAL · REUSABLE · DISPOSABLE","Personal and Reusable Mouth Tips"],"192299514":["Foil & Pokers/Punchers","FOIL · PUNCHERS · PREPARATION TOOLS","Foil and Preparation Tools"],"192620287":["El Bomber Hookahs","HOOKAH COLLECTION","El Bomber Hookah Designs"],"192620288":["Union Hookahs","HOOKAH COLLECTION","Union Hookah Designs"],"192620289":["AEON Hookahs","HOOKAH COLLECTION","AEON Hookah Designs"],"192620290":["Don Hookahs","HOOKAH COLLECTION","Don Hookah Designs"],"192620364":["AGNI Hookahs","HOOKAH COLLECTION","Contemporary Hookah Designs"],"192745571":["Hookah Pumps","HOOKAH PUMPS & STARTER ACCESSORIES","Pumps and Starter Accessories"],"193602771":["Sapphire Crown Shisha Tobacco","200G COLLECTION","Sapphire Crown · 200g Collection"],"193936003":["Starline Shisha Tobacco","200G COLLECTION","Starline · 200g Collection"],"194473779":["Xperience By Darkside","200G COLLECTION","Darkside Xperience · 200g Collection"],"195767776":["Sarma Classic Line Shisha Tobacco","SARMA COLLECTION • CLASSIC LINE","Classic Line · 100g"],"195771034":["Sarma Shisha Tobacco","SARMA COLLECTION","Sarma Tobacco Collections"],"195771037":["Sarma Hard Line Shisha Tobacco","SARMA COLLECTION • HARD LINE","Hard Line · 100g"],"202794501":["Deus Shisha Tobacco","200G COLLECTION","Deus · 200g Collection"],"203505551":["Sarma 360° Soft Line Shisha Tobacco","SARMA COLLECTION • 360° SOFT LINE","360° Soft Line · 100g"],"203726006":["Conceptic Design Hookahs","HOOKAH COLLECTION","Conceptic Design Collections"],"204797021":["SATYR Brilliant Collection","SATYR • BRILLIANT SERIES","Brilliant Series · 100g"],"204797766":["SATYR Aroma Collection","SATYR • AROMA SERIES","Aroma Series · 100g"],"204797767":["SATYR Old School Shisha Tobacco","SATYR • OLD SCHOOL SERIES","Old School Series · 100g"],"204798011":["SATYR Shisha Tobacco","100G COLLECTION","SATYR Tobacco · 100g Collection"],"209510814":["All Products","THE COMPLETE MAGMA COLLECTION","The Complete Magma Collection"],"209706299":["Starway Shisha Tobacco","100G COLLECTION","Starway · 100g Collection"]};
  const labels = {'search products':'Search','my account':'Account','track orders':'Orders','favorites':'Favorites','shopping cart':'Cart'};
  const textChanges = new Map(), marked = new Map();
  const norm = s => String(s || '').replace(/\s+/g,' ').trim();
  const linkSelector = 'a,.footer__link,.ec-footer__link,[role="link"]';
  function replace(node, value) {
    if (node.nodeValue === value) return;
    const prev = textChanges.get(node);
    textChanges.set(node,{old:prev && node.nodeValue === prev.next ? prev.old : node.nodeValue,next:value});
    node.nodeValue = value;
  }
  function mark(el, name) {
    if (el.classList.contains(name)) return;
    el.classList.add(name);
    if (!marked.has(el)) marked.set(el,new Set());
    marked.get(el).add(name);
  }
  function reset() {
    for (const [node,v] of textChanges) if (node.isConnected && node.nodeValue===v.next) node.nodeValue=v.old;
    for (const [el,names] of marked) for (const name of names) el.classList.remove(name);
    textChanges.clear(); marked.clear();
  }
  let queued=false;
  function render() {
    queued=false;
    const active=mobile.matches && ['mobile-stage2-v1','mobile-stage2-v2','mobile-stage2-v3','mobile-stage3-v1','mobile-stage3-v2','mobile-stage3-v3','mobile-stage3-v4','mobile-stage3-v4-1','mobile-stage3-v4-2','mobile-stage3-v5','mobile-stage3-v5-1','mobile-stage3-v5-2','mobile-stage3-v5-3','mobile-stage3-v6','mobile-stage3-v6-1','mobile-stage3-v6-2','mobile-stage3-v6-3','mobile-stage3-v6-4','mobile-stage3-v6-5','mobile-stage3-v6-6','mobile-stage3-v6-7','mobile-stage3-v6-8'].includes(getComputedStyle(document.documentElement).getPropertyValue('--magma-external-css-test').trim());
    if (!active) {reset();return;}
    for (const node of textChanges.keys()) if (!node.isConnected) textChanges.delete(node);
    for (const el of marked.keys()) if (!el.isConnected) marked.delete(el);
    for (const store of document.querySelectorAll('.ec-store.ec-store__category-page')) {
      const id=Array.from(store.classList).map(c=>/^ec-store__category-page--(\d+)$/.exec(c)).find(Boolean);
      const entry=id && categoryMap[id[1]];
      if (!entry) continue;
      for (const h of store.querySelectorAll('.grid__description .magma-category-v81 h2')) {
        const tag=h.nextElementSibling;
        if (norm(h.textContent)!==entry[0] || !tag || tag.tagName!=='DIV' || tag.childNodes.length!==1 || tag.firstChild.nodeType!==3) continue;
        if (norm(tag.textContent)===entry[1]) replace(tag.firstChild,entry[2]);
      }
    }
    for (const footer of document.querySelectorAll('.ec-store:is(.ec-store__category-page,.ec-store__product-page) .ec-footer')) {
      const walker=document.createTreeWalker(footer,NodeFilter.SHOW_TEXT);
      let node;
      while ((node=walker.nextNode())) {
        const label=labels[norm(node.nodeValue).toLowerCase()];
        if (!label || !node.parentElement || node.parentElement.closest('svg,script,style')) continue;
        const link=node.parentElement.closest(linkSelector);
        if (!link || !footer.contains(link)) continue;
        replace(node,label);mark(link,'magma-stage2-utility');mark(node.parentElement,'magma-stage2-utility-label');
      }
    }
  }
  function schedule(){if(!queued){queued=true;requestAnimationFrame(render);}}
  function start(){
    new MutationObserver(schedule).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class']});
    if (mobile.addEventListener) mobile.addEventListener('change',schedule); else mobile.addListener(schedule);
    const link=document.getElementById('magma-external-css-diagnostic-v1');
    if(link) link.addEventListener('load',schedule,{once:true});
    schedule();
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',start,{once:true}); else start();
})();

/* MAGMA Stage 2.1: reversible mobile title presentation. */
(function stage21(){
  'use strict';
  if(window.__magmaStage21Titles)return;
  window.__magmaStage21Titles=true;
  const mobile=matchMedia('(max-width: 767px)');
  const selector='.ec-store.ec-store__category-page .grid-product';
  const entries=new Map();
  const norm=s=>String(s||'').replace(/\s+/g,' ').trim();
window.__mhOrderV4=(brand,model)=>!!(brand&&model);
window.__magmaTitlePartsV3=(()=>{
 const norm=s=>String(s||'').replace(/\s+/g,' ').trim();
 const stripDescriptor=s=>norm(s).replace(/\s+(?:(?:hookah\s+shisha|shisha\s+hookah|hookah|shisha)\s+tobacco)$/i,'').trim();
 const families=[
   ['Tangiers',['Tangiers Noir','Tangiers Burley','Tangiers F-Line','Tangiers']],
   ['Element',['Element Air','Element Earth','Element Water','Element Fire','Element']],
   ['SATYR',['SATYR Aroma Collection','SATYR Brilliant Collection','SATYR Old School Collection','SATYR Old School','SATYR']],
   ['Sarma',['Sarma Soft Line','Sarma Classic Line','Sarma Hard Line','Sarma 360° Soft Line','Sarma Classic']],
   ['Sarma',['Sarma']],
   ['Sebero Black Line',['Sebero Black Line']],['Sebero Classic Line',['Sebero Classic Line']],['Sebero',['Sebero']],
   ['Darkside Shake',['Darkside Shake']],['Darkside',['Darkside']],
   ['Al Fakher',['Al Fakher']],['Musthave',['Musthave','Must Have']],
   ['Adalya',['Adalya']],['Blackburn',['Blackburn']],['Bonche',['Bonche']],
   ['Starway',['Starway']],['Starline',['Starline']],['Deus',['Deus']],['Banger',['Banger']],
   ['Eternal Smoke',['Eternal Smoke']],['Sapphire Crown',['Sapphire Crown']],['Fumari',['Fumari']],
   ['Nakhla',['Nakhla']],['Serbetli',['Serbetli']],['Xperience',['Xperience']],['Severniy',['Severniy']]
 ];
 const starts=(text,prefix)=>text.slice(0,prefix.length).toLowerCase()===prefix.toLowerCase()&&/^[\s–—-]/.test(text.slice(prefix.length));
 const equal=(a,b)=>norm(a).toLowerCase()===norm(b).toLowerCase();
 const all=families.flatMap(([brand,aliases])=>aliases.map(prefix=>({brand,prefix,aliases}))).sort((a,b)=>b.prefix.length-a.prefix.length);
 const related=(a,b)=>equal(a,b)||starts(a,b)||starts(b,a);

 const collections={"795072710":["Element Strawberry Soda 200G","Element Air"],"795072711":["Element Milky Mouse 200G","Element Air"],"795072713":["Element Melon Holls 200G","Element Air"],"795072714":["Element Amazingreen 200G","Element Air"],"795072715":["Element Cherry Juice 200G","Element Air"],"795072716":["Element Buzina 200G","Element Air"],"795072717":["Element Blueberry Yogurt 200G","Element Air"],"795072718":["Element Berry Chups 200G","Element Air"],"795072719":["Element Bananerro 200G","Element Air"],"795072721":["Element Baikal 200G","Element Air"],"795072736":["Element Watermelon Holls 200G","Element Water"],"795072737":["Element Pomelo Grapefruit 200G","Element Water"],"795072738":["Element Green Skittlez 200G","Element Water"],"795072741":["Element Maui 200G","Element Earth"],"795074987":["Element Red Sorbet 200G","Element Air"],"795074988":["Element Marula 200G","Element Air"],"795074990":["Element Mangello 200G","Element Air"],"795074991":["Element Berrymore 200G","Element Air"],"795079899":["Element Pinacolada 200G","Element Air"],"795079900":["Element Maui 200G","Element Air"],"795079904":["Element Siberry 200G","Element Water"],"795079906":["Element Peony 200G","Element Water"],"795079907":["Element Moroz 200G","Element Water"],"795079908":["Element Lemongrass 200G","Element Water"],"795079910":["Element Captain Jack 200G","Element Water"],"795079911":["Element Pear 200G","Element Earth"],"795079912":["Element Fir 200G","Element Earth"],"795121012":["Element Grape Mint 200G","Element Air"],"795121013":["Element Ekzo 200G","Element Air"],"795121023":["Element Berrytale 200G","Element Air"],"795121029":["Element Wilberry Mors 200G","Element Water"],"795121030":["Element Wild Jam 200G","Element Water"],"795121031":["Element Tropicana 200G","Element Water"],"795121032":["Element Grape Drink 200G","Element Water"],"795121033":["Element Fruit Pulp 200G","Element Water"],"795121034":["Element Feijoa Lemonade 200G","Element Water"],"795121035":["Element Chak-Chak 200G","Element Water"],"795121037":["Element Raspberry 200G","Element Earth"],"795121038":["Element Grape Drink 200G","Element Earth"],"795121039":["Element Ekzo 200G","Element Earth"],"795126259":["Element Wildberry Mors 200G","Element Water"],"795126261":["Element Cola 200G","Element Water"],"799427743":["Tangiers Dark Cherry 100G","Tangiers Noir"],"799427744":["Tangiers Kashimir Peach 100G","Tangiers Noir"],"799427746":["Tangiers Lemon-Lime 100G","Tangiers Noir"],"799427747":["Tangiers Strawberry-Kiwi 100G","Tangiers Noir"],"799427748":["Tangiers Tropical Revenge 100G","Tangiers Noir"],"799443922":["Tangiers Green Apple Tea 100G","Tangiers Noir"],"799443931":["Tangiers Orange Soda 100G","Tangiers Noir"],"799443932":["Tangiers Peach Ice Tea 100G","Tangiers Noir"],"799443933":["Tangiers Sour Watermelon 100G","Tangiers Noir"],"799443951":["Tangiers Strawberry 100G","Tangiers F-Line"],"799443952":["Tangiers Melon Blend 100G","Tangiers F-Line"],"799444381":["Tangiers Cane Mint 100G","Tangiers Noir"],"799444496":["Tangiers Ginger Pear 100G","Tangiers Noir"],"799496258":["Tangiers Cane Mint 100G","Tangiers Burley"],"799496259":["Tangiers Blackberry 100G","Tangiers Burley"],"799496268":["Tangiers Passion Fruit 100G","Tangiers Burley"],"799496269":["Tangiers Prince Of Grey 100G","Tangiers Burley"],"799496274":["Tangiers Cool Strawberry 100G","Tangiers F-Line"],"799497752":["Tangiers Ololiuqui 100G","Tangiers Burley"],"799497753":["Tangiers Static Starlight 100G","Tangiers Burley"],"799498753":["Tangiers Kashimir Peach 100G","Tangiers Burley"],"799498756":["Tangiers Kashimir Cherry 100G","Tangiers F-Line"],"799498757":["Tangiers Orange Soda 100G","Tangiers F-Line"]};
 function collectionTitle(full,labels,scope){
   const m=/^(Element|Tangiers|Sarma|Xperience)\s+(?:[-–—]\s*)?(.+)$/i.exec(full);
   if(!m)return null;
   let model=m[2],brand='';
   const family=m[1].toLowerCase();
   if(family==='xperience'){brand='Xperience by Darkside';model=model.replace(/^by darkside\s+(?:[-–—]\s*)?/i,'');}
   else if(family==='sarma'){
     const line=/^(?:360°?\s+)?(Classic|Hard|Soft)(?: Line)?\s+(?:[-–—]\s*)?(.+)$/i.exec(model);
     if(!line)return null;
     brand='Sarma '+line[1][0].toUpperCase()+line[1].slice(1).toLowerCase()+' Line';model=line[2];
   }else{
     const choices=family==='element'?['Element Air','Element Earth','Element Water','Element Fire']:['Tangiers Noir','Tangiers Burley','Tangiers F-Line'];
     const explicit=choices.find(c=>starts(full,c));
     const label=choices.find(c=>labels.some(l=>equal(stripDescriptor(l),c)));
     const candidates=Object.entries(collections).filter(([,v])=>equal(v[0],full));
     const id=scope?.getAttribute?.('data-product-id')||scope?.querySelector?.('[data-product-id]')?.getAttribute('data-product-id');
     const href=scope?.querySelector?.('a[href*="-p"]')?.getAttribute('href')||'';
     const match=candidates.find(([k])=>k===id||new RegExp('-p'+k+'(?:[^0-9]|$)').test(href));
     brand=label||match?.[1][1]||explicit||(candidates.length===1?candidates[0][1][1]:'');
     if(!brand)return null;
     if(explicit&&explicit===brand)model=full.slice(explicit.length).replace(/^\s*[-–—]?\s*/,'');
   }
   if(!model||/^\d+\s*g$/i.test(model))return null;
   return {brand,flavor:model,redundant:labels.filter(l=>equal(stripDescriptor(l),brand)||equal(stripDescriptor(l),m[1])||equal(stripDescriptor(l)+' Line',brand))};
 }
 function parse(full,subtitles=[],scope){
   full=norm(full);
   if(!/\b\d+(?:[.,]\d+)?\s*(?:g|gr|grams)\b/i.test(full))return null;
   const descriptions=subtitles.map(norm).filter(Boolean);
   const collection=collectionTitle(full,descriptions,scope);
   if(collection)return collection;
   // Show the Sebero collection with the brand. Keep the catalog title untouched.
   const sebero=/^Sebero\s+(?:[-–—]\s*)?(.+?)\s+(\d+(?:[.,]\d+)?)\s*(?:g|gr|grams)$/i.exec(full);
   if(sebero){
     const lines={'black':'Black Line','classic':'Classic Line','arctic mix':'Arctic Mix'};
     const label=descriptions.map(stripDescriptor).map(x=>/^Sebero\s+(Black|Classic|Arctic Mix)(?: Line)?$/i.exec(x)).find(Boolean);
     const prefix=/^(Black|Classic|Arctic Mix)(?: Line)?\s+(?:[-–—]\s*)?(.+)$/i.exec(sebero[1]);
     const suffix=/^(.+?)\s+(Black|Classic|Arctic Mix) Line$/i.exec(sebero[1]);
     const key=(suffix?.[2]||label?.[1]||prefix?.[1]||'').toLowerCase();
     const name=suffix?.[1]||(prefix&&prefix[1].toLowerCase()===key?prefix[2]:sebero[1]);
     const line=lines[key];
     const flavor=[name,sebero[2]+'G'].filter(Boolean).join(' ');
     const redundant=descriptions.filter(x=>/^Sebero(?: (?:Black|Classic|Arctic Mix)(?: Line)?)?$/i.test(stripDescriptor(x)));
     return {brand:line?'Sebero '+line:'Sebero',flavor,redundant};
   }
   for(const item of all){
     if(!starts(full,item.prefix))continue;
     const model=full.slice(item.prefix.length).replace(/^\s*(?:[-–—]\s*)?/,'').trim();
     if(!model||/^\d+(?:[.,]\d+)?\s*(?:g|gr|grams)$/i.test(model))continue;
     // With a known brand prefix and gram weight, retain the original title's
     // full flavor wording, including parenthetical descriptions and weight.
     const redundant=descriptions.filter(sub=>{
       const short=stripDescriptor(sub).replace(/^SATYR Brillant Collection\b/i,'SATYR Brilliant Collection');
       return item.aliases.some(alias=>equal(short,alias)||equal(short,alias+' Hookah'))||
         (related(short,item.brand)&&/\b(?:hookah|shisha)\s+tobacco$/i.test(sub))||
         item.aliases.some(alias=>equal(short.replace(/\s+\d+\s*(?:g|gr|grams)$/i,''),alias));
     });
     // A descriptive non-brand subtitle is never hidden.
     return {brand:full.slice(0,item.prefix.length),flavor:model,redundant};
   }
   // Future brands can be inferred from a confirmed tobacco subtitle only
   // when the cleaned brand is an exact prefix of the actual product name.
   for(const sub of descriptions){
     if(!/\b(?:hookah|shisha)\s+tobacco$/i.test(sub))continue;
     const brand=stripDescriptor(sub);
     if(!brand||!starts(full,brand))continue;
     const flavor=full.slice(brand.length).replace(/^\s*(?:[-–—]\s*)?/,'').trim();
     if(flavor&&!/^\d+\s*g$/i.test(flavor))return {brand,flavor,redundant:[sub]};
   }
   return null;
 }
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
function mhSplitName(full){
 const pair=/^(.{1,55}?)\s+[-–—]\s+(.+)$/.exec(full.trim());
 if(pair&&!/^\d/.test(pair[1])&&!/^(?:\d+\s*(?:g|kg|mm)|hookah)$/i.test(pair[2]))return {brand:pair[1].trim(),model:pair[2].trim()};
 const known=/^(Alpha Hookah|Union Hookah|AGNI Hookah|Conceptic Design|Aeon Hookah|El Bomber|MattPear|Crown|Cosmo|ONMO|Cocoloco|Le Orange|XKah|Steamulation|Wookah|Moze|Vyro|Amotion|Maklaud|Hoob|Khalil Mamoon|DSH|Shishabucks|Kaloud|Provost|Japona|Na Grani|AEON|AGNI)(?:\s*[-–—]\s*|\s+)(.+)$/i.exec(full.trim());
 return known&&!/^(?:\d+\s*(?:g|kg|mm)|hookah)$/i.test(known[2])?{brand:known[1],model:known[2]}:null;
}
 function parts(value,label,scope){
   const full=norm(value);
   const parsed=parse(full,label?[label]:[],scope);
   if(parsed)return {brand:parsed.brand,model:parsed.flavor,shisha:true};
   const brand=stripDescriptor(label).replace(/^brand:\s*/i,'').replace(/\s+hookah charcoals$/i,'');
   const model=modelOnly(full,brand);
   return model===full?mhSplitName(full):{brand,model};
 }











 return {parse,parts,equal};
})();
  function displayName(full,brand){
    full=norm(full);brand=norm(brand);
    if(!full||!brand)return null;
    const clean=brand.replace(/\s+(?:hookah\s+shisha\s+tobacco|shisha\s+hookah\s+tobacco|hookah\s+tobacco|shisha\s+tobacco|hookah\s+charcoals)$/i,'');
    const candidates=[...new Set([brand,clean,brand.replace(/\s+hookah$/i,'')])].filter(Boolean).sort((a,b)=>b.length-a.length);
    for(const prefix of candidates){
      if(full.slice(0,prefix.length).toLowerCase()!==prefix.toLowerCase()||!(/^[\s–—-]/.test(full.slice(prefix.length))))continue;
      let model=full.slice(prefix.length).replace(/^\s*(?:[-–—]\s*)?/,'').trim();
      let line=clean;
      
      if(model)return {brand:line,model};
    }
    return null;
  }
  function splitDetails(split,version){
  if(!['mobile-stage2-v3','mobile-stage3-v1','mobile-stage3-v2','mobile-stage3-v3','mobile-stage3-v4','mobile-stage3-v4-1','mobile-stage3-v4-2','mobile-stage3-v5','mobile-stage3-v5-1','mobile-stage3-v5-2','mobile-stage3-v5-3','mobile-stage3-v6','mobile-stage3-v6-1','mobile-stage3-v6-2','mobile-stage3-v6-3','mobile-stage3-v6-4','mobile-stage3-v6-5','mobile-stage3-v6-6','mobile-stage3-v6-7','mobile-stage3-v6-8'].includes(version))return split;
  const match=/^(.+?)\s+(\([^()]+\))$/.exec(split.model);
  return match?{brand:split.brand,model:match[1].trim(),variant:match[2]}:split;
}
  function remove(title,record){
    record.visual.remove();
    title.classList.remove('magma-stage21-title');
    record.subtitle.classList.remove('magma-stage21-duplicate');
    entries.delete(title);
  }
  let queued=false;
  function render(){
    queued=false;
    const version=getComputedStyle(document.documentElement).getPropertyValue('--magma-external-css-test').trim();
    const active=mobile.matches&&['mobile-stage2-v2','mobile-stage2-v3','mobile-stage3-v1','mobile-stage3-v2','mobile-stage3-v3','mobile-stage3-v4','mobile-stage3-v4-1','mobile-stage3-v4-2','mobile-stage3-v5','mobile-stage3-v5-1','mobile-stage3-v5-2','mobile-stage3-v5-3','mobile-stage3-v6','mobile-stage3-v6-1','mobile-stage3-v6-2','mobile-stage3-v6-3','mobile-stage3-v6-4','mobile-stage3-v6-5','mobile-stage3-v6-6','mobile-stage3-v6-7','mobile-stage3-v6-8'].includes(version);
    for(const [title,record] of entries){
      const full=norm(Array.from(title.childNodes).filter(n=>n.nodeType===3).map(n=>n.nodeValue).join(''));
      if(!active||record.version!==version||!title.isConnected||!record.visual.isConnected||!record.subtitle.isConnected||!title.closest(selector)||full!==record.full||norm(record.subtitle.textContent)!==record.brand||title.children.length!==1||title.firstElementChild!==record.visual)remove(title,record);
    }
    if(!active)return;
    for(const card of document.querySelectorAll(selector)){
      const title=card.querySelector('.grid-product__title-inner');
      const subtitle=card.querySelector('.grid-product__subtitle');
      if(!title||!subtitle||entries.has(title)||title.children.length||!norm(title.textContent))continue;
      const full=norm(title.textContent),brand=norm(subtitle.textContent);
      const parsed=displayName(full,brand);
      if(!parsed)continue;
      const split=window.__mhOrderV4(parsed.brand,parsed.model)?{brand:parsed.model,model:parsed.brand}:splitDetails(parsed,version);
      const visual=document.createElement('span');
      visual.className='magma-stage21-display';
      visual.setAttribute('aria-hidden','true');
      for(const [part,value] of Object.entries(split)){
        const span=document.createElement('span');
        span.className='magma-stage21-'+part;
        span.textContent=value;
        visual.appendChild(span);
      }
      title.appendChild(visual);
      title.classList.add('magma-stage21-title');
      subtitle.classList.add('magma-stage21-duplicate');
      entries.set(title,{visual,subtitle,full,brand,version});
    }
  }
  function schedule(){if(!queued){queued=true;requestAnimationFrame(render);}}
  function start(){
    new MutationObserver(schedule).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class']});
    if(mobile.addEventListener)mobile.addEventListener('change',schedule);else mobile.addListener(schedule);
    const link=document.getElementById('magma-external-css-diagnostic-v1');
    if(link)link.addEventListener('load',schedule,{once:true});
    schedule();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();

/* Stage 3.1: derive color only from exact native stock text. */
(function stage3Stock(){
  'use strict';
function classify(value){
  const s=String(value||'').replace(/\s+/g,' ').trim();
  if(/^in stock[.!]?$/i.test(s))return 'in-stock';
  if(/^only \d+ (?:items? )?(?:left in stock|left|in stock)[.!]?$/i.test(s)||/^(?:limited stock|low stock)[.!]?$/i.test(s))return 'limited';
  if(/^(?:out of stock|sold out)[.!]?$/i.test(s))return 'out-of-stock';
  return null;
}
  if(window.__magmaStage3Stock)return;
  window.__magmaStage3Stock=true;
  const mobile=matchMedia('(max-width:767px)');
  const attr='data-magma-stage3-stock';
  const selector='.ec-store.ec-store__product-page .product-details__sidebar .details-product-purchase__place';
  let queued=false;
  function render(){
    queued=false;
    const active=mobile.matches&&['mobile-stage3-v1','mobile-stage3-v2','mobile-stage3-v3','mobile-stage3-v4','mobile-stage3-v4-1','mobile-stage3-v4-2','mobile-stage3-v5','mobile-stage3-v5-1','mobile-stage3-v5-2','mobile-stage3-v5-3','mobile-stage3-v6','mobile-stage3-v6-1','mobile-stage3-v6-2','mobile-stage3-v6-3','mobile-stage3-v6-4','mobile-stage3-v6-5','mobile-stage3-v6-6','mobile-stage3-v6-7','mobile-stage3-v6-8'].includes(getComputedStyle(document.documentElement).getPropertyValue('--magma-external-css-test').trim());
    for(const el of document.querySelectorAll('['+attr+']')){
      if(!active||!el.matches(selector))el.removeAttribute(attr);
    }
    if(!active)return;
    for(const el of document.querySelectorAll(selector)){
      const state=classify(el.textContent);
      if(state){if(el.getAttribute(attr)!==state)el.setAttribute(attr,state);}
      else if(el.hasAttribute(attr))el.removeAttribute(attr);
    }
  }
  function schedule(){if(!queued){queued=true;requestAnimationFrame(render);}}
  function start(){
    new MutationObserver(schedule).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class']});
    if(mobile.addEventListener)mobile.addEventListener('change',schedule);else mobile.addListener(schedule);
    const link=document.getElementById('magma-external-css-diagnostic-v1');
    if(link)link.addEventListener('load',schedule,{once:true});
    schedule();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();

/* Stage 3.2 — guarded mobile sharing and description refinements. */
(function stage32(){
  'use strict';
function productLink(candidate,id){
  const match=/^(https:\/\/(?:www\.)?magmahookah\.com\/online-store\/[^?#]+-p(\d+)\/?)(?:[?#].*)?$/i.exec(String(candidate||''));
  return match&&(!id||match[2]===String(id))?match[1]:null;
}
  if(window.__magmaStage32)return;window.__magmaStage32=true;
  const mobile=matchMedia('(max-width:767px)'), selector='.ec-store.ec-store__product-page';
  const sections=new Map(),shares=new Map(),changes=new Map();
  const norm=s=>String(s||'').replace(/\s+/g,' ').trim();
  const icons={
    instagram:'<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5h.01" stroke-width="3"/>',
    facebook:'<path d="M14 21v-8h3l.5-3H14V8c0-1 .4-2 2-2h2V3h-3c-3 0-5 2-5 5v2H7v3h3v8z"/>',
    link:'<path d="M10 13a5 5 0 0 0 7 .5l3-3a5 5 0 0 0-7-7l-2 2M14 11a5 5 0 0 0-7-.5l-3 3a5 5 0 0 0 7 7l2-2"/>'
  };
  function facebook(native){return Array.from(native.querySelectorAll('a.ec-likely__widget')).find(a=>/facebook/i.test(a.className+' '+(a.getAttribute('href')||'')+' '+(a.getAttribute('aria-label')||'')));}
  function url(store,native){
    const id=Array.from(store.classList).map(x=>/^ec-store__product-page--(\d+)$/.exec(x)).find(Boolean)?.[1];
    const fb=facebook(native);
    if(fb)try{const u=new URL(fb.href,location.href);if(/(^|\.)facebook\.com$/i.test(u.hostname)){const p=productLink(u.searchParams.get('u')||u.searchParams.get('href'),id);if(p)return p;}}catch(_){}
    try{const p=productLink(window.top.location.href,id);if(p)return p;}catch(_){}
    const p=productLink(location.href,id);if(p)return p;
    if(id)for(const candidate of [document.referrer,document.querySelector('link[rel="canonical"]')?.href]){const p=productLink(candidate,id);if(p)return p;}
    return null;
  }
  async function copy(link,status,ig){
    try{if(!navigator.clipboard?.writeText)throw Error('unavailable');await navigator.clipboard.writeText(link);status.textContent=ig?'Link copied. Open Instagram and paste it into a message.':'Product link copied.';}
    catch(_){status.textContent='Copy this product link manually:';const f=document.createElement('input');f.type='text';f.readOnly=true;f.value=link;f.setAttribute('aria-label','Product link');f.style.cssText='width:100%;box-sizing:border-box;margin-top:6px;font-size:16px;';status.appendChild(f);f.focus();f.select();}
  }
  function removeShare(m,r){r.row.remove();r.status.remove();m.classList.remove('magma-stage32-share-ready');shares.delete(m);}
  function descriptions(store){
    for(const section of store.querySelectorAll('.product-details__description .magma-layout-v81 > section')){
      const h=section.querySelector(':scope > h3'),label=norm(h?.textContent).toLowerCase();
      const name=label==='product compatibility'?'magma-stage32-compat':label==='package contents'?'magma-stage32-package':label==='frequently asked questions'&&section.children.length===1&&norm(section.textContent)===norm(h.textContent)?'magma-stage32-empty-faq':null;
      const prev=sections.get(section);
      if(prev===name)continue;
      if(prev){section.classList.remove(prev);sections.delete(section);}
      if(name){section.classList.add(name);sections.set(section,name);}
    }
    for(const layout of store.querySelectorAll('.product-details__description .magma-layout-v81')){
      const values=new Set(Array.from(layout.querySelectorAll('.magma-spec-v81 td,.magma-spec-v81 th'),x=>norm(x.textContent)));
      for(const e of layout.querySelectorAll('.magma-glance-v81 > div > div:nth-child(2)')){
        if(e.childNodes.length!==1||e.firstChild.nodeType!==3)continue;
        const n=e.firstChild,old=norm(n.nodeValue);
        if(changes.has(n)){const rec=changes.get(n);if(n.nodeValue!==rec.next){changes.delete(n);}else if(!values.has(norm(rec.old))){n.nodeValue=rec.old;changes.delete(n);}else continue;}
        if(values.has(old)&&/ \(Brand Listing\)$/i.test(old)){const short=old.replace(/ \(Brand Listing\)$/i,'');changes.set(n,{old:n.nodeValue,next:short});n.nodeValue=short;}
      }
    }
  }
  function share(store){
    const m=store.querySelector('.product-details__sidebar .details-product-share');if(!m)return;
    const native=m.querySelector('.details-product-share__buttons'),prev=shares.get(m);
    if(!native||!facebook(native)||!url(store,native)){if(prev)removeShare(m,prev);return;}
    if(prev&&prev.native===native&&prev.row.isConnected&&prev.status.isConnected)return;
    if(prev)removeShare(m,prev);
    const row=document.createElement('div');row.className='magma-stage32-share-row';row.setAttribute('role','group');row.setAttribute('aria-label','Share this product');
    const status=document.createElement('div');status.className='magma-stage32-share-status';status.setAttribute('role','status');
    for(const [key,label] of [['instagram','Instagram — share menu or copy link'],['facebook','Share on Facebook'],['link','Copy product link']]){
      const b=document.createElement('button');b.type='button';b.title=label;b.setAttribute('aria-label',label);b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">'+icons[key]+'</svg>';
      b.addEventListener('click',async()=>{
        status.textContent='';const current=m.querySelector('.details-product-share__buttons');const link=current&&url(store,current);
        if(!link){status.textContent='Product link unavailable. Reopen the product page.';return;}
        if(key==='facebook'){const a=facebook(current);if(a)a.click();else status.textContent='Facebook sharing is unavailable.';}
        else if(key==='instagram'){if(typeof navigator.share==='function'){try{await navigator.share({url:link});return;}catch(e){if(e?.name==='AbortError')return;}}await copy(link,status,true);}
        else await copy(link,status,false);
      });row.appendChild(b);
    }
    m.append(row,status);m.classList.add('magma-stage32-share-ready');shares.set(m,{native,row,status});
  }
  let pending=false;
  function render(){
    pending=false;const active=mobile.matches&&['mobile-stage3-v2','mobile-stage3-v3','mobile-stage3-v4','mobile-stage3-v4-1','mobile-stage3-v4-2','mobile-stage3-v5','mobile-stage3-v5-1','mobile-stage3-v5-2','mobile-stage3-v5-3','mobile-stage3-v6','mobile-stage3-v6-1','mobile-stage3-v6-2','mobile-stage3-v6-3','mobile-stage3-v6-4','mobile-stage3-v6-5','mobile-stage3-v6-6','mobile-stage3-v6-7','mobile-stage3-v6-8'].includes(getComputedStyle(document.documentElement).getPropertyValue('--magma-external-css-test').trim());
    for(const [s,name] of sections)if(!active||!s.isConnected||!s.closest(selector)){s.classList.remove(name);sections.delete(s);}
    for(const [m,r] of shares)if(!active||!m.isConnected||!m.closest(selector))removeShare(m,r);
    for(const [n,r] of changes)if(!active||!n.isConnected||!n.parentElement?.closest(selector)){if(n.isConnected&&n.nodeValue===r.next)n.nodeValue=r.old;changes.delete(n);}
    if(active)for(const store of document.querySelectorAll(selector)){descriptions(store);share(store);}
  }
  function schedule(){if(!pending){pending=true;requestAnimationFrame(render);}}
  function start(){new MutationObserver(schedule).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class','href']});if(mobile.addEventListener)mobile.addEventListener('change',schedule);else mobile.addListener(schedule);const link=document.getElementById('magma-external-css-diagnostic-v1');if(link)link.addEventListener('load',schedule,{once:true});window.addEventListener('pageshow',schedule);window.addEventListener('popstate',schedule);schedule();}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();

/* Stage 3.3: adjacent native Favorite, with safe fallback. */
(function stage33(){
  'use strict';
  if(window.__magmaStage33)return;
  window.__magmaStage33=true;
  const mobile=matchMedia('(max-width:767px)');
  const root='.ec-store.ec-store__product-page .product-details__sidebar';
  const norm=x=>String(x||'').replace(/\s+/g,' ').trim();
  const states=new Map();
  function getPair(sidebar){
    const fav=sidebar.querySelector('.product-details__product-favorites,.product-details__favorites,.product-details-module[class*="favorite"],.details-product-favorites,.details-product-favorite');
    const cart=sidebar.querySelector('.details-product-purchase__add-buttons');
    if(!cart||!fav||cart.contains(fav)||fav.contains(cart))return null;
    const btn=fav.querySelector('.form-control__button');
    if(!btn||!btn.querySelector('svg'))return null;
    const label=norm(btn.textContent)||norm(btn.getAttribute('aria-label'));
    if(!/^(?:add to favorites?|remove from favorites?|favorite|favorites|favorited|saved|remove favorite)$/i.test(label))return null;
    let a=cart,b=fav;
    while(a.parentElement&&a.parentElement!==sidebar&&!a.parentElement.contains(fav))a=a.parentElement;
    while(b.parentElement&&b.parentElement!==sidebar&&!b.parentElement.contains(cart))b=b.parentElement;
    const parent=a.parentElement;
    if(!parent||parent!==b.parentElement||a.nextElementSibling!==b||a.contains(fav)||b.contains(cart))return null;
    const c=a.querySelectorAll('.form-control__button'),f=b.querySelectorAll('.form-control__button');
    if(c.length!==1||f.length!==1||!/^add to (?:cart|bag)$/i.test(norm(c[0].textContent))||a.querySelector('select,input:not([type=hidden]),textarea')||b.querySelector('select,input,textarea'))return null;
    const labels=Array.from(b.querySelectorAll('.product-details-module__title,.details-product-favorites__title')).filter(e=>/^save this product for later$/i.test(norm(e.textContent)));
    return {parent,a,b,btn,label,labels};
  }
  function remove(sidebar,r){
    r.parent.classList.remove('magma-stage33-pair');r.a.classList.remove('magma-stage33-cart');r.b.classList.remove('magma-stage33-fav');
    for(const l of r.labels)l.classList.remove('magma-stage33-fav-label');
    if(r.owned&&r.btn.getAttribute('aria-label')===r.label)r.btn.removeAttribute('aria-label');
    states.delete(sidebar);
  }
  let queued=false;
  function render(){
    queued=false;
    const active=mobile.matches&&getComputedStyle(document.documentElement).getPropertyValue('--magma-external-css-test').trim()==='mobile-stage3-v3';
    for(const [s,r] of states){
      const p=active&&s.isConnected&&s.matches(root)?getPair(s):null;
      if(!p||p.parent!==r.parent||p.a!==r.a||p.b!==r.b||p.btn!==r.btn||p.labels.length!==r.labels.length||p.labels.some((v,i)=>v!==r.labels[i]))remove(s,r);
      else if(r.owned&&r.label!==p.label&&r.btn.getAttribute('aria-label')===r.label){r.btn.setAttribute('aria-label',p.label);r.label=p.label;}
    }
    if(!active)return;
    for(const s of document.querySelectorAll(root)){
      if(states.has(s))continue;
      const p=getPair(s);if(!p)continue;
      p.owned=!p.btn.hasAttribute('aria-label');if(p.owned)p.btn.setAttribute('aria-label',p.label);
      p.parent.classList.add('magma-stage33-pair');p.a.classList.add('magma-stage33-cart');p.b.classList.add('magma-stage33-fav');for(const l of p.labels)l.classList.add('magma-stage33-fav-label');states.set(s,p);
    }
  }
  function schedule(){if(!queued){queued=true;requestAnimationFrame(render);}}
  function start(){new MutationObserver(schedule).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class','aria-label']});if(mobile.addEventListener)mobile.addEventListener('change',schedule);else mobile.addListener(schedule);const l=document.getElementById('magma-external-css-diagnostic-v1');if(l)l.addEventListener('load',schedule,{once:true});schedule();}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();

/* Stage 3.4: use inspected native add, saved and view favorite controls without replacing them. */
(function stage34(){
  'use strict';
  if(window.__magmaStage34)return;
  window.__magmaStage34=true;
  const mobile=matchMedia('(max-width:767px)');
  const root='.ec-store.ec-store__product-page .product-details__sidebar';
  const marked=new Map();
  const norm=x=>String(x||'').replace(/\s+/g,' ').trim();
  const favoriteControls='.favorite-product__button-add,.favorite-product__button-saved,.favorite-product__button-view';
  function visible(el,stop){
    if(!el||!el.getClientRects().length)return false;
    for(let e=el;e&&e!==stop;e=e.parentElement){
      const s=getComputedStyle(e);
      if(e.hidden||s.display==='none'||s.visibility==='hidden'||s.visibility==='collapse'||s.opacity==='0')return false;
    }
    return true;
  }
  function pair(sidebar,desired){
    const a=sidebar.querySelector(':scope > .product-details__action-panel.details-product-purchase');
    const f=sidebar.querySelector(':scope > .product-details__product-like.favorite-product');
    if(!a||!f||a.nextElementSibling!==f)return;
    const cart=a.querySelector('.details-product-purchase__add-buttons .details-product-purchase__add-to-bag > button.form-control__button');
    if(!visible(cart,sidebar)||!/^add to (?:cart|bag)$/i.test(norm(cart.textContent)))return;
    if(Array.from(a.querySelectorAll('button.form-control__button')).filter(b=>visible(b,sidebar)).length!==1)return;
    if(Array.from(a.querySelectorAll('select,input:not([type=hidden]),textarea')).some(e=>visible(e,sidebar)))return;
    const content=f.querySelector(':scope > .product-details-module__content');
    if(!content||f.querySelectorAll(':scope > .product-details-module__content').length!==1)return;
    const wrappers=Array.from(content.children).filter(e=>e.matches(favoriteControls));
    const hearts=wrappers.filter(e=>e.matches('.favorite-product__button-add,.favorite-product__button-saved'));
    if(!hearts.length||hearts.some(e=>e.querySelectorAll('button.form-control__button').length!==1||!e.querySelector('button svg')))return;
    const shown=hearts.filter(e=>visible(e.querySelector('button'),sidebar));
    if(shown.length!==1)return;
    const heading=[];
    for(const e of [...Array.from(f.children).filter(e=>e!==content),...Array.from(content.children).filter(e=>!wrappers.includes(e))]){
      if(/^save this product for later$/i.test(norm(e.textContent))&&!e.querySelector('a,button,input,select,textarea,[role="button"]'))heading.push(e);
      else if(getComputedStyle(e).display!=='none')return;
    }
    const view=wrappers.find(e=>e.matches('.favorite-product__button-view'));
    if(view&&wrappers.indexOf(view)<wrappers.indexOf(shown[0]))return;
    if(Array.from(f.querySelectorAll('button,a,input,textarea,select,[role="button"]')).some(e=>!wrappers.some(w=>w.contains(e))&&visible(e,sidebar)))return;
    desired.set(sidebar,'magma-stage34-pair');
    for(const h of heading)desired.set(h,'magma-stage34-fav-heading');
  }
  function share(sidebar,desired){
    const m=sidebar.querySelector('.details-product-share.magma-stage32-share-ready');
    const native=m?.querySelector('.details-product-share__buttons');
    const row=m?.querySelector(':scope > .magma-stage32-share-row');
    if(!native||!row)return;
    const content=Array.from(m.children).find(e=>e!==native&&e.contains(native));
    if(content&&norm(content.textContent)===norm(native.textContent)&&Array.from(content.querySelectorAll('button,a,input,textarea,select,[role="button"]')).every(e=>native.contains(e)))desired.set(content,'magma-stage34-empty-share-content');
  }
  let queued=false;
  function render(){
    queued=false;
    const desired=new Map();
    const active=mobile.matches&&['mobile-stage3-v4','mobile-stage3-v4-1','mobile-stage3-v4-2','mobile-stage3-v5','mobile-stage3-v5-1','mobile-stage3-v5-2','mobile-stage3-v5-3','mobile-stage3-v6','mobile-stage3-v6-1','mobile-stage3-v6-2','mobile-stage3-v6-3','mobile-stage3-v6-4','mobile-stage3-v6-5','mobile-stage3-v6-6','mobile-stage3-v6-7','mobile-stage3-v6-8'].includes(getComputedStyle(document.documentElement).getPropertyValue('--magma-external-css-test').trim());
    if(active)for(const sidebar of document.querySelectorAll(root)){pair(sidebar,desired);share(sidebar,desired);}
    for(const [el,name] of marked){if(desired.get(el)!==name){el.classList.remove(name);marked.delete(el);}}
    for(const [el,name] of desired){if(marked.get(el)!==name||!el.classList.contains(name)){el.classList.add(name);marked.set(el,name);}}
  }
  function schedule(){if(!queued){queued=true;requestAnimationFrame(render);}}
  function start(){
    new MutationObserver(schedule).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class','style','hidden','aria-hidden','disabled']});
    if(mobile.addEventListener)mobile.addEventListener('change',schedule);else mobile.addListener(schedule);
    const l=document.getElementById('magma-external-css-diagnostic-v1');if(l)l.addEventListener('load',schedule,{once:true});
    window.addEventListener('pageshow',schedule);schedule();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();

/* Stage 3.5: narrowly mark native mobile review, share and breadcrumb content. */
(function stage35(){
  'use strict';
  if(window.__magmaStage35)return;
  window.__magmaStage35=true;
  const mobile=matchMedia('(max-width:767px)');
  const storeSelector='.ec-store.ec-store__product-page';
  const marks=new Map();
  const reviewCopy=new Map();
  const splitHeadings=new Map();
  function restoreSplit(el,rec){
    if(rec.node.nodeValue===rec.label)rec.node.nodeValue=rec.old;
    for(const e of rec.added)e.remove();
    el.removeAttribute('data-magma-review-title-split');
    splitHeadings.delete(el);
  }
  function splitReviewHeading(h,store,name){
    const existing=splitHeadings.get(h);
    const title=store.querySelector('.product-details__sidebar .product-details__product-title');
    const brand=title?.getAttribute('data-magma-stage36-brand');
    const model=title?.getAttribute('data-magma-stage36-model');
    if(existing){
      if(existing.brand===brand&&existing.model===model&&existing.node.nodeValue===existing.label&&existing.added.every(e=>h.contains(e)))return true;
      restoreSplit(h,existing);
    }
    if(!brand||!model||norm(title.textContent)!==name)return false;
    const walker=document.createTreeWalker(h,NodeFilter.SHOW_TEXT),nodes=[];
    while(walker.nextNode())if(norm(walker.currentNode.nodeValue))nodes.push(walker.currentNode);
    if(nodes.length!==1||norm(nodes[0].nodeValue)!==norm(h.textContent))return false;
    const node=nodes[0],parent=node.parentNode;
    if(!parent)return false;
    const old=reviewCopy.get(node)?.old??node.nodeValue;
    reviewCopy.delete(node);
    const label='Customer Reviews: ';
    const b=document.createElement('span');b.className='magma-review-brand';b.textContent=title.hasAttribute('data-mh-first')?model:brand;
    const m=document.createElement('span');m.className='magma-review-model';m.textContent=title.hasAttribute('data-mh-first')?brand:model;
    const space=document.createTextNode(' ');
    const added=[b,space,m],anchor=node.nextSibling;
    node.nodeValue=label;
    for(const e of added)parent.insertBefore(e,anchor);
    h.setAttribute('data-magma-review-title-split','');
    splitHeadings.set(h,{node,old,label,brand,model,added});
    return true;
  }
  const newEmpty='No reviews yet. Be the first to share your experience after purchasing this product.';
  function rewriteReview(el,value){
    if(!el)return;
    const old=norm(el.textContent);
    if(old===norm(value))return;
    const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);
    const nodes=[];while(walker.nextNode())if(norm(walker.currentNode.nodeValue))nodes.push(walker.currentNode);
    if(nodes.length!==1||norm(nodes[0].nodeValue)!==old)return;
    const n=nodes[0];reviewCopy.set(n,{old:n.nodeValue,value,el});n.nodeValue=value;el.setAttribute('data-magma-review-copy','');
  }
  function restoreReviewCopy(){for(const [n,o] of reviewCopy){if(n.nodeValue===o.value)n.nodeValue=o.old;o.el.removeAttribute('data-magma-review-copy');}reviewCopy.clear();}
  const norm=x=>String(x||'').replace(/\s+/g,' ').trim();
  const interactive='a,button,input,textarea,select,[role="button"],[role="link"]';
  function minimalText(root,test){
    return Array.from(root.querySelectorAll('h1,h2,h3,h4,h5,div,p,span,li')).filter(e=>test(norm(e.textContent))&&!Array.from(e.children).some(c=>test(norm(c.textContent))));
  }
  function share(store,wanted){
    for(const m of store.querySelectorAll('.product-details__sidebar .details-product-share.magma-stage32-share-ready')){
      const native=m.querySelector('.details-product-share__buttons'),row=m.querySelector(':scope > .magma-stage32-share-row');
      if(!native||!row)continue;
      for(const h of minimalText(m,t=>/^share this product with your friends[.!]?$/i.test(t)))if(!h.closest('.details-product-share__buttons')&&!h.querySelector(interactive))wanted.set(h,'magma-stage35-share-heading');
      for(let e=native.parentElement;e&&e!==m;e=e.parentElement){
        if(e.contains(row)||norm(e.textContent)!==norm(native.textContent)||Array.from(e.querySelectorAll(interactive)).some(x=>!native.contains(x)))break;
        wanted.set(e,'magma-stage35-empty-share-wrapper');
      }
    }
  }
  function crumbs(store,wanted){
    for(const root of store.querySelectorAll('.ec-breadcrumbs,.breadcrumbs')){
      for(const e of root.querySelectorAll('span,i,div')){
        if(e.children.length||norm(e.textContent)!=='/'||e.closest(interactive)||e.hasAttribute('tabindex'))continue;
        wanted.set(e,'magma-stage35-crumb-separator');
      }
    }
  }
  function reviews(store,wanted){
    const excluded='.product-details__sidebar,.product-details__gallery,.product-details__description,.magma-layout-v81,.ec-footer,.grid-product,.review-item';
    const heads=minimalText(store,t=>/^customer reviews(?:\s+on|\s+for|:|\s*$)/i.test(t)&&t.length<250).filter(e=>!e.closest(excluded)&&!e.closest(interactive)&&!e.querySelector(interactive));
    for(const h of heads){
      for(let e=h.parentElement;e&&e!==store;e=e.parentElement){
        if(e.matches(excluded)||e.querySelector(excluded.replace(',.review-item','')))break;
        if(!/^(DIV|SECTION|ARTICLE|ASIDE)$/.test(e.tagName))continue;
        const verified=minimalText(e,t=>/^(?:reviews only from verified customers|reviews from verified customers only)[.!]?$/i.test(t))[0];
        const empty=minimalText(e,t=>/^no reviews yet(?:[.!]|\s|$)/i.test(t)&&t.length<350)[0];
        const review=e.querySelector('.review-item');
        if(!verified||(!empty&&!review))continue;
        if(!norm(e.textContent).startsWith(norm(h.textContent)))continue;
        if(empty&&!review){
          const leftover=norm(e.textContent).replace(norm(h.textContent),'').replace(norm(verified.textContent),'').replace(norm(empty.textContent),'').trim();
          if(leftover.length>8)continue;
        }
        wanted.set(e,'magma-stage35-reviews');
        wanted.set(h,'magma-stage35-review-heading');
        wanted.set(verified,'magma-stage35-review-verified');
        if(empty)wanted.set(empty,'magma-stage35-review-empty');
        if(['mobile-stage3-v6-7','mobile-stage3-v6-8'].includes(getComputedStyle(document.documentElement).getPropertyValue('--magma-external-css-test').trim())){
          const name=norm(h.textContent).replace(/^customer reviews(?:\s+(?:on|for)\s+|:\s*)/i,'').replace(/^[“\u0022]|[”\u0022]$/g,'').trim();
          if(name&&!/^customer reviews$/i.test(name)&&!(getComputedStyle(document.documentElement).getPropertyValue('--magma-external-css-test').trim()==='mobile-stage3-v6-8'&&splitReviewHeading(h,store,name)))rewriteReview(h,'Customer Reviews:\n'+name);
          rewriteReview(verified,'Reviews from verified customers only');
          if(empty)rewriteReview(empty,newEmpty);
        }
        break;
      }
    }
  }
  let pending=false;
  function render(){
    pending=false;
    const wanted=new Map();
    const reviewVersion=getComputedStyle(document.documentElement).getPropertyValue('--magma-external-css-test').trim();
    for(const [el,rec] of splitHeadings)if(!mobile.matches||reviewVersion!=='mobile-stage3-v6-8'||!el.isConnected||rec.node.nodeValue!==rec.label||!rec.added.every(e=>el.contains(e)))restoreSplit(el,rec);
    if(!mobile.matches||!['mobile-stage3-v6-7','mobile-stage3-v6-8'].includes(reviewVersion))restoreReviewCopy();
    else for(const [n,o] of reviewCopy)if(!n.isConnected||n.nodeValue!==o.value){o.el.removeAttribute('data-magma-review-copy');reviewCopy.delete(n);}
    if(mobile.matches&&['mobile-stage3-v5','mobile-stage3-v5-1','mobile-stage3-v5-2','mobile-stage3-v5-3','mobile-stage3-v6','mobile-stage3-v6-1','mobile-stage3-v6-2','mobile-stage3-v6-3','mobile-stage3-v6-4','mobile-stage3-v6-5','mobile-stage3-v6-6','mobile-stage3-v6-7','mobile-stage3-v6-8'].includes(getComputedStyle(document.documentElement).getPropertyValue('--magma-external-css-test').trim())){
      for(const store of document.querySelectorAll(storeSelector)){share(store,wanted);crumbs(store,wanted);reviews(store,wanted);}
    }
    for(const [el,name] of marks)if(wanted.get(el)!==name){el.classList.remove(name);marks.delete(el);}
    for(const [el,name] of wanted)if(marks.get(el)!==name||!el.classList.contains(name)){el.classList.add(name);marks.set(el,name);}
  }
  function schedule(){if(!pending){pending=true;requestAnimationFrame(render);}}
  function start(){
    new MutationObserver(schedule).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class','data-magma-stage36-brand','data-magma-stage36-model']});
    if(mobile.addEventListener)mobile.addEventListener('change',schedule);else mobile.addListener(schedule);
    const link=document.getElementById('magma-external-css-diagnostic-v1');if(link)link.addEventListener('load',schedule,{once:true});
    window.addEventListener('pageshow',schedule);schedule();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();

/* Stage 3.5.1: preserve native links; separate exact current product from category trail. */
(function stage351(){
  'use strict';
  if(window.__magmaStage351)return;
  window.__magmaStage351=true;
  const mobile=matchMedia('(max-width:767px)');
  const selector='.ec-store.ec-store__product-page';
  const trailSelector='.ec-breadcrumbs,.breadcrumbs';
  const norm=s=>String(s||'').replace(/\s+/g,' ').trim();
  const marks=new Map();
  function add(wanted,el,name){
    if(!el)return;
    if(!wanted.has(el))wanted.set(el,new Set());
    wanted.get(el).add(name);
  }
  function scan(store,wanted){
    const title=norm(store.querySelector('.product-details__product-title')?.textContent);
    if(!title)return;
    for(const trail of store.querySelectorAll(trailSelector)){
      if(trail.parentElement?.closest(trailSelector)||!trail.querySelector('a'))continue;
      const nodes=Array.from(trail.querySelectorAll('.magma-current-crumb-v86,[aria-current="page"],.ec-breadcrumbs__item,.breadcrumbs__item,li,span,a'));
      let current=nodes.find(e=>e.matches('.magma-current-crumb-v86')&&norm(e.textContent)===title)
        ||nodes.find(e=>norm(e.textContent)===title&&e.matches('[aria-current="page"],.ec-breadcrumbs__item,.breadcrumbs__item,li'))
        ||nodes.find(e=>norm(e.textContent)===title);
      if(!current)continue;
      while(current.parentElement&&current.parentElement!==trail&&norm(current.parentElement.textContent)===title){
        current=current.parentElement;
      }
      const parent=current.parentElement;
      if(!parent||!trail.contains(parent)||!Array.from(parent.children).some(e=>e!==current&&e.querySelector('a')||e!==current&&e.matches('a')))continue;
      add(wanted,trail,'magma-stage351-trail');
      add(wanted,parent,'magma-stage351-parent');
      add(wanted,current,'magma-stage351-current');
      const prev=current.previousElementSibling;
      if(prev&&/^(?:\/|›|»|>)$/.test(norm(prev.textContent))&&!prev.querySelector('a,button,input,select,textarea')&&!prev.matches('a,button,[role="link"],[role="button"],[tabindex]'))add(wanted,prev,'magma-stage351-before-current');
    }
  }
  let pending=false;
  function render(){
    pending=false;
    const wanted=new Map();
    const active=mobile.matches&&['mobile-stage3-v5-1','mobile-stage3-v5-2','mobile-stage3-v5-3','mobile-stage3-v6','mobile-stage3-v6-1','mobile-stage3-v6-2','mobile-stage3-v6-3','mobile-stage3-v6-4','mobile-stage3-v6-5','mobile-stage3-v6-6','mobile-stage3-v6-7','mobile-stage3-v6-8'].includes(getComputedStyle(document.documentElement).getPropertyValue('--magma-external-css-test').trim());
    if(active)for(const store of document.querySelectorAll(selector))scan(store,wanted);
    for(const [e,names] of marks)for(const n of names)if(!wanted.get(e)?.has(n))e.classList.remove(n);
    for(const [e,names] of wanted)for(const n of names)if(!e.classList.contains(n))e.classList.add(n);
    marks.clear();for(const [e,names] of wanted)marks.set(e,names);
  }
  function schedule(){if(!pending){pending=true;requestAnimationFrame(render);}}
  function start(){new MutationObserver(schedule).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class','aria-current']});if(mobile.addEventListener)mobile.addEventListener('change',schedule);else mobile.addListener(schedule);const l=document.getElementById('magma-external-css-diagnostic-v1');if(l)l.addEventListener('load',schedule,{once:true});window.addEventListener('pageshow',schedule);schedule();}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();

/* Stage 3.6: mobile presentation only; preserve original full product name for SEO and breadcrumb readers. */
(function stage36(){
  'use strict';
  if(window.__magmaStage36)return;window.__magmaStage36=true;
  const mobile=matchMedia('(max-width:767px)'), selector='.ec-store.ec-store__product-page';
  const attrs=new Map(), labels=new Map();
  const norm=s=>String(s||'').replace(/\s+/g,' ').trim();
  function brandFor(store){
    const found=new Set();
    for(const tr of store.querySelectorAll('.product-details__description .magma-spec-v81 tr')){
      if(tr.cells.length===2&&/^brand:?$/i.test(norm(tr.cells[0].textContent)))found.add(norm(tr.cells[1].textContent));
    }
    for(const node of store.querySelectorAll('.product-details__sidebar .product-details__product-attributes div,.product-details__sidebar .product-details__product-attributes span,.product-details__sidebar .product-details__subtitle')){
      const m=/^Brand:\s*(.+)$/i.exec(norm(node.textContent));if(m&&m[1].length<90)found.add(m[1]);
    }
    const values=[...found].filter(Boolean);
    return values.length===1?values[0]:null;
  }
  function scan(store,wanted,wantedLabels){
    const h=store.querySelector('.product-details__sidebar .product-details__product-title');
    const full=norm(h?.textContent), brand=brandFor(store);
    const m=/^(.+?)\s+[-–—]\s+(.+)$/.exec(full);
    const pair=window.__magmaTitlePartsV3.parts(full,brand,{getAttribute:()=>location.pathname.match(/-p(\d+)/)?.[1]})||(m&&norm(m[1]).toLowerCase()===norm(brand).toLowerCase()?{brand:m[1],model:m[2]}:null);
    if(pair){
      {
        for(const e of [h,...store.querySelectorAll('.product-details__description .magma-layout-v81 > section > h2')]){
          if(e&&e.children.length===0&&norm(e.textContent)===full)wanted.set(e,pair);
        }
      }
    }
    for(const e of store.querySelectorAll('.product-details__sidebar .product-details__product-options :is(.product-details-module__title,.details-product-option__title,.details-product-option__name,label)')){
      const nodes=[...e.childNodes].filter(n=>n.nodeType===3&&/^(?:Colors?|Color Options):?$/i.test(norm(n.nodeValue)));
      if(nodes.length!==1)continue;
      const n=nodes[0];if(!/^(?:Colors?|Color Options):?$/i.test(norm(e.textContent)))continue;
      if(e.querySelector('select,input,button,textarea'))continue;
      wantedLabels.set(n,e);
    }
  }
  let pending=false;
  function render(){
    pending=false;const wanted=new Map(),wantedLabels=new Map();
    const active=mobile.matches&&['mobile-stage3-v6','mobile-stage3-v6-1','mobile-stage3-v6-2','mobile-stage3-v6-3','mobile-stage3-v6-4','mobile-stage3-v6-5','mobile-stage3-v6-6','mobile-stage3-v6-7','mobile-stage3-v6-8'].includes(getComputedStyle(document.documentElement).getPropertyValue('--magma-external-css-test').trim());
    if(active)for(const store of document.querySelectorAll(selector))scan(store,wanted,wantedLabels);
    for(const [e] of attrs)if(!wanted.has(e)){e.removeAttribute('data-magma-stage36-brand');e.removeAttribute('data-magma-stage36-model');attrs.delete(e);}
    for(const [e,v] of wanted){
      if(e.getAttribute('data-magma-stage36-brand')!==v.brand)e.setAttribute('data-magma-stage36-brand',v.brand);
      if(e.getAttribute('data-magma-stage36-model')!==v.model)e.setAttribute('data-magma-stage36-model',v.model);
      e.toggleAttribute('data-mh-first',window.__mhOrderV4(v.brand,v.model,v.shisha));attrs.set(e,v);
    }
    for(const [n,rec] of labels){
      if(!wantedLabels.has(n)||n.nodeValue!==rec.next){
        if(n.nodeValue===rec.next)n.nodeValue=rec.old;
        rec.e.removeAttribute('data-magma-stage36-color-label');labels.delete(n);
      }
    }
    for(const [n,e] of wantedLabels){
      if(labels.has(n))continue;
      const old=n.nodeValue;const next='Color Options';labels.set(n,{e,old,next});
      if(old!==next)n.nodeValue=next;e.setAttribute('data-magma-stage36-color-label','');
    }
  }
  function schedule(){if(!pending){pending=true;requestAnimationFrame(render);}}
  function start(){new MutationObserver(schedule).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class']});if(mobile.addEventListener)mobile.addEventListener('change',schedule);else mobile.addListener(schedule);const l=document.getElementById('magma-external-css-diagnostic-v1');if(l)l.addEventListener('load',schedule,{once:true});window.addEventListener('pageshow',schedule);schedule();}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();

/* Stage 3.6.1: mobile path persistence, guarded wider layout, user-initiated color gallery scroll. */
(function stage361(){
  'use strict';
  if(window.__magmaStage361)return;window.__magmaStage361=true;
  const mobile=matchMedia('(max-width:767px)'), selector='.ec-store.ec-store__product-page';
  const norm=s=>String(s||'').replace(/\s+/g,' ').trim();
  const enabled=()=>mobile.matches&&['mobile-stage3-v6-1','mobile-stage3-v6-2','mobile-stage3-v6-3','mobile-stage3-v6-4','mobile-stage3-v6-5','mobile-stage3-v6-6','mobile-stage3-v6-7','mobile-stage3-v6-8'].includes(getComputedStyle(document.documentElement).getPropertyValue('--magma-external-css-test').trim());
  const idOf=s=>Array.from(s.classList).map(x=>/^ec-store__product-page--(\d+)$/.exec(x)).find(Boolean)?.[1]||null;
  const cache=new Map(), inserted=new Map(), widths=new Map();
  const prefix=(a,b)=>a.length<=b.length&&a.every((x,i)=>x.id===b[i].id);
  function read(id){
    if(cache.has(id))return cache.get(id);
    try{
      const v=JSON.parse(sessionStorage.getItem('magma361-trail-'+id)||'null');
      if(Array.isArray(v)&&v.length<=8&&v.every(x=>typeof x.label==='string'&&x.label.length<120&&/^\d+$/.test(x.id)&&typeof x.url==='string'&&/^https:\/\/www\.magmahookah\.com\/online-store\/[^?#]+-c\d+$/.test(x.url)))return v;
    }catch(_){}
    return [];
  }
  function save(id,trail){cache.set(id,trail);try{sessionStorage.setItem('magma361-trail-'+id,JSON.stringify(trail));}catch(_){}}
  function category(a){
    const label=norm(a.textContent);if(!label||label.length>=120)return null;
    try{
      const u=new URL(a.getAttribute('href')||'',location.href);
      const direct=/\/online-store\/([^/?#]+)-c(\d+)\/?$/.exec(u.pathname);
      const hash=/^#!?\/([^/?#]+)\/c\/(\d+)\/?$/.exec(u.hash);
      const m=direct||hash;if(!m)return null;
      // Accept only the Ecwid category route already represented by this native link.
      return {id:m[2],label,url:'https://www.magmahookah.com/online-store/'+m[1]+'-c'+m[2]};
    }catch(_){return null;}
  }
  function clearCrumbs(trail){for(const e of inserted.get(trail)?.nodes||[])e.remove();inserted.delete(trail);}
  function crumbs(store){
    const id=idOf(store);if(!id)return;
    for(const trail of store.querySelectorAll('.magma-stage351-trail')){
      const current=trail.querySelector('.magma-stage351-current');if(!current)continue;
      const native=Array.from(trail.querySelectorAll('a')).filter(a=>!a.closest('.magma-stage361-crumb,.magma-stage351-current')).map(category).filter(Boolean);
      const path=native.filter((v,i)=>native.findIndex(x=>x.id===v.id)===i);
      if(!path.length)continue;
      let remembered=read(id);
      // Exact AGNI fallback is verified against the provided catalog export.
      if(id==='800926155'&&path.length===1&&path[0].id==='191486349'&&remembered.length<2){
        remembered=[path[0],{id:'192620364',label:'AGNI Hookahs',url:'https://www.magmahookah.com/online-store/AGNI-Hookahs-c192620364'}];
        save(id,remembered);
      }
      if(path.length>=remembered.length||!prefix(path,remembered)){
        if(path.length>remembered.length||!prefix(path,remembered))save(id,path);
        if(inserted.has(trail))clearCrumbs(trail);
        continue;
      }
      const missing=remembered.slice(path.length), key=id+':'+missing.map(x=>x.id).join(',');
      const old=inserted.get(trail);
      if(old?.key===key&&old.nodes.every(e=>e.isConnected&&trail.contains(e)))continue;
      if(old)clearCrumbs(trail);
      const parent=current.parentElement;if(!parent)continue;
      const anchor=current.previousElementSibling?.classList.contains('magma-stage351-before-current')?current.previousElementSibling:current;
      const nodes=[];
      for(const item of missing){
        const e=document.createElement(parent.matches('ol,ul')?'li':'span');e.className='magma-stage361-crumb';
        const a=document.createElement('a');a.href=item.url;a.target='_top';a.textContent=item.label;e.appendChild(a);
        parent.insertBefore(e,anchor);nodes.push(e);
      }
      inserted.set(trail,{key,nodes});
    }
  }
  function unwidth(e){
    e.classList.remove('magma-stage361-wide','magma-stage361-pad');
    e.style.removeProperty('--magma-stage361-left');e.style.removeProperty('--magma-stage361-right');widths.delete(e);
  }
  function safeWidth(e){
    if(widths.has(e))return true;
    const r=e.getBoundingClientRect(), w=document.documentElement.clientWidth, s=getComputedStyle(e);
    if(r.width<100||r.height<1||!w)return false;
    const pl=parseFloat(s.paddingLeft)||0,pr=parseFloat(s.paddingRight)||0;
    // Prefer reducing existing container padding; never extend past the viewport.
    if(pl>=8&&pr>=8&&e.matches('.ec-store__content-wrapper')){
      e.style.setProperty('--magma-stage361-left',(pl-6)+'px');
      e.style.setProperty('--magma-stage361-right',(pr-6)+'px');
      e.classList.add('magma-stage361-pad');widths.set(e,true);return true;
    }
    const p=e.parentElement;if(!p)return false;
    const ps=getComputedStyle(p),prc=p.getBoundingClientRect();
    const content= p.clientWidth-(parseFloat(ps.paddingLeft)||0)-(parseFloat(ps.paddingRight)||0);
    if(Math.abs(content-r.width)>2||r.left<12||w-r.right<12)return false;
    if(/hidden|clip|scroll|auto/.test(ps.overflowX)&&(r.left-6<prc.left||r.right+6>prc.right))return false;
    if(Math.abs(parseFloat(s.marginLeft)||0)>1||Math.abs(parseFloat(s.marginRight)||0)>1)return false;
    e.classList.add('magma-stage361-wide');widths.set(e,true);return true;
  }
  function widen(store){
    const wrap=store.querySelector('.ec-store__content-wrapper');
    if(wrap?.querySelector('.product-details__gallery')&&wrap.querySelector('.product-details__sidebar')&&safeWidth(wrap))return;
    for(const e of store.querySelectorAll('.product-details,.magma-stage351-trail,.magma-stage35-reviews,.ec-footer')){
      if(!e.parentElement?.closest('.magma-stage361-wide,.magma-stage361-pad'))safeWidth(e);
    }
  }
  let scrollToken=0;
  function onChange(event){
    if(!enabled()||!event.isTrusted||getComputedStyle(document.documentElement).getPropertyValue('--magma-external-css-test').trim()!=='mobile-stage3-v6-1')return;
    const sel=event.target;if(!(sel instanceof HTMLSelectElement)||!sel.closest('.product-details__product-options'))return;
    const store=sel.closest(selector), opt=sel.closest('.details-product-option');if(!store||!opt)return;
    const label=opt.querySelector('[data-magma-stage36-color-label],.details-product-option__title,.details-product-option__name,label');
    const option=sel.options[sel.selectedIndex];
    if(!/^colou?rs?(?: options)?[:\s]*$/i.test(norm(label?.textContent||sel.getAttribute('aria-label')||sel.name))||!option||option.disabled||!sel.value||/^(?:select|please select|choose)/i.test(norm(option.textContent)))return;
    const id=idOf(store), token=++scrollToken;
    const before=store.querySelector('.product-details__gallery img')?.currentSrc;
    const start=performance.now();
    function check(){
      if(token!==scrollToken||!enabled()||!store.isConnected||idOf(store)!==id)return;
      const g=store.querySelector('.product-details__gallery');if(!g)return;
      const now=g.querySelector('img')?.currentSrc;
      if(now&&now!==before||performance.now()-start>=650){
        g.scrollIntoView({block:'center',inline:'nearest',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});
      }else setTimeout(check,90);
    }
    setTimeout(check,100);
  }
  let pending=false;
  function render(){
    pending=false;const active=enabled();
    for(const [t] of inserted)if(!active||!t.isConnected||!t.closest(selector))clearCrumbs(t);
    for(const [e] of widths)if(!active||!e.isConnected||!e.closest(selector))unwidth(e);
    if(active)for(const store of document.querySelectorAll(selector)){crumbs(store);if(getComputedStyle(document.documentElement).getPropertyValue('--magma-external-css-test').trim()==='mobile-stage3-v6-1')widen(store);}
  }
  function schedule(){if(!pending){pending=true;requestAnimationFrame(render);}}
  let lastWidth=0;
  function resize(){const w=document.documentElement.clientWidth;if(w!==lastWidth){lastWidth=w;for(const [e] of widths)unwidth(e);schedule();}}
  function start(){
    lastWidth=document.documentElement.clientWidth;
    document.addEventListener('change',onChange,true);
    new MutationObserver(schedule).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class','href']});
    if(mobile.addEventListener)mobile.addEventListener('change',schedule);else mobile.addListener(schedule);
    window.addEventListener('resize',resize);window.addEventListener('pageshow',schedule);
    const l=document.getElementById('magma-external-css-diagnostic-v1');if(l)l.addEventListener('load',schedule,{once:true});schedule();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();

/* Stage 3.6.2: measure width gain, request host-page scrolling and expose read-only gallery geometry. */
(function stage362(){
 'use strict';
 if(window.__magmaStage362)return;window.__magmaStage362=true;
 const mq=matchMedia('(max-width:767px)'), selector='.ec-store.ec-store__product-page';
 const active=()=>mq.matches&&['mobile-stage3-v6-3','mobile-stage3-v6-4','mobile-stage3-v6-5','mobile-stage3-v6-6','mobile-stage3-v6-7','mobile-stage3-v6-8'].includes(getComputedStyle(document.documentElement).getPropertyValue('--magma-external-css-test').trim());
 const norm=s=>String(s||'').replace(/\s+/g,' ').trim();
 const num=s=>parseFloat(s)||0;
 const rect=e=>e.getBoundingClientRect();
 const id=e=>Array.from(e.classList).find(x=>/^ec-store__product-page--\d+$/.test(x))||'';
 const patches=new Map();
 let last=null,queued=false,token=0;
 function undo(e){
   const old=patches.get(e);if(!old)return;
   for(const [k,v] of old){if(v[0])e.style.setProperty(k,v[0],v[1]);else e.style.removeProperty(k);}
   patches.delete(e);
 }
 function apply(e,vars){
   const old=Object.keys(vars).map(k=>[k,[e.style.getPropertyValue(k),e.style.getPropertyPriority(k)]]);
   patches.set(e,old);
   for(const [k,v] of Object.entries(vars))e.style.setProperty(k,v,'important');
 }
 function clear(){for(const e of patches.keys())undo(e);last=null;}
 let widthReport=null;
 function widen(store,g,s){
   const w=document.documentElement.clientWidth;
   if(w<240||w>767)return;
   const desired=Math.round(w*.92), baselineOverflow=document.documentElement.scrollWidth;
   const nodes=[];
   for(let e=g.parentElement;e&&e!==document.body;e=e.parentElement)if(e.contains(s))nodes.push(e);
   const cards=[g,s,...store.querySelectorAll('.magma-stage351-trail,.product-details__description,.magma-stage35-reviews,.ec-footer')].filter(e=>rect(e).width>100&&rect(e).height>0);
   const measured=()=>cards.map(rect);
   const valid=rs=>rs.every(x=>x.width>100&&x.left>=5&&x.right<=w-5&&Math.abs((x.left+x.right)/2-w/2)<8);
   const score=rs=>Math.min(rs[0].width,rs[1].width);
   let before=measured();const original=score(before),trials=[];
   if(!valid(before)||score(before)>=desired-2){widthReport={viewport:w,target:desired,original,final:score(before),reason:'baseline already wide or not centered',trials};return;}
   function attempt(e,vars,kind){
     apply(e,vars);
     const after=measured(),gain=score(after)-score(before);
     const ok=valid(after)&&gain>=1&&after.every((x,i)=>x.width>=before[i].width-1)&&document.documentElement.scrollWidth<=Math.max(w+2,baselineOverflow);
     trials.push({class:String(e.className),kind,gain,accepted:ok});
     if(!ok){undo(e);return false;}before=after;return true;
   }
   for(const e of nodes){
     if(score(before)>=desired-2)break;
     const cs=getComputedStyle(e),er=rect(e),pl=num(cs.paddingLeft),pr=num(cs.paddingRight),need=(desired-score(before))/2;
     if(pl>=2&&pr>=2){
       const d=Math.min(need,pl,pr);
       if(d>=1&&attempt(e,{'padding-left':(pl-d)+'px','padding-right':(pr-d)+'px'},'padding'))continue;
     }
     const d=Math.min(need,er.left-6,w-er.right-6);
     if(d<1||er.width<100||Math.abs((er.left+er.right)/2-w/2)>6)continue;
     const p=e.parentElement;if(!p)continue;
     const prc=rect(p),ps=getComputedStyle(p);
     if(/hidden|clip|scroll|auto/.test(ps.overflowX)&&(er.left-d<prc.left||er.right+d>prc.right))continue;
     attempt(e,{'box-sizing':'border-box','width':(er.width+2*d)+'px','max-width':'none','margin-left':(num(cs.marginLeft)-d)+'px','margin-right':(num(cs.marginRight)-d)+'px'},'width');
   }
   widthReport={viewport:w,target:desired,original,final:score(before),trials,adjusted:patches.size};
   console.info('[MAGMA 3.6.3] width',JSON.stringify(widthReport));
 }
 function spacing(store){
   for(const trail of store.querySelectorAll('.magma-stage351-trail')){
     const sep=trail.querySelector('.magma-stage35-crumb-separator:not(.magma-stage351-before-current)');
     if(!sep)continue;
     const cs=getComputedStyle(sep);
     const gap=Math.min(12,Math.max(4,num(cs.marginLeft)+num(cs.paddingLeft)||9));
     const val=gap+'px';
     if(trail.style.getPropertyValue('--magma-stage362-crumb-gap')!==val)trail.style.setProperty('--magma-stage362-crumb-gap',val);
   }
 }
 function render(){
   queued=false;
   const store=active()?document.querySelector(selector):null;
   const g=store?.querySelector('.product-details__gallery'),s=store?.querySelector('.product-details__sidebar');
   const w=document.documentElement.clientWidth;
   if(!store||!g||!s){if(last)clear();return;}
   spacing(store);
   if(last?.g===g&&last?.s===s&&last?.w===w&&last?.id===id(store))return;
   clear();last={g,s,w,id:id(store)};if(getComputedStyle(document.documentElement).getPropertyValue('--magma-external-css-test').trim()==='mobile-stage3-v6-3')widen(store,g,s);else widthReport={viewport:w,target:getComputedStyle(document.documentElement).getPropertyValue('--magma-external-css-test').trim()==='mobile-stage3-v6-8'?w-2:getComputedStyle(document.documentElement).getPropertyValue('--magma-external-css-test').trim()==='mobile-stage3-v6-7'?w-2:getComputedStyle(document.documentElement).getPropertyValue('--magma-external-css-test').trim()==='mobile-stage3-v6-6'?w-2:getComputedStyle(document.documentElement).getPropertyValue('--magma-external-css-test').trim()==='mobile-stage3-v6-5'?w-8:Math.round(w*.92),gallery:rect(g).width,sidebar:rect(s).width,mode:'stylesheet'};
 }
 function schedule(){if(!queued){queued=true;requestAnimationFrame(render);}}
 function colorSelect(sel){
   const root=sel.closest('.product-details__product-options');if(!root)return false;
   for(let e=sel.parentElement;e&&root.contains(e);e=e.parentElement){
     const labels=[...e.querySelectorAll('[data-magma-stage36-color-label],.details-product-option__title,.details-product-option__name,.product-details-module__title,label')];
     if(e.querySelectorAll('select').length===1&&labels.some(l=>/^colou?rs?(?: options)?[:\s]*$/i.test(norm(l.textContent))))return true;
     if(e===root)break;
   }
   return /^colou?rs?(?: options)?[:\s]*$/i.test(norm(sel.getAttribute('aria-label')||sel.name));
 }
 function onChange(event){
   if(!active()||!event.isTrusted)return;
   const sel=event.target;
   if(!(sel instanceof HTMLSelectElement)||!colorSelect(sel))return;
   const opt=sel.options[sel.selectedIndex],store=sel.closest(selector);
   if(!store||!opt||opt.disabled||!sel.value||/^(?:select|please select|choose)/i.test(norm(opt.textContent)))return;
   const pid=id(store),n=++token;
   // Run after native change listeners, without waiting on image downloads.
   setTimeout(()=>{
     const current=document.querySelector(selector);
     if(n!==token||!active()||!current||id(current)!==pid)return;
     const g=current.querySelector('.product-details__gallery');if(!g)return;
     const animate=!matchMedia('(prefers-reduced-motion:reduce)').matches;
     if(typeof window.Wix?.scrollTo==='function'){
       try{window.Wix.scrollTo(0,0,{scrollAnimation:animate});console.info('[MAGMA 3.6.3] immediate Wix host scroll');return;}catch(e){console.warn('[MAGMA 3.6.3] host scroll unavailable',e);}
     }
     g.scrollIntoView({block:'start',inline:'nearest',behavior:animate?'smooth':'auto'});
   },0);
 }
 // Read-only gallery inspection: preserves PhotoSwipe's transform and gesture behavior.
 function galleryReport(){
   const root=[...document.querySelectorAll('.ecwid-pswp,.pswp--open')].find(e=>rect(e).width>0&&rect(e).height>0&&getComputedStyle(e).visibility!=='hidden'&&getComputedStyle(e).display!=='none');
   if(!root)return null;
   const info=e=>{if(!e)return null;const r=rect(e),s=getComputedStyle(e);return {class:String(e.className),top:r.top,left:r.left,width:r.width,height:r.height,bottom:r.bottom,position:s.position,cssTop:s.top,cssBottom:s.bottom,transform:s.transform,translate:s.translate,overflow:s.overflow};};
   return {viewport:{width:innerWidth,height:innerHeight,visualHeight:visualViewport?.height,visualTop:visualViewport?.offsetTop},root:info(root),wrap:info(root.querySelector('.pswp__scroll-wrap')),container:info(root.querySelector('.pswp__container')),images:[...root.querySelectorAll('.pswp__img')].map(info),close:info(root.querySelector('.pswp__button--close')),zoom:info(root.querySelector('.pswp__button--zoom')),wixScroll:typeof window.Wix?.scrollTo};
 }
 window.magmaStage362Diagnostics=()=>({widthReport,version:getComputedStyle(document.documentElement).getPropertyValue('--magma-external-css-test').trim(),width:document.documentElement.clientWidth,gallery:galleryReport(),ancestors:(()=>{const out=[];for(let e=document.querySelector('.product-details__gallery');e;e=e.parentElement){const r=rect(e),s=getComputedStyle(e);out.push({class:String(e.className),id:e.id,width:r.width,left:r.left,paddingLeft:s.paddingLeft,paddingRight:s.paddingRight,marginLeft:s.marginLeft,marginRight:s.marginRight,maxWidth:s.maxWidth,overflowX:s.overflowX});}return out;})(),cards:[...document.querySelectorAll('.product-details__gallery,.product-details__sidebar,.magma-stage351-trail,.magma-stage35-reviews')].map(e=>({class:String(e.className),width:rect(e).width,left:rect(e).left})),adjusted:[...patches.keys()].map(e=>String(e.className))});
 function start(){
   document.addEventListener('change',onChange,true);
   new MutationObserver(schedule).observe(document.body,{subtree:true,childList:true});
   if(mq.addEventListener)mq.addEventListener('change',schedule);else mq.addListener(schedule);
   window.addEventListener('resize',schedule);window.addEventListener('pageshow',schedule);
   const l=document.getElementById('magma-external-css-diagnostic-v1');if(l)l.addEventListener('load',schedule,{once:true});
   schedule();setTimeout(schedule,500);setTimeout(schedule,1500);
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();

/* Desktop Titles V1: isolated reversible desktop presentation; mobile handlers unchanged. */
(function desktopTitlesV1(){
 'use strict';
 if(window.__magmaDesktopTitlesV1)return;window.__magmaDesktopTitlesV1=true;
 const desktop=matchMedia('(min-width:768px)'),product='.ec-store.ec-store__product-page',card='.ec-store .grid-product';
 const norm=s=>String(s||'').replace(/\s+/g,' ').trim();
 const same=(a,b)=>norm(a).toLowerCase()===norm(b).toLowerCase();
 const attrBrand='data-magma-desktop-brand',attrModel='data-magma-desktop-model',dup='data-magma-desktop-duplicate',reviewAttr='data-magma-desktop-review-heading';
 const titleMarks=new Set(),dups=new Set(),copies=new Map();
 const active=()=>desktop.matches&&getComputedStyle(document.documentElement).getPropertyValue('--magma-desktop-titles').trim()==='v1';
 function split(full,brand,listing){
   full=norm(full);brand=norm(brand);if(!full||!brand)return null;
   const clean=brand.replace(/\s+(?:hookah\s+shisha\s+tobacco|shisha\s+hookah\s+tobacco|hookah\s+tobacco|shisha\s+tobacco|hookah\s+charcoals)$/i,'');
   const prefixes=[...new Set([brand,clean,brand.replace(/\s+hookah$/i,'')])].filter(Boolean).sort((a,b)=>b.length-a.length);
   for(const prefix of prefixes){
     if(!same(full.slice(0,prefix.length),prefix)||!(/^[\s–—-]/.test(full.slice(prefix.length))))continue;
     let model=full.slice(prefix.length).replace(/^\s*(?:[-–—]\s*)?/,'').trim(),label=clean;
     
     if(!model)continue;
     if(listing)model=model.replace(/^(.+?)\s+(\([^()]+\))$/,'$1\n$2');
     return {brand:label,model};
   }
   return null;
 }
 function brandFor(store){
   const candidates=[];
   for(const tr of store.querySelectorAll('.product-details__description .magma-spec-v81 tr'))if(tr.cells.length===2&&/^brand:?$/i.test(norm(tr.cells[0].textContent)))candidates.push(norm(tr.cells[1].textContent));
   for(const e of store.querySelectorAll('.product-details__sidebar .product-details__product-attributes div,.product-details__sidebar .product-details__product-attributes span,.product-details__sidebar .product-details__subtitle')){
     const m=/^Brand:\s*(.+)$/i.exec(norm(e.textContent));if(m&&m[1].length<90)candidates.push(m[1]);
   }
   const brands=[...new Map(candidates.filter(Boolean).map(x=>[x.toLowerCase(),x])).values()];
   return brands.length===1?brands[0]:null;
 }
 function put(e,k,v){if(e.getAttribute(k)!==v)e.setAttribute(k,v);}
 function title(e,v,wanted){if(!e||!v||e.children.length)return;wanted.add(e);e.toggleAttribute('data-mh-first',window.__mhOrderV4(v.brand,v.model,v.shisha));put(e,attrBrand,v.brand);put(e,attrModel,v.model);}
 function restore(e,rec){
   if(rec.node.nodeValue===rec.replacement)rec.node.nodeValue=rec.original;
   for(const n of rec.added)n.remove();
   e.removeAttribute(reviewAttr);copies.delete(e);
 }
 function original(e){const rec=copies.get(e);return norm(rec?rec.original:e.textContent);}
 function rewrite(e,value,parts,wanted){
   wanted.add(e);const rec=copies.get(e);
   const key=JSON.stringify([value,parts]);
   if(rec?.key===key&&rec.node.nodeValue===rec.replacement&&rec.added.every(n=>e.contains(n)))return;
   if(rec)restore(e,rec);
   const walker=document.createTreeWalker(e,NodeFilter.SHOW_TEXT),nodes=[];
   while(walker.nextNode())if(norm(walker.currentNode.nodeValue))nodes.push(walker.currentNode);
   if(nodes.length!==1||norm(nodes[0].nodeValue)!==norm(e.textContent))return;
   const node=nodes[0],original=node.nodeValue,added=[],parent=node.parentNode,anchor=node.nextSibling;
   if(!parent)return;
   node.nodeValue=value;
   if(parts){
     for(const part of ['brand','model']){
       const span=document.createElement('span');span.className='magma-desktop-review-'+part;span.textContent=window.__mhOrderV4(parts.brand,parts.model,parts.shisha)?parts[part==='brand'?'model':'brand']:parts[part];
       const space=document.createTextNode(' ');parent.insertBefore(space,anchor);parent.insertBefore(span,anchor);added.push(space,span);
     }
   }
   if(parts||/^Customer Reviews:/.test(value))put(e,reviewAttr,'');
   copies.set(e,{node,original,replacement:value,added,key});
 }
 const interactive='a,button,input,select,textarea,[role="button"],[role="link"]';
 const reviewRoot='.product-details__reviews,.product-details__product-reviews,.product-details__reviews-section,.ec-product-reviews,.ec-reviews,.product-reviews,.details-product-reviews,.magma-native-reviews-v86';
 function minimal(root,test){
   return [...root.querySelectorAll('h1,h2,h3,h4,h5,div,p,span,li')].filter(e=>!e.closest(interactive)&&!e.querySelector(interactive)&&test(original(e))&&![...e.children].some(ch=>test(original(ch))));
 }
 function reviews(store,full,parts,wanted){
   if(!full)return;
   const excluded='.product-details__sidebar,.product-details__gallery,.product-details__description,.ec-footer,.grid-product,.review-item';
   const headingMatch=t=>{
     if(/^customer reviews$/i.test(t))return true;
     const m=/^customer reviews(?:\s+(?:on|for)\s+|:\s*)(.+)$/i.exec(t);
     return !!m&&same(m[1].replace(/^[“"]|[”"]$/g,''),full);
   };
   const verifiedMatch=t=>/^(?:reviews only from verified customers|reviews from verified customers only)[.!]?$/i.test(t);
   const emptyMatch=t=>/^no reviews yet(?:[.!]|\s|$)/i.test(t)&&t.length<350;
   for(const h of minimal(store,headingMatch).filter(e=>!e.closest(excluded))){
     let section=null,verified=null,empty=null;
     for(let e=h.parentElement;e&&e!==store;e=e.parentElement){
       if(e.matches(excluded)||e.querySelector(excluded.replace(',.review-item','')))break;
       verified=minimal(e,verifiedMatch)[0];empty=minimal(e,emptyMatch)[0];
       if(verified&&(empty||e.matches(reviewRoot)||e.querySelector('.review-item'))){section=e;break;}
     }
     if(!section)continue;
     rewrite(h,parts?'Customer Reviews:':'Customer Reviews:\n'+full,parts,wanted);
     if(verified)rewrite(verified,'Reviews from verified customers only',null,wanted);
     if(empty)rewrite(empty,'No reviews yet. Be the first to share your experience after purchasing this product.',null,wanted);
   }
 }
 let pending=false;
 function render(){
   pending=false;const wanted=new Set(),wantedDups=new Set(),wantedCopies=new Set();
   if(active()){
     for(const el of document.querySelectorAll(card)){
       const h=el.querySelector('.grid-product__title-inner'),sub=el.querySelector('.grid-product__subtitle');
       if(!h||!sub||h.children.length||sub.querySelector(interactive))continue;
       const v=split(h.textContent,sub.textContent,true);if(!v)continue;
       title(h,v,wanted);
       for(const candidate of el.querySelectorAll('.grid-product__subtitle')){
         if(!candidate.querySelector(interactive)&&!candidate.closest(interactive)&&same(candidate.textContent,sub.textContent)){
           wantedDups.add(candidate);put(candidate,dup,'');
         }
       }
     }
     for(const store of document.querySelectorAll(product)){
       const h=store.querySelector('.product-details__sidebar .product-details__product-title'),full=norm(h?.textContent),brand=brandFor(store),parts=window.__magmaTitlePartsV3.parts(full,brand,{getAttribute:()=>location.pathname.match(/-p(\d+)/)?.[1]})||split(full,brand,false);
       if(parts){
         title(h,parts,wanted);
         for(const sub of store.querySelectorAll('.product-details__sidebar :is(.product-details__subtitle,.product-details__product-subtitle,.details-product-subtitle,.product-details-module--subtitle)')){
           if(!sub.querySelector(interactive)&&!sub.closest(interactive)&&!sub.closest('.product-details__product-attributes')&&(same(sub.textContent,brand)||same(sub.textContent,parts.brand))){
             wantedDups.add(sub);put(sub,dup,'');
           }
         }
         for(const e of store.querySelectorAll('.product-details__description .magma-layout-v81 > section > h2'))if(same(e.textContent,full))title(e,parts,wanted);
       }
       reviews(store,full,parts,wantedCopies);
     }
   }
   for(const e of titleMarks)if(!wanted.has(e)){e.removeAttribute(attrBrand);e.removeAttribute(attrModel);}
   titleMarks.clear();for(const e of wanted)titleMarks.add(e);
   for(const e of dups)if(!wantedDups.has(e))e.removeAttribute(dup);
   dups.clear();for(const e of wantedDups)dups.add(e);
   for(const [e,rec] of copies)if(!wantedCopies.has(e)||!e.isConnected||rec.node.nodeValue!==rec.replacement||!rec.added.every(n=>e.contains(n)))restore(e,rec);
 }
 function schedule(){if(!pending){pending=true;requestAnimationFrame(render);}}
 function start(){
   new MutationObserver(schedule).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class']});
   if(desktop.addEventListener)desktop.addEventListener('change',schedule);else desktop.addListener(schedule);
   const link=document.getElementById('magma-external-css-diagnostic-v1');if(link)link.addEventListener('load',schedule,{once:true});
   window.addEventListener('pageshow',schedule);schedule();
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();

/* Signature V2.1: product detail + native purchase controls, reversible visibility. */
(function signatureCardsV2(){
 'use strict';
 if(window.__magmaSignatureV2)return;window.__magmaSignatureV2=true;
 const selector='.ec-store .grid-product',mark='data-magma-signature-card',nativeMark='data-magma-signature-native',duplicate='data-magma-signature-duplicate';
 const cardRecords=new Map(),dupRecords=new Set(),marks=new Set();
 const actionMobile=matchMedia('(max-width:767px)');
 const norm=s=>String(s||'').replace(/\s+/g,' ').trim();
 const clean=s=>norm(s).replace(/\s+(?:hookah\s+shisha\s+tobacco|shisha\s+hookah\s+tobacco|hookah\s+tobacco|shisha\s+tobacco|hookah\s+charcoals)$/i,'');
 const active=()=>getComputedStyle(document.documentElement).getPropertyValue('--magma-signature-cards').trim()==='v2';
 const put=(e,k,v='')=>{if(e.getAttribute(k)!==v)e.setAttribute(k,v);};
 function route(a,card){
   if(!a||!a.hasAttribute('href')||a.hasAttribute('download'))return null;
   try{
     const u=new URL(a.getAttribute('href'),location.href);
     if(!/^https?:$/.test(u.protocol)||u.username||u.password)return null;
     if(u.origin!==location.origin&&!/^(?:www\.)?magmahookah\.com$/i.test(u.hostname))return null;
     const direct=/\/[^/]+-p(\d+)\/?$/.exec(u.pathname);
     const hash=/^#!?\/(?:[^/?#]+\/)?p\/(\d+)(?:[/?#]|$)/.exec(u.hash);
     const path=/\/(?:products|product)\/(?:[^/]+\/)?(\d+)\/?$/.exec(u.pathname);
     const id=(direct||hash||path)?.[1];if(!id)return null;
     const cardId=[...card.classList].map(x=>/^grid-product--id-(\d+)$/.exec(x)).find(Boolean)?.[1];
     if(cardId&&cardId!==id)return null;
     return {a,id,href:u.href};
   }catch(_){return null;}
 }
 function productRoute(card){
   const links=[...card.querySelectorAll('a.grid-product__title,a.grid-product__image,.grid-product__title a,.grid-product__image a')];
   for(const e of card.querySelectorAll('.grid-product__title,.grid-product__title-inner,.grid-product__image')){
     const a=e.closest('a[href]');if(a&&card.contains(a))links.push(a);
   }
   const routes=[...new Set(links)].filter(a=>!a.closest('.grid-product__button,.grid-product__buy-now')).map(a=>route(a,card)).filter(Boolean);
   if(!routes.length||new Set(routes.map(x=>x.id)).size!==1)return null;
   return routes[0];
 }
 function forceActionStyle(rec,el,props){
   if(!rec.actionStyles)rec.actionStyles=new Map();
   if(!rec.actionStyles.has(el))rec.actionStyles.set(el,new Map());
   const saved=rec.actionStyles.get(el);
   for(const [key,value] of Object.entries(props)){
     if(!saved.has(key))saved.set(key,{value:el.style.getPropertyValue(key),priority:el.style.getPropertyPriority(key),applied:value});
     if(el.style.getPropertyValue(key)!==value||el.style.getPropertyPriority(key)!=='important')el.style.setProperty(key,value,'important');
     saved.get(key).applied=el.style.getPropertyValue(key);
   }
 }
 function clearActionStyles(rec){
   if(!rec.actionStyles)return;
   for(const [el,props] of rec.actionStyles)for(const [key,old] of props){
     if(el.style.getPropertyValue(key)!==old.applied||el.style.getPropertyPriority(key)!=='important')continue;
     if(old.value)el.style.setProperty(key,old.value,old.priority);else el.style.removeProperty(key);
   }
   rec.actionStyles.clear();
 }
 function canShowActions(rec){
   const {native,link}=rec,parent=native.parentElement;
   // Keep the original purchase control and DOM parent. Allow decorative siblings;
   // any additional interactive controls retain their original layout.
   const siblings=parent?[...parent.children].filter(e=>e!==native&&e!==link&&getComputedStyle(e).display!=='none'&&getComputedStyle(e).visibility!=='hidden'):[];
   const extraControls=siblings.some(e=>e.matches('a,button,input,select,textarea,[role="button"],[role="link"]')||e.querySelector('a,button,input,select,textarea,[role="button"],[role="link"]'));
   return parent&&parent===link.parentElement&&!extraControls;
 }
 function syncCardActions(rec,safe){
   const {native,link}=rec,parent=native.parentElement;
   if(safe){
     put(parent,'data-magma-signature-cart-row');
     const mobile=actionMobile.matches;
     if(rec.actionMode!==mobile){clearActionStyles(rec);rec.actionMode=mobile;}
     const width=mobile?'30px':'44px';
     forceActionStyle(rec,parent,{'display':'flex','flex-direction':'row','flex-wrap':'nowrap','align-items':'stretch','gap':mobile?'4px':'6px',...(mobile?{'box-sizing':'border-box','width':'calc(100% + 6px)','max-width':'none','margin-inline':'-3px'}:{})});
     forceActionStyle(rec,link,{'flex':'1 1 0%','width':'0px','min-width':'0px','margin':'0px','padding':mobile?'4px 4px':'8px 2px',...(mobile?{'font-size':'9.5px','line-height':'1.2','letter-spacing':'-0.2px','white-space':'nowrap','height':'38px','min-height':'38px','max-height':'38px','box-sizing':'border-box','-webkit-text-size-adjust':'100%','text-size-adjust':'100%'}:{})});
     forceActionStyle(rec,native,{'flex':'0 0 '+width,'width':width,'min-width':width,'max-width':width,'margin':'0px',...(mobile?{'height':'38px','min-height':'38px','max-height':'38px','background-size':'16px 16px, 100% 100%'}:{})});
     if(native.style.getPropertyValue('display')!=='flex'||native.style.getPropertyPriority('display')!=='important')native.style.setProperty('display','flex','important');
     return;
   }
   clearActionStyles(rec);
   parent?.removeAttribute('data-magma-signature-cart-row');
   if(native.style.getPropertyValue('display')!=='none'||native.style.getPropertyPriority('display')!=='important')native.style.setProperty('display','none','important');
 }
 function restore(card,rec){
   clearActionStyles(rec);
   rec.link.parentElement?.removeAttribute('data-magma-signature-cart-row');
   rec.native.parentElement?.removeAttribute('data-magma-signature-cart-row');
   rec.link.remove();rec.native.removeAttribute(nativeMark);
   if(['none','flex'].includes(rec.native.style.getPropertyValue('display'))&&rec.native.style.getPropertyPriority('display')==='important'){
     if(rec.display)rec.native.style.setProperty('display',rec.display,rec.priority);else rec.native.style.removeProperty('display');
   }
   cardRecords.delete(card);
 }
 function visible(el){
   const style=getComputedStyle(el);
   return style.display!=='none'&&style.visibility!=='hidden';
 }
 function prepareCard(card,detail,prev){
   if(prev){
     const native=prev.native;
     if(detail&&prev.href===detail.href&&prev.source===detail.a&&card.contains(native)&&card.contains(prev.link)&&native.parentElement===prev.link.parentElement&&!native.matches(':disabled,[aria-disabled="true"]')&&/^buy now$/i.test(norm(native.textContent)))return {card,rec:prev,existing:true};
     restore(card,prev);
   }
   if(!detail)return;
   const buttons=[...new Set(card.querySelectorAll('.grid-product__button .form-control__button,.grid-product__buy-now .form-control__button'))].filter(e=>e.matches('button,a,[role="button"]')&&!e.matches(':disabled,[aria-disabled="true"]')&&/^buy now$/i.test(norm(e.textContent)));
   if(buttons.length!==1)return;
   const native=buttons[0],parent=native.parentElement;
   if(!parent||parent.closest('a,button,[role="button"]')||native.querySelector('input,select,textarea'))return;
   return {card,detail,native};
 }
 function createLink(card,detail,native){
   const parent=native.parentElement;
   const link=document.createElement('a');link.className='magma-signature-view';link.href=detail.href;
   link.dataset.mhLayout='batch-v3';
   const target=detail.a.getAttribute('target');if(target)link.setAttribute('target',target);
   const rel=detail.a.getAttribute('rel');if(rel)link.setAttribute('rel',rel);
   link.textContent='View Product';
   const name=card.querySelector('.grid-product__title-inner');
   const raw=norm(name?.getAttribute('data-magma-desktop-brand')?name.getAttribute('data-magma-desktop-brand')+' '+name.getAttribute('data-magma-desktop-model'):name?.querySelector('.magma-stage21-display')?.textContent||name?.textContent);
   if(raw)link.setAttribute('aria-label','View Product: '+raw);
   // Reuse Ecwid's existing product link on normal activation, not its purchase button.
   link.addEventListener('click',e=>{
     e.stopPropagation();
     if(e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
     const current=route(detail.a,card);
     if(current&&current.href===detail.href&&card.contains(detail.a)){
       e.preventDefault();detail.a.click();
     }
   });
   const display=native.style.getPropertyValue('display'),priority=native.style.getPropertyPriority('display');
   parent.insertBefore(link,native);
   return {native,link,href:detail.href,source:detail.a,display,priority};
 }
 function installBatch(cards){
   // Each phase reads the whole grid before the next phase writes. A style
   // flush per button can block Wix from expanding its store iframe for seconds.
   const batch=[];
   for(const card of cards){
     const task=prepareCard(card,productRoute(card),cardRecords.get(card));
     if(task)batch.push(task);
   }
   if(!batch.length)return;
   const enabled=getComputedStyle(document.documentElement).getPropertyValue('--magma-signature-cart').trim()==='v1';
   for(const item of batch)if(!item.existing)item.show=visible(item.native);
   for(const item of batch)if(item.show)item.rec=createLink(item.card,item.detail,item.native);
   for(const item of batch)if(item.rec){
     item.show=visible(item.rec.link);
     if(item.show)item.safe=enabled&&canShowActions(item.rec);
   }
   for(const {card,rec,existing,show,safe} of batch){
     if(!rec)continue;
     if(!show){if(existing)restore(card,rec);else rec.link.remove();continue;}
     if(!existing){put(rec.native,nativeMark);cardRecords.set(card,rec);}
     syncCardActions(rec,safe);
   }
   const hidden=batch.filter(t=>t.show&&t.safe&&!visible(t.rec.native));
   for(const t of hidden)syncCardActions(t.rec,false);
   const failed=batch.filter(t=>t.show&&!t.existing&&!t.rec.native.parentElement.hasAttribute('data-magma-signature-cart-row')&&getComputedStyle(t.rec.native).display!=='none');
   for(const t of failed)restore(t.card,t.rec);
 }
 function duplicates(card,wanted){
   const h=card.querySelector('.grid-product__title-inner');if(!h)return;
   const visibleBrand=norm(h.getAttribute('data-magma-desktop-brand')||h.querySelector('.magma-stage21-brand')?.textContent);
   const raw=norm([...h.childNodes].filter(n=>n.nodeType===3).map(n=>n.nodeValue).join('')||h.textContent);
   for(const sub of card.querySelectorAll('.grid-product__subtitle')){
     if(sub.querySelector('a,button,input,select,textarea,[role="button"],[role="link"]'))continue;
     const brand=norm(sub.textContent),short=clean(brand);if(!brand||!short)continue;
     const same=(a,b)=>a.toLowerCase()===b.toLowerCase();
     const prefix=[brand,short].some(b=>same(raw.slice(0,b.length),b)&&(/^[\s–—-]/.test(raw.slice(b.length))||raw.length===b.length));
     if((visibleBrand&&(same(visibleBrand,brand)||same(visibleBrand,short)||prefix))||(!visibleBrand&&prefix)){wanted.add(sub);put(sub,duplicate);}
   }
 }
 let queued=false,observer;
 function render(){
   queued=false;const wanted=new Set(),wantedDups=new Set();
   if(active())for(const card of document.querySelectorAll(selector)){
     if(!card.querySelector('.grid-product__wrap-inner')||!card.querySelector('.grid-product__title-inner')||!card.querySelector('.grid-product__price'))continue;
     wanted.add(card);put(card,mark);duplicates(card,wantedDups);
   }
   for(const [card,rec] of cardRecords)if(!wanted.has(card))restore(card,rec);
   if(wanted.size)installBatch(wanted);
   for(const e of marks)if(!wanted.has(e))e.removeAttribute(mark);
   marks.clear();for(const e of wanted)marks.add(e);
   for(const e of dupRecords)if(!wantedDups.has(e))e.removeAttribute(duplicate);
   dupRecords.clear();for(const e of wantedDups)dupRecords.add(e);
   // Ignore only this synchronous rendering pass. Ecwid's subsequent changes
   // still trigger a fresh check, including replacement or removal of a link.
   observer?.takeRecords();
 }
 window.magmaSignatureDiagnostics=()=>({cartBuild:'2.1.8',cartCSS:getComputedStyle(document.documentElement).getPropertyValue('--magma-signature-cart').trim(),cartRows:[...document.querySelectorAll('[data-magma-signature-cart-row]')].map(e=>({display:getComputedStyle(e).display,columns:getComputedStyle(e).gridTemplateColumns,viewWidth:e.querySelector('a.magma-signature-view')?.getBoundingClientRect().width,cartWidth:e.querySelector('[data-magma-signature-native]')?.getBoundingClientRect().width})),version:getComputedStyle(document.documentElement).getPropertyValue('--magma-signature-cards').trim(),cards:[...document.querySelectorAll(selector)].map(card=>({title:norm(card.querySelector('.grid-product__title-inner')?.textContent),native:[...card.querySelectorAll('.grid-product__button .form-control__button,.grid-product__buy-now .form-control__button')].map(e=>({text:norm(e.textContent),display:getComputedStyle(e).display})),view:[...card.querySelectorAll('a.magma-signature-view')].map(e=>({text:norm(e.textContent),display:getComputedStyle(e).display,href:e.href})),border:getComputedStyle(card.querySelector('.grid-product__wrap-inner')||card).borderColor}))});
 function schedule(){if(!queued){queued=true;requestAnimationFrame(render);}}
 function start(){
   observer=new MutationObserver(schedule);
   observer.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class','href','disabled','aria-disabled','data-magma-desktop-brand']});
   const l=document.getElementById('magma-external-css-diagnostic-v1');if(l)l.addEventListener('load',schedule,{once:true});
   if(actionMobile.addEventListener)actionMobile.addEventListener('change',schedule);else actionMobile.addListener(schedule);
   window.addEventListener('pageshow',schedule);schedule();
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();


/* MAGMA Stage 3.1A Desktop Final V1.0 — owner-approved V5.18 export.
 * Preserve mobile Stage 3.6.8 and the original sticky filter implementation.
 * Single desktop-scoped observer; all native controls retained.
 * Rollback: revert this commit or call window.__magmaDesktop31AFinal.dispose() for this page.
 */
(function desktop31A(css){
  'use strict';
  const key='__magmaDesktop31AFinal';
  if(parent===top && parent!==window && location.origin==='https://wix.ecwid.com' &&
    /^\/wix\/app\/(?:mobile|store)(?:\/|$)/.test(location.pathname) &&
    ['deviceType=mobile','viewMode=site','compId=TPASection_mhdutxbi'].every(s=>location.search.slice(1).split('&').includes(s)))return;
  if(window[key]) return;
  const mq=matchMedia('(min-width:768px)');
  const category='.ec-store.ec-store__category-page';
  const panelSelector='.ec-filters.ec-filters--inline.ec-filters--left';
  const panels=category+' '+panelSelector;
  const styleId='magma-desktop-stage31a-final';
  const attrs=new Map(), texts=new Map(), optionTexts=new Map();
  const labels={'':'Recommended',purchaseQuantityDesc:'Bestsellers',addedTimeDesc:'Newest Arrivals',priceAsc:'Price: Low to High',priceDesc:'Price: High to Low',nameAsc:'Alphabetical (A–Z)',nameDesc:'Alphabetical (Z–A)'};
  let observer=null,frame=0,lastCategory=null,defaultHandled=false,disposed=false,hooked=false;
  const norm=t=>String(t||'').replace(/\s+/g,' ').trim();
  function attr(el,k,v){
    if(!el||el.getAttribute(k)===v)return;
    let rec=attrs.get(el);
    if(!rec){rec=new Map();attrs.set(el,rec);}
    if(!rec.has(k))rec.set(k,{old:el.getAttribute(k),applied:v});
    else rec.get(k).applied=v;
    el.setAttribute(k,v);
  }
  function restore(){
    for(const [e,rec] of attrs)if(e.isConnected)for(const [k,v] of rec)if(e.getAttribute(k)===v.applied){
      if(v.old===null)e.removeAttribute(k);else e.setAttribute(k,v.old);
    }
    for(const [n,v] of texts)if(n.isConnected&&n.nodeValue===v.applied)n.nodeValue=v.old;
    for(const [e,v] of optionTexts)if(e.isConnected&&e.textContent===v.applied)e.textContent=v.old;
    attrs.clear();texts.clear();optionTexts.clear();
  }
  function prune(){
    for(const m of [attrs,texts,optionTexts])for(const e of m.keys())if(!e.isConnected)m.delete(e);
  }
  function format(el){
    const t=norm(el?.textContent);
    if(!/^\$\s*[\d,]+(?:\.\d{1,2})?$/.test(t))return null;
    const n=Number(t.replace(/[^\d.]/g,''));
    return Number.isFinite(n)?n.toFixed(2):null;
  }
  function priceFields(panel){
    for(const price of panel.querySelectorAll('.ec-filter--price')){
      const min=price.querySelector('.ec-filter__price-from input');
      const max=price.querySelector('.ec-filter__price-to input');
      const low=format(price.querySelector('.ec-range__limit--start'));
      const high=format(price.querySelector('.ec-range__limit--end'));
      if(!min||!max||low===null||high===null)continue;
      attr(min,'placeholder',low);attr(max,'placeholder',high);
      attr(price,'data-magma-v51-bounds','');
    }
  }
  function prepareSearch(panel){
    for(const input of panel.querySelectorAll('.ec-filter--search input[type="search"]')){
      attr(input,'placeholder','Search this category...');
      attr(input,'data-magma-v55-search','');
    }
  }
  function shortBrand(value){
    const full=norm(value);
    // Only remove descriptive tobacco suffixes, not words belonging to a brand.
    return full.replace(/\s+(?:(?:hookah\s+shisha|shisha\s+hookah|hookah|shisha)\s+tobacco)$/i,'').trim()||full;
  }
  function replaceDisplayText(node,short){
    const raw=node.nodeValue;
    const applied=raw.replace(/\S(?:[\s\S]*\S)?/,short);
    if(raw===applied)return;
    const previous=texts.get(node);
    texts.set(node,{old:previous&&previous.applied===raw?previous.old:raw,applied});
    node.nodeValue=applied;
  }
  function brandLabels(panel){
    const aliases=new Map([['fumari hookah tobacco','Fumari']]);
    for(const input of panel.querySelectorAll('.ec-filter--attribute-Brand input[type="checkbox"]')){
      const full=norm(input.value),short=shortBrand(full);
      if(!full||short===full)continue;
      aliases.set(full.toLowerCase(),short);
      // The approved Fumari row already uses its original CSS alias.
      if(full==='Fumari Hookah Tobacco')continue;
      const row=input.closest('label,.ec-form-choice-group__item,.form-control--checkbox');
      if(!row)continue;
      for(const label of row.querySelectorAll('.form-control__inline-label')){
        const walker=document.createTreeWalker(label,NodeFilter.SHOW_TEXT);
        let node;
        while((node=walker.nextNode())){
          if(norm(node.nodeValue).toLowerCase()===full.toLowerCase())replaceDisplayText(node,short);
        }
      }
    }
    return aliases;
  }
  function activeChips(panel,aliases){
    for(const body of panel.querySelectorAll('.ec-filters__applied-body')){
      const walker=document.createTreeWalker(body,NodeFilter.SHOW_TEXT);
      let n;
      while((n=walker.nextNode())){
        const label=norm(n.nodeValue);
        if(!label||/^[×✕✖]$/.test(label))continue;
        const short=aliases.get(label.toLowerCase());
        if(short&&short!==label)replaceDisplayText(n,short);
        const name=norm(n.nodeValue);
        for(let e=n.parentElement;e&&e!==body;e=e.parentElement){
          const visibleLabel=norm(e.textContent.replace(/[×✕✖]/g,''));
          if(visibleLabel!==name)break;
          if(e.querySelectorAll('svg').length===1){
            attr(e,'data-magma-v511-chip','');
            break;
          }
        }
      }
    }
  }
  function routeKey(store){
    // Ecwid may switch categories in place without changing the iframe URL.
    const rendered=store.className.match(/(?:^|\s)ec-store__category-page--(\d+)(?:\s|$)/);
    if(rendered)return rendered[1];
    const loc=location.pathname+' '+location.hash;
    const id=loc.match(/(?:-c|category\/|category=)(\d+)/i);
    const heading=store.querySelector('h1,.ec-header-h3,.ec-page-title');
    return id?id[1]:norm(heading?.textContent)||location.pathname;
  }
  function sort(store){
    const toolbar=store.querySelector('.grid__sort');
    const select=toolbar?.querySelector('select#ec-products-sort');
    if(!select)return;
    attr(toolbar,'data-magma-v43','');
    for(const opt of select.options){
      if(!Object.prototype.hasOwnProperty.call(labels,opt.value))continue;
      const label=labels[opt.value];
      if(opt.textContent!==label){
        if(!optionTexts.has(opt))optionTexts.set(opt,{old:opt.textContent,applied:label});
        opt.textContent=label;
      }
    }
    const route=routeKey(store);
    if(route!==lastCategory){lastCategory=route;defaultHandled=false;}
    if(defaultHandled)return;
    defaultHandled=true;
    // Use the native control once per category entry. Retain explicit/nonempty sorts.
    if(select.value===''&&Array.from(select.options).some(o=>o.value==='nameAsc')){
      select.value='nameAsc';
      select.dispatchEvent(new Event('change',{bubbles:true}));
    }
  }
  function render(){
    frame=0;
    if(disposed||!mq.matches)return;
    prune();
    const store=document.querySelector(category);
    if(!store){
      // Keep the one-shot sort guard while a category is rebuilding.
      // A different category or a real non-catalog page starts a new entry.
      if(document.querySelector('.ec-store:is(.ec-store__product-page,.ec-store__cart-page,.ec-store__checkout-page,.ec-store__account-page,.ec-store__search-page)')){
        lastCategory=null;defaultHandled=false;
      }
      return;
    }
    for(const panel of store.querySelectorAll(panelSelector)){
      priceFields(panel);prepareSearch(panel);activeChips(panel,brandLabels(panel));
    }
    sort(store);
  }
  function schedule(){if(!disposed&&mq.matches&&!frame)frame=requestAnimationFrame(render);}
  function onSortChange(e){
    if(e.isTrusted&&e.target.matches(category+' .grid__sort select#ec-products-sort')){
      const store=e.target.closest(category);
      if(store){lastCategory=routeKey(store);defaultHandled=true;}
    }
  }
  function onFocus(e){
    if(mq.matches&&e.target.matches(panels+' .ec-filter--search input[type="search"]')){
      attr(e.target,'placeholder','Search this category...');
      attr(e.target,'data-magma-v55-search','');
    }
  }
  function syncMode(){
    if(disposed)return;
    if(!mq.matches){
      observer?.disconnect();observer=null;
      cancelAnimationFrame(frame);frame=0;
      restore();lastCategory=null;defaultHandled=false;
      return;
    }
    if(!observer&&document.body){
      observer=new MutationObserver(records=>{
        if(records.some(r=>{
          const e=r.target.nodeType===1?r.target:r.target.parentElement;
          if(e?.closest(panelSelector+',.grid__sort'))return true;
          if(r.type==='attributes'&&e?.matches(category))return true;
          return [...r.addedNodes,...r.removedNodes].some(n=>n.nodeType===1&&(n.matches(category+','+panelSelector+',.grid__sort')||n.querySelector(category+','+panelSelector+',.grid__sort')));
        }))schedule();
      });
      observer.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class','placeholder']});
    }
    schedule();
  }
  function start(){
    if(disposed)return;
    if(!document.getElementById(styleId)){
      const style=document.createElement('style');style.id=styleId;style.textContent=css;
      document.head.appendChild(style);
    }
    document.addEventListener('change',onSortChange,true);
    document.addEventListener('focusin',onFocus);
    if(mq.addEventListener)mq.addEventListener('change',syncMode);else mq.addListener(syncMode);
    window.addEventListener('pageshow',schedule);
    const base=document.getElementById('magma-external-css-diagnostic-v1');
    base?.addEventListener('load',schedule,{once:true});
    const event=window.Ecwid?.OnPageLoaded;
    if(!hooked&&event&&typeof event.add==='function'){event.add(schedule);hooked=true;}
    syncMode();
    console.info('[MAGMA] Desktop Stage 3.1A Final V1.0 loaded.');
  }
  window[key]={dispose(){
    disposed=true;observer?.disconnect();cancelAnimationFrame(frame);
    document.removeEventListener('change',onSortChange,true);
    document.removeEventListener('focusin',onFocus);
    if(mq.removeEventListener)mq.removeEventListener('change',syncMode);else mq.removeListener(syncMode);
    window.removeEventListener('pageshow',schedule);
    restore();document.getElementById(styleId)?.remove();delete window[key];
  },diagnostics(){return {version:'desktop-stage31a-final-v1.0',desktop:mq.matches,css:!!document.getElementById(styleId),marker:getComputedStyle(document.documentElement).getPropertyValue('--magma-desktop-stage31a').trim(),sort:document.querySelector(category+' select#ec-products-sort')?.value,panels:document.querySelectorAll(panels).length,activeChips:document.querySelectorAll(panels+' [data-magma-v511-chip]').length};}};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})("/* magma-stage31a-v43 — approved browser CSS */\n@media (min-width: 768px) {\n.ec-store.ec-store__category-page .grid__sort[data-magma-v43] { display: flex !important; align-items: center !important; justify-content: flex-end !important; flex-wrap: wrap !important; gap: 10px !important; margin-block: 12px 16px !important; }\n.ec-store.ec-store__category-page .grid__sort[data-magma-v43][data-magma-count]::before { content: attr(data-magma-count); display: block; margin-inline-start: var(--magma-offset, 0px); margin-inline-end: auto; color: rgb(184, 180, 188); font: 500 12px / 1.4 Sora, Arial, sans-serif; white-space: nowrap; }\n.ec-store.ec-store__category-page .grid__sort[data-magma-v43] .grid-sort__item--sortby { display: flex !important; align-items: center !important; background: transparent !important; border: 0px !important; padding: 0px !important; margin: 0px !important; width: auto !important; height: auto !important; box-shadow: none !important; }\n.ec-store.ec-store__category-page .grid__sort[data-magma-v43] .grid-sort__item--sortby label { display: flex !important; align-items: center !important; position: relative !important; width: auto !important; height: auto !important; padding: 0px !important; gap: 10px !important; }\n.ec-store.ec-store__category-page .grid__sort[data-magma-v43] .grid-sort__item--sortby label::before { content: \"Sort By:\"; color: rgb(212, 208, 216); font: 500 12px / 1.4 Sora, Arial, sans-serif; text-transform: none; white-space: nowrap; }\n.ec-store.ec-store__category-page .grid__sort[data-magma-v43] .grid-sort__item--sortby .form-control__select-text, .ec-store.ec-store__category-page .grid__sort[data-magma-v43] .grid-sort__item--sortby .form-control__arrow { display: none !important; }\n.ec-store.ec-store__category-page .grid__sort[data-magma-v43] select#ec-products-sort { position: relative !important; inset: auto !important; display: block !important; opacity: 1 !important; visibility: visible !important; pointer-events: auto !important; transform: none !important; box-sizing: border-box !important; appearance: none !important; width: 180px !important; max-width: 100% !important; height: 40px !important; padding: 0px 30px 0px 12px !important; margin: 0px !important; background-color: rgb(25, 23, 28) !important; background-image: url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath d='M2 4l4 4 4-4' fill='none' stroke='%23ff1044' stroke-width='1.5'/%3E%3C/svg%3E\") !important; background-repeat: no-repeat !important; background-position: right 11px center !important; border: 1px solid rgb(56, 50, 60) !important; border-radius: 7px !important; color: rgb(245, 243, 246) !important; -webkit-text-fill-color: rgb(245, 243, 246) !important; font: 500 12px / 1.4 Sora, Arial, sans-serif !important; text-transform: none !important; color-scheme: dark !important; cursor: pointer !important; }\n.ec-store.ec-store__category-page .grid__sort[data-magma-v43] select#ec-products-sort:hover { border-color: rgb(255, 16, 68) !important; }\n.ec-store.ec-store__category-page .grid__sort[data-magma-v43] select#ec-products-sort:focus-visible { outline: rgb(255, 16, 68) solid 2px !important; outline-offset: 2px !important; }\n.ec-store.ec-store__category-page .ec-pager .pager__number--current { color: rgb(255, 16, 68) !important; font-weight: 700 !important; }\n.ec-store.ec-store__category-page .ec-pager a:hover { color: rgb(255, 16, 68) !important; }\n}\n\n/* magma-stage31a-v44 — approved browser CSS */\n@media (min-width: 768px) {\nhtml#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .grid__sort { display: flex !important; align-items: center !important; justify-content: flex-end !important; flex-wrap: wrap !important; gap: 10px !important; margin-block: 12px 16px !important; }\nhtml#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .grid__sort :is(.magma-v4-count, .magma-v42-count, .magma-v4-sort-label, .magma-v42-label) { display: none !important; }\nhtml#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .grid-sort__item--sortby { display: flex !important; align-items: center !important; background: transparent !important; border: 0px !important; padding: 0px !important; margin: 0px !important; width: auto !important; height: auto !important; box-shadow: none !important; }\nhtml#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .grid-sort__item--sortby label { display: flex !important; align-items: center !important; position: relative !important; width: auto !important; height: auto !important; padding: 0px !important; gap: 10px !important; }\nhtml#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .grid-sort__item--sortby label::before { content: \"Sort By:\" !important; display: inline-block !important; color: rgb(212, 208, 216) !important; font: 500 12px / 1.4 Sora, Arial, sans-serif !important; text-transform: none !important; white-space: nowrap !important; }\nhtml#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .grid-sort__item--sortby .form-control__select-text, html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .grid-sort__item--sortby .form-control__arrow { display: none !important; }\nhtml#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page select#ec-products-sort { position: relative !important; inset: auto !important; display: block !important; opacity: 1 !important; visibility: visible !important; pointer-events: auto !important; transform: none !important; box-sizing: border-box !important; appearance: none !important; width: 195px !important; max-width: 100% !important; height: 40px !important; min-height: 40px !important; padding: 0px 30px 0px 12px !important; margin: 0px !important; background: url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath d='M2 4l4 4 4-4' fill='none' stroke='%23ff1044' stroke-width='1.5'/%3E%3C/svg%3E\") right 11px center no-repeat rgb(25, 23, 28) !important; border: 1px solid rgb(56, 50, 60) !important; border-radius: 7px !important; color: rgb(245, 243, 246) !important; -webkit-text-fill-color: rgb(245, 243, 246) !important; font: 500 12px / 1.4 Sora, Arial, sans-serif !important; text-transform: none !important; color-scheme: dark !important; cursor: pointer !important; transition: border-color 0.18s !important; }\nhtml#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page select#ec-products-sort:hover { border-color: rgb(255, 16, 68) !important; }\nhtml#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page select#ec-products-sort:focus-visible { outline: rgb(255, 16, 68) solid 2px !important; outline-offset: 2px !important; }\nhtml#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page select#ec-products-sort option { background: rgb(25, 23, 28); color: rgb(255, 255, 255); }\n}\n\n/* magma-stage31a-v45 — approved browser CSS */\n@media (min-width: 768px) {\nhtml#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .grid__sort::before, html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .grid__sort::after, html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .grid__sort[data-magma-count]::before { content: none !important; display: none !important; }\nhtml#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .grid__sort :is(.magma-v4-count, .magma-v42-count, .magma-v43-count, .magma-v45-hidden-count, [class*=\"magma\"][class*=\"count\"]) { display: none !important; }\nhtml#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .grid__sort { justify-content: flex-end !important; box-sizing: border-box !important; padding-inline-end: 3px !important; }\nhtml#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page select#ec-products-sort { box-sizing: border-box !important; border: 1px solid rgb(56, 50, 60) !important; border-radius: 7px !important; outline: none !important; box-shadow: none !important; }\nhtml#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page select#ec-products-sort:hover { border-color: rgb(255, 16, 68) !important; }\nhtml#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page select#ec-products-sort:focus { border-color: rgb(255, 16, 68) !important; outline: none !important; box-shadow: none !important; }\nhtml#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page select#ec-products-sort:focus-visible { outline: rgb(255, 16, 68) solid 2px !important; outline-offset: -3px !important; }\n}\n\n/* magma-filter-v51 — approved browser CSS */\n@media (min-width: 768px) {\n  html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter__head .form-control__select-text { font-weight: 600 !important; }\n  html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter__head .form-control__arrow { color: rgb(255, 16, 68) !important; }\n  html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter__head .form-control__arrow svg path { stroke: currentcolor !important; }\n  html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--price > .ec-filter__head .form-control__select-text, html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--search > .ec-filter__head .form-control__select-text, html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--price button.form-control__button .form-control__button-text { font-size: 0px !important; color: transparent !important; -webkit-text-fill-color: transparent !important; }\n  html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--price > .ec-filter__head .form-control__select-text::after, html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--search > .ec-filter__head .form-control__select-text::after, html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--price button.form-control__button .form-control__button-text::after { display: inline-block !important; color: rgb(245, 243, 246) !important; -webkit-text-fill-color: rgb(245, 243, 246) !important; font: 600 13px / 1.4 Sora, Arial, sans-serif !important; text-transform: none !important; }\n  html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--price > .ec-filter__head .form-control__select-text::after { content: \"Price Range\" !important; }\n  html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--search > .ec-filter__head .form-control__select-text::after { content: \"Search Products\" !important; }\n  html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--price button.form-control__button .form-control__button-text::after { content: \"Apply Price Filter\" !important; }\n  html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--price .ec-filter__items-inner > div:has(> .ec-filter__price-wrap + .ec-range) { display: flex !important; flex-direction: column !important; gap: 12px !important; }\n  html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--price .ec-filter__items-inner > div > .ec-range { order: -1 !important; margin-block: 2px 0px !important; }\n  html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--price .ec-filter__price-wrap { display: grid !important; grid-template-columns: minmax(0px, 1fr) minmax(0px, 1fr) !important; gap: 9px !important; margin: 0px !important; align-items: stretch !important; }\n  html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--price .ec-filter__price-dash { display: none !important; }\n  html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--price .ec-filter__price-wrap > :is(.ec-filter__price-from, .ec-filter__price-to) { position: relative !important; box-sizing: border-box !important; width: 100% !important; min-width: 0px !important; height: 57px !important; padding: 0px !important; margin: 0px !important; background: rgb(17, 16, 20) !important; border: 1px solid rgb(66, 59, 70) !important; border-radius: 8px !important; box-shadow: none !important; }\n  html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--price .ec-filter__price-wrap > :is(.ec-filter__price-from, .ec-filter__price-to)::before { position: absolute !important; top: 7px !important; left: 9px !important; height: auto !important; width: auto !important; border: 0px !important; background: none !important; color: rgb(170, 165, 175) !important; font: 500 9px / 1.3 Sora, Arial, sans-serif !important; letter-spacing: 0.4px !important; pointer-events: none !important; }\n  html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--price .ec-filter__price-from::before { content: \"MINIMUM\" !important; }\n  html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--price .ec-filter__price-to::before { content: \"MAXIMUM\" !important; }\n  html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--price .ec-filter__price-wrap > :is(.ec-filter__price-from, .ec-filter__price-to)::after { content: \"$\" !important; position: absolute !important; left: 9px !important; bottom: 9px !important; top: auto !important; width: auto !important; height: auto !important; border: 0px !important; background: none !important; color: rgb(255, 16, 68) !important; font: 600 13px / 1.4 Sora, Arial, sans-serif !important; pointer-events: none !important; }\n  html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--price .ec-filter__price-wrap > :is(.ec-filter__price-from, .ec-filter__price-to):focus-within { border-color: rgb(255, 16, 68) !important; }\n  html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--price .ec-filter__price-wrap input.form-control__text { position: absolute !important; inset: auto 6px 5px 21px !important; box-sizing: border-box !important; width: calc(100% - 27px) !important; height: 28px !important; min-height: 0px !important; padding: 0px !important; margin: 0px !important; outline: 0px !important; border: 0px !important; background: transparent !important; box-shadow: none !important; color: rgb(245, 243, 246) !important; -webkit-text-fill-color: rgb(245, 243, 246) !important; font: 600 13px / 1.4 Sora, Arial, sans-serif !important; }\n  html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--price .ec-filter__price-wrap input::placeholder { color: rgb(200, 195, 203) !important; -webkit-text-fill-color: rgb(200, 195, 203) !important; opacity: 1 !important; }\n  html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--price[data-magma-v51-bounds] .ec-filter__price-wrap .form-control__placeholder { display: none !important; }\n  html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--price[data-magma-v51-bounds] .ec-range__limits { display: none !important; }\n  html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--price .ec-range__slider { background-color: rgb(255, 16, 68) !important; }\n  html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--price .ec-range__runner { box-sizing: border-box !important; background: rgb(25, 23, 28) !important; border: 2px solid rgb(255, 16, 68) !important; border-radius: 50% !important; box-shadow: rgba(255, 16, 68, 0.1) 0px 0px 0px 2px !important; }\n  html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--price .ec-range__runner:focus-visible { outline: white solid 2px !important; outline-offset: 2px !important; }\n  html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left :is(.filter-section-button-container, .filter-section-sticky-bar, .filters-button-container, .filters-sticky-bar) button.form-control__button { background: linear-gradient(rgb(82, 32, 46), rgb(50, 25, 35) 58%, rgb(33, 23, 29)) !important; border: 1px solid rgb(255, 16, 68) !important; border-radius: 8px !important; color: rgb(255, 255, 255) !important; box-shadow: rgba(255, 16, 68, 0.145) 0px 1px 5px inset !important; min-height: 40px !important; }\n  html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left :is(.filter-section-button-container, .filter-section-sticky-bar, .filters-button-container, .filters-sticky-bar) button.form-control__button:not(:disabled):hover { background: linear-gradient(rgb(120, 36, 56), rgb(60, 27, 41)) !important; }\n  html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .form-control__checkbox-view { background: rgb(17, 16, 20) !important; border: 1px solid rgb(98, 89, 103) !important; border-radius: 4px !important; }\n  html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left input.form-control__checkbox:checked + .form-control__checkbox-view { background: rgb(255, 16, 68) !important; border-color: rgb(255, 16, 68) !important; color: rgb(255, 255, 255) !important; }\n  html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter__items-count { color: rgb(170, 165, 175) !important; font-size: 11px !important; }\n  html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter__clear a { color: rgb(255, 16, 68) !important; }\n  html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filters__applied-body a { border-radius: 5px !important; }\n  html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--search .ec-filter__keyword-wrap { background: rgb(17, 16, 20) !important; border-radius: 8px !important; box-shadow: rgb(66, 59, 70) 0px 0px 0px 1px inset !important; }\n  html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--search .ec-filter__keyword-wrap:focus-within { box-shadow: rgb(255, 16, 68) 0px 0px 0px 1px inset !important; }\n  html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--search .ec-filter__keyword-wrap :is(.form-control, input.form-control__text) { background: transparent !important; border: 0px !important; box-shadow: none !important; }\n  html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--search .form-control__ico-btn { color: rgb(255, 16, 68) !important; }\n  html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--search .form-control__placeholder-inner { font-size: 0px !important; color: transparent !important; -webkit-text-fill-color: transparent !important; }\n  html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--search .form-control__placeholder-inner::after { content: \"Search this category...\" !important; font: 400 11px / 1.4 Sora, Arial, sans-serif !important; color: rgb(170, 165, 175) !important; -webkit-text-fill-color: rgb(170, 165, 175) !important; }\n  html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left :is(button, a, input[type=\"checkbox\"], input[type=\"radio\"], [tabindex]):focus-visible { outline: rgb(255, 16, 68) solid 2px !important; outline-offset: -2px !important; }\n}\n\n/* magma-filter-v52 — approved browser CSS */\n@media (min-width: 768px) {\n  html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filters__title, html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filters__title::before, html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filters__title::after, html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filters__applied-head .ec-filter__name-inner, html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filters__applied-head .ec-filter__name-inner::before, html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filters__applied-head .ec-filter__name-inner::after { text-transform: capitalize !important; }\n  html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter:not(.ec-filter--sortby) { padding-block: 14px !important; margin-block: 0px !important; }\n  html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter:not(.ec-filter--sortby) > .ec-filter__head { padding-block: 0px !important; margin-block: 0px 12px !important; align-items: center !important; }\n  html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter:not(.ec-filter--sortby) .ec-filter__items { padding-block: 0px !important; margin-block: 0px !important; }\n  html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter:not(.ec-filter--sortby) .ec-filter__items-inner { padding-block: 0px !important; margin-block: 0px !important; }\n  html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter:not(.ec-filter--sortby) > .ec-filter__head > .ec-filter__name { flex: 1 1 auto !important; min-width: 0px !important; text-align: left !important; }\n  html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter:not(.ec-filter--sortby) > .ec-filter__head .ec-filter__name-inner { width: 100% !important; min-width: 0px !important; text-align: left !important; }\n  html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter:not(.ec-filter--sortby) > .ec-filter__head .form-control--select-inline { display: flex !important; align-items: center !important; justify-content: space-between !important; width: 100% !important; min-width: 0px !important; padding: 0px !important; margin: 0px !important; gap: 8px !important; text-align: left !important; }\n  html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter:not(.ec-filter--sortby) > .ec-filter__head .form-control__select-text { flex: 1 1 auto !important; min-width: 0px !important; width: auto !important; padding: 0px !important; margin: 0px !important; text-align: left !important; text-indent: 0px !important; letter-spacing: 0px !important; }\n  html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--price > .ec-filter__head .form-control__select-text, html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--search > .ec-filter__head .form-control__select-text { font-size: 0px !important; color: transparent !important; -webkit-text-fill-color: transparent !important; text-align: left !important; }\n  html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--price > .ec-filter__head .form-control__select-text::after, html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--search > .ec-filter__head .form-control__select-text::after { display: block !important; position: static !important; width: auto !important; margin: 0px !important; padding: 0px !important; text-align: left !important; text-indent: 0px !important; transform: none !important; font: 600 13px / 1.4 Sora, Arial, sans-serif !important; color: rgb(245, 243, 246) !important; -webkit-text-fill-color: rgb(245, 243, 246) !important; }\n  html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter:not(.ec-filter--sortby) > .ec-filter__head .form-control__arrow { position: relative !important; inset: auto !important; flex: 0 0 12px !important; width: 12px !important; margin: 0px 0px 0px auto !important; color: rgb(255, 16, 68) !important; }\n  html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter:not(.ec-filter--sortby) > .ec-filter__head .form-control__arrow svg { width: 11px !important; height: 11px !important; }\n  html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--attribute-Brand .ec-form-choice-group__item { padding-block: 6px !important; margin-block: 0px !important; }\n  html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--attribute-Brand .form-control__inline-label { font: 500 12px / 1.5 Sora, Arial, sans-serif !important; }\n  html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--attribute-Brand .ec-form-choice-group__item:hover .form-control__checkbox-view { border-color: rgb(255, 16, 68) !important; }\n  html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left label:has(input.form-control__checkbox[value=\"Fumari Hookah Tobacco\"]) .form-control__inline-label { font-size: 0px !important; color: transparent !important; -webkit-text-fill-color: transparent !important; }\n  html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left label:has(input.form-control__checkbox[value=\"Fumari Hookah Tobacco\"]) .form-control__inline-label::after { content: \"Fumari\" !important; display: inline-block !important; font: 500 12px / 1.5 Sora, Arial, sans-serif !important; color: rgb(212, 208, 216) !important; -webkit-text-fill-color: rgb(212, 208, 216) !important; }\n  html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter__items-count { font: 500 11px / 1.4 Sora, Arial, sans-serif !important; color: rgb(170, 165, 175) !important; }\n  html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--price .ec-range__runner { background: radial-gradient(circle, rgb(25, 23, 28) 0px, rgb(25, 23, 28) 5px, rgb(255, 16, 68) 5.5px, rgb(255, 16, 68) 7.5px, transparent 8px) border-box border-box !important; border-color: transparent !important; box-shadow: none !important; }\n  html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--price .ec-range__runner:hover { background: radial-gradient(circle, rgb(50, 25, 35) 0px, rgb(50, 25, 35) 5px, rgb(255, 16, 68) 5.5px, rgb(255, 16, 68) 8px, transparent 8.5px) !important; }\n  html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--price .ec-range { margin-block: 0px !important; }\n  html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--price .ec-filter__items-inner > div:has(> .ec-filter__price-wrap + .ec-range) { gap: 10px !important; }\n  html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--price .filter-section-button-container { margin-block-start: 12px !important; }\n  html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--search .ec-filter__keyword-wrap { margin-block: 0px !important; border-radius: 8px !important; }\n  html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--search .form-control__ico-btn { color: rgb(255, 16, 68) !important; }\n  html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter__clear a { font: 500 11px / 1.4 Sora, Arial, sans-serif !important; color: rgb(255, 16, 68) !important; white-space: nowrap !important; }\n  html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter__clear a:hover { color: rgb(255, 88, 122) !important; }\n}\n\n/* magma-filter-v53 — approved browser CSS */\n@media (min-width: 768px) {\n  html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left [data-magma-v53-title=\"text\"] { text-transform: capitalize !important; }\n  html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left [data-magma-v53-title-before]::before { content: \"Filter By\" !important; text-transform: none !important; }\n  html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left [data-magma-v53-title-after]::after { content: \"Filter By\" !important; text-transform: none !important; }\n  html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter:not(.ec-filter--sortby) { padding-block: 8px !important; margin-block: 0px !important; }\n  html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter:not(.ec-filter--sortby) > .ec-filter__head { padding-block: 0px !important; margin-block: 0px 10px !important; min-height: 26px !important; align-items: center !important; }\n  html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter:not(.ec-filter--sortby) > .ec-filter__body { padding-block: 0px !important; margin-block: 0px !important; }\n  html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter:not(.ec-filter--sortby) .ec-openable-block__wrap-inner { padding-block: 0px !important; }\n  html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter:not(.ec-filter--sortby) .ec-filter__items, html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter:not(.ec-filter--sortby) .ec-filter__items-inner { padding-block: 0px !important; margin-block: 0px !important; }\n  html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter:not(.ec-filter--sortby) > .ec-filter__head .form-control--select-inline { align-items: center !important; min-height: 26px !important; }\n  html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter:not(.ec-filter--sortby) > .ec-filter__head .form-control__select-text { line-height: 1.4 !important; }\n  html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter:not(.ec-filter--sortby) > .ec-filter__head .form-control__arrow { position: relative !important; inset: auto !important; align-self: center !important; margin-block: 0px !important; }\n  html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--attribute-Brand .ec-form-choice-group { padding-block: 0px !important; margin-block: 0px !important; }\n  html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--attribute-Brand .ec-form-choice-group__item { padding-block: 5px !important; margin-block: 0px !important; }\n  html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--attribute-Brand .form-control--checkbox { margin-block: 0px !important; }\n  html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--price .ec-filter__items, html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--price .ec-filter__items-inner, html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--search .ec-filter__items, html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--search .ec-filter__items-inner { padding-inline: 0px !important; box-sizing: border-box !important; }\n  html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--price .ec-filter__price-wrap { width: 100% !important; max-width: 100% !important; box-sizing: border-box !important; gap: 9px !important; margin: 0px !important; }\n  html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--price .ec-filter__price-wrap > :is(.ec-filter__price-from, .ec-filter__price-to) { width: 100% !important; min-width: 0px !important; box-sizing: border-box !important; }\n  html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--price .ec-filter__items-inner > div:has(> .ec-filter__price-wrap + .ec-range) { gap: 8px !important; }\n  html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--price .ec-range { margin-block: 0px !important; }\n  html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--price .ec-range__track-line, html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--price .ec-range__slider { border-radius: 999px !important; }\n  html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--price .filter-section-button-container { margin-block: 10px 0px !important; padding-block: 0px !important; box-sizing: border-box !important; }\n  html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--price .filter-section-button-container .form-control--button { width: 100% !important; max-width: 100% !important; }\n  html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--price .filter-section-button-container button.form-control__button { width: 100% !important; box-sizing: border-box !important; border-radius: 8px !important; }\n  html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--search .ec-filter__keyword-wrap { width: 100% !important; max-width: 100% !important; box-sizing: border-box !important; margin: 0px !important; }\n  html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--search .ec-filter__keyword-wrap > .form-control { width: 100% !important; max-width: 100% !important; box-sizing: border-box !important; }\n  html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--search { padding-bottom: 8px !important; }\n  html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filters__wrap-inner { padding-bottom: 12px !important; }\n  html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter__clear a { color: rgb(255, 16, 68) !important; font: 500 11px / 1.4 Sora, Arial, sans-serif !important; }\n  html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter__clear a:hover { color: rgb(255, 88, 122) !important; }\n}\n\n/* magma-filter-v54 — approved browser CSS */\n@media (min-width: 768px) {\n  html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter:not(.ec-filter--sortby) { padding-top: 12px !important; padding-bottom: 12px !important; margin-top: 0px !important; margin-bottom: 0px !important; min-height: 0px !important; }\n  html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter:not(.ec-filter--sortby) > .ec-filter__head { padding: 0px !important; margin: 0px !important; min-height: 0px !important; height: auto !important; align-items: center !important; }\n  html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter:not(.ec-filter--sortby) > .ec-filter__head:has(.form-control--opened) { margin-bottom: 12px !important; }\n  html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter:not(.ec-filter--sortby) > .ec-filter__head .ec-filter__name, html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter:not(.ec-filter--sortby) > .ec-filter__head .ec-filter__name-inner { padding: 0px !important; margin: 0px !important; height: auto !important; min-height: 0px !important; line-height: 1.4 !important; }\n  html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter:not(.ec-filter--sortby) > .ec-filter__head .form-control--select-inline { display: flex !important; align-items: center !important; justify-content: space-between !important; padding: 0px !important; margin: 0px !important; height: auto !important; min-height: 24px !important; }\n  html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter:not(.ec-filter--sortby) > .ec-filter__head .form-control__select-text { margin: 0px !important; padding: 0px !important; text-align: left !important; line-height: 1.4 !important; }\n  html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter:not(.ec-filter--sortby) > .ec-filter__head .form-control__arrow { display: flex !important; align-items: center !important; justify-content: center !important; position: relative !important; inset: auto !important; margin: 0px 0px 0px auto !important; padding: 0px !important; width: 14px !important; height: 14px !important; line-height: 0 !important; transform: none !important; }\n  html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter:not(.ec-filter--sortby) > .ec-filter__head .form-control__arrow svg { display: block !important; width: 11px !important; height: 11px !important; transform: none !important; }\n  html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter:not(.ec-filter--sortby) > .ec-filter__head .form-control--opened .form-control__arrow svg { transform: rotate(180deg) !important; }\n  html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter:not(.ec-filter--sortby) > .ec-filter__body, html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter:not(.ec-filter--sortby) .ec-openable-block, html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter:not(.ec-filter--sortby) .ec-openable-block__wrap, html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter:not(.ec-filter--sortby) .ec-openable-block__wrap-inner, html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter:not(.ec-filter--sortby) .ec-filter__items, html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter:not(.ec-filter--sortby) .ec-filter__items-inner { margin-block: 0px !important; padding-block: 0px !important; min-height: 0px !important; }\n  html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--attribute-Brand .ec-form-choice-group { margin: 0px !important; padding: 0px !important; }\n  html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--attribute-Brand .ec-form-choice-group__item { padding-block: 4px !important; margin-block: 0px !important; min-height: 34px !important; align-items: center !important; }\n  html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--attribute-Brand .form-control--checkbox { margin-block: 0px !important; padding-block: 0px !important; min-height: 32px !important; height: auto !important; }\n  html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--price .ec-filter__items-inner > div:has(> .ec-filter__price-wrap + .ec-range) { gap: 8px !important; }\n  html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--price .ec-range { margin-block: 0px !important; }\n  html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--price .ec-range__track-line, html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--price .ec-range__slider { border-radius: 999px !important; }\n  html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--price .ec-filter__price-wrap { margin: 0px !important; gap: 9px !important; width: 100% !important; }\n  html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--price .filter-section-button-container { margin-block: 10px 0px !important; padding-block: 0px !important; }\n  html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--search .ec-filter__keyword-wrap { margin: 0px !important; width: 100% !important; box-sizing: border-box !important; }\n  html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--search .ec-filter__keyword-wrap > .form-control { width: 100% !important; box-sizing: border-box !important; }\n  html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filters__wrap-inner { padding-bottom: 12px !important; }\n  html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left [data-magma-v54-title] { text-transform: capitalize !important; }\n  html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left [data-magma-v54-before]::before { content: \"Filter By\" !important; text-transform: none !important; }\n  html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left [data-magma-v54-after]::after { content: \"Filter By\" !important; text-transform: none !important; }\n}\n\n/* magma-filter-v55 — approved browser CSS */\n@media (min-width: 768px) {\n  html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--search .ec-filter__keyword-wrap { box-sizing: border-box !important; border-radius: 8px !important; background: rgb(17, 16, 20) !important; }\n  html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--search .ec-filter__keyword-wrap > .form-control { position: relative !important; box-sizing: border-box !important; height: 40px !important; min-height: 40px !important; padding: 0px !important; margin: 0px !important; }\n  html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--search input.form-control__text[type=\"search\"] { position: relative !important; inset: auto !important; display: block !important; box-sizing: border-box !important; width: 100% !important; height: 40px !important; min-height: 40px !important; padding: 0px 28px 0px 30px !important; margin: 0px !important; border: 0px !important; background: transparent !important; outline: 0px !important; box-shadow: none !important; font: 400 12px / 20px Sora, Arial, sans-serif !important; color: rgb(245, 243, 246) !important; -webkit-text-fill-color: rgb(245, 243, 246) !important; caret-color: rgb(255, 16, 68) !important; text-indent: 0px !important; }\n  html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--search input[data-magma-v55-search] ~ .form-control__placeholder { display: none !important; }\n  html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--search input[type=\"search\"]::placeholder { color: rgb(170, 165, 175) !important; -webkit-text-fill-color: rgb(170, 165, 175) !important; opacity: 1 !important; font: 400 11px / 20px Sora, Arial, sans-serif !important; }\n  html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--search .form-control__ico-btn { position: absolute !important; inset: 50% auto auto 8px !important; transform: translateY(-50%) !important; display: flex !important; align-items: center !important; justify-content: center !important; width: 15px !important; height: 15px !important; margin: 0px !important; padding: 0px !important; color: rgb(255, 16, 68) !important; }\n  html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--search .form-control__ico-btn svg { width: 14px !important; height: 14px !important; }\n  html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--search .ec-filter__keyword-wrap:focus-within { box-shadow: rgb(255, 16, 68) 0px 0px 0px 1px inset !important; }\n}\n\n/* magma-filter-v56 — approved browser CSS */\n@media (min-width: 768px) {\n  html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--attribute-Brand { padding-top: 5px !important; padding-bottom: 5px !important; margin-block: 0px !important; min-height: 0px !important; }\n  html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--attribute-Brand > .ec-filter__head, html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--attribute-Brand > .ec-filter__head:has(.form-control--opened) { padding-block: 0px !important; margin-top: 0px !important; margin-bottom: 5px !important; min-height: 24px !important; }\n  html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--attribute-Brand > .ec-filter__body, html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--attribute-Brand .ec-openable-block, html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--attribute-Brand .ec-openable-block__wrap, html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--attribute-Brand .ec-openable-block__wrap-inner, html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--attribute-Brand .ec-filter__items, html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--attribute-Brand .ec-filter__items-inner, html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--attribute-Brand .ec-form-choice-group { padding-block: 0px !important; margin-block: 0px !important; min-height: 0px !important; }\n  html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--attribute-Brand .ec-form-choice-group__item { padding-top: 3px !important; padding-bottom: 3px !important; margin-block: 0px !important; min-height: 32px !important; align-items: center !important; }\n  html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--attribute-Brand .form-control--checkbox { padding-block: 0px !important; margin-block: 0px !important; }\n}\n\n/* magma-filter-v57 — approved browser CSS */\n@media (min-width: 768px) {\n  html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--attribute-Brand, html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--price, html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--search { padding-top: 0px !important; padding-bottom: 8px !important; margin-top: 0px !important; min-height: 0px !important; }\n  html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--attribute-Brand > .ec-filter__head, html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--price > .ec-filter__head, html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--search > .ec-filter__head { padding-top: 0px !important; padding-bottom: 0px !important; margin-top: 0px !important; margin-bottom: 8px !important; min-height: 24px !important; }\n  html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--attribute-Brand .ec-form-choice-group__item { padding-block: 3px !important; margin-block: 0px !important; }\n  html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--attribute-Brand .ec-form-choice-group { padding-bottom: 0px !important; margin-bottom: 0px !important; }\n}\n@media (min-width: 768px) {\n  html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--attribute-Brand > .ec-filter__head { margin-top: 0px !important; }\n  html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--price > .ec-filter__head { margin-top: 0px !important; }\n  html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--search > .ec-filter__head { margin-top: 0px !important; }\n}\n\n/* magma-filter-v59 — approved browser CSS */\n@media (min-width: 768px) {\n  html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter:not(.ec-filter--sortby) > .ec-filter__head .form-control__select-text { display: block !important; text-align: left !important; text-indent: 0px !important; margin: 0px !important; padding: 0px !important; }\n  html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--price > .ec-filter__head .form-control__select-text::after, html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--search > .ec-filter__head .form-control__select-text::after { display: block !important; text-align: left !important; white-space: nowrap !important; margin: 0px !important; padding: 0px !important; transform: none !important; }\n  html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--price .ec-range:has(.ec-range__slider[style*=\"margin-left: 0%\"] [style*=\"width: 100%\"]) .ec-range__track-line { border-radius: 999px !important; }\n  html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--price .ec-range:has(.ec-range__slider[style*=\"margin-left: 0%\"][style*=\"width: 100%\"]) :is(.ec-range__track, .ec-range__track-inner, .ec-range__track-line) { background-color: transparent !important; background-image: none !important; }\n  html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--price .ec-range:has(.ec-range__slider[style*=\"margin-left: 0%\"][style*=\"width: 100%\"]) .ec-range__track-line::before, html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--price .ec-range:has(.ec-range__slider[style*=\"margin-left: 0%\"][style*=\"width: 100%\"]) .ec-range__track-line::after { background-color: transparent !important; background-image: none !important; }\n  html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--price .ec-range__slider { background-color: rgb(255, 16, 68) !important; border-radius: 999px !important; }\n  html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .form-control__checkbox-view { background: rgb(17, 16, 20) !important; border: 1px solid rgb(98, 89, 103) !important; border-radius: 4px !important; box-shadow: none !important; }\n  html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left input.form-control__checkbox:checked + .form-control__checkbox-view { background: rgb(255, 16, 68) !important; border-color: rgb(255, 16, 68) !important; color: rgb(255, 255, 255) !important; }\n  html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-form-choice-group__item .form-control--checkbox:focus-within { outline: none !important; box-shadow: none !important; }\n  html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left input.form-control__checkbox:focus-visible + .form-control__checkbox-view { outline: rgb(255, 16, 68) solid 2px !important; outline-offset: 2px !important; }\n  html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left label.ec-form-choice-group__item:has(input[type=\"checkbox\"]:focus-visible) { outline: none !important; box-shadow: none !important; }\n  html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filters__clear-all-link, html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filters__clear-link { color: rgb(255, 16, 68) !important; text-decoration: none !important; }\n  html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filters__clear-all-link:hover, html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filters__clear-link:hover { color: rgb(255, 88, 122) !important; }\n}\n\n/* magma-filter-v510 — approved browser CSS */\n@media (min-width: 768px) {\n  html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left input.form-control__checkbox:focus { outline: none !important; box-shadow: none !important; }\n  html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .form-control__checkbox-view { outline: none !important; box-shadow: none !important; }\n  html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left input.form-control__checkbox:focus-visible + .form-control__checkbox-view { outline: rgb(245, 243, 246) solid 1px !important; outline-offset: 2px !important; }\n  html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--price > .ec-filter__head .form-control__select-text, html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--search > .ec-filter__head .form-control__select-text { display: block !important; font-size: 0px !important; line-height: 0 !important; text-align: left !important; }\n  html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--price > .ec-filter__head .form-control__select-text::after, html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--search > .ec-filter__head .form-control__select-text::after { display: block !important; line-height: 18px !important; white-space: nowrap !important; text-align: left !important; }\n  html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter:not(.ec-filter--sortby) > .ec-filter__head .form-control--select-inline { position: relative !important; align-items: center !important; }\n  html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter:not(.ec-filter--sortby) > .ec-filter__head .form-control__arrow { position: absolute !important; inset: 50% 0px auto auto !important; transform: translateY(-50%) !important; margin: 0px !important; padding: 0px !important; display: flex !important; align-items: center !important; justify-content: center !important; width: 14px !important; height: 14px !important; }\n  html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter:not(.ec-filter--sortby) > .ec-filter__head .form-control__arrow svg { display: block !important; margin: 0px !important; }\n  html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--attribute-Brand > .ec-filter__head { position: relative !important; }\n  html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--attribute-Brand > .ec-filter__head > .ec-filter__clear { position: absolute !important; inset: 50% 22px auto auto !important; transform: translateY(-50%) !important; margin: 0px !important; z-index: 2 !important; }\n  html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--attribute-Brand > .ec-filter__head .ec-filter__clear a { color: rgb(255, 16, 68) !important; font: 500 11px / 1.4 Sora, Arial, sans-serif !important; white-space: nowrap !important; }\n  html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filters__applied-body a[role=\"button\"] { background: rgb(41, 29, 37) !important; border-radius: 6px !important; box-shadow: rgb(97, 51, 68) 0px 0px 0px 1px inset !important; }\n  html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filters__applied-body a[role=\"button\"] svg { color: rgb(255, 16, 68) !important; }\n  html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filters__applied-body a[role=\"button\"]:hover { box-shadow: rgb(255, 16, 68) 0px 0px 0px 1px inset !important; }\n}\n\n/* magma-filter-v511 — approved browser CSS */\n@media (min-width: 768px) {\n  html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--price, html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--search { padding-top: 8px !important; }\n  html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--attribute-Brand { padding-bottom: 8px !important; }\n  html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filters__applied:not(.ec-filters__applied--empty) .ec-filters__applied-body { padding-block: 8px !important; margin-bottom: 8px !important; }\n  html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter__clear, html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter__clear a, html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter__clear a span { color: rgb(255, 16, 68) !important; -webkit-text-fill-color: rgb(255, 16, 68) !important; }\n  html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter__clear a:hover { text-decoration: underline !important; }\n}\n\n/* magma-filter-v513 — approved browser CSS */\n@media (min-width: 768px) {\n  .ec-filters.ec-filters--inline.ec-filters--left [data-magma-v511-chip] { background: rgb(41, 29, 37) !important; border-radius: 6px !important; box-shadow: rgb(97, 51, 68) 0px 0px 0px 1px inset !important; }\n  .ec-filters.ec-filters--inline.ec-filters--left [data-magma-v511-chip]:hover { box-shadow: rgb(255, 16, 68) 0px 0px 0px 1px inset !important; }\n  .ec-filters.ec-filters--inline.ec-filters--left [data-magma-v511-chip] svg { color: rgb(255, 16, 68) !important; }\n}\n\n/* magma-filter-v515 — approved browser CSS */\n@media (min-width: 768px) {\n  html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filters__applied:not(.ec-filters__applied--empty) .ec-filters__applied-body { padding-top: 4px !important; padding-bottom: 4px !important; margin-bottom: 0px !important; }\n}\n\n/* magma-filter-v516 — approved browser CSS */\n@media (min-width: 768px) {\n  html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--attribute-Brand .ec-form-choice-group__item { padding-inline: 2px 8px !important; box-sizing: border-box !important; align-items: center !important; border-radius: 6px !important; }\n  html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--attribute-Brand .form-control--checkbox { padding-inline-start: 0px !important; margin-inline-start: 0px !important; }\n  html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--attribute-Brand .form-control__checkbox-wrap { margin-inline-start: 0px !important; padding-inline-start: 0px !important; }\n  html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--attribute-Brand input.form-control__checkbox:not(:checked) + .form-control__checkbox-view { background: rgb(17, 16, 20) !important; border: 1px solid rgb(129, 121, 134) !important; border-radius: 4px !important; box-shadow: none !important; }\n  html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--attribute-Brand input.form-control__checkbox:checked + .form-control__checkbox-view { background: rgb(255, 16, 68) !important; border-color: rgb(255, 16, 68) !important; border-radius: 4px !important; color: rgb(255, 255, 255) !important; }\n  html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--attribute-Brand .form-control__inline-label { text-align: left !important; padding-inline-start: 0px !important; }\n  html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--attribute-Brand .ec-filter__items-count { text-align: right !important; font-variant-numeric: tabular-nums !important; color: rgb(170, 165, 175) !important; }\n}\n\n/* magma-filter-v518 — approved browser CSS */\n@media (min-width: 768px) {\n  html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left [data-magma-v511-chip] svg { color: rgb(255, 16, 68) !important; opacity: 1 !important; scale: 1.25 !important; translate: 0px -1.4px !important; transform-origin: center center !important; filter: none !important; text-shadow: none !important; }\n  html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body#ecwid_body .ec-size .ec-store.ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left [data-magma-v511-chip]:hover svg { color: rgb(255, 54, 95) !important; }\n}\n@media (min-width:768px){:root{--magma-desktop-stage31a:v1-0;}}\n");


/* MAGMA universal cart feedback V1.2 — mobile cart toggle and confirmed add/remove feedback.
 * Native Ecwid click, inventory and option handling are untouched.
 */
(function magmaUniversalCartFeedback(){
  'use strict';
  if(window.__magmaMobileCartFeedbackV1)return;
  window.__magmaMobileCartFeedbackV1=true;
  const rowSelector='[data-magma-signature-cart-row]';
  const buttonSelector='[data-magma-signature-native]';
  const pending=new Map(), messages=new Map(), labels=new Map();
  const mobile=matchMedia('(max-width:767px)');
  let refreshQueued=false, removing=false;
  let quantities=null, revision=0, connected=false;
  function counts(cart){
    if(!Array.isArray(cart?.items))return null;
    const map=new Map();
    for(const item of cart.items){
      const id=String(item?.product?.id||''),qty=Number(item?.quantity);
      if(/^\d+$/.test(id)&&Number.isFinite(qty)&&qty>=0)map.set(id,(map.get(id)||0)+qty);
    }
    return map;
  }
  function productId(row){
    const link=row.querySelector('a.magma-signature-view');
    if(!link)return null;
    try{
      const url=new URL(link.href,location.href);
      return (/\/[^/]+-p(\d+)\/?$/.exec(url.pathname)||/^#!?\/(?:[^/?#]+\/)?p\/(\d+)(?:[/?#]|$)/.exec(url.hash)||/\/(?:products|product)\/(?:[^/]+\/)?(\d+)\/?$/.exec(url.pathname))?.[1]||null;
    }catch(_){return null;}
  }
  function clear(row){
    const old=messages.get(row);
    if(!old)return;
    clearTimeout(old.timer);old.node.remove();
    row.removeAttribute('data-magma-mobile-cart-confirmed');
    messages.delete(row);
  }
  function show(row,id,message='Added to cart'){
    if(!row.isConnected||productId(row)!==id||!row.querySelector(buttonSelector))return;
    clear(row);
    const msg=document.createElement('span');
    msg.className='magma-mobile-cart-feedback';
    msg.setAttribute('role','status');
    msg.setAttribute('aria-live','polite');
    row.appendChild(msg);
    if(message==='Added to cart')row.setAttribute('data-magma-mobile-cart-confirmed','');
    msg.textContent=message;
    const timer=setTimeout(()=>clear(row),2400);
    messages.set(row,{node:msg,timer});
  }
  function restoreLabel(button){
    if(!labels.has(button))return;
    const old=labels.get(button);
    if(old===null)button.removeAttribute('aria-label');else button.setAttribute('aria-label',old);
    labels.delete(button);
  }
  function syncMobileRows(){
    refreshQueued=false;
    const seen=new Set();
    for(const row of document.querySelectorAll(rowSelector)){
      const button=row.querySelector(buttonSelector),id=productId(row);
      const active=!!(mobile.matches&&connected&&quantities&&id&&button&&(quantities.get(id)||0)>0);
      if(active){
        row.setAttribute('data-magma-cart-in-cart','');
        seen.add(button);
        if(!labels.has(button))labels.set(button,button.getAttribute('aria-label'));
        const label=(quantities.get(id)||0)===1?'Remove from cart':'Manage item in cart';
        if(button.getAttribute('aria-label')!==label)button.setAttribute('aria-label',label);
      }else{
        row.removeAttribute('data-magma-cart-in-cart');
        if(button)restoreLabel(button);
      }
    }
    for(const button of labels.keys())if(!seen.has(button))restoreLabel(button);
  }
  function scheduleRows(){
    if(!refreshQueued){refreshQueued=true;requestAnimationFrame(syncMobileRows);}
  }
  function openCart(row,id){
    if(typeof window.Ecwid?.openPage==='function')window.Ecwid.openPage('cart');
    else show(row,id,'Manage in cart');
  }
  function removeSingle(row,id){
    if(removing)return;
    const api=window.Ecwid;
    if(typeof api?.Cart?.removeProduct!=='function'){openCart(row,id);return;}
    removing=true;
    let finished=false;
    const done=()=>{if(finished)return false;finished=true;clearTimeout(timer);removing=false;return true;};
    const timer=setTimeout(()=>{if(done())show(row,id,'Check your cart');},12000);
    try{
      api.Cart.get(cart=>{
        if(finished)return;
        if(!Array.isArray(cart?.items)){if(done())show(row,id,'Check your cart');return;}
        const matches=cart.items.map((item,index)=>({item,index})).filter(x=>String(x.item?.product?.id||'')===id);
        if(matches.length===0){if(done())changed(cart);return;}
        if(matches.length!==1||Number(matches[0].item.quantity)!==1){if(done())openCart(row,id);return;}
        try{
          api.Cart.removeProduct(matches[0].index,(success,removed,product,nextCart)=>{
            if(!done())return;
            if(Array.isArray(nextCart?.items))changed(nextCart);
            else api.Cart.get(changed);
            if(success===true)show(row,id,'Removed from cart');
            else show(row,id,'Could not remove');
          });
        }catch(_){if(done())show(row,id,'Could not remove');}
      });
    }catch(_){if(done())show(row,id,'Could not remove');}
  }
  function changed(cart){
    const next=counts(cart);if(!next)return;
    revision++;
    const now=Date.now(),previous=quantities;
    quantities=next;
    scheduleRows();
    for(const [id,request] of pending){
      if(now-request.time>12000||!request.row.isConnected){pending.delete(id);continue;}
      if(previous&&(next.get(id)||0)>(previous.get(id)||0)){
        pending.delete(id);show(request.row,id);
      }
    }
  }
  function connect(){
    const api=window.Ecwid;
    if(connected)return true;
    if(typeof api?.OnCartChanged?.add!=='function'||typeof api?.Cart?.get!=='function')return false;
    try{
      api.OnCartChanged.add(changed);connected=true;
      const before=revision;
      api.Cart.get(cart=>{if(revision===before)changed(cart);});
    }catch(_){return connected;}
    return true;
  }
  function start(){
    const style=document.createElement('style');
    style.id='magma-mobile-cart-feedback-v1';
    style.textContent=`
        html#ecwid_html body#ecwid_body .ec-store [data-magma-signature-cart-row][data-magma-mobile-cart-confirmed] {position:relative!important;}
        html#ecwid_html body#ecwid_body .ec-store [data-magma-signature-cart-row] > .magma-mobile-cart-feedback {
          position:absolute!important;bottom:calc(100% + 5px)!important;left:50%!important;transform:translateX(-50%)!important;
          display:block!important;z-index:5!important;box-sizing:border-box!important;max-width:100%!important;
          border:1px solid #743447!important;border-radius:7px!important;padding:5px 7px!important;
          background:#20191f!important;color:#f6f4f1!important;font:600 10px/1.2 Sora,Arial,sans-serif!important;
          white-space:nowrap!important;box-shadow:0 2px 8px #0008!important;pointer-events:none!important;
        }
        html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body .ec-store [data-magma-mobile-cart-confirmed] > [data-magma-signature-native] {
          background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23f6f4f1' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m5 12 4 4L19 6'/%3E%3C/svg%3E"),linear-gradient(180deg,#782438,#3c1b29)!important;
          background-repeat:no-repeat!important;background-position:center!important;background-size:18px 18px,100% 100%!important;
        }
    `;
    style.textContent+=`
      @media (max-width:767px) {
        html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body .ec-store [data-magma-cart-in-cart] > [data-magma-signature-native] {
          background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23f6f4f1' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m5 12 4 4L19 6'/%3E%3C/svg%3E"),linear-gradient(180deg,#782438,#3c1b29)!important;
          background-repeat:no-repeat!important;background-position:center!important;background-size:16px 16px,100% 100%!important;
        }
      }
    `;
    document.head.appendChild(style);
    new MutationObserver(scheduleRows).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['data-magma-signature-cart-row']});
    if(mobile.addEventListener)mobile.addEventListener('change',scheduleRows);else mobile.addListener(scheduleRows);
    document.addEventListener('click',event=>{
      if(!connected||!quantities)return;
      const button=event.target?.closest?.(buttonSelector);
      const row=button?.closest(rowSelector);
      if(!row||button.matches(':disabled,[aria-disabled="true"]'))return;
      const id=productId(row);if(!id)return;
      if(mobile.matches){
        const existing=(quantities.get(id)||0)>0;
        const recent=pending.get(id);
        if(existing||removing||(recent&&Date.now()-recent.time<1500)){
          event.preventDefault();event.stopImmediatePropagation();
          if(existing&&!removing){pending.delete(id);clear(row);removeSingle(row,id);}
          return;
        }
      }
      clear(row);
      pending.set(id,{row,time:Date.now()});
      setTimeout(()=>{const req=pending.get(id);if(req&&Date.now()-req.time>=12000)pending.delete(id);},12100);
    },true);
    if(!connect()){
      let tries=0;const interval=setInterval(()=>{if(connect()||++tries>=120)clearInterval(interval);},500);
    }
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();



/* MAGMA Stage 3.1B V1.30 — native popup cosmetic refinement — native mobile category filtering and sorting.
 * Native filter options, price bounds, reset/apply, inventory and sort remain Ecwid-owned.
 * Desktop, product cards, checkout, header and navigation untouched.
 */
(function mobile31B(css){
 'use strict';
 const key='__magmaMobile31B';if(window[key])return;
 const wixPhone=parent===top && parent!==window && location.origin==='https://wix.ecwid.com' &&
    /^\/wix\/app\/(?:mobile|store)(?:\/|$)/.test(location.pathname) &&
    ['deviceType=mobile','viewMode=site','compId=TPASection_mhdutxbi'].every(s=>location.search.slice(1).split('&').includes(s));
 // Phone filters can be in a detached drawer or inline after rotation. Install
 // their field geometry before the shared focus and landscape layers.
 if(wixPhone){
   const pane='.ec-filters:is(.ec-filters--popup,.ec-filters--inline)';
   const search=pane+' :is(.ec-filters__search-block .form-control,.ec-filter__keyword-wrap .form-control,.form-control[data-magma-mobile-phrase-control],.form-control:has(> input:is([name="keyword"],[name="keywords"])))';
   const price=pane+' :is(.ec-filter__price-from,.ec-filter__price-to)';
   const frame=':is('+search+','+price+' .form-control,'+price+'):has(> input:not([type=hidden],[type=range]))';
   const icon=':is(.form-control__ico-btn,.form-control__ico,.form-control__icon):not([hidden],.form-control__ico-btn--clear,.form-control__clear,[aria-label*="clear" i],[aria-label*="reset" i])';
   const withIcon=search+':has(> '+icon+')';
   const glass=withIcon+' > '+icon;
   const brand=pane+' input.magma-mobile31b-brand-search';
   const phoneFields=document.createElement('style');
   phoneFields.id='mh-phone-filter-fields';
   phoneFields.textContent=`@layer mhPhoneFilterFields {
    @media screen and (max-width:1100px) {
     ${search} {position:relative!important;box-sizing:border-box!important;min-height:46px!important}
     ${search} > input:not([type=hidden]),${brand} {
      box-sizing:border-box!important;min-height:46px!important;font-size:16px!important;
     }
     /* Keep the original search action, text selection and clear button. */
     ${glass} {
      position:absolute!important;inset:0 auto 0 0!important;transform:none!important;
      display:flex!important;align-items:center!important;justify-content:center!important;
      width:44px!important;height:100%!important;max-height:none!important;margin:0!important;
      padding:0!important;box-sizing:border-box!important;line-height:0!important;
     }
     ${glass} > .svg-icon,${glass} > .svg-icon > svg,${glass} > svg {
      position:static!important;display:block!important;flex:none!important;
      width:18px!important;height:18px!important;margin:0!important;padding:0!important;
     }
     ${withIcon} > :is(input:not([type=hidden]),.form-control__placeholder) {
      box-sizing:border-box!important;padding-left:44px!important;border-left-width:0!important;
      text-indent:0!important;
     }
     ${withIcon} > .form-control__placeholder {
      left:0!important;padding-block:0!important;align-items:center!important;
     }
     @media (forced-colors:none) {
      /* Ecwid sometimes puts another box behind the same field. */
      ${pane} :is(.ec-filters__search-block,.ec-filter__keyword-wrap,.ec-filter__price-from,.ec-filter__price-to):not(.form-control):has(> .form-control) {
       background:transparent!important;border-color:transparent!important;box-shadow:none!important;
       border-radius:12px!important;outline:none!important;
      }
      ${brand} {width:100%!important;padding-inline:12px!important}
      ${frame} > input:not([type=hidden],[type=range]),${brand} {
       color:#f6f4f1!important;-webkit-text-fill-color:#f6f4f1!important;caret-color:#ff547b!important;
      }
      ${frame} > input::placeholder,${brand}::placeholder {
       color:#aaa5af!important;-webkit-text-fill-color:#aaa5af!important;opacity:1!important;
      }
      ${frame},${brand} {
       background:#111014!important;border-radius:12px!important;border-color:#504754!important;
       box-shadow:inset 0 0 0 1px #504754!important;outline:none!important;
      }
      ${frame}:focus-within,${brand}:focus {
       border-color:#ff1044!important;box-shadow:inset 0 0 0 2px #ff1044!important;
      }
      ${frame} > :is(input:not([type=hidden],[type=range]),.form-control__placeholder,.form-control__fieldset),
      ${frame}::before,${frame}::after {
       background:transparent!important;border-radius:inherit!important;border-color:transparent!important;
       box-shadow:none!important;outline:none!important;
      }
      ${frame} > input:is(:autofill,:-webkit-autofill),${brand}:is(:autofill,:-webkit-autofill) {
       box-shadow:inset 0 0 0 2px #504754,inset 0 0 0 1000px #111014!important;
       -webkit-text-fill-color:#f6f4f1!important;
      }
      ${frame} > input:is(:autofill,:-webkit-autofill):focus,${brand}:is(:autofill,:-webkit-autofill):focus {
       box-shadow:inset 0 0 0 2px #ff1044,inset 0 0 0 1000px #111014!important;
      }
     }
    }
   }`;
   (document.head||document.documentElement).append(phoneFields);
 }
 if(wixPhone)css=css.replace(/max-width:\s*767px/g,'max-width:1100px')+"/* Phone landscape: the native filter stays above the results. */\n@media(min-width:471px) and (max-width:1100px){\n @layer mhWidePhone {\n  .ec-store__category-page .grid__filters:has(>.ec-filters--inline){display:block!important}\n  .ec-store__category-page .grid__filters>.ec-filters--inline,.ec-store__category-page .grid__filters>.ec-filters__products{\n    float:none!important;min-width:0!important;width:100%!important;max-width:none!important;padding:0!important;box-sizing:border-box!important\n  }\n  .ec-store__category-page .grid__filters>.ec-filters--inline:not(.ec-filters--opened){display:none!important}\n  .ec-store__category-page .ec-filters--inline.ec-filters--opened .ec-filters__wrap{\n    width:100%!important;max-width:none!important;box-sizing:border-box!important;\n    margin:12px 0 4px!important;border-radius:14px!important;border:1px solid #ffffff23!important;\n    background:linear-gradient(120deg,#222027,#15141a)!important;padding:8px 14px 13px!important\n  }\n  .ec-store__category-page .magma-mobile31b-filter[aria-expanded=true]::after{content:\"×\";margin-left:7px;font:500 20px/1 Arial}\n }\n}\n@media(min-width:595px){\n @layer mhWidePhone {\n  .ec-store__category-page .ec-filters--inline.ec-filters--opened .ec-filters__body>div:has(>.ec-filter--attribute-Brand):has(>.ec-filter--price){\n   display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;column-gap:20px!important;align-items:start!important\n  }\n  .ec-store__category-page .ec-filters--inline .ec-filters__body>div:has(>.ec-filter--price)>.ec-filter--attribute-Brand{grid-row:1/span 2!important}\n }\n}";
 if(wixPhone)css+="\n@media(min-width:471px) and (max-width:1100px){\n @layer mhWidePhone {\n .ec-store__category-page .grid__categories .grid-category{\n    flex:0 0 33.33333%!important;width:33.33333%!important;min-width:0!important;max-width:33.33333%!important\n }\n .ec-store__category-page .grid-category .grid-category__spacer{display:none!important}\n .ec-store__category-page .grid-category .grid-category__card{height:auto!important;width:100%!important;min-width:0!important;justify-content:flex-start!important}\n .ec-store__category-page .grid-category .grid-category__image{height:clamp(72px,11vw,94px)!important;min-height:0!important;max-height:none!important}\n .ec-store__category-page .grid-category .grid-category__image-wrap{height:100%!important;overflow:hidden!important}\n .ec-store__category-page .grid-category .grid-category__image-spacer-inner{padding-top:0!important}\n .ec-store__category-page .grid-category .grid-category__title-inner{margin:0!important;font-size:13px!important;line-height:1.32!important;padding:0!important}\n .ec-store__category-page .grid-category .grid-category__title{padding:8px 3px 2px!important;min-height:36px!important;display:flex!important;align-items:center!important;justify-content:center!important}\n }\n}\n@media(min-width:760px) and (max-width:1100px){\n @layer mhWidePhone {\n .ec-store__category-page .grid__categories .grid-category{flex-basis:25%!important;width:25%!important;max-width:25%!important}\n }\n}";
 const mq=matchMedia(wixPhone?'(max-width:1100px)':'(max-width:767px)'),category='.ec-store.ec-store__category-page';
 const marker='data-magma-mobile31b-toolbar',bodyMark='data-magma-mobile31b';
 const labels={'':'Recommended',purchaseQuantityDesc:'Bestsellers',addedTimeDesc:'Newest Arrivals',priceAsc:'Price: Low to High',priceDesc:'Price: High to Low',nameAsc:'Alphabetical (A–Z)',nameDesc:'Alphabetical (Z–A)'};
 const options=new Map(),texts=new Map(),placeholders=new Map();
 let observer,frame=0,disposed=false,current=null,style,route='',sortInitialized=false;
 const norm=t=>String(t||'').replace(/\s+/g,' ').trim();
 const short=t=>norm(t).replace(/\s+(?:(?:hookah\s+shisha|shisha\s+hookah|hookah|shisha)\s+tobacco)$/i,'').trim()||norm(t);
 function restoreMap(map,read,write){for(const [el,rec] of map){if(el.isConnected&&read(el)===rec.applied)write(el,rec.old);}map.clear();}
 function cleanup(){
   document.body?.removeAttribute(bodyMark);
   document.querySelectorAll('[data-magma-mobile31b-background]').forEach(e=>e.removeAttribute('data-magma-mobile31b-background'));
   document.querySelectorAll('['+marker+']').forEach(el=>el.removeAttribute(marker));
   document.querySelectorAll('[data-magma-mobile31b-sort-slot]').forEach(el=>el.removeAttribute('data-magma-mobile31b-sort-slot'));
   document.querySelectorAll('.magma-mobile31b-filter,.magma-mobile31b-results,.magma-mobile31b-brand-search').forEach(el=>el.remove());
   document.querySelectorAll('[data-magma-mobile31b-brand-hidden]').forEach(el=>el.removeAttribute('data-magma-mobile31b-brand-hidden'));
   document.querySelectorAll('[data-magma-mobile31b-chip],[data-magma-mobile31b-chip-x]').forEach(el=>{el.removeAttribute('data-magma-mobile31b-chip');el.removeAttribute('data-magma-mobile31b-chip-x');});
   restoreMap(options,e=>e.textContent,(e,v)=>{e.textContent=v;});
   restoreMap(texts,e=>e.nodeValue,(e,v)=>{e.nodeValue=v;});
   restoreMap(placeholders,e=>e.getAttribute('placeholder'),(e,v)=>v===null?e.removeAttribute('placeholder'):e.setAttribute('placeholder',v));
   current=null;route='';sortInitialized=false;
 }
 function remember(map,el,old,applied){if(!map.has(el)||map.get(el).applied!==old)map.set(el,{old,applied});}
 function filterPanels(store){
   const all=[...document.querySelectorAll('.ec-filters')];
   return all.filter(p=>!p.parentElement?.closest('.ec-filters')&&(store.contains(p)||p.getClientRects().length>0));
 }
 function chips(panels){
   const panel=panels.find(p=>p.getClientRects().length&&p.querySelector('.ec-filters__applied-body'))||panels.find(p=>p.querySelector('.ec-filters__applied-body'));
   if(!panel)return null;
   const body=panel.querySelector('.ec-filters__applied-body');
   if(body.closest('.ec-filters__applied--empty'))return [];
   return [...body.querySelectorAll('a[role="button"]')].filter(a=>a.querySelector('svg')&&norm(a.textContent)&&!/\bclear all\b/i.test(a.textContent));
 }
 // Count committed filters independently from the native chip's tag name.
 function filterURLCount(href){
   const params=new Map(),parts=String(href).split('#'),base=parts.shift();
   const decode=s=>{try{return decodeURIComponent(s.replace(/\+/g,' '));}catch(_){return s;}};
   function collect(s){for(const pair of s.replace(/^\?/,'').split('&')){const at=pair.indexOf('=');if(at<0)continue;const k=decode(pair.slice(0,at)).toLowerCase(),v=decode(pair.slice(at+1));if(v.trim())params.set(k,v);}}
   if(base.includes('?'))collect(base.slice(base.indexOf('?')+1));
   else if(/%3f/i.test(base)){const query=base.slice(base.search(/%3f/i)+3);try{collect(decodeURIComponent(query));}catch(_){collect(query);}}
   let hash=parts.join('#');
   if(!hash.includes('=')&&/%(?:3f|3d|26)/i.test(hash)){try{hash=decodeURIComponent(hash);}catch(_){}}
   if(hash.startsWith('F'))hash=hash.slice(1);
   if(hash.includes('?'))hash=hash.slice(hash.indexOf('?')+1);
   collect(hash);
   let count=0,price=false;
   for(const [k,v] of params){
     if(k==='pricefrom'||k==='priceto'){price=true;continue;}
     if(/^(attribute_|option_)/.test(k)||k==='categories')count+=v.split(',').filter(x=>x.trim()).length;
     else if(k==='keyword'||k==='sku'||(/^(instock|onsale)$/.test(k)&&/^(true|1)$/i.test(v)))count++;
   }
   return count+(price?1:0);
 }
 function countFilterParams(f,categoryId){
   const size=v=>Array.isArray(v)?v.filter(x=>String(x).trim()).length:typeof v==='string'&&v.trim()?v.split(',').filter(x=>x.trim()).length:0;
   let count=0;
   for(const group of [f.attributes,f.options])if(group&&typeof group==='object')for(const v of Object.values(group))count+=size(v);
   const categories=Array.isArray(f.categories)?f.categories:typeof f.categories==='string'?f.categories.split(','):[];
   count+=categories.filter(x=>String(x).trim()&&String(x)!==String(categoryId??'')).length;
   if(f.keyword)count++;
   if(f.priceFrom!=null&&f.priceFrom!==''||f.priceTo!=null&&f.priceTo!=='')count++;
   if(f.inStock===true)count++;
   if(f.onsale===true)count++;
   return count;
 }
 let committed=null,filterEvent=null,appliedSnapshot=null;
 const openSelector='.ec-filters--popup.ec-filters--opened';
 const maskAttr='data-magma-mobile31b-background';
 function categoryKey(store){
   return store?.className?.match(/ec-store__category-page--(\d+)/)?.[1]||
     (location.pathname+' '+location.hash).match(/(?:-c|category\/|category=)(\d+)/i)?.[1]||location.pathname;
 }
 function countPanel(panel){
   const body=panel.querySelector('.ec-filters__applied-body');
   if(!body)return null;
   markAppliedChips(panel);
   const marked=body.querySelectorAll('[data-magma-mobile31b-chip]').length;
   return Math.max(marked,chips([panel])?.length||0);
 }
 function captureApply(e){
   if(!mq.matches||disposed)return;
   const button=e.target?.closest?.('.form-control__button,button,a,[role="button"]');
   const panel=button?.closest(openSelector);
   if(!panel||!button.closest('.filters-sticky-bar,.filters-button-container')||
      button.closest('.ec-filter__body,.filter-section-sticky-bar,.filter-section-button-container'))return;
   const label=norm(button.textContent);
   if(!/^(?:Apply Filters|Show(?:\s+[\d,]+)?\s+items?)(?:\s*\([\d,]+\))?$/i.test(label))return;
   const store=panel.closest(category)||document.querySelector(category);
   const count=countPanel(panel);
   if(store&&count!==null)appliedSnapshot={category:categoryKey(store),count};
   schedule();
 }
 function clearSnapshotOnHistory(){appliedSnapshot=null;committed=null;schedule();}
 function syncBackground(store,panels){
   const opened=panels.filter(p=>p.matches(openSelector));
   const masked=new Set();
   if(opened.length){
     const safe=e=>!e.matches('script,style,link,template')&&!opened.some(p=>e===p||e.contains(p)||p.contains(e));
     // Mask sibling branches in the actual native popup hierarchy, not its ancestors.
     for(const panel of opened){
       const boundary=panel.closest(category)||panel.closest('.ec-wrapper');
       if(boundary)for(let node=panel;node&&node!==boundary;node=node.parentElement){
         if(!node.parentElement)break;
         for(const sibling of node.parentElement.children)if(sibling!==node&&safe(sibling))masked.add(sibling);
       }
     }
     // Ecwid can render a second store during navigation; also cover its known page content.
     for(const e of document.querySelectorAll('.ec-store :is(.grid__description,.grid__sort,.grid__products,.grid__categories,.ec-page-title,.ec-breadcrumbs,.ec-pager,.magma-mobile31b-results)')){
       if(safe(e))masked.add(e);
     }
   }
   for(const e of document.querySelectorAll('['+maskAttr+']'))if(!masked.has(e))e.removeAttribute(maskAttr);
   for(const e of masked)if(!e.hasAttribute(maskAttr))e.setAttribute(maskAttr,'');
 }
 function onFilterPage(page){
   if(disposed)return;
   if(String(page?.type||'').toUpperCase()!=='CATEGORY'){committed=null;schedule();return;}
   const f=page.filterParams;
   committed=f&&typeof f==='object'?{href:location.href,categoryId:String(page.categoryId??''),count:countFilterParams(f,page.categoryId)}:null;
   schedule();
 }
 function activeFilterCount(store,panels){
   const id=categoryKey(store);
   if(appliedSnapshot&&appliedSnapshot.category!==id)appliedSnapshot=null;
   const opened=panels.find(p=>p.matches(openSelector));
   if(opened){const count=countPanel(opened);if(count!==null)return count;}
   if(appliedSnapshot)return appliedSnapshot.count;
   const urlCount=filterURLCount(location.href);
   const same=committed&&committed.href===location.href&&(!committed.categoryId||id===committed.categoryId);
   return Math.max(urlCount,same?committed.count:0);
 }
 function toolbar(store,panels){
   const bar=store.querySelector('.grid__sort'),select=bar?.querySelector('select#ec-products-sort');
   if(!bar||!select)return;
   bar.setAttribute(marker,'');
   let sortSlot=select;while(sortSlot.parentElement&&sortSlot.parentElement!==bar)sortSlot=sortSlot.parentElement;
   if(sortSlot.parentElement===bar){for(const el of bar.querySelectorAll('[data-magma-mobile31b-sort-slot]'))if(el!==sortSlot)el.removeAttribute('data-magma-mobile31b-sort-slot');if(!sortSlot.hasAttribute('data-magma-mobile31b-sort-slot'))sortSlot.setAttribute('data-magma-mobile31b-sort-slot','');}
   const native=bar.querySelector('.grid-sort__item--filter');
   let filter=bar.querySelector(':scope > .magma-mobile31b-filter');
   // Only expose the custom control when a native filter surface exists.
   const available=!!native||panels.length>0;
   const canOpen=available&&typeof window.Ecwid?.showProductFilters==='function';
   if(canOpen&&!filter){
     filter=document.createElement('button');filter.type='button';filter.className='magma-mobile31b-filter';
     filter.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M3 6h18M3 12h18M3 18h18"/><circle cx="8" cy="6" r="2.5" fill="#20191f"/><circle cx="16" cy="12" r="2.5" fill="#20191f"/><circle cx="10" cy="18" r="2.5" fill="#20191f"/></svg><span>Filter</span>';
     filter.addEventListener('click',()=>{
       if(!mq.matches)return;
       if(wixPhone && innerWidth>470 && !store.querySelector('.ec-filters--popup')){
          const toggle=bar.querySelector('.grid-sort__item--filter');
          if(toggle){toggle.click();return}
       }
       if(typeof window.Ecwid?.showProductFilters==='function')window.Ecwid.showProductFilters();
     });
     bar.insertBefore(filter,bar.firstChild);
   }else if(!canOpen&&filter){filter.remove();filter=null;}
   const active=chips(panels);
   if(filter&&wixPhone){
     const inline=store.querySelector('.ec-filters--inline');
     if(inline && innerWidth>470){
       const expanded=String(inline.classList.contains('ec-filters--opened'));
       if(filter.getAttribute('aria-expanded')!==expanded)filter.setAttribute('aria-expanded',expanded);
     }
     else filter.removeAttribute('aria-expanded');
   }
   if(filter){const label='Filter ('+activeFilterCount(store,panels)+')';const span=filter.querySelector('span');if(span.textContent!==label)span.textContent=label;}
   for(const opt of select.options){const label=labels[opt.value];if(label&&opt.textContent!==label){remember(options,opt,opt.textContent,label);opt.textContent=label;}}
   const nextRoute=(location.pathname+' '+location.hash).match(/(?:-c|category\/|category=)(\d+)/i)?.[1]||location.pathname;
   if(route!==nextRoute){route=nextRoute;sortInitialized=false;}
   if(!sortInitialized){sortInitialized=true;if(select.value===''&&[...select.options].some(o=>o.value==='nameAsc')){select.value='nameAsc';select.dispatchEvent(new Event('change',{bubbles:true}));}}
   let results=bar.querySelector(':scope > .magma-mobile31b-results');
   if(!results){results=document.createElement('div');results.className='magma-mobile31b-results';bar.appendChild(results);}
   const signature=JSON.stringify(['filters-only',(active||[]).map(a=>short(norm(a.textContent.replace(/[×✕✖]/g,''))))]);
   if(results.dataset.signature!==signature){
     results.dataset.signature=signature;results.replaceChildren();
     // Mirror only real native removable chips; resolve the current target on click.
     (active||[]).forEach((a,i)=>{const text=short(norm(a.textContent.replace(/[×✕✖]/g,'')));if(!text)return;
       const btn=document.createElement('button');btn.type='button';btn.textContent=text;btn.setAttribute('aria-label','Remove filter '+text);
       const cross=document.createElement('span');cross.textContent='×';cross.setAttribute('aria-hidden','true');btn.appendChild(cross);
       btn.addEventListener('click',()=>{const latest=chips(filterPanels(store));const target=latest?.find(x=>short(norm(x.textContent.replace(/[×✕✖]/g,'')))===text);target?.click();});
       results.appendChild(btn);
     });
   }
   results.hidden=!results.childElementCount;
 }
 function brandRows(section){return [...section.querySelectorAll('.ec-form-choice-group__item')].filter(row=>row.querySelector('input[type="checkbox"]'));}
 function applyBrandSearch(section,input){const q=norm(input.value).toLowerCase();for(const row of brandRows(section)){const value=row.querySelector('input[type="checkbox"]')?.value||'';const hide=!!q&&!norm(row.textContent+' '+value).toLowerCase().includes(q);row.toggleAttribute('data-magma-mobile31b-brand-hidden',hide);}}
 function panelStyles(panel){
   for(const input of panel.querySelectorAll('.ec-filter--search input[type="search"]')){
     const label='Search this category...';if(input.getAttribute('placeholder')!==label){remember(placeholders,input,input.getAttribute('placeholder'),label);input.setAttribute('placeholder',label);}
   }
   for(const section of panel.querySelectorAll('.ec-filter--attribute-Brand')){
     const rows=brandRows(section);
     for(const row of rows){
       const full=norm(row.querySelector('input[type="checkbox"]')?.value),name=short(full);
       if(!full||full===name)continue;
       for(const label of row.querySelectorAll('.form-control__inline-label')){
         const walker=document.createTreeWalker(label,NodeFilter.SHOW_TEXT);let n;
         while((n=walker.nextNode()))if(norm(n.nodeValue).toLowerCase()===full.toLowerCase()){
           const changed=n.nodeValue.replace(/\S(?:[\s\S]*\S)?/,name);remember(texts,n,n.nodeValue,changed);n.nodeValue=changed;
         }
       }
     }
     let search=section.querySelector('.magma-mobile31b-brand-search');
     const group=section.querySelector('.ec-form-choice-group');
     if(rows.length>=5&&group&&!search){
       search=document.createElement('input');search.type='search';search.className='magma-mobile31b-brand-search';
       search.placeholder='Search brands...';search.setAttribute('aria-label','Search available brands');search.autocomplete='off';
       search.addEventListener('input',()=>applyBrandSearch(section,search));
       search.addEventListener('keydown',e=>{if(e.key==='Enter')e.preventDefault();});
       group.before(search);
     }
     if(search){if(rows.length<5){search.remove();rows.forEach(r=>r.removeAttribute('data-magma-mobile31b-brand-hidden'));}else applyBrandSearch(section,search);}
   }
 }
 // Change only visible text. Native input values, event handlers and
 // popup DOM structure stay unchanged.
 // Identify an individual native chip by its visible label and remove icon.
 // No new controls, node moves, or changes to event handlers.
 function markAppliedChips(panel){
   const body=panel.querySelector('.ec-filters__applied-body');
   if(!body)return;
   const marked=new Set();
   const walker=document.createTreeWalker(body,NodeFilter.SHOW_TEXT);let n;
   const clean=t=>norm(String(t||'').replace(/[×✕✖]/g,''));
   while((n=walker.nextNode())){
     const name=clean(n.nodeValue);
     if(!name||n.parentElement?.closest('svg,script,style')||/^clear all$/i.test(name))continue;
     let target=null;
     for(let e=n.parentElement;e&&e!==body;e=e.parentElement){
       if(clean(e.textContent)!==name)break;
       const hasIcon=e.querySelector('svg,.svg-icon,[class*="remove"],[class*="close"],[aria-label*="Remove" i]')||/[×✕✖]/.test(e.textContent);
       if(hasIcon&&e.querySelectorAll('svg').length<=1)target=e;
     }
     if(target)marked.add(target);
   }
   for(const el of body.querySelectorAll('[data-magma-mobile31b-chip]'))if(!marked.has(el))el.removeAttribute('data-magma-mobile31b-chip');
   const icons=new Set();
   for(const el of marked){
     if(!el.hasAttribute('data-magma-mobile31b-chip'))el.setAttribute('data-magma-mobile31b-chip','');
     const svg=el.querySelector('svg');
     let icon=svg||el.querySelector('.svg-icon,[class*="remove"],[class*="close"],[aria-label*="Remove" i]');
     if(icon&&icon!==el&&!clean(icon.textContent)){
       // Select the largest icon-only wrapper, never the label or entire chip.
       while(icon.parentElement&&icon.parentElement!==el&&!clean(icon.parentElement.textContent))icon=icon.parentElement;
       icons.add(icon);
     }
   }
   for(const icon of body.querySelectorAll('[data-magma-mobile31b-chip-x]'))if(!icons.has(icon))icon.removeAttribute('data-magma-mobile31b-chip-x');
   for(const icon of icons)if(!icon.hasAttribute('data-magma-mobile31b-chip-x'))icon.setAttribute('data-magma-mobile31b-chip-x','');
 }
 function cosmeticLabels(panel){
   if(!panel.matches('.ec-filters--popup'))return;
   // Replace exact presentation text nodes only. Preserve the original
   // native buttons, checkbox values and event listeners.
   function rename(el,from,to){
     if(!el)return;
     const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);let n;
     while((n=walker.nextNode())){
       const value=norm(n.nodeValue);
       if(!from.test(value))continue;
       const next=n.nodeValue.replace(/\S(?:[\s\S]*\S)?/,to(value));
       if(next!==n.nodeValue){remember(texts,n,n.nodeValue,next);n.nodeValue=next;}
     }
   }
   // Shorten only confirmed native brand values in the applied summary.
   // Keep the original controls, attributes, and remove-filter handlers.
   const aliases=new Map();
   for(const input of panel.querySelectorAll('.ec-filter--attribute-Brand input[type="checkbox"]')){
     const full=norm(input.value),name=short(full);
     if(full&&full!==name)aliases.set(full.toLowerCase(),name);
   }
   for(const el of panel.querySelectorAll('.ec-filters__applied-body,.ec-filter--attribute-Brand .ec-filter__items-applied')){
     const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);let n;
     while((n=walker.nextNode())){
       const raw=n.nodeValue;
       const next=raw.split(/([,;])/).map(part=>{
         const alias=aliases.get(norm(part).toLowerCase());
         return alias?part.replace(/\S(?:[\s\S]*\S)?/,alias):part;
       }).join('');
       if(next!==raw){remember(texts,n,raw,next);n.nodeValue=next;}
     }
   }
   markAppliedChips(panel);
   rename(panel.querySelector('.ec-filters__top .ec-filters__title'),/^(?:Refine\s+By|Filters|Filter Products|Filter)$/i,()=> 'Filter By');
   for(const el of panel.querySelectorAll('.ec-filter--price > .ec-filter__head .form-control__select-text,.ec-filter--price .ec-filter__body .ec-filter__title')){
     rename(el,/^Price$/i,()=> 'Price Range');
   }
   for(const el of panel.querySelectorAll('.filters-button-container .form-control__button,.filters-sticky-bar .form-control__button')){
     if(el.closest('.ec-filter__body'))continue;
     rename(el,/^show(?:\s+[\d,]+)?\s+items?$/i,v=>{const count=v.match(/[\d,]+/);return 'Apply Filters'+(count?' ('+count[0]+')':'');});
   }
   const input=panel.querySelector('.ec-filters__search-block input[name="keyword"]');
   if(input){
     const label='Search this category...';
     if(input.getAttribute('placeholder')!==label){
       remember(placeholders,input,input.getAttribute('placeholder'),label);
       input.setAttribute('placeholder',label);
     }
   }
   for(const row of panel.querySelectorAll('.ec-filter--attribute-Brand .ec-form-choice-group__item')){
     if(!row.querySelector('input[type="checkbox"]'))continue;
     for(const label of row.querySelectorAll('.form-control__inline-label')){
       const walker=document.createTreeWalker(label,NodeFilter.SHOW_TEXT);let n;
       while((n=walker.nextNode())){
         const value=norm(n.nodeValue),name=short(value);
         if(value&&name!==value){
           const next=n.nodeValue.replace(/\S(?:[\s\S]*\S)?/,name);
           remember(texts,n,n.nodeValue,next);n.nodeValue=next;
         }
       }
     }
   }
 }
 function render(){
   frame=0;if(disposed||!mq.matches)return;
   const store=document.querySelector(category);
   if(!store){if(current)cleanup();appliedSnapshot=null;return;}
   if(current&&current!==store)cleanup();
   current=store;document.body.setAttribute(bodyMark,'');
   if(!filterEvent&&typeof window.Ecwid?.OnPageLoaded?.add==='function'){filterEvent=window.Ecwid.OnPageLoaded;filterEvent.add(onFilterPage);}
   const panels=filterPanels(store);
   // Presentation text only; do not restructure native filter controls.
   for(const p of panels)cosmeticLabels(p);
   syncBackground(store,panels);
   toolbar(store,panels);
   for(const m of [options,texts,placeholders])for(const el of m.keys())if(!el.isConnected)m.delete(el);
 }
 function schedule(){if(!disposed&&mq.matches&&!frame)frame=requestAnimationFrame(render);}
 function mode(){if(!mq.matches){appliedSnapshot=null;observer?.disconnect();observer=null;cancelAnimationFrame(frame);frame=0;cleanup();return;}
   if(!observer){observer=new MutationObserver(schedule);observer.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class','checked','aria-expanded','aria-hidden']});}schedule();}
 function start(){
   style=document.createElement('style');style.id='magma-mobile31b-v1';style.textContent=css;document.head.appendChild(style);
   document.addEventListener('change',schedule,true);
   document.addEventListener('click',captureApply,true);
   if(mq.addEventListener)mq.addEventListener('change',mode);else mq.addListener(mode);
   window.addEventListener('pageshow',schedule);window.addEventListener('hashchange',schedule);window.addEventListener('popstate',clearSnapshotOnHistory);mode();
 }
 window[key]={diagnostics(){return{version:'mobile-stage31b-v1.30',popup:[...document.querySelectorAll('.ec-filters--popup.ec-filters--opened')].map(p=>{const inspect=e=>{if(!e)return null;const s=getComputedStyle(e),r=e.getBoundingClientRect();return{className:e.className,position:s.position,display:s.display,visibility:s.visibility,overflow:s.overflow,height:r.height,top:r.top,bottom:r.bottom,scrollHeight:e.scrollHeight,clientHeight:e.clientHeight};};return{panel:inspect(p),wrap:inspect(p.querySelector('.ec-filters__wrap')),inner:inspect(p.querySelector('.ec-filters__wrap-inner')),section:inspect(p.querySelector('.ec-openable-block--opened')),sectionItems:inspect(p.querySelector('.ec-openable-block--opened .ec-filter__items')),parent:inspect(p.parentElement),spacing:[...p.querySelectorAll('.ec-filters__wrap,.ec-filters__wrap-inner,.ec-filters__top,.ec-filters__summary,.ec-filters__applied-body,.ec-filters__body,.ec-openable-block--opened,.ec-openable-block--opened .ec-openable-block__wrap,.ec-openable-block--opened .ec-openable-block__wrap-inner,.ec-openable-block--opened .ec-filter__items,.ec-openable-block--opened .ec-filter__items-inner,.filters-button-container,.filters-sticky-bar,.filter-section-button-container,.filter-section-sticky-bar')].filter(e=>e.getClientRects().length).map(e=>{const s=getComputedStyle(e),r=e.getBoundingClientRect();return{className:e.className,top:r.top,bottom:r.bottom,height:r.height,display:s.display,position:s.position,visibility:s.visibility,overflowY:s.overflowY,minHeight:s.minHeight,maxHeight:s.maxHeight,paddingTop:s.paddingTop,paddingBottom:s.paddingBottom,marginTop:s.marginTop,marginBottom:s.marginBottom,flex:s.flex,justifyContent:s.justifyContent};}),appliedMarkup:p.querySelector('.ec-filters__applied-body')?.outerHTML||null,viewport:innerHeight,documentHeight:document.documentElement.scrollHeight};}),mobile:mq.matches,toolbar:!!document.querySelector('['+marker+']'),nativeFilter:!!document.querySelector(category+' .grid-sort__item--filter'),filterAPI:typeof window.Ecwid?.showProductFilters==='function',panels:document.querySelectorAll('.ec-filters').length,sort:document.querySelector(category+' select#ec-products-sort')?.value};},dispose(){disposed=true;observer?.disconnect();cancelAnimationFrame(frame);document.removeEventListener('change',schedule,true);document.removeEventListener('click',captureApply,true);window.removeEventListener('pageshow',schedule);window.removeEventListener('hashchange',schedule);window.removeEventListener('popstate',clearSnapshotOnHistory);filterEvent?.remove?.(onFilterPage);if(mq.removeEventListener)mq.removeEventListener('change',mode);else mq.removeListener(mode);cleanup();style?.remove();delete window[key];}};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})("\n@media (max-width:767px) {\n\n  html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body[data-magma-mobile31b] .ec-store.ec-store__category-page .grid__sort[data-magma-mobile31b-toolbar] {\n    display:grid!important;grid-template-columns:minmax(0, 2fr) minmax(0, 3fr)!important;\n    align-items:center!important;gap:8px!important;grid-auto-flow:row!important;\n    margin:10px 0 8px!important;padding:0!important;box-sizing:border-box!important;width:100%!important;\n  }\n  html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body[data-magma-mobile31b] .ec-store.ec-store__category-page .grid__sort[data-magma-mobile31b-toolbar]:not(:has(> .magma-mobile31b-filter)):not(:has(.grid-sort__item--filter)) {grid-template-columns:minmax(0,1fr)!important;}\n  html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body[data-magma-mobile31b] .ec-store.ec-store__category-page .grid__sort[data-magma-mobile31b-toolbar] .grid-sort__item--filter, html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body[data-magma-mobile31b] .ec-store.ec-store__category-page .grid__sort[data-magma-mobile31b-toolbar] > .magma-mobile31b-filter {\n    display:flex!important;align-items:center!important;justify-content:center!important;gap:6px!important;\n    min-width:0!important;width:100%!important;max-width:100%!important;height:44px!important;min-height:44px!important;max-height:44px!important;\n    box-sizing:border-box!important;border:1px solid #ff1044!important;border-radius:8px!important;\n    background:linear-gradient(180deg,#52202e,#21171d)!important;color:#f6f4f1!important;\n    padding:0 6px!important;margin:0!important;font:600 12px/1.3 Sora,Arial,sans-serif!important;\n    box-shadow:inset 0 1px 5px #ff10442b!important;cursor:pointer!important;\n  }\n  html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body[data-magma-mobile31b] .ec-store.ec-store__category-page .grid__sort[data-magma-mobile31b-toolbar]:has(> .magma-mobile31b-filter) .grid-sort__item--filter {display:none!important;}\n  html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body[data-magma-mobile31b] .ec-store.ec-store__category-page .grid__sort[data-magma-mobile31b-toolbar] > .magma-mobile31b-filter {grid-column:1!important;grid-row:1!important;}\n  html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body[data-magma-mobile31b] .ec-store.ec-store__category-page .grid__sort[data-magma-mobile31b-toolbar] > .magma-mobile31b-filter > svg {\n    display:block!important;position:static!important;transform:none!important;flex:0 0 16px!important;\n    width:16px!important;height:16px!important;min-width:16px!important;max-width:16px!important;min-height:16px!important;max-height:16px!important;\n    margin:0!important;padding:0!important;color:#ff1044!important;overflow:visible!important;\n  }\n  html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body[data-magma-mobile31b] .ec-store.ec-store__category-page .grid__sort[data-magma-mobile31b-toolbar] > .magma-mobile31b-filter > span {display:block!important;position:static!important;min-width:0!important;white-space:nowrap!important;font:inherit!important;margin:0!important;padding:0!important;color:inherit!important;}\n  html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body[data-magma-mobile31b] .ec-store.ec-store__category-page .grid__sort[data-magma-mobile31b-toolbar] > [data-magma-mobile31b-sort-slot], html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body[data-magma-mobile31b] .ec-store.ec-store__category-page .grid__sort[data-magma-mobile31b-toolbar] .grid-sort__item--sortby {\n    display:flex!important;min-width:0!important;width:100%!important;max-width:100%!important;align-items:center!important;\n    margin:0!important;padding:0!important;background:none!important;border:0!important;box-shadow:none!important;height:auto!important;\n  }\n  html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body[data-magma-mobile31b] .ec-store.ec-store__category-page .grid__sort[data-magma-mobile31b-toolbar]:has(> .magma-mobile31b-filter) > [data-magma-mobile31b-sort-slot] {grid-column:2!important;grid-row:1!important;}\n  html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body[data-magma-mobile31b] .ec-store.ec-store__category-page .grid__sort[data-magma-mobile31b-toolbar] .grid-sort__item--sortby label {\n    display:flex!important;position:relative!important;width:100%!important;min-width:0!important;margin:0!important;padding:0!important;\n  }\n  html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body[data-magma-mobile31b] .ec-store.ec-store__category-page .grid__sort[data-magma-mobile31b-toolbar]:has(select#ec-products-sort) .grid-sort__item--sortby :is(.form-control__select-text,.form-control__arrow) {display:none!important;}\n  html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body[data-magma-mobile31b] .ec-store.ec-store__category-page .grid__sort[data-magma-mobile31b-toolbar] select#ec-products-sort {\n    position:relative!important;inset:auto!important;display:block!important;opacity:1!important;visibility:visible!important;pointer-events:auto!important;\n    transform:none!important;box-sizing:border-box!important;appearance:none!important;-webkit-appearance:none!important;\n    width:100%!important;min-width:0!important;max-width:100%!important;height:44px!important;\n    margin:0!important;padding:0 23px 0 9px!important;border:1px solid #403943!important;border-radius:8px!important;\n    background:#19171c url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath d='M2 4l4 4 4-4' fill='none' stroke='%23ff1044' stroke-width='1.5'/%3E%3C/svg%3E\") right 8px center no-repeat!important;\n    color:#f6f4f1!important;-webkit-text-fill-color:#f6f4f1!important;font:500 12px/1.3 Sora,Arial,sans-serif!important;\n    text-transform:none!important;color-scheme:dark!important;\n  }\n  html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body[data-magma-mobile31b] .ec-store.ec-store__category-page .grid__sort[data-magma-mobile31b-toolbar] > .magma-mobile31b-results {grid-column:1 / -1!important;min-width:0!important;margin:0!important;}\n  html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body[data-magma-mobile31b] .ec-store.ec-store__category-page .grid__sort[data-magma-mobile31b-toolbar] > .magma-mobile31b-results[hidden] {display:none!important;}\n  .magma-mobile31b-filter:focus-visible,.magma-mobile31b-brand-search:focus-visible,html#ecwid_html body#ecwid_body[data-magma-mobile31b] select#ec-products-sort:focus-visible {outline:2px solid #ff1044!important;outline-offset:2px!important;}\n  .magma-mobile31b-results {flex:0 0 100%;display:flex;align-items:center;flex-wrap:wrap;gap:6px;color:#bfb9c4;font:500 11px/1.5 Sora,Arial,sans-serif;padding:1px 0 3px;}\n  .magma-mobile31b-results button {border:1px solid #743447;border-radius:6px;background:#291d25;color:#f6f4f1;padding:6px 8px;min-height:32px;font:500 11px/1.3 Sora,Arial,sans-serif;}\n  .magma-mobile31b-results button span {color:#ff1044;margin-left:5px;}\n}\n\n/* V1.9 recovery: preserve Ecwid/Wix popup positioning, visibility,\n   scroll containers, transitions, section navigation and native sticky footers.\n   Only color-only cosmetic rules apply inside the popup. */\n@media (max-width:767px) {\n html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body .ec-size .ec-store.ec-store__category-page:not(:has(.ec-filters--popup.ec-filters--opened)) .grid__description:has(.magma-category-v81) {padding-top:0!important;}\n html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body .ec-filters.ec-filters--popup .ec-filters__title,html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body .ec-filters.ec-filters--popup .ec-filter__title,html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body .ec-filters.ec-filters--popup .form-control__inline-label {color:#f6f4f1!important;}\n html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body .ec-filters.ec-filters--popup .ec-filter__arrow,html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body .ec-filters.ec-filters--popup .ec-filter__control-inner,html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body .ec-filters.ec-filters--popup .ec-filters__clear-link,html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body .ec-filters.ec-filters--popup .ec-filters__clear-all-link {color:#ff1044!important;}\n html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body .ec-filters.ec-filters--popup :is(.filters-button-container,.filters-sticky-bar,.filter-section-button-container,.filter-section-sticky-bar) .form-control__button {background-color:#3c1c27!important;background-image:linear-gradient(180deg,#52202e,#21171d)!important;border-color:#ff1044!important;border-radius:8px!important;color:#f6f4f1!important;-webkit-text-fill-color:#f6f4f1!important;}\n html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body .ec-filters.ec-filters--popup .ec-range__slider {background-color:#ff1044!important;}\n}\n@media (max-width:360px) {\n html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body[data-magma-mobile31b] .ec-store.ec-store__category-page .grid__sort[data-magma-mobile31b-toolbar]:has(> .magma-mobile31b-filter) {grid-template-columns:minmax(0,1fr) minmax(0,1.65fr)!important;gap:5px!important;}\n html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body[data-magma-mobile31b] .ec-store.ec-store__category-page .grid__sort[data-magma-mobile31b-toolbar] > .magma-mobile31b-filter {gap:3px!important;padding:0 3px!important;font-size:11px!important;}\n html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body[data-magma-mobile31b] .ec-store.ec-store__category-page .grid__sort[data-magma-mobile31b-toolbar] select#ec-products-sort {font-size:10.5px!important;padding-left:5px!important;padding-right:19px!important;}\n}\n\n/* V1.10 — visual-only refinement on the confirmed working V1.9 baseline.\n   Do not override native position, display, dimensions, overflow, padding,\n   transforms, transitions, sticky actions or section selection. */\n@media (max-width:767px) {\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup .ec-filters__wrap-inner {background-color:#17161b!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup .ec-filters__wrap {background-color:#17161b!important;border-radius:12px!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup .ec-openable-block__wrap-inner {background-color:#17161b!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup .ec-filters__title {font-family:Sora,Arial,sans-serif!important;font-size:19px!important;font-weight:700!important;color:#f6f4f1!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup .ec-filter__title {font-family:Sora,Arial,sans-serif!important;font-size:17px!important;font-weight:600!important;color:#f6f4f1!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup .ec-filter__head .form-control__select-text {font-family:Sora,Arial,sans-serif!important;font-size:14px!important;font-weight:600!important;color:#f6f4f1!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup .ec-filters__search-block .form-control {background-color:#111014!important;border-color:#504754!important;border-radius:8px!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup .ec-filters__search-block input[name=\"keyword\"] {background-color:transparent!important;border-color:#504754!important;border-radius:8px!important;color:#f6f4f1!important;-webkit-text-fill-color:#f6f4f1!important;font-family:Sora,Arial,sans-serif!important;font-size:16px!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup .ec-filters__search-block .form-control__placeholder-inner {font-family:Sora,Arial,sans-serif!important;font-size:13px!important;color:#aaa5af!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup .ec-filters__search-block .form-control__ico-btn {color:#ff1044!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup .ec-filter__head,html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup .ec-filter {border-color:#403943!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup .form-control__inline-label {font-family:Sora,Arial,sans-serif!important;font-size:13px!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup .ec-filter__items-count {color:#aaa5af!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup input.form-control__checkbox:checked + .form-control__checkbox-view {background-color:#ff1044!important;border-color:#ff1044!important;color:#fff!important;}\n}\n\n/* V1.11 — restore native floating search hint and consistent section surface.\n   No geometry, visibility, animation or scroll overrides. */\n@media (max-width:767px) {\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup .ec-filters__search-block .form-control__placeholder-inner {color:#aaa5af!important;-webkit-text-fill-color:#aaa5af!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup .ec-filters__search-block input[name=\"keyword\"]::placeholder {color:#aaa5af!important;-webkit-text-fill-color:#aaa5af!important;opacity:1!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup .ec-filters__search-block .form-control:focus-within {border-color:#ff1044!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup.ec-filters--opened {background-color:#17161b!important;border-radius:12px!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup .ec-openable-block__wrap-inner {border-radius:8px!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup :is(.filters-sticky-bar,.filter-section-sticky-bar) {background-color:#17161b!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup .form-control__checkbox-view {border-color:#817986!important;border-radius:4px!important;}\n}\n\n/* V1.12 — native price-control cosmetics and explicit search hint.\n   Preserve native popup geometry, section visibility and sticky actions. */\n@media (max-width:767px) {\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup .ec-filters__search-block:has(input[name=\"keyword\"][placeholder=\"Search this category...\"]) .form-control__placeholder {visibility:hidden!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup .ec-filters__search-block input[name=\"keyword\"][placeholder=\"Search this category...\"]::placeholder {color:#aaa5af!important;-webkit-text-fill-color:#aaa5af!important;font-size:13px!important;opacity:1!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup :is(.ec-filter__price-from,.ec-filter__price-to) .form-control {background-color:#111014!important;border-color:#504754!important;border-radius:8px!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup :is(.ec-filter__price-from,.ec-filter__price-to) input {background-color:transparent!important;border-color:#504754!important;border-radius:8px!important;color:#f6f4f1!important;-webkit-text-fill-color:#f6f4f1!important;font-family:Sora,Arial,sans-serif!important;font-size:16px!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup :is(.ec-filter__price-from,.ec-filter__price-to) input::placeholder {color:#aaa5af!important;-webkit-text-fill-color:#aaa5af!important;opacity:1!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup :is(.ec-filter__price-from,.ec-filter__price-to) .form-control__placeholder-inner {color:#aaa5af!important;-webkit-text-fill-color:#aaa5af!important;font-family:Sora,Arial,sans-serif!important;font-size:12px!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup .ec-range__runner {background-color:#17161b!important;border-radius:50%!important;box-shadow:inset 0 0 0 2px #ff1044!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup .ec-range__track-line {background-color:#403943!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup .ec-range__slider {background-color:#ff1044!important;}\n}\n\n/* V1.13 — compact the closed main filter menu only.\n   Native popup positioning, wrapper height, overflow, transitions, and\n   the opened Brand/Price section layouts are deliberately untouched. */\n@media (max-width:767px) {\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup.ec-filters--opened:not(.ec-filters--section-opened):not(:has(.ec-filter__head .form-control--opened,.ec-filter__body .ec-openable-block--opened)) > .ec-filters__wrap > .ec-filters__wrap-inner {padding:0!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup.ec-filters--opened:not(.ec-filters--section-opened):not(:has(.ec-filter__head .form-control--opened,.ec-filter__body .ec-openable-block--opened)) .ec-filters__top {padding-block:0!important;margin-block:0 12px!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup.ec-filters--opened:not(.ec-filters--section-opened):not(:has(.ec-filter__head .form-control--opened,.ec-filter__body .ec-openable-block--opened)) .ec-filters__title {font-size:17px!important;line-height:1.3!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup.ec-filters--opened:not(.ec-filters--section-opened):not(:has(.ec-filter__head .form-control--opened,.ec-filter__body .ec-openable-block--opened)) .ec-filters__summary {padding-block:0!important;margin-block:0 8px!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup.ec-filters--opened:not(.ec-filters--section-opened):not(:has(.ec-filter__head .form-control--opened,.ec-filter__body .ec-openable-block--opened)) .ec-filters__search-block {margin-block:0 8px!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup.ec-filters--opened:not(.ec-filters--section-opened):not(:has(.ec-filter__head .form-control--opened,.ec-filter__body .ec-openable-block--opened)) .ec-filters__body .ec-filter > .ec-filter__head {padding-block:6px!important;min-height:44px!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup.ec-filters--opened:not(.ec-filters--section-opened):not(:has(.ec-filter__head .form-control--opened,.ec-filter__body .ec-openable-block--opened)) .ec-filter__head .ec-filter__name-inner {padding-block:0!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup.ec-filters--opened:not(.ec-filters--section-opened):not(:has(.ec-filter__head .form-control--opened,.ec-filter__body .ec-openable-block--opened)) .ec-filter__head .form-control__select-text {font-size:13px!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup.ec-filters--opened:not(.ec-filters--section-opened):not(:has(.ec-filter__head .form-control--opened,.ec-filter__body .ec-openable-block--opened)) .ec-filter--sortby {display:none!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup.ec-filters--opened:not(.ec-filters--section-opened):not(:has(.ec-filter__head .form-control--opened,.ec-filter__body .ec-openable-block--opened)) .ec-filters__wrap {box-shadow:inset 0 0 0 1px #403943!important;}\n}\n\n/* V1.14 — remove double padding in the main menu, retain native popup geometry.\n   The active section and its scroll/position/visibility behavior are untouched. */\n@media (max-width:767px) {\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup.ec-filters--opened:not(.ec-filters--section-opened):not(:has(.ec-filter__head .form-control--opened,.ec-filter__body .ec-openable-block--opened)) > .ec-filters__wrap {padding:12px 14px!important;box-sizing:border-box!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup.ec-filters--opened:not(.ec-filters--section-opened):not(:has(.ec-filter__head .form-control--opened,.ec-filter__body .ec-openable-block--opened)) > .ec-filters__wrap > .ec-filters__wrap-inner {padding:0!important;box-sizing:border-box!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup.ec-filters--opened:not(.ec-filters--section-opened):not(:has(.ec-filter__head .form-control--opened,.ec-filter__body .ec-openable-block--opened)) .ec-filters__top {margin-block:0 8px!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup.ec-filters--opened:not(.ec-filters--section-opened):not(:has(.ec-filter__head .form-control--opened,.ec-filter__body .ec-openable-block--opened)) .ec-filters__summary {margin-block:0 6px!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup.ec-filters--opened:not(.ec-filters--section-opened):not(:has(.ec-filter__head .form-control--opened,.ec-filter__body .ec-openable-block--opened)) .ec-filters__search-block {margin-block:0 6px!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup.ec-filters--opened:not(.ec-filters--section-opened):not(:has(.ec-filter__head .form-control--opened,.ec-filter__body .ec-openable-block--opened)) .ec-filters__body .ec-filter > .ec-filter__head {padding-block:4px!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup.ec-filters--opened:not(.ec-filters--section-opened):not(:has(.ec-filter__head .form-control--opened,.ec-filter__body .ec-openable-block--opened)) .ec-filter__head :is(.ec-filter__name,.ec-filter__name-inner) {padding-block:0!important;margin-block:0!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup .ec-range__runner {border-color:#ff1044!important;box-shadow:inset 0 0 0 1px #ff1044!important;background-color:#17161b!important;}\n}\n\n/* V1.15 — equal horizontal gutters and continuous section surface.\n   Do not alter native popup position, height, scroll, transforms, visibility,\n   sticky-footer behavior or event handlers. */\n@media (max-width:767px) {\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup.ec-filters--opened:not(.ec-filters--section-opened):not(:has(.ec-filter__head .form-control--opened,.ec-filter__body .ec-openable-block--opened)) .ec-filters__top {margin-block:0 4px!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup.ec-filters--opened:not(.ec-filters--section-opened):not(:has(.ec-filter__head .form-control--opened,.ec-filter__body .ec-openable-block--opened)) .ec-filters__title {padding-block:0!important;margin-block:0!important;font-size:16px!important;line-height:1.3!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup.ec-filters--opened:not(.ec-filters--section-opened):not(:has(.ec-filter__head .form-control--opened,.ec-filter__body .ec-openable-block--opened)) .ec-filters__title::before {content:\"\";display:inline-block;width:16px;height:16px;margin-inline-end:7px;vertical-align:-2px;background:center/contain no-repeat url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23ff1044' stroke-width='1.8' stroke-linecap='round'%3E%3Cpath d='M3 6h18M3 12h18M3 18h18'/%3E%3Ccircle cx='8' cy='6' r='2.5' fill='%2317161b'/%3E%3Ccircle cx='16' cy='12' r='2.5' fill='%2317161b'/%3E%3Ccircle cx='10' cy='18' r='2.5' fill='%2317161b'/%3E%3C/svg%3E\");}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup.ec-filters--opened:not(.ec-filters--section-opened):not(:has(.ec-filter__head .form-control--opened,.ec-filter__body .ec-openable-block--opened)) .ec-filters__search-block {margin-block:0 4px!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup.ec-filters--opened:is(.ec-filters--section-opened,:has(.ec-filter__head .form-control--opened,.ec-filter__body .ec-openable-block--opened)) > .ec-filters__wrap {padding-inline:14px!important;background:#17161b!important;border-radius:12px!important;box-shadow:inset 0 0 0 1px #403943!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup.ec-filters--opened:is(.ec-filters--section-opened,:has(.ec-filter__head .form-control--opened,.ec-filter__body .ec-openable-block--opened)) > .ec-filters__wrap > .ec-filters__wrap-inner {padding-inline:0!important;background:#17161b!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup.ec-filters--opened:is(.ec-filters--section-opened,:has(.ec-filter__head .form-control--opened,.ec-filter__body .ec-openable-block--opened)) .ec-filter__body .ec-openable-block--opened .ec-openable-block__wrap {padding-inline:0!important;background:#17161b!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup.ec-filters--opened:is(.ec-filters--section-opened,:has(.ec-filter__head .form-control--opened,.ec-filter__body .ec-openable-block--opened)) .ec-filter__body .ec-openable-block--opened .ec-openable-block__wrap-inner {padding-inline:0!important;background:transparent!important;border-radius:0!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup.ec-filters--opened:is(.ec-filters--section-opened,:has(.ec-filter__head .form-control--opened,.ec-filter__body .ec-openable-block--opened)) .ec-filter__body .ec-openable-block--opened .ec-filter__items,html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup.ec-filters--opened:is(.ec-filters--section-opened,:has(.ec-filter__head .form-control--opened,.ec-filter__body .ec-openable-block--opened)) .ec-filter__body .ec-openable-block--opened .ec-filter__items-inner {padding-inline:0!important;background:transparent!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup.ec-filters--opened:is(.ec-filters--section-opened,:has(.ec-filter__head .form-control--opened,.ec-filter__body .ec-openable-block--opened)) .ec-filter__body .ec-openable-block--opened .ec-filter__top {padding-inline:0!important;border-color:#403943!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup.ec-filters--opened:is(.ec-filters--section-opened,:has(.ec-filter__head .form-control--opened,.ec-filter__body .ec-openable-block--opened)) .ec-filter__body .ec-openable-block--opened .ec-filter__title {font-size:16px!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup.ec-filters--opened:is(.ec-filters--section-opened,:has(.ec-filter__head .form-control--opened,.ec-filter__body .ec-openable-block--opened)) .ec-filter__body .ec-openable-block--opened .ec-form-choice-group__item {padding-inline:4px!important;border-radius:6px!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup.ec-filters--opened:is(.ec-filters--section-opened,:has(.ec-filter__head .form-control--opened,.ec-filter__body .ec-openable-block--opened)) .ec-filter__body .ec-openable-block--opened .ec-form-choice-group__item:has(input:checked) {background-color:#291d25!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup.ec-filters--opened :is(.filters-sticky-bar,.filter-section-sticky-bar,.filters-button-container,.filter-section-button-container) {background-color:#17161b!important;background-image:none!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup.ec-filters--opened :is(.filters-sticky-bar,.filter-section-sticky-bar) {box-shadow:none!important;}\n}\n\n\n/* V1.17 — paint native visible surfaces directly. Avoid transparent active\n   section backgrounds and avoid relying on a shared ancestor for the card.\n   No changes to position, dimensions, overflow, display or native actions. */\n@media (max-width:767px) {\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup.ec-filters--opened:not(.ec-filters--section-opened):not(:has(.ec-filter__head .form-control--opened,.ec-filter__body .ec-openable-block--opened)) > .ec-filters__wrap {\n   background:#17161b!important;\n   border-radius:14px 14px 0 0!important;\n   box-shadow:inset 1px 0 #403943,inset -1px 0 #403943,inset 0 1px #403943!important;\n }\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup.ec-filters--opened:not(.ec-filters--section-opened):not(:has(.ec-filter__head .form-control--opened,.ec-filter__body .ec-openable-block--opened)) > .ec-filters__wrap > .ec-filters__wrap-inner {\n   background:transparent!important;\n }\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup.ec-filters--opened:not(.ec-filters--section-opened):not(:has(.ec-filter__head .form-control--opened,.ec-filter__body .ec-openable-block--opened)) .ec-filters__top {margin-block-end:8px!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup .ec-filter__body .ec-openable-block--opened > .ec-openable-block__wrap {\n   background:#17161b!important;\n   border-radius:14px 14px 0 0!important;\n   box-shadow:inset 1px 0 #403943,inset -1px 0 #403943,inset 0 1px #403943!important;\n }\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup .ec-filter__body .ec-openable-block--opened .ec-openable-block__wrap-inner {\n   background:transparent!important;\n   border-radius:14px 14px 0 0!important;\n   padding-inline:14px!important;\n   box-sizing:border-box!important;\n }\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup .ec-filter__body .ec-openable-block--opened .ec-filter__top {\n   padding-block-start:8px!important;\n   padding-inline:0!important;\n   margin-block-end:8px!important;\n   border-color:#403943!important;\n }\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup .ec-filter__body .ec-openable-block--opened .ec-form-choice-group__item {\n   border-radius:6px!important;\n   padding-inline:4px!important;\n }\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup :is(.filters-sticky-bar,.filter-section-sticky-bar) {\n   background:#17161b!important;\n   border-radius:0 0 14px 14px!important;\n   box-shadow:inset 1px 0 #403943,inset -1px 0 #403943,inset 0 -1px #403943!important;\n   border-color:transparent!important;\n }\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup :is(.filters-sticky-bar,.filter-section-sticky-bar)::before,html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup :is(.filters-sticky-bar,.filter-section-sticky-bar)::after {\n   background:transparent!important;\n   box-shadow:none!important;\n   border-color:transparent!important;\n }\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup :is(.filters-sticky-bar,.filter-section-sticky-bar) > .form-control {\n   background:transparent!important;\n   background-image:none!important;\n   box-shadow:none!important;\n }\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup :is(.filters-button-container,.filter-section-button-container) {\n   background:#17161b!important;\n   border-radius:0 0 14px 14px!important;\n }\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup :is(.filters-sticky-bar,.filter-section-sticky-bar,.filters-button-container,.filter-section-button-container) .form-control__button {\n   border-color:#ff1044!important;\n   border-radius:10px!important;\n   background:linear-gradient(180deg,#52202e,#321923 58%,#21171d)!important;\n   color:#f6f4f1!important;\n   -webkit-text-fill-color:#f6f4f1!important;\n }\n}\n\n/* V1.18 — align native section title and back control on the same centerline.\n   Preserve all popup and sticky footer geometry and native handlers. */\n@media (max-width:767px) {\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup .ec-filter__body .ec-openable-block--opened .ec-openable-block__wrap-inner {padding-block-start:12px!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup .ec-filter__body .ec-openable-block--opened .ec-filter__top {align-items:center!important;padding-block:0 8px!important;margin-block:0 8px!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup .ec-filter__body .ec-openable-block--opened .ec-filter__title {\n   display:flex!important;align-items:center!important;gap:8px!important;\n   margin:0!important;padding:0!important;min-width:0!important;\n   font-size:16px!important;font-weight:700!important;line-height:1.3!important;\n }\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup .ec-filter__body .ec-openable-block--opened .ec-filter__title > .ec-filter__control {\n   position:static!important;inset:auto!important;transform:none!important;\n   display:flex!important;align-items:center!important;justify-content:center!important;\n   flex:0 0 24px!important;width:24px!important;height:44px!important;\n   margin:0!important;padding:0!important;\n }\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup .ec-filter__body .ec-openable-block--opened .ec-filter__title > .ec-filter__control .ec-filter__control-inner {\n   position:static!important;inset:auto!important;transform:none!important;\n   display:flex!important;align-items:center!important;justify-content:center!important;\n   width:24px!important;height:44px!important;margin:0!important;padding:0!important;\n   color:#ff1044!important;\n }\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup .ec-filter__body .ec-openable-block--opened .ec-filter__title > .ec-filter__control .ec-filter__control-inner svg {\n   display:block!important;width:18px!important;height:18px!important;\n   margin:0!important;transform:none!important;\n }\n}\n\n/* V1.19 — align native section header and style checked state.\n   No changes to popup sizing, scrolling, or selection logic. */\n@media (max-width:767px) {\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup .ec-filter__body .ec-openable-block--opened .ec-filter__top {display:flex!important;align-items:center!important;justify-content:space-between!important;gap:8px!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup .ec-filter__body .ec-openable-block--opened .ec-filter__top > .ec-filter__title {flex:1 1 auto!important;min-width:0!important;align-self:center!important;white-space:normal!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup .ec-filter__body .ec-openable-block--opened .ec-filter__top > .ec-filter__clear {flex:0 0 auto!important;margin-inline-start:auto!important;margin-inline-end:0!important;padding:0!important;align-self:center!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup .ec-filter__body .ec-openable-block--opened .ec-filter__top .ec-filters__clear-link {font:500 13px/1.3 Sora,Arial,sans-serif!important;color:#ff1044!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup .ec-filter__body .ec-openable-block--opened .ec-filter__title > .ec-filter__control .ec-filter__control-inner svg {transform:translateY(-3px)!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup .ec-filter__body .ec-openable-block--opened .form-control__checkbox-wrap > input.form-control__checkbox:checked + .form-control__checkbox-view {\n   background:#ff1044!important;border-color:#ff1044!important;color:#fff!important;box-shadow:none!important;\n }\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup .ec-filter__body .ec-openable-block--opened .form-control__checkbox-wrap > input.form-control__checkbox:checked + .form-control__checkbox-view::before {\n   background-color:#ff1044!important;border-color:#ff1044!important;\n }\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup .ec-filter__body .ec-openable-block--opened .form-control__checkbox-wrap > input.form-control__checkbox:checked + .form-control__checkbox-view svg,\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup .ec-filter__body .ec-openable-block--opened .form-control__checkbox-wrap > input.form-control__checkbox:checked + .form-control__checkbox-view .svg-line-check {color:#fff!important;stroke:#fff!important;}\n}\n\n/* V1.20 — local spacing and corner polish on the working native screens.\n   Do not override popup height, overflow, position, transition or visibility. */\n@media (max-width:767px) {\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup.ec-filters--opened {background:transparent!important;box-shadow:none!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup.ec-filters--opened:not(.ec-filters--section-opened):not(:has(.ec-filter__head .form-control--opened,.ec-filter__body .ec-openable-block--opened)) > .ec-filters__wrap,\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup .ec-filter__body .ec-openable-block--opened > .ec-openable-block__wrap {\n   background:#17161b!important;\n   border-radius:14px!important;\n   box-shadow:inset 0 0 0 1px #403943!important;\n }\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup .ec-filter__body .ec-openable-block--opened > .ec-openable-block__wrap {padding-block-start:12px!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup .ec-filter__body .ec-openable-block--opened .ec-openable-block__wrap-inner {padding-block-start:0!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup .ec-filter__body .ec-openable-block--opened .ec-filter__top {padding-block:0 8px!important;margin-block:0 8px!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup .ec-filter__body .ec-openable-block--opened .ec-filter__title {font-size:16px!important;line-height:1.3!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup .ec-filter__body .ec-openable-block--opened .ec-filter__title > .ec-filter__control .ec-filter__control-inner svg {transform:none!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup .ec-filter__body .ec-openable-block--opened .ec-filter__title > .ec-filter__control .ec-filter__control-inner {align-items:center!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup .ec-filter__body .ec-openable-block--opened .ec-form-choice-group__item {border-color:transparent!important;box-shadow:none!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup .ec-filter__body .ec-openable-block--opened .ec-form-choice-group__item:not(:has(input:checked)) {background:transparent!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup :is(.filters-sticky-bar,.filter-section-sticky-bar) {background:#17161b!important;border-radius:0 0 14px 14px!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup :is(.filters-button-container,.filter-section-button-container) {background:transparent!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup :is(.filters-sticky-bar,.filter-section-sticky-bar,.filters-button-container,.filter-section-button-container) .form-control__button {\n   min-height:44px!important;height:44px!important;padding-block:0!important;\n   font-size:14px!important;line-height:1.3!important;\n }\n}\n\n/* V1.21 — checked state paint and local footer spacing.\n   Native input, button handlers, scroll containers and panel geometry remain intact.\n   Keep both in-flow and sticky copies of the actions in their native visibility states. */\n@media (max-width:767px) {\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup .ec-filter--attribute-Brand .form-control__checkbox-wrap > input.form-control__checkbox {accent-color:#ff1044!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup .ec-filter--attribute-Brand .form-control__checkbox-wrap > .form-control__checkbox-view {background:#111014!important;border-color:#817986!important;border-radius:4px!important;box-shadow:none!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup .ec-filter--attribute-Brand .form-control__checkbox-wrap:has(> input.form-control__checkbox:checked) > .form-control__checkbox-view,\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup .ec-filter--attribute-Brand .form-control__checkbox-wrap > input.form-control__checkbox:checked + .form-control__checkbox-view {background:#ff1044!important;background-image:none!important;border-color:#ff1044!important;color:#fff!important;box-shadow:none!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup .ec-filter--attribute-Brand .form-control__checkbox-wrap:has(> input.form-control__checkbox:checked) > .form-control__checkbox-view::before,\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup .ec-filter--attribute-Brand .form-control__checkbox-wrap:has(> input.form-control__checkbox:checked) > .form-control__checkbox-view::after {background-color:#ff1044!important;background-image:none!important;border-color:#ff1044!important;box-shadow:none!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup .ec-filter--attribute-Brand .form-control__checkbox-wrap:has(> input.form-control__checkbox:checked) > .form-control__checkbox-view svg,\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup .ec-filter--attribute-Brand .form-control__checkbox-wrap:has(> input.form-control__checkbox:checked) > .form-control__checkbox-view svg path {color:#fff!important;stroke:#fff!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup .ec-filter--attribute-Brand .form-control__checkbox-wrap > input.form-control__checkbox:focus-visible + .form-control__checkbox-view {outline:2px solid #ff1044!important;outline-offset:2px!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup.ec-filters--opened:not(.ec-filters--section-opened):not(:has(.ec-filter__head .form-control--opened,.ec-filter__body .ec-openable-block--opened)) .filters-button-container,\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup.ec-filters--opened:not(.ec-filters--section-opened):not(:has(.ec-filter__head .form-control--opened,.ec-filter__body .ec-openable-block--opened)) > .filters-sticky-bar,\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup .ec-filter__body .ec-openable-block--opened .filter-section-button-container,\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup .ec-filter__body .ec-openable-block--opened > .filter-section-sticky-bar {padding-block:8px 10px!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup.ec-filters--opened:not(.ec-filters--section-opened):not(:has(.ec-filter__head .form-control--opened,.ec-filter__body .ec-openable-block--opened)) :is(.filters-button-container,.filters-sticky-bar) > .form-control,\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup .ec-filter__body .ec-openable-block--opened :is(.filter-section-button-container,.filter-section-sticky-bar) > .form-control {margin-block:0!important;padding-block:0!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup .ec-filter__body .ec-openable-block--opened .ec-filter__top {padding-block-end:4px!important;margin-block-end:4px!important;}\n}\n\n/* V1.22 — compact applied filter summary; native filtering unchanged. */\n@media (max-width:767px) {\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup.ec-filters--opened:not(.ec-filters--section-opened):not(:has(.ec-filter__head .form-control--opened,.ec-filter__body .ec-openable-block--opened)) .ec-filters__top {display:flex!important;align-items:center!important;justify-content:space-between!important;gap:6px!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup.ec-filters--opened:not(.ec-filters--section-opened):not(:has(.ec-filter__head .form-control--opened,.ec-filter__body .ec-openable-block--opened)) .ec-filters__top .ec-filters__title {min-width:0!important;font-size:16px!important;line-height:1.3!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup.ec-filters--opened:not(.ec-filters--section-opened):not(:has(.ec-filter__head .form-control--opened,.ec-filter__body .ec-openable-block--opened)) .ec-filters__top .ec-filters__clear-all-link,\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup.ec-filters--opened:not(.ec-filters--section-opened):not(:has(.ec-filter__head .form-control--opened,.ec-filter__body .ec-openable-block--opened)) .ec-filters__top .ec-filters__clear-link {font:500 12px/1.3 Sora,Arial,sans-serif!important;color:#ff1044!important;white-space:nowrap!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup.ec-filters--opened:not(.ec-filters--section-opened):not(:has(.ec-filter__head .form-control--opened,.ec-filter__body .ec-openable-block--opened)) .ec-filters__applied-body {padding-block:4px!important;margin-block:0!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup.ec-filters--opened:not(.ec-filters--section-opened):not(:has(.ec-filter__head .form-control--opened,.ec-filter__body .ec-openable-block--opened)) .ec-filters__applied-body a[role=\"button\"]:has(svg) {background:#291d25!important;background-image:none!important;border-radius:6px!important;box-shadow:inset 0 0 0 1px #613344!important;font:500 13px/1.4 Sora,Arial,sans-serif!important;color:#f6f4f1!important;max-width:100%!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup.ec-filters--opened:not(.ec-filters--section-opened):not(:has(.ec-filter__head .form-control--opened,.ec-filter__body .ec-openable-block--opened)) .ec-filters__applied-body a[role=\"button\"]:has(svg) svg {color:#ff1044!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup.ec-filters--opened:not(.ec-filters--section-opened):not(:has(.ec-filter__head .form-control--opened,.ec-filter__body .ec-openable-block--opened)) .ec-filter--attribute-Brand .ec-filter__items-applied {font:400 12px/1.4 Sora,Arial,sans-serif!important;color:#aaa5af!important;min-width:0!important;text-overflow:ellipsis!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup.ec-filters--opened:not(.ec-filters--section-opened):not(:has(.ec-filter__head .form-control--opened,.ec-filter__body .ec-openable-block--opened)) .ec-filter--attribute-Brand .ec-filter__items-applied::before,\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup.ec-filters--opened:not(.ec-filters--section-opened):not(:has(.ec-filter__head .form-control--opened,.ec-filter__body .ec-openable-block--opened)) .ec-filter--attribute-Brand .ec-filter__items-applied::after {background:transparent!important;background-image:none!important;box-shadow:none!important;}\n}\n\n/* V1.23 — compact native applied-filter chips and right-align summary values.\n   Keep the original remove-filter controls, native sticky actions and panel geometry. */\n@media (max-width:767px) {\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup.ec-filters--opened:not(.ec-filters--section-opened):not(:has(.ec-filter__head .form-control--opened,.ec-filter__body .ec-openable-block--opened)) .ec-filters__applied-body:not(:empty) {padding-block:4px 6px!important;margin-block:0!important;font:500 12px/1.4 Sora,Arial,sans-serif!important;color:#f6f4f1!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup.ec-filters--opened:not(.ec-filters--section-opened):not(:has(.ec-filter__head .form-control--opened,.ec-filter__body .ec-openable-block--opened)) .ec-filters__applied-body:not(:empty) > :not(script):not(style) {font-size:12px!important;line-height:1.4!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup.ec-filters--opened:not(.ec-filters--section-opened):not(:has(.ec-filter__head .form-control--opened,.ec-filter__body .ec-openable-block--opened)) .ec-filters__applied-body :is(a,button,[role='button']):not(.ec-filters__clear-all-link):not(.ec-filters__clear-link) {\n   background:#291d25!important;background-image:none!important;\n   border-radius:6px!important;box-shadow:inset 0 0 0 1px #613344!important;\n   color:#f6f4f1!important;-webkit-text-fill-color:#f6f4f1!important;\n   font:500 12px/1.4 Sora,Arial,sans-serif!important;\n   padding:7px 10px!important;min-height:32px!important;\n   box-sizing:border-box!important;max-width:100%!important;\n }\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup.ec-filters--opened:not(.ec-filters--section-opened):not(:has(.ec-filter__head .form-control--opened,.ec-filter__body .ec-openable-block--opened)) .ec-filters__applied-body :is(a,button,[role='button']):not(.ec-filters__clear-all-link):not(.ec-filters__clear-link) :is(span,div) {font-size:12px!important;line-height:1.4!important;color:inherit!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup.ec-filters--opened:not(.ec-filters--section-opened):not(:has(.ec-filter__head .form-control--opened,.ec-filter__body .ec-openable-block--opened)) .ec-filters__applied-body :is(a,button,[role='button']):not(.ec-filters__clear-all-link):not(.ec-filters__clear-link) :is(svg,.svg-icon) {color:#ff1044!important;-webkit-text-fill-color:#ff1044!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup.ec-filters--opened:not(.ec-filters--section-opened):not(:has(.ec-filter__head .form-control--opened,.ec-filter__body .ec-openable-block--opened)) .ec-filters__applied:not(.ec-filters__applied--empty) {margin-block:0 6px!important;padding-block:0!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup.ec-filters--opened:not(.ec-filters--section-opened):not(:has(.ec-filter__head .form-control--opened,.ec-filter__body .ec-openable-block--opened)) .ec-filter__name-inner:has(> .ec-filter__items-applied:not(:empty)) {align-items:center!important;gap:8px!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup.ec-filters--opened:not(.ec-filters--section-opened):not(:has(.ec-filter__head .form-control--opened,.ec-filter__body .ec-openable-block--opened)) .ec-filter__items-applied:not(:empty) {margin-inline-start:auto!important;text-align:right!important;font-size:12px!important;line-height:1.4!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup.ec-filters--opened:not(.ec-filters--section-opened):not(:has(.ec-filter__head .form-control--opened,.ec-filter__body .ec-openable-block--opened)) .ec-filters__top .ec-filters__clear-all-link {font-size:12px!important;}\n}\n\n\n/* V1.25 — compact chip with a dedicated icon-only right-side area.\n   Keep the actual native label/removal nodes, events, focus and popup geometry. */\n@media (max-width:767px) {\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup .ec-filters__applied-body [data-magma-mobile31b-chip] {\n   position:relative!important;display:inline-flex!important;align-items:center!important;justify-content:flex-start!important;\n   background:#291d25!important;background-image:none!important;\n   border:1px solid #613344!important;border-radius:6px!important;box-shadow:none!important;\n   color:#f6f4f1!important;-webkit-text-fill-color:#f6f4f1!important;\n   font:500 12px/1.35 Sora,Arial,sans-serif!important;\n   padding:0 10px!important;height:36px!important;min-height:36px!important;max-height:none!important;\n   width:fit-content!important;max-width:100%!important;box-sizing:border-box!important;\n   margin:0 6px 6px 0!important;vertical-align:middle!important;\n }\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup .ec-filters__applied-body [data-magma-mobile31b-chip]:has([data-magma-mobile31b-chip-x]) {padding-inline-end:36px!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup .ec-filters__applied-body [data-magma-mobile31b-chip] :is(a,button,span,div):not([data-magma-mobile31b-chip-x]):not(:is([data-magma-mobile31b-chip-x] *)) {\n   background-color:transparent!important;font-size:12px!important;line-height:1.35!important;\n }\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup .ec-filters__applied-body [data-magma-mobile31b-chip] :is(a,button,span,div):has([data-magma-mobile31b-chip-x]) {\n   position:static!important;display:flex!important;align-items:center!important;\n   height:auto!important;min-height:0!important;padding:0!important;margin:0!important;\n }\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup .ec-filters__applied-body [data-magma-mobile31b-chip] [data-magma-mobile31b-chip-x] {\n   position:absolute!important;inset:auto!important;right:0!important;top:50%!important;transform:translateY(-50%)!important;\n   display:flex!important;align-items:center!important;justify-content:center!important;\n   width:32px!important;height:34px!important;min-width:0!important;min-height:0!important;\n   padding:0!important;margin:0!important;box-sizing:border-box!important;\n   background:transparent!important;border:0!important;box-shadow:none!important;\n   color:#ff1044!important;-webkit-text-fill-color:#ff1044!important;\n }\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup .ec-filters__applied-body [data-magma-mobile31b-chip] [data-magma-mobile31b-chip-x]:is(svg),html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup .ec-filters__applied-body [data-magma-mobile31b-chip] [data-magma-mobile31b-chip-x] svg {\n   width:12px!important;height:12px!important;min-width:0!important;min-height:0!important;\n   flex:none!important;color:#ff1044!important;\n }\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup .ec-filters__applied-body [data-magma-mobile31b-chip] [data-magma-mobile31b-chip-x] svg {position:static!important;inset:auto!important;transform:none!important;margin:0!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup .ec-filters__applied-body [data-magma-mobile31b-chip] [data-magma-mobile31b-chip-x] [fill=\"currentColor\"],html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup .ec-filters__applied-body [data-magma-mobile31b-chip] [data-magma-mobile31b-chip-x][fill=\"currentColor\"] {fill:#ff1044!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup .ec-filters__applied-body [data-magma-mobile31b-chip] [data-magma-mobile31b-chip-x] [stroke=\"currentColor\"],html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup .ec-filters__applied-body [data-magma-mobile31b-chip] [data-magma-mobile31b-chip-x][stroke=\"currentColor\"] {stroke:#ff1044!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup .ec-filters__applied-body [data-magma-mobile31b-chip]:focus-visible {outline:2px solid #ff1044!important;outline-offset:2px!important;}\n}\n@media (max-width:767px) { html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup .ec-filters__applied-body [data-magma-mobile31b-chip] [data-magma-mobile31b-chip-x]:is(svg) {right:10px!important;} }\n\n/* V1.26 — align native actions and compact the main panel using its existing\n   in-flow action placeholder. The short-viewport and section navigation\n   layouts retain the original native sizing. No visibility or handler changes. */\n@media (max-width:767px) {\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body[data-magma-mobile31b] .ec-filters.ec-filters--popup.ec-filters--opened.ec-filters--animation-opened:not(.ec-filters--section-opened):not(:has(.ec-filter__head .form-control--opened,.ec-filter__body .ec-openable-block--opened)) .ec-filters__applied-body [data-magma-mobile31b-chip] {margin-inline-start:5px!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body[data-magma-mobile31b] .ec-filters.ec-filters--popup :is(.filters-button-container,.filters-sticky-bar,.filter-section-button-container,.filter-section-sticky-bar) {padding-inline:14px!important;box-sizing:border-box!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body[data-magma-mobile31b] .ec-filters.ec-filters--popup :is(.filters-button-container,.filters-sticky-bar,.filter-section-button-container,.filter-section-sticky-bar) > .form-control {width:100%!important;max-width:none!important;margin-inline:0!important;padding-inline:0!important;box-sizing:border-box!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body[data-magma-mobile31b] .ec-filters.ec-filters--popup :is(.filters-button-container,.filters-sticky-bar,.filter-section-button-container,.filter-section-sticky-bar) .form-control__button {width:100%!important;max-width:none!important;box-sizing:border-box!important;margin-inline:0!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body[data-magma-mobile31b] .ec-filters.ec-filters--popup .ec-filter__body .ec-openable-block--opened .ec-filter__top {margin-block-end:4px!important;padding-block-end:4px!important;}\n}\n/* At 228px (captured emulator viewport) preserve the native scroll/overlay.\n   At taller viewports, size the main popup to its in-flow content, capped\n   by the available viewport, and anchor its native sticky copy to that card.\n   Do not apply to open Brand/Price/Category subpanels or animation states. */\n@media (max-width:767px) and (min-height:270px) {\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body[data-magma-mobile31b] .ec-filters.ec-filters--popup.ec-filters--opened.ec-filters--animation-opened:not(.ec-filters--section-opened):not(:has(.ec-filter__head .form-control--opened,.ec-filter__body .ec-openable-block--opened)) {height:auto!important;min-height:0!important;max-height:100vh!important;max-height:100dvh!important;bottom:auto!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body[data-magma-mobile31b] .ec-filters.ec-filters--popup.ec-filters--opened.ec-filters--animation-opened:not(.ec-filters--section-opened):not(:has(.ec-filter__head .form-control--opened,.ec-filter__body .ec-openable-block--opened)) > .ec-filters__wrap {height:auto!important;min-height:0!important;max-height:100vh!important;max-height:100dvh!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body[data-magma-mobile31b] .ec-filters.ec-filters--popup.ec-filters--opened.ec-filters--animation-opened:not(.ec-filters--section-opened):not(:has(.ec-filter__head .form-control--opened,.ec-filter__body .ec-openable-block--opened)) > .filters-sticky-bar {position:absolute!important;top:auto!important;bottom:0!important;}\n}\n\n\n/* V1.28 — hide only background branches while native popup is open.\n   Opacity preserves measurements and avoids inherited visibility overrides.\n   Native filter layout, scrolling and sticky actions stay unchanged. */\n@media (max-width:767px) {\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body[data-magma-mobile31b] [data-magma-mobile31b-background] {\n   opacity:0!important;pointer-events:none!important;\n }\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body[data-magma-mobile31b] [data-magma-mobile31b-background] * {pointer-events:none!important;}\n}\n\n/* V1.29 — no product count or empty results row on mobile category pages. */\n@media (max-width:767px) {\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body[data-magma-mobile31b] .ec-store.ec-store__category-page .grid__sort > .magma-mobile31b-results[hidden] {display:none!important;margin:0!important;padding:0!important;}\n}\n\n/* V1.30 — extend the proven V1.21 checkbox paint rules to all native mobile filter sections. No changes to list geometry, selection, or event handlers. */\n@media (max-width:767px) {\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body[data-magma-mobile31b] .ec-filters.ec-filters--popup .ec-filter__body .ec-openable-block--opened .form-control__checkbox-wrap > input.form-control__checkbox {accent-color:#ff1044!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body[data-magma-mobile31b] .ec-filters.ec-filters--popup .ec-filter__body .ec-openable-block--opened .form-control__checkbox-wrap > .form-control__checkbox-view {background:#111014!important;border-color:#817986!important;border-radius:4px!important;box-shadow:none!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body[data-magma-mobile31b] .ec-filters.ec-filters--popup .ec-filter__body .ec-openable-block--opened .form-control__checkbox-wrap:has(> input.form-control__checkbox:checked) > .form-control__checkbox-view,\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body[data-magma-mobile31b] .ec-filters.ec-filters--popup .ec-filter__body .ec-openable-block--opened .form-control__checkbox-wrap > input.form-control__checkbox:checked + .form-control__checkbox-view {background:#ff1044!important;background-image:none!important;border-color:#ff1044!important;color:#fff!important;box-shadow:none!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body[data-magma-mobile31b] .ec-filters.ec-filters--popup .ec-filter__body .ec-openable-block--opened .form-control__checkbox-wrap:has(> input.form-control__checkbox:checked) > .form-control__checkbox-view::before,\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body[data-magma-mobile31b] .ec-filters.ec-filters--popup .ec-filter__body .ec-openable-block--opened .form-control__checkbox-wrap:has(> input.form-control__checkbox:checked) > .form-control__checkbox-view::after {background-color:#ff1044!important;background-image:none!important;border-color:#ff1044!important;box-shadow:none!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body[data-magma-mobile31b] .ec-filters.ec-filters--popup .ec-filter__body .ec-openable-block--opened .form-control__checkbox-wrap:has(> input.form-control__checkbox:checked) > .form-control__checkbox-view svg,\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body[data-magma-mobile31b] .ec-filters.ec-filters--popup .ec-filter__body .ec-openable-block--opened .form-control__checkbox-wrap:has(> input.form-control__checkbox:checked) > .form-control__checkbox-view svg path {color:#fff!important;stroke:#fff!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body[data-magma-mobile31b] .ec-filters.ec-filters--popup .ec-filter__body .ec-openable-block--opened .form-control__checkbox-wrap > input.form-control__checkbox:focus-visible + .form-control__checkbox-view {outline:2px solid #ff1044!important;outline-offset:2px!important;}\n}\n");


/* MAGMA Stage 3.2 V1.0.24 — search results presentation only.
 * Separate from category stages. Native search, sort, filter and cart remain owned by Ecwid.
 */
(function magmaSearch32(){
 'use strict';
 const key='__magmaSearch32';if(window[key])return;
 const rootMark='data-magma-search32',part='data-magma-search32-part';
 const excluded='.ec-store__category-page,.ec-store__product-page,.ec-store__no-transition';
 const mobileExcluded='.ec-store__product-page,.ec-store__cart-page,.ec-store__checkout-page';
 const dedicated='.ec-store.ec-store__search-page,.ecwid-productBrowser-SearchPage .ec-store';
 let page=null,current=null,frame=0,observer=null,disposed=false,api=null,readyApi=null,attempts=0,timer=0,style=null;
 const mobile=matchMedia('(max-width:767px)');
 let checkScroll=false,lastSearchQuery=null,scrollTimer=0,scrollFix='idle',desktopInteraction=0,desktopPanelTop=null;
 function userInteraction(e){if(!mobile.matches&&e.isTrusted)desktopInteraction++;}
 const visible=e=>!!e&&e.isConnected&&e.getClientRects().length>0&&getComputedStyle(e).visibility!=='hidden';
 const norm=s=>String(s||'').replace(/\s+/g,' ').trim();
 const isSearch=p=>String(p?.type||'').toUpperCase()==='SEARCH';
 function routeQuery(){
   for(const raw of [location.href,document.referrer]){
     try{
       const u=decodeURIComponent(raw);
       const m=u.match(/(?:\/|#!?\/?|[?&]page=)search(?:[?&#/]|$)/i);
       if(!m)continue;
       const q=u.slice(m.index).match(/[?&](?:keyword|keywords)=([^&#]*)/i);
       return q?q[1].replace(/\+/g,' '):'';
     }catch(_){}
   }
   return null;
 }
 function chooseRoot(){
   const deny=(mobile.matches||isSearch(page)||(!page&&routeQuery()!==null))?mobileExcluded:excluded;
   const valid=e=>visible(e)&&!e.matches(deny)&&!e.querySelector('.ec-cart,.ec-checkout,.product-details,.ec-confirmation');
   const matches=[...document.querySelectorAll(dedicated)].filter(e=>visible(e)&&!e.matches(mobileExcluded)&&!e.querySelector('.ec-cart,.ec-checkout,.product-details,.ec-confirmation'));
   if(matches.length===1&&(!page||isSearch(page)))return matches[0];
   if(!isSearch(page)&&!(!page&&routeQuery()!==null))return null;
   const candidates=[...document.querySelectorAll('.ec-store')].filter(e=>valid(e)&&!!e.querySelector('.grid__sort,.grid__products,.ec-page-title,input[type="search"]'));
   return candidates.length===1?candidates[0]:null;
 }
 function confirmedSearch(root){return isSearch(page)||(!page&&(root?.matches(dedicated)||routeQuery()!==null));}
 function mark(e,value){if(e&&e.getAttribute(part)!==value)e.setAttribute(part,value);}
 function clearMarks(root){
   if(!root)return;
   root.removeAttribute(rootMark);
   root.querySelectorAll('[data-magma-search32-desktop-action]').forEach(e=>e.removeAttribute('data-magma-search32-desktop-action'));
   root.querySelectorAll('[data-magma-search32-mobile-action],[data-magma-search32-mobile-pair]').forEach(e=>{e.removeAttribute('data-magma-search32-mobile-action');e.removeAttribute('data-magma-search32-mobile-pair');});
   root.querySelectorAll('['+part+']').forEach(e=>e.removeAttribute(part));
   root.querySelectorAll('[data-magma-search32-created]').forEach(e=>e.remove());
 }
 function outsideControls(e){return !e.closest('.ec-filters,.grid-product,.grid-category,.ec-footer,.grid__sort,.ec-cart,[data-magma-search32-created]');}
 function searchInput(root){
   return [...root.querySelectorAll('input[type="search"],input[name="keyword"],input[name="keywords"]')].find(e=>visible(e)&&outsideControls(e));
 }
 function heading(root){
   return [...root.querySelectorAll('.ec-page-title,h1,.ec-header-h1')].find(e=>visible(e)&&outsideControls(e)&&/^(?:search(?:\s+(?:products|results))?|results\s+for)(?:\b|$)/i.test(norm(e.textContent)));
 }
 function createPanel(root,native,title){
   let panel=root.querySelector('[data-magma-search32-created="panel"]');
   if(!confirmedSearch(root)||typeof window.Ecwid?.openPage!=='function'){
     if(panel)panel.remove();
     root.querySelectorAll('['+part+'="replaced-heading"]').forEach(e=>mark(e,'heading'));
     root.querySelectorAll('['+part+'="replaced-field"]').forEach(e=>e.removeAttribute(part));
     if(title)mark(title,'heading');
     return;
   }
   const toolbar=root.querySelector('.grid__sort');
   if(!panel){
     // The site header owns search. Keep Ecwid's filter and sort controls in place.
     panel=document.createElement('section');panel.setAttribute('data-magma-search32-created','panel');
     panel.setAttribute('aria-label','Search results');
     const h=document.createElement('h2');h.textContent='Search Results';
     panel.append(h);
     const anchor=toolbar||title||root.querySelector('.grid__wrap,.grid__products');
     if(anchor&&root.contains(anchor))anchor.before(panel);else root.prepend(panel);
   }
   if(toolbar&&toolbar.previousElementSibling!==panel)toolbar.before(panel);
   if(native){
     const wrapper=native.closest('form')||native.closest('.form-control')||native.parentElement;
     if(wrapper&&wrapper!==root&&root.contains(wrapper)&&!wrapper.contains(panel)&&
        !wrapper.querySelector('.grid__products,.grid__sort,.ec-filters,.grid-product,.grid__empty,.ec-store__empty,.ec-search__empty')&&
        wrapper.querySelectorAll('input:not([type="hidden"])').length===1)mark(wrapper,'replaced-field');
   }
   if(title)mark(title,'replaced-heading');
 }
 function restoreSearchTop(root,native){
   if(!checkScroll||!confirmedSearch(root))return;
   const panel=root.querySelector('[data-magma-search32-created="panel"]');
   const target=panel||native;
   if(!target||!visible(target))return;
   checkScroll=false;
   const q=norm(page?.keywords||page?.keyword||page?.filterParams?.keyword||native?.value||root.querySelector('.ec-filters input[name="keyword"]')?.value||routeQuery()||'').toLowerCase();
   if(lastSearchQuery!==null&&(!q||q===lastSearchQuery))return;
   lastSearchQuery=q;
   clearTimeout(scrollTimer);
   if(!mobile.matches){
     const started=performance.now(),interactionAt=desktopInteraction;
     let step=0;
     const active=()=>!disposed&&!mobile.matches&&confirmedSearch(root)&&current===root&&target.isConnected&&desktopInteraction===interactionAt&&performance.now()-started<2500;
     const correctDesktop=()=>{
       if(!active())return;
       const wix=window.Wix;
       const fallback=()=>{
         if(!active())return;
         if(typeof wix?.scrollTo==='function'){try{wix.scrollTo(0,0,{scrollAnimation:false});scrollFix='desktop-wix-top';return;}catch(_){}}
         if(target.getBoundingClientRect().top<12)window.scrollTo({top:0,behavior:'instant'});
         scrollFix='desktop-document-top';
       };
       if(typeof wix?.getBoundingRectAndOffsets==='function'){
         try{wix.getBoundingRectAndOffsets(data=>{
           if(!active())return;
           const top=Number(data?.rect?.top??data?.offsets?.y)+target.getBoundingClientRect().top;
           desktopPanelTop=Number.isFinite(top)?Math.round(top):null;
           if(!Number.isFinite(top)){fallback();return;}
           // The desktop header is approximately 100 CSS pixels tall; recover
           // the top of the results page, rather than anchoring to the toolbar.
           if(top<112){
             if(typeof wix.scrollTo==='function'){try{wix.scrollTo(0,0,{scrollAnimation:false});scrollFix='desktop-wix-top';return;}catch(_){}}
             if(typeof wix.scrollBy==='function'){try{wix.scrollBy(0,Math.floor(top-132));scrollFix='desktop-wix-clearance';return;}catch(_){}}
             fallback();
           }else scrollFix='desktop-clear';
         });}catch(_){fallback();}
       }else fallback();
       if(++step<3)scrollTimer=setTimeout(correctDesktop,step===1?400:650);
     };
     scrollTimer=setTimeout(correctDesktop,180);
     return;
   }
   const correct=()=>{
     if(disposed||!mobile.matches||!confirmedSearch(root)||current!==root||!root.isConnected||!target.isConnected||document.activeElement?.matches('input,textarea,select'))return;
     const wix=window.Wix;
     if(typeof wix?.getBoundingRectAndOffsets==='function'&&typeof wix?.scrollBy==='function'){
       try{wix.getBoundingRectAndOffsets(data=>{
         if(disposed||current!==root||!target.isConnected||!mobile.matches||document.activeElement?.matches('input,textarea,select'))return;
         const top=Number(data?.rect?.top??data?.offsets?.y)+target.getBoundingClientRect().top;
         if(Number.isFinite(top)&&top<72){wix.scrollBy(0,Math.floor(top-84));scrollFix='wix-clearance';}
         else scrollFix='clear';
       });return;}catch(_){}
     }
     if(typeof wix?.scrollTo==='function'){
       try{wix.scrollTo(0,0,{scrollAnimation:false});scrollFix='wix-top';return;}catch(_){}
     }
     if(target.getBoundingClientRect().top<12)window.scrollTo(0,0);scrollFix='document-top';
   };
   scrollTimer=setTimeout(()=>{correct();scrollTimer=setTimeout(correct,380);},220);
 }
 const desktopBrandTexts=new Map();
 function restoreDesktopBrands(){
   for(const [node,rec] of desktopBrandTexts)if(node.isConnected&&node.nodeValue===rec.applied)node.nodeValue=rec.original;
   desktopBrandTexts.clear();
 }
 function shortDesktopBrand(value){
   const full=norm(value);
   if(/^darkside hookah$/i.test(full))return 'Darkside';
   return full.replace(/\s+(?:(?:hookah\s+shisha|shisha\s+hookah|hookah|shisha)\s+tobacco)$/i,'').trim()||full;
 }
 function refineDesktopBrands(root){
   if(!root||!confirmedSearch(root)){restoreDesktopBrands();return;}
   for(const [node] of desktopBrandTexts)if(!node.isConnected)desktopBrandTexts.delete(node);
   const sections=mobile.matches
     ?document.querySelectorAll('.ec-filters--popup .ec-filter--attribute-Brand')
     :root.querySelectorAll('.ec-filters:not(.ec-filters--popup) .ec-filter--attribute-Brand');
   for(const section of sections){
     for(const input of section.querySelectorAll('input[type="checkbox"]')){
       const row=input.closest('.ec-form-choice-group__item')||input.closest('label,.form-control--checkbox');
       if(!row||!section.contains(row))continue;
       for(const label of row.querySelectorAll('.form-control__inline-label')){
         const walker=document.createTreeWalker(label,NodeFilter.SHOW_TEXT);let node;
         while((node=walker.nextNode())){
           const raw=node.nodeValue,full=norm(raw),short=shortDesktopBrand(full);
           if(!full||short===full)continue;
           const applied=raw.replace(/\S(?:[\s\S]*\S)?/,short);
           const old=desktopBrandTexts.get(node);
           desktopBrandTexts.set(node,{original:old&&old.applied===raw?old.original:raw,applied});
           node.nodeValue=applied;
         }
       }
     }
   }
 }
 function markDesktopPhraseField(root){
   if(mobile.matches&&(!root||!confirmedSearch(root)))return;
   for(const panel of document.querySelectorAll(mobile.matches?'.ec-filters--popup':'.ec-filters:not(.ec-filters--popup)')){
     for(const input of panel.querySelectorAll('input')){
       const type=(input.type||'').toLowerCase();
       if(!['text','search'].includes(type))continue;
       const section=input.closest('.ec-filter');
       const heading=section?.querySelector('.ec-filter__head,.ec-filter__title');
       const phrase=heading&&/\bsearch by phrase\b/i.test(norm(heading.textContent));
       const known=/^keywords?$/i.test(input.name)||!!input.closest('.ec-filters__search-block');
       if(!phrase&&!known)continue;
       input.setAttribute(mobile.matches?'data-magma-mobile-phrase-input':'data-magma-desktop-phrase-input','');
       const wrap=input.closest('.form-control');
       if(wrap&&panel.contains(wrap)&&wrap.querySelectorAll('input:not([type="hidden"])').length===1)wrap.setAttribute(mobile.matches?'data-magma-mobile-phrase-control':'data-magma-desktop-phrase-control','');
     }
   }
 }
 const pricePlaceholderRecords=new Map();
 function restorePricePlaceholders(){
   for(const [el,rec] of pricePlaceholderRecords)if(el.isConnected&&el.getAttribute('placeholder')===rec.applied)el.setAttribute('placeholder',rec.old);
   pricePlaceholderRecords.clear();
 }
 function refinePricePlaceholders(root){
   if(mobile.matches||!root||!confirmedSearch(root)){restorePricePlaceholders();return;}
   for(const el of pricePlaceholderRecords.keys())if(!el.isConnected)pricePlaceholderRecords.delete(el);
   for(const [selector,label] of [['.ec-filter__price-from','From'],['.ec-filter__price-to','To']]){
     for(const input of root.querySelectorAll('.ec-filters:not(.ec-filters--popup) .ec-filter--price '+selector+' input')){
       const old=input.getAttribute('placeholder');
       if(old===null||old===label||norm(old).toLowerCase()!==label.toLowerCase())continue;
       const prior=pricePlaceholderRecords.get(input);
       pricePlaceholderRecords.set(input,{old:prior&&prior.applied===old?prior.old:old,applied:label});
       input.setAttribute('placeholder',label);
     }
   }
 }
 const mobileToolbarLabels=new Map();
 function restoreMobileToolbarLabels(){
   for(const [node,rec] of mobileToolbarLabels)if(node.isConnected&&node.nodeValue===rec.applied)node.nodeValue=rec.old;
   mobileToolbarLabels.clear();
 }
 function refineMobileToolbar(bar){
   if(!mobile.matches||!bar){restoreMobileToolbarLabels();return;}
   for(const [node] of mobileToolbarLabels)if(!node.isConnected)mobileToolbarLabels.delete(node);
   const filter=bar.querySelector('.grid-sort__item--filter');
   const sort=bar.querySelector('.grid-sort__item--sortby')||bar.querySelector('['+part+'="sort"]');
   if(!filter||!sort||filter===sort)return;
   for(const [item,kind,pattern,replacement] of [[filter,'filter',/\brefine\s+by\b/gi,'Filters'],[sort,'sort',/\bsort\s+by\b/gi,'Sort By']]){
     let slot=item;
     while(slot.parentElement&&slot.parentElement!==bar)slot=slot.parentElement;
     if(slot.parentElement!==bar)continue;
     if(slot.getAttribute('data-magma-search32-mobile-action')!==kind)slot.setAttribute('data-magma-search32-mobile-action',kind);
     const walker=document.createTreeWalker(item,NodeFilter.SHOW_TEXT);let node;
     while((node=walker.nextNode())){
       if(node.parentElement?.closest('select,option,svg,script,style'))continue;
       const old=node.nodeValue,applied=old.replace(pattern,replacement);
       if(old===applied)continue;
       const previous=mobileToolbarLabels.get(node);
       mobileToolbarLabels.set(node,{old:previous&&previous.applied===old?previous.old:old,applied});
       node.nodeValue=applied;
     }
   }
   if(bar.querySelector(':scope > [data-magma-search32-mobile-action="filter"]')&&bar.querySelector(':scope > [data-magma-search32-mobile-action="sort"]')){
     if(!bar.hasAttribute('data-magma-search32-mobile-pair'))bar.setAttribute('data-magma-search32-mobile-pair','');
   }
 }
 const desktopToolbarLabels=new Map(),desktopGapSections=new Set(),desktopKeywordChips=new Set();
 function markDesktopKeywordChip(applied,input){
   const clean=t=>norm(String(t||'').replace(/[×✕✖]/g,''));
   const query=clean(input?.value||page?.keyword||page?.keywords||page?.filterParams?.keyword||routeQuery()||'');
   const wanted=new Set();
   if(applied&&query){
     const walker=document.createTreeWalker(applied,NodeFilter.SHOW_TEXT);let n;
     while((n=walker.nextNode())){
       if(clean(n.nodeValue).toLowerCase()!==query.toLowerCase()||n.parentElement?.closest('svg,script,style'))continue;
       let target=null;
       for(let e=n.parentElement;e&&e!==applied;e=e.parentElement){
         if(clean(e.textContent).toLowerCase()!==query.toLowerCase())break;
         const removeIcon=e.querySelector('svg,.svg-icon,[class*="remove"],[class*="close"],[aria-label*="Remove" i]')||/[×✕✖]/.test(e.textContent);
         if(removeIcon&&e.querySelectorAll('svg').length<=1)target=e;
       }
       if(target)wanted.add(target);
     }
   }
   for(const el of [...desktopKeywordChips])if(!el.isConnected||(applied?.contains(el)&&!wanted.has(el))){el.removeAttribute('data-magma-search32-keyword-chip');desktopKeywordChips.delete(el);}
   for(const el of wanted){
     if(!el.hasAttribute('data-magma-search32-keyword-chip'))el.setAttribute('data-magma-search32-keyword-chip','');
     desktopKeywordChips.add(el);
     const icons=new Set();
     let icon=el.querySelector('svg')||el.querySelector('.svg-icon,[class*="remove"],[class*="close"],[aria-label*="Remove" i]');
     if(icon&&icon!==el&&!clean(icon.textContent)){
       while(icon.parentElement&&icon.parentElement!==el&&!clean(icon.parentElement.textContent))icon=icon.parentElement;
       icons.add(icon);
     }
     for(const old of el.querySelectorAll('[data-magma-search32-keyword-x]'))if(!icons.has(old))old.removeAttribute('data-magma-search32-keyword-x');
     for(const e of icons)if(!e.hasAttribute('data-magma-search32-keyword-x'))e.setAttribute('data-magma-search32-keyword-x','');
   }
   return wanted;
 }
 let desktopGapReport=null,integratedBar=null,integratedPanel=null,integratedObserver=null;
 function clearDesktopIntegration(){
   if(integratedBar){integratedBar.removeAttribute('data-magma-search32-integrated');integratedBar.style.removeProperty('--magma-search32-toolbar-y');}
   if(integratedPanel)integratedPanel.removeAttribute('data-magma-search32-integrated-panel');
   integratedObserver?.disconnect();integratedObserver=null;integratedBar=null;integratedPanel=null;
 }
 function integrateDesktopToolbar(root,bar){
   const panel=root?.querySelector('[data-magma-search32-created="panel"]');
   const title=panel?.querySelector('h2');
   if(mobile.matches||!bar||!panel||!title||panel.parentElement!==bar.parentElement||panel.nextElementSibling!==bar||!visible(panel)||!visible(bar)){clearDesktopIntegration();return;}
   const filter=bar.querySelector(':scope > [data-magma-search32-desktop-action="filter"]');
   const sort=bar.querySelector(':scope > [data-magma-search32-desktop-action="sort"]');
   if(!filter||!sort||!visible(filter)||!visible(sort)||[...bar.children].some(e=>e!==filter&&e!==sort&&visible(e)&&e.getBoundingClientRect().height>0)){clearDesktopIntegration();return;}
   // Preserve native DOM ownership. Only the toolbar's visual position changes.
   const titleRange=document.createRange();titleRange.selectNodeContents(title);
   const titleWidth=titleRange.getBoundingClientRect().width;
   const required=titleWidth+filter.getBoundingClientRect().width+sort.getBoundingClientRect().width+64;
   if(panel.clientWidth<Math.max(440,required)){clearDesktopIntegration();return;}
   if(integratedBar!==bar||integratedPanel!==panel){
     clearDesktopIntegration();integratedBar=bar;integratedPanel=panel;
     if(typeof ResizeObserver==='function'){integratedObserver=new ResizeObserver(schedule);integratedObserver.observe(panel);}
   }
   if(!panel.hasAttribute('data-magma-search32-integrated-panel'))panel.setAttribute('data-magma-search32-integrated-panel','');
   if(!bar.hasAttribute('data-magma-search32-integrated'))bar.setAttribute('data-magma-search32-integrated','');
   const last=Number.parseFloat(bar.style.getPropertyValue('--magma-search32-toolbar-y'))||0;
   const headingBox=title.getBoundingClientRect(),barBox=bar.getBoundingClientRect();
   const offset=Math.round(headingBox.top+headingBox.height/2-(barBox.top+barBox.height/2-last));
   if(Number.isFinite(offset)&&offset!==last)bar.style.setProperty('--magma-search32-toolbar-y',offset+'px');
 }
 function restoreDesktopToolbar(){
   clearDesktopIntegration();
   for(const el of desktopKeywordChips){el.removeAttribute('data-magma-search32-keyword-chip');for(const e of el.querySelectorAll('[data-magma-search32-keyword-x]'))e.removeAttribute('data-magma-search32-keyword-x');}
   desktopKeywordChips.clear();
   for(const [node,rec] of desktopToolbarLabels)if(node.isConnected&&node.nodeValue===rec.applied)node.nodeValue=rec.old;
   desktopToolbarLabels.clear();
   for(const el of desktopGapSections){el.style.removeProperty('--magma-desktop-search-gap');el.removeAttribute('data-magma-search32-gap');}
   desktopGapSections.clear();desktopGapReport=null;
 }
 function renameDesktopLabel(el,pattern,replacement){
   if(!el)return;
   const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);let node;
   while((node=walker.nextNode())){
     if(node.parentElement?.closest('select,option,svg,script,style'))continue;
     const old=node.nodeValue,applied=old.replace(pattern,replacement);
     if(old===applied)continue;
     const prev=desktopToolbarLabels.get(node);
     desktopToolbarLabels.set(node,{old:prev&&prev.applied===old?prev.old:old,applied});
     node.nodeValue=applied;
   }
 }
 function refineDesktopControls(root,bar){
   if(mobile.matches||!root||!confirmedSearch(root)){restoreDesktopToolbar();return;}
   for(const [node] of desktopToolbarLabels)if(!node.isConnected)desktopToolbarLabels.delete(node);
   for(const el of desktopGapSections)if(!root.contains(el)){el.style.removeProperty('--magma-desktop-search-gap');el.removeAttribute('data-magma-search32-gap');desktopGapSections.delete(el);}
   if(bar){
     const filter=bar.querySelector('.grid-sort__item--filter');
     const sort=bar.querySelector('.grid-sort__item--sortby')||bar.querySelector('['+part+'="sort"]');
     for(const [item,kind,pattern,replacement] of [[filter,'filter',/\brefine\s+by\b/gi,'Filter'],[sort,'sort',/\bsort\s+by\b/gi,'Sort By']]){
       if(!item)continue;
       renameDesktopLabel(item,pattern,replacement);
       let slot=item;while(slot.parentElement&&slot.parentElement!==bar)slot=slot.parentElement;
       if(slot.parentElement===bar)slot.setAttribute('data-magma-search32-desktop-action',kind);
     }
   }
   integrateDesktopToolbar(root,bar);
   for(const panel of root.querySelectorAll('.ec-filters:not(.ec-filters--popup)')){
     if(!visible(panel))continue;
     const title=panel.querySelector('.ec-filters__top .ec-filters__title,.ec-filters__title,.ec-filters__top');
     renameDesktopLabel(title,/\brefine\s+by\b/gi,'Filter By');
     // Fallback for Ecwid builds with the title in a different wrapper.
     const titleWalker=document.createTreeWalker(panel,NodeFilter.SHOW_TEXT);let titleNode;
     while((titleNode=titleWalker.nextNode())){
       if(!/^refine\s+by$/i.test(norm(titleNode.nodeValue))||titleNode.parentElement?.closest('.ec-filter,.ec-filters__applied,select,option,script,style,svg'))continue;
       const old=titleNode.nodeValue,applied=old.replace(/refine\s+by/i,'Filter By');
       const rec=desktopToolbarLabels.get(titleNode);
       desktopToolbarLabels.set(titleNode,{old:rec&&rec.applied===old?rec.old:old,applied});titleNode.nodeValue=applied;
     }
     const input=panel.querySelector('[data-magma-desktop-phrase-input],input[name="keyword"],input[name="keywords"]');
     const section=panel.querySelector('.ec-filter--search')||input?.closest('.ec-filter');
     const heading=section?.querySelector('.ec-filter__head,.ec-filter__title');
     const applied=panel.querySelector('.ec-filters__applied-body')||panel.querySelector('.ec-filters__applied:not(.ec-filters__applied--empty)');
     const keywordChips=markDesktopKeywordChip(applied,input);
     if(!section||!heading||!applied||!visible(heading)||!visible(applied)||section.contains(applied))continue;
     // Measure the last displayed chip/text/control, not its potentially tall outer wrapper.
     const walker=document.createTreeWalker(applied,NodeFilter.SHOW_TEXT);let n,bottom=-Infinity;
     while((n=walker.nextNode())){
       if(!norm(n.nodeValue)||!visible(n.parentElement)||n.parentElement.closest('svg,script,style'))continue;
       const range=document.createRange();range.selectNodeContents(n);
       for(const r of range.getClientRects())if(r.width&&r.height)bottom=Math.max(bottom,r.bottom);
     }
     for(const e of applied.querySelectorAll('a,button,[role="button"],svg'))if(visible(e)){const r=e.getBoundingClientRect();if(r.width&&r.height)bottom=Math.max(bottom,r.bottom);}
     for(const chip of keywordChips)if(visible(chip))bottom=Math.max(bottom,chip.getBoundingClientRect().bottom);
     if(!Number.isFinite(bottom))continue;
     // Respect any visible intervening controls, not just the applied keyword.
     const headTop=heading.getBoundingClientRect().top;
     for(const e of panel.querySelectorAll('a,button,input,select,[role="button"]')){
       if(section.contains(e)||applied.contains(e)||!visible(e))continue;
       const r=e.getBoundingClientRect();if(r.height&&r.top>=bottom-1&&r.bottom<=headTop+1)bottom=Math.max(bottom,r.bottom);
     }
     section.setAttribute('data-magma-search32-gap','');
     desktopGapSections.add(section);
     const previous=Number.parseFloat(section.style.getPropertyValue('--magma-desktop-search-gap'))||0;
     // Add the current offset back to derive the natural gap without layout oscillation.
     const naturalGap=headTop-bottom+previous;
     const correction=Math.max(0,Math.min(64,Math.round(naturalGap-20)));
     if(correction!==previous)section.style.setProperty('--magma-desktop-search-gap',correction+'px');
     desktopGapReport={naturalGap:Math.round(naturalGap),correction,estimatedGap:Math.round(naturalGap-correction)};
   }
 }
 function render(){
   frame=0;if(disposed)return;
   const root=chooseRoot();
   markDesktopPhraseField(root);
   refineDesktopBrands(root);
   refinePricePlaceholders(root);
   if(current&&current!==root)clearMarks(current);
   if(current!==root&&root)checkScroll=true;
   current=root;if(!root){restoreMobileToolbarLabels();restoreDesktopToolbar();return;}
   if(!root.hasAttribute(rootMark))root.setAttribute(rootMark,'');
   const native=searchInput(root),title=heading(root);
   createPanel(root,native,title);
   restoreSearchTop(root,native);
   const bar=root.querySelector('.grid__sort');
   if(bar){mark(bar,'toolbar');const filter=bar.querySelector('.grid-sort__item--filter');if(filter)mark(filter,'filter');const select=bar.querySelector('select#ec-products-sort');if(select){let slot=select;while(slot.parentElement&&slot.parentElement!==bar)slot=slot.parentElement;if(slot.parentElement===bar)mark(slot,'sort');}}
   refineMobileToolbar(bar);
   refineDesktopControls(root,bar);
   // Only style an existing explicit no-results message; never infer empty inventory from loading.
   for(const e of root.querySelectorAll('.ec-header-h3,.ec-header-h4,.ec-page-title,.grid__empty,.ec-store__empty,.ec-search__empty')){
     if(outsideControls(e)&&visible(e)&&!e.querySelector('input,button,form,.grid-product')&&/^(?:no (?:matching )?(?:products|results)(?: found)?|nothing found|your search (?:returned|did not return) no results|we (?:could not|couldn't) find any products)[.!]?$/i.test(norm(e.textContent)))mark(e,'empty');
   }
 }
 function schedule(){if(!disposed&&!frame)frame=requestAnimationFrame(render);}
 function onLoad(p){
   page=p||null;
   if(isSearch(page)){checkScroll=true;}
   else{restoreDesktopToolbar();restoreMobileToolbarLabels();restoreDesktopBrands();restorePricePlaceholders();checkScroll=false;lastSearchQuery=null;clearTimeout(scrollTimer);scrollFix='idle';if(current){clearMarks(current);current=null;}}
   schedule();
 }
 function attach(){
   if(disposed)return;
   const ec=window.Ecwid;
   if(ec?.OnAPILoaded?.add&&!readyApi){readyApi=ec.OnAPILoaded;readyApi.add(attach);}
   if(ec?.OnPageLoaded?.add&&!api){api=ec.OnPageLoaded;api.add(onLoad);schedule();}
   if(!api&&attempts++<100){clearTimeout(timer);timer=setTimeout(attach,200);}
 }
 const css="\n/* Search-only rules, activated by the Stage 3.2 runtime marker. */\nhtml#ecwid_html#ecwid_html#ecwid_html body#ecwid_body .ec-store[data-magma-search32] [data-magma-search32-created=\"panel\"],html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body .ec-store[data-magma-search32] [data-magma-search32-part=\"heading\"] {box-sizing:border-box!important;background:#17161b!important;border:1px solid #403943!important;border-radius:14px!important;padding:16px!important;margin:0 0 12px!important;color:#f6f4f1!important;}\nhtml#ecwid_html#ecwid_html#ecwid_html body#ecwid_body .ec-store[data-magma-search32] [data-magma-search32-created=\"panel\"] h2,html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body .ec-store[data-magma-search32] [data-magma-search32-part=\"heading\"] {font:700 22px/1.3 Sora,Arial,sans-serif!important;color:#f6f4f1!important;}\nhtml#ecwid_html#ecwid_html#ecwid_html body#ecwid_body .ec-store[data-magma-search32] [data-magma-search32-created=\"panel\"] h2 {margin:0!important;}\nhtml#ecwid_html#ecwid_html#ecwid_html body#ecwid_body .ec-store[data-magma-search32] [data-magma-search32-part=\"replaced-heading\"] {display:none!important;}\nhtml#ecwid_html#ecwid_html#ecwid_html body#ecwid_body .ec-store[data-magma-search32] [data-magma-search32-part=\"replaced-field\"] {display:none!important;}\nhtml#ecwid_html#ecwid_html#ecwid_html body#ecwid_body .ec-store[data-magma-search32] [data-magma-search32-part=\"toolbar\"] {display:flex!important;align-items:center!important;justify-content:flex-end!important;flex-wrap:wrap!important;gap:8px!important;margin:8px 0 16px!important;padding:10px!important;background:#17161b!important;border:1px solid #403943!important;border-radius:10px!important;box-sizing:border-box!important;}\nhtml#ecwid_html#ecwid_html#ecwid_html body#ecwid_body .ec-store[data-magma-search32] [data-magma-search32-part=\"filter\"] :is(.form-control__button,button,a[role=\"button\"]),html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body .ec-store[data-magma-search32] [data-magma-search32-part=\"filter\"]:is(button,a[role=\"button\"]) {background:linear-gradient(180deg,#52202e,#21171d)!important;border:1px solid #ff1044!important;border-radius:8px!important;color:#f6f4f1!important;font:600 13px/1.3 Sora,Arial,sans-serif!important;min-height:44px!important;box-sizing:border-box!important;}\nhtml#ecwid_html#ecwid_html#ecwid_html body#ecwid_body .ec-store[data-magma-search32] [data-magma-search32-part=\"filter\"] svg {color:#ff1044!important;}\nhtml#ecwid_html#ecwid_html#ecwid_html body#ecwid_body .ec-store[data-magma-search32] [data-magma-search32-part=\"sort\"] :is(.form-control__select,.form-control__select-text,select) {background-color:#17161b!important;color:#f6f4f1!important;font-family:Sora,Arial,sans-serif!important;}\nhtml#ecwid_html#ecwid_html#ecwid_html body#ecwid_body .ec-store[data-magma-search32] [data-magma-search32-part=\"sort\"] select {min-height:44px!important;}\nhtml#ecwid_html#ecwid_html#ecwid_html body#ecwid_body .ec-store[data-magma-search32] [data-magma-search32-part=\"empty\"] {padding:24px 16px!important;background:#17161b!important;border:1px solid #403943!important;border-radius:14px!important;color:#f6f4f1!important;text-align:center!important;font:600 16px/1.5 Sora,Arial,sans-serif!important;}\n/* Preserve native filter layout, navigation and scroll. Paint only controls. */\nhtml#ecwid_html#ecwid_html#ecwid_html body#ecwid_body .ec-store[data-magma-search32] .ec-filters .form-control__checkbox-wrap:has(> input.form-control__checkbox:checked) > .form-control__checkbox-view {background:#ff1044!important;border-color:#ff1044!important;}\nhtml#ecwid_html#ecwid_html#ecwid_html body#ecwid_body .ec-store[data-magma-search32] .ec-filters .form-control__checkbox-wrap:has(> input.form-control__checkbox:checked) > .form-control__checkbox-view::before,html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body .ec-store[data-magma-search32] .ec-filters .form-control__checkbox-wrap:has(> input.form-control__checkbox:checked) > .form-control__checkbox-view::after {background-color:#ff1044!important;border-color:#ff1044!important;}\n@media(max-width:767px){\n html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body .ec-store[data-magma-search32] [data-magma-search32-created=\"panel\"],html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body .ec-store[data-magma-search32] [data-magma-search32-part=\"heading\"] {padding:12px!important;border-radius:12px!important;}\n html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body .ec-store[data-magma-search32] [data-magma-search32-created=\"panel\"] h2,html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body .ec-store[data-magma-search32] [data-magma-search32-part=\"heading\"] {font-size:18px!important;}\n html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body .ec-store[data-magma-search32] [data-magma-search32-part=\"toolbar\"] {justify-content:flex-start!important;padding:8px!important;gap:6px!important;margin-block:8px 12px!important;}\n html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body .ec-store[data-magma-search32] [data-magma-search32-part=\"filter\"] {flex:0 1 auto!important;min-width:0!important;}\n html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body .ec-store[data-magma-search32] [data-magma-search32-part=\"sort\"] {flex:1 1 120px!important;min-width:0!important;}\n html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body .ec-store[data-magma-search32] [data-magma-search32-part=\"sort\"] :is(.form-control__select,.form-control__select-text,select) {max-width:100%!important;min-width:0!important;font-size:12px!important;}\n}\n";
 const mobileFixCSS="\n/* Stage 3.2 V1.0.2 — mobile search-only clearance and card footer spacing. */\n@media(max-width:767px){\n html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body .ec-store[data-magma-search32] {padding-top:8px!important;box-sizing:border-box!important;}\n html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body .ec-store[data-magma-search32] .grid-product[data-magma-signature-card]:has([data-magma-signature-cart-row]) .grid-product__wrap-inner {padding-bottom:8px!important;}\n html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body .ec-store[data-magma-search32] .grid-product[data-magma-signature-card] :is([data-magma-signature-cart-row],.grid-product__button:has([data-magma-signature-cart-row]),.grid-product__buy-now:has([data-magma-signature-cart-row])) {margin-bottom:0!important;padding-bottom:0!important;}\n html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body .ec-store[data-magma-search32] .grid-product[data-magma-signature-card] .grid-product__wrap-inner > :last-child:has([data-magma-signature-cart-row]) {margin-bottom:0!important;padding-bottom:0!important;}\n}\n\n/* V1.0.3 — search panel only; preserve all V1.0.2 card spacing. */\n@media(max-width:767px){\n html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body .ec-store[data-magma-search32] [data-magma-search32-created=\"panel\"] {display:block!important;position:relative!important;inset:auto!important;transform:none!important;flex:0 0 100%!important;width:100%!important;max-width:100%!important;margin:0 0 12px!important;visibility:visible!important;opacity:1!important;}\n}\n\n/* V1.0.11 — mobile native popup phrase field only; preserve filter layout. */\n@media(max-width:767px){\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup :is([data-magma-mobile-phrase-control],.form-control:has(input[name=\"keyword\"],input[name=\"keywords\"])) {box-sizing:border-box!important;background:#111014!important;border:0!important;border-radius:9px!important;outline:1px solid #ff1044!important;outline-offset:-1px!important;box-shadow:inset 0 0 0 1px #ff1044!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup :is([data-magma-mobile-phrase-input],input[name=\"keyword\"],input[name=\"keywords\"]) {box-sizing:border-box!important;color:#f6f4f1!important;-webkit-text-fill-color:#f6f4f1!important;caret-color:#ff1044!important;font:400 13px/1.4 Sora,Arial,sans-serif!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup :is([data-magma-mobile-phrase-control],.form-control:has(input[name=\"keyword\"],input[name=\"keywords\"])) :is([data-magma-mobile-phrase-input],input[name=\"keyword\"],input[name=\"keywords\"]) {background:transparent!important;border:0!important;outline:none!important;box-shadow:none!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup :is([data-magma-mobile-phrase-control],.form-control:has(input[name=\"keyword\"],input[name=\"keywords\"])):focus-within {background:#291218!important;outline-color:#ff1044!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup :is([data-magma-mobile-phrase-control],.form-control:has(input[name=\"keyword\"],input[name=\"keywords\"])) :is([data-magma-mobile-phrase-input],input[name=\"keyword\"],input[name=\"keywords\"]):focus {background:transparent!important;border:0!important;outline:none!important;box-shadow:none!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup :is([data-magma-mobile-phrase-control],.form-control:has(input[name=\"keyword\"],input[name=\"keywords\"])) :is(.form-control__ico-btn,.form-control__ico,.form-control__icon,svg) {color:#ff1044!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup :is([data-magma-mobile-phrase-control],.form-control:has(input[name=\"keyword\"],input[name=\"keywords\"])) svg [stroke]:not([stroke=\"none\"]) {stroke:#ff1044!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup :is([data-magma-mobile-phrase-control],.form-control:has(input[name=\"keyword\"],input[name=\"keywords\"])) svg [fill]:not([fill=\"none\"]) {fill:#ff1044!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup :is([data-magma-mobile-phrase-control],.form-control:has(input[name=\"keyword\"],input[name=\"keywords\"])) svg {stroke:#ff1044!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup :is([data-magma-mobile-phrase-input],input[name=\"keyword\"],input[name=\"keywords\"])::placeholder,html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup :is([data-magma-mobile-phrase-control],.form-control:has(input[name=\"keyword\"],input[name=\"keywords\"])) .form-control__placeholder-inner {color:#aaa5af!important;-webkit-text-fill-color:#aaa5af!important;opacity:1!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters.ec-filters--popup :is([data-magma-mobile-phrase-control],.form-control:has(input[name=\"keyword\"],input[name=\"keywords\"])):has(:is([data-magma-mobile-phrase-input],input[name=\"keyword\"],input[name=\"keywords\"]):focus-visible) {outline:2px solid #ff7796!important;outline-offset:-2px!important;}\n}\n\n/* V1.0.14 — compact mobile search toolbar; retain native controls. */\n@media(max-width:767px){\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store[data-magma-search32] .grid__sort[data-magma-search32-part=\"toolbar\"] {display:flex!important;flex-direction:row!important;flex-wrap:wrap!important;align-items:center!important;align-content:center!important;justify-content:flex-start!important;gap:2px 12px!important;min-height:0!important;height:auto!important;padding:4px 8px!important;margin:8px 0 12px!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store[data-magma-search32] .grid__sort[data-magma-search32-part=\"toolbar\"]::before,html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store[data-magma-search32] .grid__sort[data-magma-search32-part=\"toolbar\"]::after {content:none!important;display:none!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store[data-magma-search32] .grid__sort[data-magma-search32-part=\"toolbar\"] > :is(.grid-sort__item,[data-magma-search32-part=\"filter\"],[data-magma-search32-part=\"sort\"]) {flex:0 1 auto!important;width:auto!important;min-width:0!important;min-height:0!important;height:auto!important;margin:0!important;padding:0!important;align-self:center!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store[data-magma-search32] .grid__sort[data-magma-search32-part=\"toolbar\"] :is(.grid-sort__item--filter,.grid-sort__item--sortby,[data-magma-search32-part=\"filter\"],[data-magma-search32-part=\"sort\"]) > :is(.form-control,label,button,a) {margin-block:0!important;padding-block:0!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store[data-magma-search32] .grid__sort[data-magma-search32-part=\"toolbar\"] :is(.grid-sort__item--filter,.grid-sort__item--sortby) :is(.form-control__button,.form-control__select,label,button,a[role=\"button\"]) {min-height:44px!important;box-sizing:border-box!important;margin-block:0!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store[data-magma-search32] .grid__sort[data-magma-search32-part=\"toolbar\"] > .grid-sort__item:empty {display:none!important;}\n}\n\n/* V1.0.16 — two independent premium mobile search toolbar controls. */\n@media(max-width:767px){\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store[data-magma-search32] .grid__sort[data-magma-search32-mobile-pair] {display:grid!important;grid-template-columns:minmax(0,1fr) minmax(0,1fr)!important;align-items:stretch!important;align-content:start!important;gap:8px!important;background:transparent!important;border:0!important;border-radius:0!important;box-shadow:none!important;padding:0!important;margin:10px 0 14px!important;height:auto!important;min-height:0!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store[data-magma-search32] .grid__sort[data-magma-search32-mobile-pair] > [data-magma-search32-mobile-action] {position:relative!important;box-sizing:border-box!important;display:flex!important;justify-content:center!important;align-items:center!important;align-self:stretch!important;min-width:0!important;width:100%!important;height:46px!important;min-height:46px!important;margin:0!important;padding:0!important;background:linear-gradient(180deg,#25191f 0%,#17161b 100%)!important;border:1px solid #ff1044!important;border-radius:10px!important;box-shadow:inset 0 0 10px rgba(255,16,68,.10)!important;color:#f6f4f1!important;font:500 14px/1.25 Sora,Arial,sans-serif!important;text-transform:none!important;text-align:center!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store[data-magma-search32] .grid__sort[data-magma-search32-mobile-pair] > [data-magma-search32-mobile-action=\"filter\"] {grid-column:1!important;grid-row:1!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store[data-magma-search32] .grid__sort[data-magma-search32-mobile-pair] > [data-magma-search32-mobile-action=\"sort\"] {grid-column:2!important;grid-row:1!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store[data-magma-search32] .grid__sort[data-magma-search32-mobile-pair] > [data-magma-search32-mobile-action] :is(.form-control,.form-control__button,.form-control__select,.form-control__select-text,label,button,a[role=\"button\"]) {box-sizing:border-box!important;max-width:100%!important;min-width:0!important;margin:0!important;background:transparent!important;background-color:transparent!important;border:0!important;box-shadow:none!important;color:#f6f4f1!important;font:500 14px/1.25 Sora,Arial,sans-serif!important;text-transform:none!important;letter-spacing:0!important;text-align:center!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store[data-magma-search32] .grid__sort[data-magma-search32-mobile-pair] > [data-magma-search32-mobile-action] > :is(.form-control,.form-control__button,.form-control__select,label,button,a[role=\"button\"]) {display:flex!important;align-items:center!important;justify-content:center!important;width:100%!important;min-height:44px!important;padding:0 8px!important;gap:6px!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store[data-magma-search32] .grid__sort[data-magma-search32-mobile-pair] > [data-magma-search32-mobile-action] :is(.form-control__select-text,.form-control__button-text) {min-height:0!important;padding:0!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store[data-magma-search32] .grid__sort[data-magma-search32-mobile-pair] > [data-magma-search32-mobile-action] :is(.form-control__arrow,svg) {color:#ff1044!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store[data-magma-search32] .grid__sort[data-magma-search32-mobile-pair] > [data-magma-search32-mobile-action] :is(.form-control__arrow svg,svg) [stroke]:not([stroke=\"none\"]) {stroke:#ff1044!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store[data-magma-search32] .grid__sort[data-magma-search32-mobile-pair] > [data-magma-search32-mobile-action]:focus-within {outline:2px solid #ff7796!important;outline-offset:1px!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store[data-magma-search32] .grid__sort[data-magma-search32-mobile-pair] > [data-magma-search32-mobile-action]:active {background:#391b27!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store[data-magma-search32] .grid__sort[data-magma-search32-mobile-pair] > [data-magma-search32-mobile-action] select {font-family:Sora,Arial,sans-serif!important;text-transform:none!important;}\n}\n@media(max-width:350px){\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store[data-magma-search32] .grid__sort[data-magma-search32-mobile-pair] > [data-magma-search32-mobile-action],html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store[data-magma-search32] .grid__sort[data-magma-search32-mobile-pair] > [data-magma-search32-mobile-action] :is(.form-control,.form-control__button,.form-control__select,.form-control__select-text,label,button,a[role=\"button\"]) {font-size:12px!important;}\n}\n\n/* V1.0.18 — identical right-aligned chevrons on mobile search controls. */\n@media(max-width:767px){\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store[data-magma-search32] .grid__sort[data-magma-search32-mobile-pair] > [data-magma-search32-mobile-action] :is(.form-control__arrow,svg) {display:none!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store[data-magma-search32] .grid__sort[data-magma-search32-mobile-pair] > [data-magma-search32-mobile-action] :is(.form-control__select-text,.form-control__button-text) {margin-inline:0!important;padding-inline:0!important;text-align:center!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store[data-magma-search32] .grid__sort[data-magma-search32-mobile-pair] > [data-magma-search32-mobile-action] > :is(.form-control,.form-control__button,.form-control__select,label,button,a[role=\"button\"]) {padding-inline:24px!important;justify-content:center!important;gap:0!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store[data-magma-search32] .grid__sort[data-magma-search32-mobile-pair] > [data-magma-search32-mobile-action]::after {content:\"\"!important;display:block!important;position:absolute!important;top:50%!important;right:13px!important;left:auto!important;width:7px!important;height:7px!important;box-sizing:border-box!important;border:solid #ff1044!important;border-width:0 1.5px 1.5px 0!important;border-radius:0!important;transform:translateY(-65%) rotate(45deg)!important;pointer-events:none!important;z-index:2!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store[data-magma-search32] .grid__sort[data-magma-search32-mobile-pair] > [data-magma-search32-mobile-action]:has([aria-expanded=\"true\"])::after,html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store[data-magma-search32] .grid__sort[data-magma-search32-mobile-pair] > [data-magma-search32-mobile-action][aria-expanded=\"true\"]::after {transform:translateY(-35%) rotate(225deg)!important;}\n}\n@media(max-width:350px){\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store[data-magma-search32] .grid__sort[data-magma-search32-mobile-pair] > [data-magma-search32-mobile-action]::after {right:9px!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store[data-magma-search32] .grid__sort[data-magma-search32-mobile-pair] > [data-magma-search32-mobile-action] > :is(.form-control,.form-control__button,.form-control__select,label,button,a[role=\"button\"]) {padding-inline:18px!important;}\n}\n";
 const desktopFixCSS="\n/* Stage 3.2 V1.0.4 — desktop search panel only; mobile stylesheet unchanged. */\n@media(min-width:768px){\n html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body .ec-store[data-magma-search32] [data-magma-search32-created=\"panel\"] {display:block!important;position:relative!important;inset:auto!important;transform:none!important;flex:0 0 100%!important;grid-column:1/-1!important;width:100%!important;max-width:100%!important;margin:12px 0 12px!important;visibility:visible!important;opacity:1!important;}\n}\n\n/* V1.0.7 — mirror approved compact mobile card footers on desktop search only. */\n@media(min-width:768px){\n html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body .ec-store[data-magma-search32] .grid-product[data-magma-signature-card]:has([data-magma-signature-cart-row]) .grid-product__wrap-inner {padding-bottom:12px!important;}\n html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body .ec-store[data-magma-search32] .grid-product[data-magma-signature-card] :is([data-magma-signature-cart-row],.grid-product__button:has([data-magma-signature-cart-row]),.grid-product__buy-now:has([data-magma-signature-cart-row])) {margin-bottom:0!important;padding-bottom:0!important;}\n html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body .ec-store[data-magma-search32] .grid-product[data-magma-signature-card] .grid-product__wrap-inner > :last-child:has([data-magma-signature-cart-row]) {margin-bottom:0!important;padding-bottom:0!important;}\n}\n\n/* V1.0.8 — desktop inline filter search field, cosmetic only. */\n@media(min-width:768px){\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store .ec-filters.ec-filters--inline .ec-filters__search-block .form-control:has(input[name=\"keyword\"]) {box-sizing:border-box!important;background:#111014!important;border:1px solid #ff1044!important;border-radius:9px!important;box-shadow:none!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store .ec-filters.ec-filters--inline .ec-filters__search-block input[name=\"keyword\"] {box-sizing:border-box!important;background:transparent!important;border-color:transparent!important;border-radius:8px!important;color:#f6f4f1!important;-webkit-text-fill-color:#f6f4f1!important;caret-color:#ff1044!important;font-family:Sora,Arial,sans-serif!important;font-size:13px!important;font-weight:400!important;line-height:1.4!important;box-shadow:none!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store .ec-filters.ec-filters--inline .ec-filters__search-block .form-control:has(input[name=\"keyword\"]):focus-within {background:#291218!important;border-color:#ff1044!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store .ec-filters.ec-filters--inline .ec-filters__search-block .form-control__placeholder-inner,html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store .ec-filters.ec-filters--inline .ec-filters__search-block input[name=\"keyword\"]::placeholder {font-family:Sora,Arial,sans-serif!important;font-size:13px!important;font-weight:400!important;color:#aaa5af!important;-webkit-text-fill-color:#aaa5af!important;opacity:1!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store .ec-filters.ec-filters--inline .ec-filters__search-block .form-control__ico-btn {color:#ff1044!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store .ec-filters.ec-filters--inline .ec-filters__search-block .form-control__ico-btn svg {color:#ff1044!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store .ec-filters.ec-filters--inline .ec-filters__search-block .form-control__ico-btn svg [stroke]:not([stroke=\"none\"]) {stroke:#ff1044!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store .ec-filters.ec-filters--inline .ec-filters__search-block .form-control__ico-btn svg [fill]:not([fill=\"none\"]) {fill:#ff1044!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store .ec-filters.ec-filters--inline .ec-filters__search-block input[name=\"keyword\"]:focus-visible {outline:1px solid #ff7796!important;outline-offset:-2px!important;}\n}\n\n/* V1.0.9 — identify the native phrase control even when the search block wrapper differs. */\n@media(min-width:768px){\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters:not(.ec-filters--popup) :is([data-magma-desktop-phrase-input],input[name=\"keyword\"],input[name=\"keywords\"]) {box-sizing:border-box!important;background:#111014!important;border:1px solid #ff1044!important;border-radius:9px!important;color:#f6f4f1!important;-webkit-text-fill-color:#f6f4f1!important;caret-color:#ff1044!important;font:400 13px/1.4 Sora,Arial,sans-serif!important;box-shadow:none!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters:not(.ec-filters--popup) :is([data-magma-desktop-phrase-control],.form-control:has(input[name=\"keyword\"],input[name=\"keywords\"])) {background:#111014!important;border:0!important;border-radius:9px!important;box-shadow:none!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters:not(.ec-filters--popup) :is([data-magma-desktop-phrase-control],.form-control:has(input[name=\"keyword\"],input[name=\"keywords\"])) :is([data-magma-desktop-phrase-input],input[name=\"keyword\"],input[name=\"keywords\"]) {padding-block:0!important;min-height:38px!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters:not(.ec-filters--popup) :is([data-magma-desktop-phrase-input],input[name=\"keyword\"],input[name=\"keywords\"]):focus {background:#291218!important;border-color:#ff1044!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters:not(.ec-filters--popup) :is([data-magma-desktop-phrase-input],input[name=\"keyword\"],input[name=\"keywords\"])::placeholder,html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters:not(.ec-filters--popup) :is([data-magma-desktop-phrase-control],.form-control:has(input[name=\"keyword\"],input[name=\"keywords\"])) .form-control__placeholder-inner {color:#aaa5af!important;-webkit-text-fill-color:#aaa5af!important;font:400 13px/1.4 Sora,Arial,sans-serif!important;opacity:1!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters:not(.ec-filters--popup) :is([data-magma-desktop-phrase-control],.form-control:has(input[name=\"keyword\"],input[name=\"keywords\"])) :is(.form-control__ico-btn,.form-control__ico,.form-control__icon,svg) {color:#ff1044!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters:not(.ec-filters--popup) :is([data-magma-desktop-phrase-control],.form-control:has(input[name=\"keyword\"],input[name=\"keywords\"])) svg [stroke]:not([stroke=\"none\"]) {stroke:#ff1044!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters:not(.ec-filters--popup) :is([data-magma-desktop-phrase-control],.form-control:has(input[name=\"keyword\"],input[name=\"keywords\"])) svg [fill]:not([fill=\"none\"]) {fill:#ff1044!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters:not(.ec-filters--popup) :is([data-magma-desktop-phrase-control],.form-control:has(input[name=\"keyword\"],input[name=\"keywords\"])) svg {stroke:#ff1044!important;}\n}\n\n/* V1.0.10 — one continuous border on the native outer control. */\n@media(min-width:768px){\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters:not(.ec-filters--popup) :is([data-magma-desktop-phrase-control],.form-control:has(input[name=\"keyword\"],input[name=\"keywords\"])) {box-sizing:border-box!important;background:#111014!important;border:0!important;border-radius:9px!important;outline:1px solid #ff1044!important;outline-offset:-1px!important;box-shadow:inset 0 0 0 1px #ff1044!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters:not(.ec-filters--popup) :is([data-magma-desktop-phrase-control],.form-control:has(input[name=\"keyword\"],input[name=\"keywords\"])) :is([data-magma-desktop-phrase-input],input[name=\"keyword\"],input[name=\"keywords\"]) {background:transparent!important;border:0!important;outline:none!important;box-shadow:none!important;border-radius:8px!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters:not(.ec-filters--popup) :is([data-magma-desktop-phrase-control],.form-control:has(input[name=\"keyword\"],input[name=\"keywords\"])):focus-within {background:#291218!important;outline-color:#ff1044!important;box-shadow:inset 0 0 0 1px #ff1044!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters:not(.ec-filters--popup) :is([data-magma-desktop-phrase-control],.form-control:has(input[name=\"keyword\"],input[name=\"keywords\"])) :is([data-magma-desktop-phrase-input],input[name=\"keyword\"],input[name=\"keywords\"]):focus {background:transparent!important;border:0!important;outline:none!important;box-shadow:none!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters:not(.ec-filters--popup) :is([data-magma-desktop-phrase-control],.form-control:has(input[name=\"keyword\"],input[name=\"keywords\"])) :is([data-magma-desktop-phrase-input],input[name=\"keyword\"],input[name=\"keywords\"]):focus-visible {outline:none!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters:not(.ec-filters--popup) :is([data-magma-desktop-phrase-control],.form-control:has(input[name=\"keyword\"],input[name=\"keywords\"])):has(:is([data-magma-desktop-phrase-input],input[name=\"keyword\"],input[name=\"keywords\"]):focus-visible) {outline:2px solid #ff7796!important;outline-offset:-2px!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-filters:not(.ec-filters--popup) :is([data-magma-desktop-phrase-input],input[name=\"keyword\"],input[name=\"keywords\"]):not(:is([data-magma-desktop-phrase-control],.form-control:has(input[name=\"keyword\"],input[name=\"keywords\"])) :is([data-magma-desktop-phrase-input],input[name=\"keyword\"],input[name=\"keywords\"])) {border:0!important;outline:1px solid #ff1044!important;outline-offset:-1px!important;box-shadow:inset 0 0 0 1px #ff1044!important;}\n}\n\n/* V1.0.12 — desktop search alignment and sidebar typography only. */\n@media(min-width:768px){\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store[data-magma-search32] .ec-filters:not(.ec-filters--popup) :is([data-magma-desktop-phrase-input],input[name=\"keyword\"],input[name=\"keywords\"]) {font:400 15px/1.4 Sora,Arial,sans-serif!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store[data-magma-search32] .ec-filters:not(.ec-filters--popup) :is([data-magma-desktop-phrase-input],input[name=\"keyword\"],input[name=\"keywords\"])::placeholder {font:400 14px/1.4 Sora,Arial,sans-serif!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store[data-magma-search32] .ec-filters:not(.ec-filters--popup) .ec-filters__applied-body a[role=\"button\"] {font-family:Sora,Arial,sans-serif!important;font-size:14px!important;line-height:1.4!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store[data-magma-search32] .ec-filters:not(.ec-filters--popup) .ec-filter--price :is(.ec-filter__price-from,.ec-filter__price-to) input {font:400 14px/1.4 Sora,Arial,sans-serif!important;color:#f6f4f1!important;-webkit-text-fill-color:#f6f4f1!important;caret-color:#ff1044!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store[data-magma-search32] .ec-filters:not(.ec-filters--popup) .ec-filter--price :is(.ec-filter__price-from,.ec-filter__price-to) input::placeholder,html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store[data-magma-search32] .ec-filters:not(.ec-filters--popup) .ec-filter--price :is(.ec-filter__price-from,.ec-filter__price-to) .form-control__placeholder-inner {font:400 13px/1.4 Sora,Arial,sans-serif!important;color:#bcb6c1!important;-webkit-text-fill-color:#bcb6c1!important;opacity:1!important;text-transform:capitalize!important;}\n}\n\n/* V1.0.13 — desktop search sidebar vertical rhythm, no control resizing. */\n@media(min-width:768px){\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store[data-magma-search32] .ec-filters:not(.ec-filters--popup) .ec-filter:not(.ec-filter--sortby) {margin-block:0!important;padding-block:16px!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store[data-magma-search32] .ec-filters:not(.ec-filters--popup) .ec-filter:not(.ec-filter--sortby) > .ec-filter__head {margin-block:0 12px!important;padding-block:0!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store[data-magma-search32] .ec-filters:not(.ec-filters--popup) .ec-filter:not(.ec-filter--sortby) > .ec-filter__body {margin-block:0!important;padding-block:0!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store[data-magma-search32] .ec-filters:not(.ec-filters--popup) .ec-filter:not(.ec-filter--sortby) .ec-filter__items-inner {margin-block:0!important;padding-block:0!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store[data-magma-search32] .ec-filters:not(.ec-filters--popup) .ec-filter--search .ec-filter__keyword-wrap {margin-block:0!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store[data-magma-search32] .ec-filters:not(.ec-filters--popup) .ec-filter--attribute-Brand .ec-form-choice-group {margin-block:0!important;padding-block:0!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store[data-magma-search32] .ec-filters:not(.ec-filters--popup) .ec-filter--attribute-Brand .ec-form-choice-group__item {margin-block:0!important;padding-block:5px!important;}\n}\n\n/* V1.0.15 — compact applied search summary and its transition into filters. */\n@media(min-width:768px){\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store[data-magma-search32] .ec-filters:not(.ec-filters--popup) .ec-filters__applied:not(.ec-filters__applied--empty) {margin-block:0!important;padding-block:4px!important;min-height:0!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store[data-magma-search32] .ec-filters:not(.ec-filters--popup) .ec-filters__applied:not(.ec-filters__applied--empty) .ec-filters__applied-body {margin-block:0!important;padding-block:4px!important;min-height:0!important;row-gap:4px!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store[data-magma-search32] .ec-filters:not(.ec-filters--popup) .ec-filters__applied:not(.ec-filters__applied--empty) .ec-filters__applied-body a[role=\"button\"] {margin-block:0!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store[data-magma-search32] .ec-filters:not(.ec-filters--popup) .ec-filters__applied:not(.ec-filters__applied--empty) + .ec-filter--search,\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store[data-magma-search32] .ec-filters:not(.ec-filters--popup) .ec-filters__applied:not(.ec-filters__applied--empty) + * > .ec-filter--search:first-child {margin-top:0!important;padding-top:10px!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store[data-magma-search32] .ec-filters:not(.ec-filters--popup) .ec-filter--search {margin-top:0!important;padding-top:10px!important;}\n}\n\n/* V1.0.17 — compact desktop search sidebar, including native nested wrappers. */\n@media(min-width:768px){\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store[data-magma-search32] .ec-filters:not(.ec-filters--popup) .ec-filters__top {margin-bottom:0!important;padding-bottom:10px!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store[data-magma-search32] .ec-filters:not(.ec-filters--popup) .ec-filters__applied:not(.ec-filters__applied--empty) {margin:0!important;padding:8px 0 12px!important;min-height:0!important;height:auto!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store[data-magma-search32] .ec-filters:not(.ec-filters--popup) .ec-filters__applied:not(.ec-filters__applied--empty) .ec-filters__applied-body {margin:0!important;padding:0!important;min-height:0!important;height:auto!important;gap:5px!important;align-content:start!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store[data-magma-search32] .ec-filters:not(.ec-filters--popup) .ec-filters__applied:not(.ec-filters__applied--empty) .ec-filters__applied-body :is(a[role=\"button\"],button):has(svg) {box-sizing:border-box!important;display:inline-flex!important;align-items:center!important;gap:6px!important;min-height:28px!important;padding:4px 8px!important;margin:0!important;border:1px solid #49343e!important;border-radius:7px!important;background:#231a21!important;color:#f6f4f1!important;font:500 12px/1.4 Sora,Arial,sans-serif!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store[data-magma-search32] .ec-filters:not(.ec-filters--popup) .ec-filter:not(.ec-filter--sortby) {margin-block:0!important;padding-block:8px!important;min-height:0!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store[data-magma-search32] .ec-filters:not(.ec-filters--popup) .ec-filter:not(.ec-filter--sortby) > .ec-filter__head {margin:0 0 8px!important;padding-block:0!important;min-height:24px!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store[data-magma-search32] .ec-filters:not(.ec-filters--popup) .ec-filter:not(.ec-filter--sortby) :is(.ec-filter__body,.ec-openable-block,.ec-openable-block__wrap,.ec-openable-block__wrap-inner,.ec-filter__items,.ec-filter__items-inner) {margin-block:0!important;padding-block:0!important;min-height:0!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store[data-magma-search32] .ec-filters:not(.ec-filters--popup) .ec-filter--search {padding-top:4px!important;padding-bottom:12px!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store[data-magma-search32] .ec-filters:not(.ec-filters--popup) .ec-filter--search .ec-filter__keyword-wrap {margin-block:0!important;padding-block:0!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store[data-magma-search32] .ec-filters:not(.ec-filters--popup) .ec-filter--attribute-Brand .ec-form-choice-group {margin:0!important;padding:0!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store[data-magma-search32] .ec-filters:not(.ec-filters--popup) .ec-filter--attribute-Brand .ec-form-choice-group__item {margin-block:0!important;padding-block:3px!important;min-height:34px!important;align-items:center!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store[data-magma-search32] .ec-filters:not(.ec-filters--popup) .ec-filter--attribute-Brand .form-control--checkbox {margin-block:0!important;padding-block:0!important;min-height:32px!important;}\n}\n\n/* V1.0.19 — desktop toolbar and measured applied-search spacing. */\n@media(min-width:768px){\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store[data-magma-search32] .grid__sort[data-magma-search32-part=\"toolbar\"] {display:flex!important;align-items:center!important;justify-content:flex-end!important;gap:10px!important;padding:6px 10px!important;min-height:0!important;background:#17161b!important;border:1px solid #403943!important;border-radius:10px!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store[data-magma-search32] .grid__sort[data-magma-search32-part=\"toolbar\"] > [data-magma-search32-desktop-action] {box-sizing:border-box!important;position:relative!important;display:flex!important;align-items:center!important;justify-content:center!important;flex:0 0 auto!important;min-width:112px!important;min-height:38px!important;width:auto!important;margin:0!important;padding:0!important;border:1px solid #59404b!important;border-radius:8px!important;background:#21191f!important;color:#f6f4f1!important;font:500 13px/1.3 Sora,Arial,sans-serif!important;text-transform:none!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store[data-magma-search32] .grid__sort[data-magma-search32-part=\"toolbar\"] > [data-magma-search32-desktop-action=\"filter\"] {border-color:#ff1044!important;background:linear-gradient(180deg,#2d1a23,#1d171c)!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store[data-magma-search32] .grid__sort[data-magma-search32-part=\"toolbar\"] > [data-magma-search32-desktop-action] :is(.form-control,.form-control__button,.form-control__select,.form-control__select-text,.form-control__button-text,label,button,a[role=\"button\"]) {box-sizing:border-box!important;background:transparent!important;border:0!important;box-shadow:none!important;margin:0!important;min-height:0!important;color:#f6f4f1!important;font:500 13px/1.3 Sora,Arial,sans-serif!important;text-transform:none!important;letter-spacing:0!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store[data-magma-search32] .grid__sort[data-magma-search32-part=\"toolbar\"] > [data-magma-search32-desktop-action] > :is(.form-control,.form-control__button,.form-control__select,label,button,a[role=\"button\"]) {display:flex!important;align-items:center!important;justify-content:center!important;gap:8px!important;min-height:36px!important;padding:0 12px!important;width:100%!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store[data-magma-search32] .grid__sort[data-magma-search32-part=\"toolbar\"] > [data-magma-search32-desktop-action] :is(.form-control__arrow,svg) {color:#ff1044!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store[data-magma-search32] .grid__sort[data-magma-search32-part=\"toolbar\"] > [data-magma-search32-desktop-action] svg [stroke]:not([stroke=\"none\"]) {stroke:#ff1044!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store[data-magma-search32] .grid__sort[data-magma-search32-part=\"toolbar\"] > [data-magma-search32-desktop-action]:hover {border-color:#ff1044!important;background:#321c26!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store[data-magma-search32] .grid__sort[data-magma-search32-part=\"toolbar\"] > [data-magma-search32-desktop-action]:focus-within {outline:2px solid #ff7796!important;outline-offset:1px!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store[data-magma-search32] .ec-filters:not(.ec-filters--popup) :is(.ec-filters__title,.ec-filters__top) {text-transform:none!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store[data-magma-search32] .ec-filters:not(.ec-filters--popup) [data-magma-search32-gap] {margin-top:calc(-1 * var(--magma-desktop-search-gap,0px))!important;}\n}\n\n/* V1.0.20 — desktop integrated search panel, original toolbar remains in its DOM parent. */\n@media(min-width:768px){\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store[data-magma-search32] [data-magma-search32-integrated-panel] {margin-bottom:16px!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store[data-magma-search32] [data-magma-search32-integrated-panel] h2 {box-sizing:border-box!important;display:flex!important;align-items:center!important;min-height:38px!important;padding-right:260px!important;margin:0!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store[data-magma-search32] .grid__sort[data-magma-search32-integrated] {position:relative!important;top:var(--magma-search32-toolbar-y,0px)!important;z-index:3!important;display:flex!important;align-items:center!important;justify-content:flex-end!important;flex-wrap:nowrap!important;gap:8px!important;width:100%!important;height:0!important;min-height:0!important;max-height:0!important;overflow:visible!important;background:transparent!important;border:0!important;border-radius:0!important;box-shadow:none!important;padding:0 17px!important;margin:0!important;pointer-events:none!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store[data-magma-search32] .grid__sort[data-magma-search32-integrated]::before,html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store[data-magma-search32] .grid__sort[data-magma-search32-integrated]::after {content:none!important;display:none!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store[data-magma-search32] .grid__sort[data-magma-search32-integrated] > [data-magma-search32-desktop-action] {pointer-events:auto!important;flex:0 0 auto!important;min-width:112px!important;min-height:38px!important;height:38px!important;position:relative!important;box-sizing:border-box!important;border:1px solid #ff1044!important;border-radius:8px!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store[data-magma-search32] .grid__sort[data-magma-search32-integrated] > [data-magma-search32-desktop-action] :is(.form-control__arrow,svg) {display:none!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store[data-magma-search32] .grid__sort[data-magma-search32-integrated] > [data-magma-search32-desktop-action] > :is(.form-control,.form-control__button,.form-control__select,label,button,a[role=\"button\"]) {padding-inline:20px!important;gap:0!important;justify-content:center!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store[data-magma-search32] .grid__sort[data-magma-search32-integrated] > [data-magma-search32-desktop-action] :is(.form-control__select-text,.form-control__button-text) {padding:0!important;margin:0!important;text-align:center!important;white-space:nowrap!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store[data-magma-search32] .grid__sort[data-magma-search32-integrated] > [data-magma-search32-desktop-action]::after {content:\"\"!important;position:absolute!important;top:50%!important;right:10px!important;width:7px!important;height:7px!important;box-sizing:border-box!important;border:solid #ff1044!important;border-width:0 1.5px 1.5px 0!important;transform:translateY(-65%) rotate(45deg)!important;pointer-events:none!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store[data-magma-search32] .grid__sort[data-magma-search32-integrated] > [data-magma-search32-desktop-action]:has([aria-expanded=\"true\"])::after,html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store[data-magma-search32] .grid__sort[data-magma-search32-integrated] > [data-magma-search32-desktop-action][aria-expanded=\"true\"]::after {transform:translateY(-35%) rotate(225deg)!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store[data-magma-search32]:has(.ec-filters:not(.ec-filters--popup):not([hidden])) .grid__sort[data-magma-search32-integrated] > [data-magma-search32-desktop-action=\"filter\"]:has(.form-control--opened)::after {transform:translateY(-35%) rotate(225deg)!important;}\n}\n\n/* V1.0.21 — optical centering of desktop Sort By label; arrow stays fixed. */\n@media(min-width:768px){\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store[data-magma-search32] .grid__sort[data-magma-search32-integrated] > [data-magma-search32-desktop-action=\"sort\"] :is(.form-control--select,.form-control__select,label):has(.form-control__select-text) {box-sizing:border-box!important;width:100%!important;min-width:0!important;justify-content:center!important;padding-inline:20px!important;gap:0!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store[data-magma-search32] .grid__sort[data-magma-search32-integrated] > [data-magma-search32-desktop-action=\"sort\"] .form-control__select-text {box-sizing:border-box!important;display:block!important;flex:1 1 auto!important;width:100%!important;min-width:0!important;max-width:100%!important;margin:0!important;padding:0!important;position:relative!important;inset:auto!important;text-align:center!important;text-indent:0!important;white-space:nowrap!important;transform:translateX(2px)!important;}\n}\n\n/* V1.0.22 — compact native removable applied keyword card, desktop only. */\n@media(min-width:768px){\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store[data-magma-search32] .ec-filters:not(.ec-filters--popup) [data-magma-search32-keyword-chip] {box-sizing:border-box!important;display:inline-flex!important;align-items:center!important;justify-content:flex-start!important;gap:9px!important;width:auto!important;max-width:100%!important;height:auto!important;min-height:30px!important;padding:5px 10px!important;margin:0!important;border:1px solid #783244!important;border-radius:7px!important;background:linear-gradient(180deg,#2b1b23,#1d171c)!important;box-shadow:inset 0 0 8px rgba(255,16,68,.06)!important;color:#f6f4f1!important;font:500 13px/1.4 Sora,Arial,sans-serif!important;vertical-align:middle!important;overflow-wrap:anywhere!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store[data-magma-search32] .ec-filters:not(.ec-filters--popup) [data-magma-search32-keyword-chip] :is(svg,.svg-icon) {color:#ff1044!important;flex-shrink:0!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store[data-magma-search32] .ec-filters:not(.ec-filters--popup) [data-magma-search32-keyword-chip] svg [stroke]:not([stroke=\"none\"]) {stroke:#ff1044!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store[data-magma-search32] .ec-filters:not(.ec-filters--popup) [data-magma-search32-keyword-chip]:hover {border-color:#ff1044!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store[data-magma-search32] .ec-filters:not(.ec-filters--popup) [data-magma-search32-keyword-chip]:focus-within,html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store[data-magma-search32] .ec-filters:not(.ec-filters--popup) [data-magma-search32-keyword-chip]:focus-visible {outline:2px solid #ff7796!important;outline-offset:2px!important;}\n}\n\n/* V1.0.24 — reserve a dedicated right-hand slot for the original remove icon. */\n@media(min-width:768px){\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store[data-magma-search32] .ec-filters:not(.ec-filters--popup) [data-magma-search32-keyword-chip]:has([data-magma-search32-keyword-x]) {position:relative!important;min-height:32px!important;padding:5px 34px 5px 10px!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store[data-magma-search32] .ec-filters:not(.ec-filters--popup) [data-magma-search32-keyword-chip] :is(a,button,span,div):has([data-magma-search32-keyword-x]) {position:static!important;inset:auto!important;transform:none!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store[data-magma-search32] .ec-filters:not(.ec-filters--popup) [data-magma-search32-keyword-chip] [data-magma-search32-keyword-x] {position:absolute!important;inset:50% 9px auto auto!important;transform:translateY(-50%)!important;translate:none!important;scale:none!important;display:flex!important;align-items:center!important;justify-content:center!important;width:16px!important;height:16px!important;min-width:16px!important;min-height:16px!important;margin:0!important;padding:0!important;color:#ff1044!important;opacity:1!important;z-index:2!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store[data-magma-search32] .ec-filters:not(.ec-filters--popup) [data-magma-search32-keyword-chip] [data-magma-search32-keyword-x] svg {position:static!important;inset:auto!important;transform:none!important;translate:none!important;scale:none!important;display:block!important;width:12px!important;height:12px!important;margin:0!important;flex-shrink:0!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store[data-magma-search32] .ec-filters:not(.ec-filters--popup) [data-magma-search32-keyword-chip] [data-magma-search32-keyword-x]:is(svg) {width:12px!important;height:12px!important;right:11px!important;}\n html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store[data-magma-search32] .ec-filters:not(.ec-filters--popup) [data-magma-search32-keyword-chip] [data-magma-search32-keyword-x] [fill=\"currentColor\"],html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store[data-magma-search32] .ec-filters:not(.ec-filters--popup) [data-magma-search32-keyword-chip] [data-magma-search32-keyword-x][fill=\"currentColor\"] {fill:#ff1044!important;}\n}\n";
 function start(){
   if(disposed)return;
   style=document.createElement('style');style.id='magma-search32-v1';style.textContent=css+mobileFixCSS+desktopFixCSS+"\n/* Stage 3.2 V1.0.5 — compact Sora search typography; no card changes. */\n@media(max-width:767px){\n html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body .ec-store[data-magma-search32] [data-magma-search32-created=\"panel\"] {padding:12px!important;}\n html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body .ec-store[data-magma-search32] [data-magma-search32-created=\"panel\"] h2 {font-family:Sora,Arial,sans-serif!important;font-size:16px!important;font-weight:600!important;line-height:1.4!important;letter-spacing:0!important;}\n}\n";document.head.appendChild(style);
   observer=new MutationObserver(records=>{if(records.some(r=>r.type==='childList'||(r.type==='attributes'&&r.attributeName==='class')))schedule();});
   observer.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['class']});
   document.addEventListener('wheel',userInteraction,{capture:true,passive:true});
   document.addEventListener('pointerdown',userInteraction,true);
   document.addEventListener('keydown',userInteraction,true);
   mobile.addEventListener?.('change',schedule);
   window.addEventListener('resize',schedule,{passive:true});
   document.fonts?.ready?.then(()=>{if(!disposed&&!mobile.matches)schedule();});
   attach();schedule();
 }
 window[key]={version:'search-stage32-v1.0.24',diagnostics:()=>({desktopKeywordChips:desktopKeywordChips.size,desktopIntegrated:!!integratedBar,desktopGapReport,scrollFix,desktopPanelTop,desktopPhraseFields:document.querySelectorAll('[data-magma-desktop-phrase-input]').length,desktopBrandLabels:desktopBrandTexts.size,page:page?.type||null,active:!!current,nativeSearch:!!(current&&searchInput(current)),toolbar:!!current?.querySelector('.grid__sort'),customSearch:!!current?.querySelector('[data-magma-search32-created]')}),dispose(){disposed=true;window.removeEventListener('resize',schedule);restoreDesktopToolbar();restoreMobileToolbarLabels();mobile.removeEventListener?.('change',schedule);restoreDesktopBrands();restorePricePlaceholders();document.removeEventListener('wheel',userInteraction,true);document.removeEventListener('pointerdown',userInteraction,true);document.removeEventListener('keydown',userInteraction,true);clearTimeout(timer);clearTimeout(scrollTimer);if(frame)cancelAnimationFrame(frame);observer?.disconnect();api?.remove?.(onLoad);readyApi?.remove?.(attach);clearMarks(current);style?.remove();delete window[key];}};
 if(document.body&&document.head)start();else document.addEventListener('DOMContentLoaded',start,{once:true});
})();


/* MAGMA Card Names V1.0 — storefront-wide, presentation-only shisha card titles.
 * Preserve native product names, links, subtitle values and all purchase controls.
 * Only normalize confidently recognized brand + weight product cards.
 */
(function magmaShishaCardNames(){
 'use strict';
 const key='__magmaShishaCardNames';if(window[key])return;
 const selector='.ec-store .grid-product',brandAttr='data-magma-card-brand',flavorAttr='data-magma-card-flavor',dupAttr='data-magma-card-brand-subtitle';
 const norm=s=>String(s||'').replace(/\s+/g,' ').trim();
 const {parse,equal}=window.__magmaTitlePartsV3;
 const q='html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store .grid-product';
 const h=q+' .grid-product__title-inner['+brandAttr+']['+flavorAttr+']';
 const css=h+'{display:block!important;width:100%!important;min-width:0!important;max-width:100%!important;height:auto!important;min-height:0!important;font-size:0!important;line-height:0!important;letter-spacing:0!important;text-align:center!important;white-space:normal!important;overflow:visible!important;-webkit-line-clamp:unset!important;}'+
 h+' > :is(.magma-stage21-display,span,em,strong,mark,b){display:none!important;}'+
 h+'::before{content:attr(data-mh-primary)!important;content:attr(data-mh-primary) / ""!important;display:block!important;font:700 15px/1.3 Sora,Arial,sans-serif!important;color:#f6f4f1!important;-webkit-text-fill-color:#f6f4f1!important;margin:0 0 3px!important;white-space:normal!important;overflow-wrap:anywhere!important;}'+
 h+'::after{content:attr(data-mh-secondary)!important;content:attr(data-mh-secondary) / ""!important;display:block!important;font:600 12px/1.4 Sora,Arial,sans-serif!important;color:#bfb9c4!important;-webkit-text-fill-color:#bfb9c4!important;margin:0!important;white-space:normal!important;overflow-wrap:anywhere!important;}'+
 q+' .grid-product__subtitle['+dupAttr+']{display:none!important;margin:0!important;padding:0!important;min-height:0!important;}'+
 '@media(max-width:767px){'+h+'::before{font-size:13px!important;}'+h+'::after{font-size:12px!important;}}';
 const interactive='a,button,input,select,textarea,[role="button"],[role="link"]';
 const titles=new Set(),subtitles=new Set();let frame=0,observer=null,style=null,disposed=false;
 const put=(e,k,v)=>{if(e.getAttribute(k)!==v)e.setAttribute(k,v);};
 // Measure the card label at its normal size first. Only use a shorter
 // presentation on cards. The link and the catalog title stay intact.
 const shisha='data-mh-shisha-title';
 const names=new Map(), phone=matchMedia('(max-width:767px)');
 const pen=document.createElement('canvas').getContext('2d');
 const fitCSS=q+' .grid-product__title:has(> ['+shisha+']){overflow:visible!important;}'+
   h+'['+shisha+']::before{content:attr('+shisha+')!important;content:attr('+shisha+') / ""!important;'+
   'white-space:nowrap!important;overflow-wrap:normal!important;margin-inline:var(--mh-title-inset,0px)!important;'+
   'transform:var(--mh-title-transform,none)!important;letter-spacing:var(--mh-title-spacing,normal)!important;font-size:var(--mh-title-size,15px)!important;line-height:19.5px!important;}'+
   '@media(max-width:767px){'+h+'['+shisha+']::before{font-size:var(--mh-title-size,13px)!important;line-height:16.9px!important;}}';
 function fitLine(t,width){
   let name=names.get(t);
   if(!name||width<=0)return;
   const normal=phone.matches?13:15;
   const measure=px=>{
     pen.font='700 '+px+'px Sora,Arial,sans-serif';
     return pen.measureText(name).width;
   };
   let natural=measure(normal),room=0,size='',spacing='',transform='';
   if(natural>width){
     const wrap=t.closest('.grid-product__wrap-inner');
     if(wrap){
       const s=getComputedStyle(wrap);
       room=Math.max(0,Math.min(parseFloat(s.paddingLeft),parseFloat(s.paddingRight))-4);
     }
     const available=width+2*room;
     // Keep the weight when omitting trailing parenthetical notes.
     if(natural>available){
       const short=name.replace(/(?:\s+\([^()]+\))+(?=\s+\d+(?:[.,]\d+)?\s*(?:g|gr|grams)$)/i,'');
       if(short!==name){name=short;natural=measure(normal);}
     }
     if(natural>available){
       // Tighten small overruns before reducing type. Measure at each
       // candidate size because glyph widths round differently across devices.
       const count=Array.from(name).length;
       const tighten=Math.min(.025,(natural-available+.5)/(normal*count));
       spacing=-tighten+'em';
       if(natural-tighten*normal*count>available){
         let lo=85,hi=normal*10;
         while(hi-lo>1){
           const mid=(lo+hi)>>1,px=mid/10;
           if(measure(px)-px*tighten*count<=available-.5)lo=mid;
           else hi=mid;
         }
         size=lo/10+'px';
         // At the narrowest widths preserve letter height for long names.
         if(lo===85){
           const ink=measure(8.5)-8.5*tighten*count;
           if(ink>available-.5){
             room+=(ink-available)/2+1;
             transform='scaleX('+((available-.5)/ink)+')';
           }
         }
       }
     }
   }
   return ()=>{
     put(t,shisha,name);
     t.style.setProperty('--mh-title-inset',room?-room+'px':'');
     t.style.setProperty('--mh-title-spacing',spacing);
     t.style.setProperty('--mh-title-size',size);
     t.style.setProperty('--mh-title-transform',transform);
   };
 }
 function fitTitles(entries){
   if(disposed||!names.size)return;
   // Read all card widths before writing. Height-only viewport changes
   // do not require remeasuring every card in the store.
   const writes=[];
   for(const {target,contentRect} of entries){
     const write=fitLine(target,contentRect.width);
     if(write)writes.push(write);
   }
   for(const write of writes)write();
 }
 const sizes=typeof ResizeObserver==='function'&&pen?new ResizeObserver(fitTitles):null;
 function refreshSizes(){
   if(!sizes||disposed)return;
   for(const t of names.keys()){sizes.unobserve(t);sizes.observe(t);}
 }
 function track(t,name){
   if(!sizes||names.get(t)===name)return;
   if(names.has(t))sizes.unobserve(t);
   if(name){
     names.set(t,name);put(t,shisha,name);sizes.observe(t);
   }else{
     names.delete(t);t.removeAttribute(shisha);
     for(const k of ['inset','spacing','size','transform'])t.style.removeProperty('--mh-title-'+k);
   }
 }
 function stopSizes(){
   for(const t of names.keys())track(t,undefined);
   sizes?.disconnect();
   document.fonts?.removeEventListener('loadingdone',refreshSizes);
   phone.removeEventListener?.('change',refreshSizes);
 }
 function render(){
   frame=0;if(disposed)return;
   const nextTitles=new Set(),nextSubtitles=new Set();
   for(const card of document.querySelectorAll(selector)){
     const title=card.querySelector('.grid-product__title-inner');
     if(!title||title.querySelector?.('button,input,select,textarea,svg,img'))continue;
     const full=norm([...title.childNodes].filter(n=>n.nodeType===3||(n.nodeType===1&&!n.matches('.magma-stage21-display'))).map(n=>n.textContent??n.nodeValue).join(''));
     const subs=[...card.querySelectorAll('.grid-product__subtitle')].filter(e=>!e.querySelector(interactive)&&!e.closest(interactive));
     const labels=subs.map(e=>e.textContent);
     let parsed=parse(full,labels,card);
     const tobacco=!!parsed;
     if(!parsed){
       const pair=window.__magmaTitlePartsV3.parts(full,labels[0]);
       if(pair)parsed={brand:pair.brand,flavor:pair.model,redundant:labels.filter(x=>equal(x.replace(/^brand:\s*/i,''),pair.brand))};
     }
     if(!parsed)continue;
     nextTitles.add(title);put(title,brandAttr,parsed.brand);put(title,flavorAttr,parsed.flavor);
     put(title,'data-mh-primary',parsed.flavor);put(title,'data-mh-secondary',parsed.brand);
     track(title,tobacco?parsed.flavor:undefined);
     for(const sub of subs)if(parsed.redundant.some(s=>equal(s,sub.textContent))){nextSubtitles.add(sub);put(sub,dupAttr,'');}
   }
   for(const e of titles)if(!nextTitles.has(e)){track(e,undefined);e.removeAttribute(brandAttr);e.removeAttribute(flavorAttr);}
   for(const e of subtitles)if(!nextSubtitles.has(e))e.removeAttribute(dupAttr);
   titles.clear();subtitles.clear();for(const e of nextTitles)titles.add(e);for(const e of nextSubtitles)subtitles.add(e);
 }
 function schedule(){if(!disposed&&!frame)frame=requestAnimationFrame(render);}
 function start(){
   if(disposed)return;
   style=document.createElement('style');style.id='magma-card-names-v1';style.textContent=css+fitCSS+`\nhtml#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body .ec-store [data-magma-stage36-brand][data-magma-stage36-model]:not([data-mh-first])::before{content:attr(data-magma-stage36-brand)!important;content:attr(data-magma-stage36-brand) / ""!important;font:700 20px/1.25 Sora,Arial,sans-serif!important;color:#f6f4f1!important;}
html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body .ec-store [data-magma-stage36-brand][data-magma-stage36-model]:not([data-mh-first])::after{content:attr(data-magma-stage36-model)!important;content:attr(data-magma-stage36-model) / ""!important;font:600 13px/1.4 Sora,Arial,sans-serif!important;color:#bfb9c4!important;}
html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body .ec-store [data-magma-desktop-brand][data-magma-desktop-model][data-mh-first]:not([data-magma-card-flavor])::before{content:attr(data-magma-desktop-model)!important;content:attr(data-magma-desktop-model) / ""!important;}
html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body .ec-store [data-magma-desktop-brand][data-magma-desktop-model][data-mh-first]:not([data-magma-card-flavor])::after{content:attr(data-magma-desktop-brand)!important;content:attr(data-magma-desktop-brand) / ""!important;}
html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body .ec-store [data-magma-stage36-brand][data-magma-stage36-model][data-mh-first]::before{content:attr(data-magma-stage36-model)!important;content:attr(data-magma-stage36-model) / ""!important;font:700 20px/1.25 Sora,Arial,sans-serif!important;color:#f6f4f1!important;}
html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body .ec-store [data-magma-stage36-brand][data-magma-stage36-model][data-mh-first]::after{content:attr(data-magma-stage36-brand)!important;content:attr(data-magma-stage36-brand) / ""!important;font:600 13px/1.4 Sora,Arial,sans-serif!important;color:#bfb9c4!important;}
html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body .ec-store [data-magma-cart15-brand][data-magma-cart15-model][data-magma-cart15-first="yes"]::before{content:attr(data-magma-cart15-model)!important;content:attr(data-magma-cart15-model) / ""!important;}
html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body .ec-store [data-magma-cart15-brand][data-magma-cart15-model][data-magma-cart15-first="yes"]::after{content:attr(data-magma-cart15-brand)!important;content:attr(data-magma-cart15-brand) / ""!important;}
html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body .ec-store [data-magma-checkout-brand][data-magma-checkout-model][data-magma-checkout-first="yes"]::before{content:attr(data-magma-checkout-model)!important;content:attr(data-magma-checkout-model) / ""!important;}
html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body .ec-store [data-magma-checkout-brand][data-magma-checkout-model][data-magma-checkout-first="yes"]::after{content:attr(data-magma-checkout-brand)!important;content:attr(data-magma-checkout-brand) / ""!important;}
html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body .ec-store [data-magma-desktop-checkout-brand][data-magma-desktop-checkout-model][data-magma-desktop-checkout-first="yes"]::before{content:attr(data-magma-desktop-checkout-model)!important;content:attr(data-magma-desktop-checkout-model) / ""!important;}
html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body .ec-store [data-magma-desktop-checkout-brand][data-magma-desktop-checkout-model][data-magma-desktop-checkout-first="yes"]::after{content:attr(data-magma-desktop-checkout-brand)!important;content:attr(data-magma-desktop-checkout-brand) / ""!important;}
`;document.head.appendChild(style);
   observer=new MutationObserver(schedule);observer.observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['class']});
   document.fonts?.addEventListener('loadingdone',refreshSizes);
   phone.addEventListener?.('change',refreshSizes);
   window.addEventListener('pageshow',schedule);schedule();
 }
 window[key]={version:'card-names-v1.0',diagnostics:()=>({cards:titles.size,hiddenSubtitles:subtitles.size,samples:[...titles].slice(0,20).map(e=>({brand:e.getAttribute(brandAttr),flavor:e.getAttribute(flavorAttr)}))}),dispose(){disposed=true;stopSizes();observer?.disconnect();if(frame)cancelAnimationFrame(frame);window.removeEventListener('pageshow',schedule);for(const e of titles){e.removeAttribute(brandAttr);e.removeAttribute(flavorAttr);}for(const e of subtitles)e.removeAttribute(dupAttr);titles.clear();subtitles.clear();style?.remove();delete window[key];}};
 if(document.body&&document.head)start();else document.addEventListener('DOMContentLoaded',start,{once:true});
})();


/* MAGMA Stage 4 V1.3 — identify existing cart text and total row for visual repair only. */
(function magmaCartPresentation13(){
 'use strict';
 const key='__magmaCartPresentation13';if(window[key])return;
 const rootSelector='.ec-store.ec-store__cart-page:not(.ec-store__checkout-page)';
 const attrs=['data-magma-cart-total-row','data-magma-cart-total-label','data-magma-cart-total-value','data-magma-cart-step-heading','data-magma-cart-step-description','data-magma-cart-utility'];
 const norm=s=>String(s||'').replace(/\s+/g,' ').trim();
 const money=s=>/^(?:[A-Z]{3}\s*)?(?:[$€£]\s*)\d[\d,.]*(?:\s*[A-Z]{3})?$/.test(norm(s));
 const heading=/^(?:Shipping options|Delivery information|Payment information|Order confirmation)$/i;
 const description=/^(?:Select how the order will be shipped to you\.?|Specify your details to choose a shipping method\.?|Choose a payment method and enter your credentials\.?|Place your order and receive a confirmation email\.?|Choose your shipping method\.?|Enter your delivery details\.?|Select your payment method\.?|Place your order and receive confirmation\.?)$/i;
 const shortcut=/^(?:Search Products|My Account|Track Orders|(?:Favorites|Shopping Cart)(?:\s*\(\s*\d+\s*\))?)$/i;
 const interactive='input,select,button,textarea,[role="button"]';
 let previous=new Map(),frame=0,observer,disposed=false;
 function render(){
   frame=0;if(disposed)return;
   const wanted=new Map();
   function mark(e,a){if(!e)return;if(!wanted.has(e))wanted.set(e,new Set());wanted.get(e).add(a);if(!e.hasAttribute(a))e.setAttribute(a,'');}
   for(const root of document.querySelectorAll(rootSelector)){
     for(const cart of root.querySelectorAll('.ec-cart')){
       const walker=document.createTreeWalker(cart,NodeFilter.SHOW_TEXT);let n;
       while((n=walker.nextNode())){
         const text=norm(n.nodeValue),el=n.parentElement;if(!text||!el||el.closest('.ec-cart-item,script,style,svg,.ec-footer'))continue;
         if(/^total$/i.test(text)&&/^total$/i.test(norm(el.textContent))){
           for(let row=el.parentElement,depth=0;row&&row!==cart&&depth<5;row=row.parentElement,depth++){
             if(row.querySelector(interactive)||row.querySelector('.ec-cart-item')||row.children.length<2)continue;
             const all=norm(row.textContent);
             if(all.length>50||!/^total\s*/i.test(all)||!money(all.replace(/^total\s*/i,'')))continue;
             const candidates=[...row.children].filter(e=>!e.contains(el)&&money(e.textContent));
             if(candidates.length!==1)continue;
             const label=[...row.children].find(e=>e.contains(el)&&/^total$/i.test(norm(e.textContent)));
             if(!label)continue;
             mark(row,attrs[0]);mark(label,attrs[1]);mark(candidates[0],attrs[2]);break;
           }
         }
         if(heading.test(text)&&heading.test(norm(el.textContent)))mark(el,attrs[3]);
         if(description.test(text)&&description.test(norm(el.textContent)))mark(el,attrs[4]);
       }
     }
     for(const footer of root.querySelectorAll('.ec-footer'))for(const link of footer.querySelectorAll('a,.footer__link,.ec-footer__link,[role="link"]')){
       if(shortcut.test(norm(link.textContent)))mark(link,attrs[5]);
     }
   }
   for(const [e,as] of previous)for(const a of as)if(!wanted.get(e)?.has(a))e.removeAttribute(a);
   previous=wanted;
 }
 function schedule(){if(!disposed&&!frame)frame=requestAnimationFrame(render);}
 function start(){if(disposed)return;observer=new MutationObserver(schedule);observer.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class']});window.addEventListener('pageshow',schedule);schedule();}
 window[key]={version:'stage4-v1.3',diagnostics:()=>Object.fromEntries(attrs.map(a=>[a,[...previous.values()].filter(s=>s.has(a)).length])),dispose(){disposed=true;observer?.disconnect();if(frame)cancelAnimationFrame(frame);window.removeEventListener('pageshow',schedule);for(const [e,as] of previous)for(const a of as)e.removeAttribute(a);previous.clear();delete window[key];}};
 if(document.body)start();else document.addEventListener('DOMContentLoaded',start,{once:true});
})();


/* MAGMA Stage 4 V1.4 — mobile-only native cart presentation marks. */
(function magmaCartMobile14(){
 'use strict';
 const key='__magmaCartMobile14';if(window[key])return;
 const mobile=matchMedia('(max-width:767px)');
 const rootSelector='.ec-store.ec-store__cart-page:not(.ec-store__checkout-page) .ec-cart';
 const attrs=['data-magma-cart-mobile-total','data-magma-cart-mobile-total-label','data-magma-cart-mobile-total-value','data-magma-cart-mobile-step'];
 const norm=s=>String(s||'').replace(/\s+/g,' ').trim();
 const visible=e=>!!(e&&e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden'&&getComputedStyle(e).display!=='none');
 const clean=e=>norm(e?.innerText||e?.textContent||'');
 const currency=s=>/^(?:[A-Z]{3}\s*)?[$€£]\s*\d[\d,.]*(?:\s*[A-Z]{3})?$/.test(norm(s));
 const forbidden='.ec-cart-item,button,input,select,textarea,[role="button"],script,style,svg,.ec-footer';
 const headings=/^(Shipping options|Delivery information|Payment information|Order confirmation)$/i;
 const descriptions=/^(Select how the order will be shipped to you\.?|Specify your details to choose a shipping method\.?|Choose a payment method and enter your credentials\.?|Place your order and receive a confirmation email\.?|Choose your shipping method\.?|Enter your delivery details\.?|Select your payment method\.?|Place your order and receive confirmation\.?)$/i;
 let marks=new Map(),frame=0,observer,disposed=false;
 function render(){
   frame=0;if(disposed)return;
   const wanted=new Map();
   function mark(el,attr){if(!el)return;if(!wanted.has(el))wanted.set(el,new Set());wanted.get(el).add(attr);if(!el.hasAttribute(attr))el.setAttribute(attr,'');}
   if(mobile.matches)for(const cart of document.querySelectorAll(rootSelector)){
     const walker=document.createTreeWalker(cart,NodeFilter.SHOW_TEXT);let n;
     while((n=walker.nextNode())){
       const text=norm(n.nodeValue),el=n.parentElement;if(!text||!visible(el)||el.closest(forbidden))continue;
       if(/^total$/i.test(text)){
         for(let row=el,depth=0;row&&row!==cart&&depth<7;row=row.parentElement,depth++){
           if(row.querySelector(forbidden)||!visible(row))continue;
           const rowText=clean(row);
           if(!/^total\b/i.test(rowText)||!currency(rowText.replace(/^total\s*/i,'')))continue;
           const kids=[...row.children].filter(visible);
           const value=kids.find(e=>currency(clean(e)));
           const label=kids.find(e=>/^total$/i.test(clean(e)));
           // Keep native nodes in place; only mark a self-contained total row.
           if(!value||value===label||(!label&&el!==row))continue;
           if(kids.some(e=>e!==value&&e!==label&&clean(e)))continue;
           mark(row,attrs[0]);mark(label,attrs[1]);mark(value,attrs[2]);break;
         }
       }
       if(headings.test(text)){
         for(let row=el.parentElement,depth=0;row&&row!==cart&&depth<5;row=row.parentElement,depth++){
           if(row.querySelector(forbidden)||!visible(row))continue;
           const rowText=clean(row);
           if(!rowText.toLowerCase().startsWith(text.toLowerCase()))continue;
           const rest=norm(rowText.slice(text.length));
           if(descriptions.test(rest)){mark(row,attrs[3]);break;}
         }
       }
     }
   }
   for(const [e,as] of marks)for(const a of as)if(!wanted.get(e)?.has(a))e.removeAttribute(a);
   marks=wanted;
 }
 function schedule(){if(!disposed&&!frame)frame=requestAnimationFrame(render);}
 function start(){if(disposed)return;observer=new MutationObserver(schedule);observer.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class']});mobile.addEventListener?.('change',schedule);window.addEventListener('pageshow',schedule);schedule();}
 window[key]={version:'stage4-v1.4-mobile',diagnostics:()=>Object.fromEntries(attrs.map(a=>[a,[...marks.values()].filter(s=>s.has(a)).length])),dispose(){disposed=true;observer?.disconnect();if(frame)cancelAnimationFrame(frame);mobile.removeEventListener?.('change',schedule);window.removeEventListener('pageshow',schedule);for(const [e,as] of marks)for(const a of as)e.removeAttribute(a);marks.clear();delete window[key];}};
 if(document.body)start();else document.addEventListener('DOMContentLoaded',start,{once:true});
})();


/* MAGMA Stage 4 V1.5 — cart-scoped presentation marks, no native node replacement. */
(function magmaCartPresentation15(){
 'use strict';
 const key='__magmaCartPresentation15';if(window[key])return;
 const rootSelector='.ec-store.ec-store__cart-page:not(.ec-store__checkout-page)';
 const norm=s=>String(s||'').replace(/\s+/g,' ').trim();
 const brands=[
 ['AGNI Hookah',['AGNI Hookah','AGNI']],['Alpha Hookah',['Alpha Hookah','Alpha']],['AEON',['AEON Hookah','AEON']],['El Bomber',['El Bomber Hookah','El Bomber','ElBomber']],['Union',['Union Hookah','Union']],['MattPear',['MattPear Hookah','MattPear']],['Conceptic Design',['Conceptic Design Hookah','Conceptic Design']],['Misha',['Misha Hookah','Misha']],['Don',['Don Hookah','Don']],['Tangiers',['Tangiers Noir','Tangiers Burley','Tangiers F-Line','Tangiers']],['Element',['Element Air','Element Water','Element Earth','Element Fire','Element']],['SATYR',['SATYR Aroma Collection','SATYR Brilliant Collection','SATYR Old School Collection','SATYR Old School','SATYR']],['Al Fakher',['Al Fakher']],['Musthave',['Musthave','Must Have']],['Darkside Shake',['Darkside Shake']],['Darkside',['Darkside Hookah','Darkside']],['Adalya',['Adalya']],['Blackburn',['Blackburn']],['Bonche',['Bonche']],['Banger',['Banger']],['Deus',['Deus']],['Starway',['Starway']],['Starline',['Starline']],['Sarma',['Sarma Classic Line','Sarma Hard Line','Sarma 360° Soft Line','Sarma']],['Sebero',['Sebero Black Line','Sebero Classic Line','Sebero Arctic Mix','Sebero']],['Eternal Smoke',['Eternal Smoke']],['Sapphire Crown',['Sapphire Crown']],['Fumari',['Fumari']],['Nakhla',['Nakhla']],['Serbetli',['Serbetli']],['Vadra',['Vadra']],['Xperience',['Xperience']],['Severniy',['Severniy']]
 ];
 const prefixes=brands.flatMap(([brand,aliases])=>aliases.map(prefix=>({brand,prefix}))).sort((a,b)=>b.prefix.length-a.prefix.length);
 function splitTitle(value,item){
   const pair=window.__magmaTitlePartsV3.parts(value,null,item);if(pair)return pair;
   const full=norm(value);
   for(const {brand,prefix} of prefixes){
     if(full.slice(0,prefix.length).toLowerCase()!==prefix.toLowerCase()||!(/^[\s–—-]/.test(full.slice(prefix.length))))continue;
     const model=full.slice(prefix.length).replace(/^\s*(?:[-–—]\s*)?/,'').trim();
     if(model&&!/^\d+\s*(?:g|gr|grams)$/i.test(model))return {brand,model};
   }
   return null;
 }
 const visible=e=>!!(e&&e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden'&&getComputedStyle(e).display!=='none');
 const clean=e=>norm(e?.innerText||e?.textContent||'');
 const money=s=>/^(?:[A-Z]{3}\s*)?[$€£]\s*\d[\d,.]*(?:\s*[A-Z]{3})?$/.test(norm(s));
 const heading=/^(Shipping options|Delivery information|Payment information|Order confirmation)$/i;
 const desc=/^(Select how the order will be shipped to you\.?|Specify your details to choose a shipping method\.?|Choose a payment method and enter your credentials\.?|Place your order and receive a confirmation email\.?|Choose your shipping method\.?|Enter your delivery details\.?|Select your payment method\.?|Place your order and receive confirmation\.?)$/i;
 const shortcut=/^(Search Products|My Account|Track Orders|(?:Favorites|Shopping Cart)(?:\s*\(\s*\d+\s*\))?)$/i;
 const prefix='data-magma-cart15-';
 let marks=new Map(),frame=0,observer,disposed=false;
 function render(){
   frame=0;if(disposed)return;
   const wanted=new Map();
   function mark(e,k,v=''){if(!e)return;const a=prefix+k;if(!wanted.has(e))wanted.set(e,new Map());wanted.get(e).set(a,v);if(e.getAttribute(a)!==v)e.setAttribute(a,v);}
   for(const root of document.querySelectorAll(rootSelector)){
     if(!visible(root))continue;
     for(const h of root.querySelectorAll('h1,.ec-page-title,.ec-header-h1'))if(/^shopping cart$/i.test(clean(h)))mark(h,'heading');
     for(const cart of root.querySelectorAll('.ec-cart')){
       if(!visible(cart))continue;
       for(const item of cart.querySelectorAll('.ec-cart-item')){
         const candidates=[...item.querySelectorAll('.ec-cart-item__title,.ec-cart-item__name,.ec-cart-item__title a,.ec-cart-item__name a')].filter(visible);
         // Only render split names on text-only native elements; preserve product links and all child controls.
         const title=candidates.find(e=>!e.children.length&&splitTitle(e.textContent,item));
         if(title){const parsed=splitTitle(title.textContent,item);mark(title,'first',window.__mhOrderV4(parsed.brand,parsed.model,parsed.shisha)?'yes':'no');mark(title,'brand',parsed.brand);mark(title,'model',parsed.model);}
         for(const e of item.querySelectorAll('.ec-cart-item__options,.ec-cart-item__option,.ec-cart-item__attributes'))if(visible(e))mark(e,'option');
       }
       const walker=document.createTreeWalker(cart,NodeFilter.SHOW_TEXT);let node;
       const leaves=[];
       while((node=walker.nextNode())){
         const e=node.parentElement,s=norm(node.nodeValue);
         if(!s||!visible(e)||e.closest('script,style,svg,.ec-cart-item,.ec-footer'))continue;
         leaves.push({e,s});
       }
       for(const {e,s} of leaves){
         if(/^total$/i.test(s)&&!e.closest('button,input,select,textarea')){
           for(let row=e.parentElement,d=0;row&&row!==cart&&d<8;row=row.parentElement,d++){
             if(row.querySelector('.ec-cart-item,button,input,select,textarea')||!visible(row))continue;
             const kids=[...row.children].filter(visible);
             const label=kids.find(k=>k.contains(e)&&/^total$/i.test(clean(k)));
             const value=kids.find(k=>k!==label&&money(clean(k)));
             if(!label||!value||kids.some(k=>k!==label&&k!==value&&clean(k)))continue;
             // Never mark a broad summary that also contains discounts, shipping, or other amounts.
             if(!/^total\s*[$€£]/i.test(clean(row))&&!/^total\s*[A-Z]{3}\s*[$€£]/i.test(clean(row)))continue;
             mark(row,'total');mark(label,'total-label');mark(value,'total-value');break;
           }
         }
         if(/^next$/i.test(s)&&/^next$/i.test(clean(e)))mark(e,'next');
         if(heading.test(s)&&heading.test(clean(e))){
           mark(e,'step-heading');
           for(let row=e.parentElement,d=0;row&&row!==cart&&d<5;row=row.parentElement,d++){
             if(row.querySelector('button,input,select,textarea,.ec-cart-item'))continue;
             const all=clean(row);if(all.toLowerCase().startsWith(s.toLowerCase())&&desc.test(norm(all.slice(s.length)))){mark(row,'step');break;}
           }
         }
         if(desc.test(s)&&desc.test(clean(e)))mark(e,'step-description');
         if(/^(?:enter your email address\.\s*this address will be used to send you order status updates\.?|we[’']ll send order updates to this email\.?)$/i.test(s)&&clean(e)===s)mark(e,'email');
         if(/^sign up for our loyalty program\s*&\s*receive promotions$/i.test(s)){
           const label=e.closest('label')||e;
           mark(label,'consent');
         }
         if(/^(?:your shopping cart is empty|your cart is empty|shopping cart is empty|your shopping bag is empty|your bag is empty)[.!]?$/i.test(s)&&clean(e)===s)mark(e,'empty');
       }
       for(const button of cart.querySelectorAll('button,[role="button"]'))if(visible(button)&&/^checkout$/i.test(clean(button)))mark(button,'button');
     }
     for(const footer of root.querySelectorAll('.ec-footer')){
       const links=[...footer.querySelectorAll('[data-magma-cart-utility],a,.footer__link,.ec-footer__link,[role="link"]')].filter(e=>visible(e)&&shortcut.test(clean(e)));
       // Select a single wrapper only when all immediate branches are exactly the existing shortcut links.
       const unique=links.filter(e=>!links.some(other=>other!==e&&other.contains(e)));
       if(unique.length===5){
         for(let parent=unique[0].parentElement;parent&&footer.contains(parent);parent=parent.parentElement){
           if(!unique.every(e=>parent.contains(e)))continue;
           const children=[...parent.children].filter(visible);
           if(children.length===5&&children.every(c=>unique.filter(e=>c===e||c.contains(e)).length===1))mark(parent,'shortcut-group');
           break;
         }
       }
     }
   }
   for(const [e,as] of marks)for(const a of as.keys())if(!wanted.get(e)?.has(a))e.removeAttribute(a);
   marks=wanted;
 }
 function schedule(){if(!disposed&&!frame)frame=requestAnimationFrame(render);}
 function start(){if(disposed)return;observer=new MutationObserver(schedule);observer.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class']});window.addEventListener('pageshow',schedule);window.addEventListener('resize',schedule,{passive:true});schedule();}
 window[key]={version:'stage4-v1.5',diagnostics:()=>({marks:[...marks.values()].reduce((out,m)=>{for(const k of m.keys())out[k]=(out[k]||0)+1;return out;},{}),cartItems:document.querySelectorAll(rootSelector+' .ec-cart-item').length}),dispose(){disposed=true;observer?.disconnect();if(frame)cancelAnimationFrame(frame);window.removeEventListener('pageshow',schedule);window.removeEventListener('resize',schedule);for(const [e,as] of marks)for(const a of as.keys())e.removeAttribute(a);marks.clear();delete window[key];}};
 if(document.body)start();else document.addEventListener('DOMContentLoaded',start,{once:true});
})();


/* MAGMA Stage 4 V1.6 — reversible mobile-only presentation labels.
 * Preserve native input values, events, cart state, links, and consent.
 */
(function magmaCartMobile16(){
 'use strict';
 const key='__magmaCartMobile16';if(window[key])return;
 const mobile=matchMedia('(max-width:767px)');
 const selector='.ec-store.ec-store__cart-page:not(.ec-store__checkout-page)';
 const prefix='data-magma-cart16-';
 const norm=s=>String(s||'').replace(/\s+/g,' ').trim();
 const visible=e=>!!(e&&e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden'&&getComputedStyle(e).display!=='none');
 const clean=e=>norm(e?.innerText||e?.textContent||'');
 const stepNumbers={'shipping options':'1','delivery information':'2','payment information':'3','order confirmation':'4'};
 const shorten=s=>{
   const t=norm(s).toLowerCase();
   if(t==='search products')return 'Search';
   if(t==='my account')return 'Account';
   if(t==='track orders')return 'Orders';
   if(t==='favorites')return 'Favorites';
   const m=/^shopping cart(?:\s*(\(\d+\)))?$/i.exec(norm(s));return m?'Cart'+(m[1]?' '+m[1]:''):null;
 };
 let marks=new Map(),texts=new Map(),placeholders=new Map(),frame=0,observer,disposed=false;
 function render(){
   frame=0;if(disposed)return;
   const wanted=new Map(),wantedTexts=new Set(),wantedInputs=new Set();
   function mark(e,k,v=''){if(!e)return;const a=prefix+k;if(!wanted.has(e))wanted.set(e,new Map());wanted.get(e).set(a,v);if(e.getAttribute(a)!==v)e.setAttribute(a,v);}
   function replace(node,value){
     wantedTexts.add(node);
     const previous=texts.get(node);
     if(node.nodeValue===value)return;
     texts.set(node,{old:previous&&node.nodeValue===previous.value?previous.old:node.nodeValue,value});
     node.nodeValue=value;
   }
   function field(el,kind,hint){
     mark(el,kind);wantedInputs.add(el);
     if(!norm(el.getAttribute('placeholder'))){
       if(!placeholders.has(el))placeholders.set(el,{old:el.getAttribute('placeholder'),value:hint});
       el.setAttribute('placeholder',hint);
     }
   }
   if(mobile.matches)for(const root of document.querySelectorAll(selector)){
     if(!visible(root))continue;
     for(const bc of root.querySelectorAll('.breadcrumbs,.ec-breadcrumbs,.ec-breadcrumbs__link,[class*="breadcrumbs__"]')){
       if(!bc.children.length&&/^shopping cart$/i.test(clean(bc)))mark(bc,'breadcrumb');
     }
     for(const cart of root.querySelectorAll('.ec-cart')){
       if(!visible(cart))continue;
       for(const input of cart.querySelectorAll('input[type="email"],input[autocomplete="email"]'))if(visible(input))field(input,'email','Your email address');
       for(const coupon of cart.querySelectorAll('.ec-cart-coupon')){
         const fields=[...coupon.querySelectorAll('input:not([type]),input[type="text"]')].filter(visible);
         if(fields.length===1){
           const input=fields[0];
           const nativeHint=input.closest('.form-control')?.querySelector('.form-control__placeholder-inner');
           if(nativeHint&&norm(nativeHint.textContent)){
             // Keep the real input hint readable above the mobile field surface.
             // The mobile stylesheet hides the redundant native visual hint.
             field(input,'coupon','Enter promo code');
             if(nativeHint.childNodes.length===1&&nativeHint.firstChild.nodeType===3&&/^(?:enter (?:your )?(?:coupon|promo) code)$/i.test(norm(nativeHint.textContent)))replace(nativeHint.firstChild,'Enter promo code');
           }else field(input,'coupon','Enter promo code');
         }
       }
       for(const count of cart.querySelectorAll('.ec-cart-item .ec-cart-item__count')){
         if(visible(count)&&!count.querySelector('.form-control__select,.form-control__text')&&count.querySelector('select,input,[role="combobox"],button,[role="button"]'))mark(count,'quantity');
       }
       // Stage 4 V3.0: shorten verified native text with reversible text map.
       const copyMap=new Map([
         ['apply a promo coupon','Promo Code'],
         ['enter your email address. this address will be used to send you order status updates.','We’ll send order updates to this email.'],
         ['select how the order will be shipped to you.','Choose your shipping method.'],
         ['specify your details to choose a shipping method.','Enter your delivery details.'],
         ['choose a payment method and enter your credentials.','Select your payment method.'],
         ['place your order and receive a confirmation email.','Place your order and receive confirmation.']
       ]);
       const copyWalker=document.createTreeWalker(cart,NodeFilter.SHOW_TEXT);let copyNode;
       while((copyNode=copyWalker.nextNode())){
         const e=copyNode.parentElement;if(!e||!visible(e)||e.closest('script,style,svg,.ec-cart-item,.ec-footer,button,a,input,textarea,label'))continue;
         const prior=texts.get(copyNode);
         const raw=norm(prior&&copyNode.nodeValue===prior.value?prior.old:copyNode.nodeValue).toLowerCase();
         const value=copyMap.get(raw);if(!value)continue;
         if(raw==='apply a promo coupon'||e.closest('[data-magma-cart15-email],[data-magma-cart15-step-description],[data-magma-cart-step-description]'))replace(copyNode,value);
       }
       const walker=document.createTreeWalker(cart,NodeFilter.SHOW_TEXT);let node;
       while((node=walker.nextNode())){
         const e=node.parentElement,s=norm(node.nodeValue);
         if(!s||!visible(e)||e.closest('script,style,svg,.ec-cart-item,.ec-footer,button,a,label'))continue;
         if(/^(?:next|what happens next\?)$/i.test(s)&&/^(?:next|what happens next\?)$/i.test(clean(e))){
           mark(e,'next');
           if(/^next$/i.test(s)||texts.has(node))replace(node,'What Happens Next?');
         }
       }
       const candidates=[...cart.querySelectorAll('[data-magma-cart15-step],[data-magma-cart-mobile-step]')].filter(visible);
       const steps=[];
       for(const row of candidates){
         if(candidates.some(other=>other!==row&&row.contains(other)))continue;
         const h=row.querySelector('[data-magma-cart15-step-heading],[data-magma-cart-step-heading]');
         const num=stepNumbers[clean(h).toLowerCase()];
         if(num){mark(row,'step',num);steps.push(row);}
       }
       if(steps.length===4&&new Set(steps.map(e=>wanted.get(e)?.get(prefix+'step'))).size===4){
         for(let group=steps[0].parentElement;group&&group!==cart;group=group.parentElement){
           if(!steps.every(e=>group.contains(e)))continue;
           const branches=[...group.children].filter(visible);
           if(branches.length===4&&branches.every(b=>steps.filter(s=>b===s||b.contains(s)).length===1)){
             mark(group,'step-group');
             for(const b of branches)if(!steps.includes(b))mark(b,'step-branch');
           }
           break;
         }
       }
     }
     for(const footer of root.querySelectorAll('.ec-footer')){
       for(const link of footer.querySelectorAll('[data-magma-cart-utility]')){
         if(!visible(link))continue;
         const label=shorten(norm(link.textContent));if(!label)continue;
         // Change only visual presentation of a text-only label, not the native accessible link name.
         const leaves=[...link.querySelectorAll('span,div,p')].filter(e=>!e.children.length&&shorten(norm(e.textContent))===label);
         if(leaves.length===1)mark(leaves[0],'label',label);
       }
     }
   }
   for(const [e,as] of marks)for(const a of as.keys())if(!wanted.get(e)?.has(a))e.removeAttribute(a);
   marks=wanted;
   for(const [node,rec] of texts)if(!wantedTexts.has(node)){if(node.isConnected&&node.nodeValue===rec.value)node.nodeValue=rec.old;texts.delete(node);}
   for(const [e,rec] of placeholders)if(!wantedInputs.has(e)){
     if(e.isConnected&&e.getAttribute('placeholder')===rec.value){if(rec.old===null)e.removeAttribute('placeholder');else e.setAttribute('placeholder',rec.old);}
     placeholders.delete(e);
   }
 }
 function schedule(){if(!disposed&&!frame)frame=requestAnimationFrame(render);}
 function start(){
   if(disposed)return;
   observer=new MutationObserver(schedule);observer.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class','data-magma-cart15-step','data-magma-cart-mobile-step','data-magma-cart-utility','data-magma-cart15-step-heading']});
   mobile.addEventListener?.('change',schedule);window.addEventListener('pageshow',schedule);schedule();
 }
 window[key]={version:'stage4-v3.2-mobile',diagnostics:()=>({mobile:mobile.matches,marks:[...marks.values()].reduce((out,m)=>{for(const k of m.keys())out[k]=(out[k]||0)+1;return out;},{})}),dispose(){
   disposed=true;observer?.disconnect();if(frame)cancelAnimationFrame(frame);mobile.removeEventListener?.('change',schedule);window.removeEventListener('pageshow',schedule);
   for(const [e,as] of marks)for(const a of as.keys())e.removeAttribute(a);marks.clear();
   for(const [node,rec] of texts)if(node.isConnected&&node.nodeValue===rec.value)node.nodeValue=rec.old;texts.clear();
   for(const [e,rec] of placeholders)if(e.isConnected&&e.getAttribute('placeholder')===rec.value){if(rec.old===null)e.removeAttribute('placeholder');else e.setAttribute('placeholder',rec.old);}placeholders.clear();delete window[key];
 }};
 if(document.body)start();else document.addEventListener('DOMContentLoaded',start,{once:true});
})();


/* MAGMA Stage 4 V1.7 — mobile-only marks for native cart visual wrappers. */
(function magmaCartMobile17(){
 'use strict';
 const key='__magmaCartMobile17';if(window[key])return;
 const mobile=matchMedia('(max-width:767px)');
 const rootSelector='.ec-store.ec-store__cart-page:not(.ec-store__checkout-page)';
 const prefix='data-magma-cart17-';
 const norm=s=>String(s||'').replace(/\s+/g,' ').trim();
 const visible=e=>!!(e&&e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden'&&getComputedStyle(e).display!=='none');
 const text=e=>norm(e?.textContent);
 const interactive='input,select,button,textarea,a,[role="button"],[role="link"]';
 function short(s){
   const t=norm(s).toLowerCase().replace(/\s+/g,'');
   const labels={searchproducts:'Search',myaccount:'Account',trackorders:'Orders',favorites:'Favorites'};
   if(labels[t])return labels[t];
   const m=/^shoppingcart(?:\((\d+)\))?$/.exec(t);
   return m?'Cart'+(m[1]?' ('+m[1]+')':''):null;
 }
 function emptyDecoration(e){return !text(e)&&!e.matches(interactive)&&!e.querySelector(interactive+',img,svg,[role="img"]')&&(!e.children.length||e.matches('hr,[class*="divider"],[class*="separator"],[class*="spacer"]'));}
 let marks=new Map(),frame=0,observer,disposed=false;
 function render(){
   frame=0;if(disposed)return;
   const wanted=new Map();
   function mark(e,k,v=''){if(!e)return;const a=prefix+k;if(!wanted.has(e))wanted.set(e,new Map());wanted.get(e).set(a,v);if(e.getAttribute(a)!==v)e.setAttribute(a,v);}
   if(mobile.matches)for(const root of document.querySelectorAll(rootSelector)){
     if(!visible(root))continue;
     for(const cart of root.querySelectorAll('.ec-cart')){
       if(!visible(cart))continue;
       for(const item of cart.querySelectorAll('.ec-cart-item')){
         const counts=[...item.querySelectorAll('.ec-cart-item__count,[class*="ec-cart-item__qty"],[class*="ec-cart-item__quantity"]')].filter(visible);
         const count=counts.find(e=>!counts.some(other=>other!==e&&e.contains(other)));
         if(count)mark(count,'quantity');
       }
       for(const total of cart.querySelectorAll('[data-magma-cart15-total]')){
         if(!visible(total))continue;
         for(let parent=total.parentElement,d=0;parent&&parent!==cart&&d<4;parent=parent.parentElement,d++){
           if(!text(parent)||text(parent)!==text(total)||parent.querySelector(interactive)||parent.matches('table,tbody,thead,tr'))break;
           mark(parent,'total-wrap');
           for(const child of parent.children)if(!child.contains(total)&&emptyDecoration(child))mark(child,'divider');
         }
         for(const sibling of [total.previousElementSibling,total.nextElementSibling])if(sibling&&emptyDecoration(sibling))mark(sibling,'divider');
       }
       for(const input of cart.querySelectorAll('input[type="checkbox"]')){
         const label=input.labels?.[0]||input.closest('label')||input.parentElement;
         if(/loyalty program|receive promotions/i.test(text(label))){mark(input,'consent');mark(label,'consent-label');}
       }
       const rows=[...cart.querySelectorAll('[data-magma-cart16-step]')].filter(visible);
       if(rows.length===4&&new Set(rows.map(e=>e.getAttribute('data-magma-cart16-step'))).size===4){
         for(let common=rows[0].parentElement;common&&common!==cart;common=common.parentElement){
           if(!rows.every(e=>common.contains(e)))continue;
           const branches=[...common.children].filter(e=>rows.some(row=>e===row||e.contains(row)));
           const others=[...common.children].filter(e=>!branches.includes(e)&&visible(e));
           if(branches.length===4&&others.every(emptyDecoration)){
             mark(common,'step-group');
             for(const e of others)mark(e,'step-divider');
             for(const row of rows)for(let wrapper=row.parentElement;wrapper&&wrapper!==common;wrapper=wrapper.parentElement){
               if(text(wrapper)!==text(row)||wrapper.querySelector(interactive))break;
               mark(wrapper,'step-wrapper');
             }
           }
           break;
         }
       }
     }
     for(const footer of root.querySelectorAll('.ec-footer'))for(const link of footer.querySelectorAll('[data-magma-cart-utility]')){
       if(!visible(link))continue;
       const label=short(text(link));if(!label)continue;
       // Retain original accessible text. Select the smallest label-only wrapper, including multiline labels.
       const candidates=[...link.querySelectorAll('span,div,p,b,strong')].filter(e=>short(text(e))===label&&!e.querySelector('svg,img,button,input,select,[class*="__icon"]'));
       const target=candidates.find(e=>!candidates.some(other=>other!==e&&e.contains(other)));
       if(target)mark(target,'short-label',label);
     }
   }
   for(const [e,as] of marks)for(const a of as.keys())if(!wanted.get(e)?.has(a))e.removeAttribute(a);
   marks=wanted;
 }
 function schedule(){if(!disposed&&!frame)frame=requestAnimationFrame(render);}
 function start(){if(disposed)return;observer=new MutationObserver(schedule);observer.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class','data-magma-cart16-step','data-magma-cart15-total','data-magma-cart-utility']});mobile.addEventListener?.('change',schedule);window.addEventListener('pageshow',schedule);schedule();}
 window[key]={version:'stage4-v1.7-mobile',diagnostics:()=>({mobile:mobile.matches,marks:[...marks.values()].reduce((o,m)=>{for(const k of m.keys())o[k]=(o[k]||0)+1;return o;},{})}),dispose(){disposed=true;observer?.disconnect();if(frame)cancelAnimationFrame(frame);mobile.removeEventListener?.('change',schedule);window.removeEventListener('pageshow',schedule);for(const [e,as] of marks)for(const a of as.keys())e.removeAttribute(a);marks.clear();delete window[key];}};
 if(document.body)start();else document.addEventListener('DOMContentLoaded',start,{once:true});
})();


/* MAGMA Stage 4 V1.8 — native mobile cart selectors confirmed by DOM report.
 * Only apply presentation attributes; no input state or link modifications.
 */
(function magmaCartMobile18(){
 'use strict';
 const key='__magmaCartMobile18';if(window[key])return;
 const mobile=matchMedia('(max-width:767px)');
 const selector='.ec-store.ec-store__cart-page:not(.ec-store__checkout-page)';
 const norm=s=>String(s||'').replace(/\s+/g,' ').trim();
 const labelAttr='data-magma-cart18-label',consentAttr='data-magma-cart18-consent';
 const labels={'footer__link--all-products':'Search','footer__link--my-account':'Account','footer__link--track-order':'Orders','footer__link--favorites':'Favorites'};
 let marks=new Map(),frame=0,observer,disposed=false;
 function render(){
   frame=0;if(disposed)return;
   const wanted=new Map();
   function mark(el,attr,value=''){
     if(!el)return;
     if(!wanted.has(el))wanted.set(el,new Map());
     wanted.get(el).set(attr,value);
     if(el.getAttribute(attr)!==value)el.setAttribute(attr,value);
   }
   if(mobile.matches)for(const root of document.querySelectorAll(selector)){
     for(const row of root.querySelectorAll('.ec-cart .form-control--checkbox')){
       if(row.querySelector('input.form-control__checkbox[type="checkbox"]')&&
          /loyalty program|receive promotions/i.test(norm(row.querySelector('.form-control__inline-label')?.textContent)))mark(row,consentAttr);
     }
     for(const link of root.querySelectorAll('.ec-footer a.ec-footer__link')){
       // Native direct text remains unchanged for accessible naming and Ecwid updates.
       // Only apply replacement display to the verified icon-plus-text structure.
       if(link.children.length!==1||!link.firstElementChild.matches('.svg-icon'))continue;
       const raw=norm([...link.childNodes].filter(n=>n.nodeType===3).map(n=>n.nodeValue).join(' '));
       if(!raw)continue;
       const found=Object.keys(labels).find(c=>link.classList.contains(c));
       if(found){
         const count=found==='footer__link--favorites'&&/\(\s*(\d+)\s*\)/.exec(raw);
         mark(link,labelAttr,labels[found]+(count?' ('+count[1]+')':''));
       }
       else if(link.classList.contains('footer__link--shopping-cart')){
         const m=/\(\s*(\d+)\s*\)/.exec(raw);
         mark(link,labelAttr,'Cart'+(m?' ('+m[1]+')':''));
       }
     }
   }
   for(const [el,as] of marks)for(const a of as.keys())if(!wanted.get(el)?.has(a))el.removeAttribute(a);
   marks=wanted;
 }
 function schedule(){if(!disposed&&!frame)frame=requestAnimationFrame(render);}
 function start(){if(disposed)return;observer=new MutationObserver(schedule);observer.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class']});mobile.addEventListener?.('change',schedule);window.addEventListener('pageshow',schedule);schedule();}
 window[key]={version:'stage4-v1.8-mobile',diagnostics:()=>({mobile:mobile.matches,quantity:document.querySelectorAll(selector+' .ec-cart-item__count--select').length,steps:document.querySelectorAll(selector+' .ec-cart-step--empty > .ec-cart-step__wrap:has([data-magma-cart16-step])').length,labels:document.querySelectorAll(selector+' ['+labelAttr+']').length,consent:document.querySelectorAll(selector+' ['+consentAttr+']').length}),dispose(){disposed=true;observer?.disconnect();if(frame)cancelAnimationFrame(frame);mobile.removeEventListener?.('change',schedule);window.removeEventListener('pageshow',schedule);for(const [el,as] of marks)for(const a of as.keys())el.removeAttribute(a);marks.clear();delete window[key];}};
 if(document.body)start();else document.addEventListener('DOMContentLoaded',start,{once:true});
})();


/* MAGMA Stage 4 V2.4 — mark native mobile coupon controls without moving any node. */
(function magmaCartMobile24(){
 'use strict';
 const key='__magmaCartMobile24';if(window[key])return;
 const mobile=matchMedia('(max-width:767px)');
 const root='.ec-store.ec-store__cart-page:not(.ec-store__checkout-page) .ec-cart';
 const prefix='data-magma-cart24-';
 const norm=s=>String(s||'').replace(/\s+/g,' ').trim();
 const visible=e=>!!(e&&e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden'&&getComputedStyle(e).display!=='none');
 const branch=(parent,node)=>{let e=node;while(e&&e.parentElement!==parent)e=e.parentElement;return e;};
 let marks=new Map(),frame=0,observer,disposed=false;
 function render(){
   frame=0;if(disposed)return;
   const wanted=new Map();
   function mark(e,k){if(!e)return;const a=prefix+k;if(!wanted.has(e))wanted.set(e,new Set());wanted.get(e).add(a);if(!e.hasAttribute(a))e.setAttribute(a,'');}
   if(mobile.matches)for(const group of document.querySelectorAll(root+' .ec-cart-coupon__wrap')){
     const a=group.querySelector(':scope > form.ec-cart-coupon__input');
     const b=group.querySelector(':scope > .ec-cart-coupon__buttons');
     const input=a?.querySelector('input.form-control__text[type="text"]');
     const button=b?.querySelector('.ec-cart-coupon__button--apply button');
     if(!visible(input)||!visible(button)||!visible(a)||!visible(b))continue;
     // Allow Ecwid's native placeholder and hidden Cancel wrapper; preserve visible extra actions.
     if([...b.querySelectorAll('button,input,a,[role="button"]')].some(e=>e!==button&&visible(e)))continue;
     if([...a.querySelectorAll('input,select,textarea,button,a,[role="button"]')].some(e=>e!==input&&visible(e)))continue;
     if([...a.querySelectorAll('[role="alert"],.form-control__error,.form-control__message')].some(visible))continue;
     const children=[...group.children].filter(visible);
     if(children.indexOf(b)!==children.indexOf(a)+1)continue;
     mark(group,'group');if(children.length===2)mark(group,'simple');
     mark(a,'field-branch');mark(b,'button-branch');mark(input,'input');mark(button,'apply');
   }
   for(const [e,as] of marks)for(const a of as)if(!wanted.get(e)?.has(a))e.removeAttribute(a);
   marks=wanted;
 }
 function schedule(){if(!disposed&&!frame)frame=requestAnimationFrame(render);}
 function start(){if(disposed)return;observer=new MutationObserver(schedule);observer.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class','hidden','style','data-magma-cart16-coupon']});mobile.addEventListener?.('change',schedule);window.addEventListener('pageshow',schedule);window.addEventListener('resize',schedule,{passive:true});schedule();}
 window[key]={version:'stage4-v2.7-mobile',diagnostics:()=>({mobile:mobile.matches,groups:document.querySelectorAll(root+' ['+prefix+'group]').length,markedElements:marks.size}),dispose(){disposed=true;observer?.disconnect();if(frame)cancelAnimationFrame(frame);mobile.removeEventListener?.('change',schedule);window.removeEventListener('pageshow',schedule);window.removeEventListener('resize',schedule);for(const [e,as] of marks)for(const a of as)e.removeAttribute(a);marks.clear();delete window[key];}};
 if(document.body)start();else document.addEventListener('DOMContentLoaded',start,{once:true});
})();

/* MAGMA Stage 5 V1.0 — attribute-only mobile checkout presentation markers.
 * Never rewrite text, move controls, handle input, or change native checkout state.
 * Own marker attributes are intentionally excluded from mutation observation.
 */
(function magmaCheckoutMobile10(){
 'use strict';
 const key='__magmaCheckoutMobile10';if(window[key])return;
 const scope='.ec-store.ec-store__checkout-page';
 const mobile=matchMedia('(max-width:767px)');
 const prefix='data-magma-checkout-';
 const norm=s=>String(s||'').replace(/\s+/g,' ').trim();
 const clean=e=>norm(e?.textContent);
 const interactive='input,select,textarea,button,a,[role="button"],[role="link"]';
 const brands=[
 ['Cocoloco',['Cocoloco','Coco Loco']],['Le Orange',['Le Orange']],
 ['AGNI Hookah',['AGNI Hookah','AGNI']],['Alpha Hookah',['Alpha Hookah','Alpha']],['AEON',['AEON Hookah','AEON']],['El Bomber',['El Bomber Hookah','El Bomber','ElBomber']],['Union',['Union Hookah','Union']],['MattPear',['MattPear Hookah','MattPear']],['Conceptic Design',['Conceptic Design Hookah','Conceptic Design']],['Misha',['Misha Hookah','Misha']],['Don',['Don Hookah','Don']],['Tangiers',['Tangiers Noir','Tangiers Burley','Tangiers F-Line','Tangiers']],['Element',['Element Air','Element Water','Element Earth','Element Fire','Element']],['SATYR',['SATYR Aroma Collection','SATYR Brilliant Collection','SATYR Old School Collection','SATYR Old School','SATYR']],['Al Fakher',['Al Fakher']],['Musthave',['Musthave','Must Have']],['Darkside Shake',['Darkside Shake']],['Darkside',['Darkside Hookah','Darkside']],['Adalya',['Adalya']],['Blackburn',['Blackburn']],['Bonche',['Bonche']],['Banger',['Banger']],['Deus',['Deus']],['Starway',['Starway']],['Starline',['Starline']],['Sarma',['Sarma Classic Line','Sarma Hard Line','Sarma 360° Soft Line','Sarma']],['Sebero',['Sebero Black Line','Sebero Classic Line','Sebero Arctic Mix','Sebero']],['Eternal Smoke',['Eternal Smoke']],['Sapphire Crown',['Sapphire Crown']],['Fumari',['Fumari']],['Nakhla',['Nakhla']],['Serbetli',['Serbetli']],['Vadra',['Vadra']],['Xperience',['Xperience']],['Severniy',['Severniy']]
 ];
 const prefixes=brands.flatMap(([brand,aliases])=>aliases.map(prefix=>({brand,prefix}))).sort((a,b)=>b.prefix.length-a.prefix.length);
 function splitTitle(value,item){
   const pair=window.__magmaTitlePartsV3.parts(value,null,item);if(pair)return pair;
   const full=norm(value);
   for(const {brand,prefix} of prefixes){
     if(full.slice(0,prefix.length).toLowerCase()!==prefix.toLowerCase()||!(/^[\s–—-]/.test(full.slice(prefix.length))))continue;
     const model=full.slice(prefix.length).replace(/^\s*(?:[-–—]\s*)?/,'').trim();
     if(model&&!/^\d+\s*(?:g|gr|grams)$/i.test(model))return {brand,model};
   }
   return null;
 }
 const stepCopy={
   'shipping options':{key:'shipping',description:/^select how the order will be shipped to you\.?$/i},
   'delivery information':{key:'delivery',description:/^specify your details to choose a shipping method\.?$/i},
   'payment information':{key:'payment',description:/^choose a payment method and enter your credentials\.?$/i},
   'order confirmation':{key:'confirmation',description:/^place your order and receive a confirmation email\.?$/i}
 };
 let marks=new Map(),hints=new Map(),frame=0,observer,disposed=false;
 function leaves(root){
   const out=[],walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;
   while((n=walker.nextNode())){
     const e=n.parentElement,t=norm(n.nodeValue);
     if(!e||!t||e.children.length||clean(e)!==t||e.closest('script,style,svg,iframe,input,textarea,select,option,[contenteditable="true"]'))continue;
     out.push({e,t});
   }
   return out;
 }
 function render(){
   frame=0;if(disposed)return;
   const wanted=new Map(),wantedHints=new Set();
   function mark(e,k,v=''){
     if(!e)return;
     const a=prefix+k;if(!wanted.has(e))wanted.set(e,new Map());wanted.get(e).set(a,v);
     if(e.getAttribute(a)!==v)e.setAttribute(a,v);
   }
   if(mobile.matches)for(const root of document.querySelectorAll(scope)){
     for(const link of root.querySelectorAll('a,[role="link"]'))if(/^back to store$/i.test(clean(link)))mark(link,'back');
     for(const cart of root.querySelectorAll('.ec-cart')){
       for(const field of cart.querySelectorAll('input.form-control__text')){
         if(field.disabled||field.type==='hidden'||!field.getClientRects().length)continue;
         const cell=field.closest('.ec-form__cell');
         const label=cell&&[...cell.querySelectorAll('label,.ec-form__label,.form-control__label,.ec-header-h6')].find(e=>/^(?:first and last name|phone(?: number)?)\s*\*?$/i.test(clean(e)));
         const name=field.autocomplete==='name'||field.closest('.form-control--type-name')||label&&/^first and last name/i.test(clean(label));
         const phone=field.type==='tel'||field.autocomplete==='tel'||field.closest('.form-control--type-phone')||label&&/^phone/i.test(clean(label));
         const hint=phone?'Phone Number':name?'Full Name':null;
         if(!hint||(!hints.has(field)&&norm(field.getAttribute('placeholder'))))continue;
         wantedHints.add(field);
         if(!hints.has(field))hints.set(field,{old:field.getAttribute('placeholder'),hint});
         if(field.getAttribute('placeholder')!==hint)field.setAttribute('placeholder',hint);
         field.setAttribute('data-magma-mobile-checkout-hint','');
       }
       for(const item of cart.querySelectorAll('.ec-cart-item')){
         const candidates=[...item.querySelectorAll('.ec-cart-item__title,.ec-cart-item__name,.ec-cart-item__title a,.ec-cart-item__name a')];
         const title=candidates.find(e=>!e.children.length&&splitTitle(e.textContent,item));
         if(title){const parsed=splitTitle(title.textContent,item);mark(title,'first',window.__mhOrderV4(parsed.brand,parsed.model,parsed.shisha)?'yes':'no');mark(title,'brand',parsed.brand);mark(title,'model',parsed.model);}
       }
       for(const label of cart.querySelectorAll('label,.form-control__label,.ec-form__label')){
         if(!label.children.length&&/^first and last name$/i.test(clean(label)))mark(label,'name-label');
       }
       for(const {e,t} of leaves(cart)){
         if(/^first and last name$/i.test(t)&&!e.closest('.ec-cart-item,button,a,[role="button"]'))mark(e,'name-label');
         if(e.closest('.ec-cart-item,button,a,[role="button"],label'))continue;
         if(/^shipping\s*&\s*delivery$/i.test(t))mark(e,'shipping');
         if(/^all fields are required unless they(?:['’]re| are) explicitly marked as optional\.?$/i.test(t))mark(e,'help');
         if(/^next$/i.test(t))mark(e,'next');
       }
       for(const control of cart.querySelectorAll('a,button,[role="button"],[role="link"]')){
         const text=clean(control);
         if(/^continue$/i.test(text)&&control.matches('button,[role="button"]'))mark(control,'continue');
         if(!/^change email$/i.test(text))continue;
         mark(control,'change-email');
         // Mark the smallest self-contained email/contact block; never store the actual address.
         for(let e=control.parentElement,d=0;e&&e!==cart&&d<4;e=e.parentElement,d++){
           const text=clean(e);
           if(text.length>200||e.querySelector('input,select,textarea,iframe'))break;
           if([...e.querySelectorAll(interactive)].some(a=>a!==control&&!a.contains(control)&&!control.contains(a)))break;
           const rest=norm(text.replace(/change email/i,''));
           if(/^[^\s@]+@[^\s@]+\.[^\s@]+$/i.test(rest)){
             mark(e,'contact');
             // Only remove verified empty decoration or an otherwise identical contact-only wrapper.
             for(let p=e.parentElement,d=0;p&&p!==cart&&d<2;p=p.parentElement,d++){
               if(clean(p)!==clean(e)||p.querySelector('input,select,textarea,iframe'))break;
               mark(p,'contact-wrap');
               const sibling=p.nextElementSibling;
               if(sibling&&sibling.matches('hr,[class*="divider"],[class*="separator"]')&&!clean(sibling)&&!sibling.querySelector(interactive+',svg,img,iframe'))mark(sibling,'contact-divider');
             }
             const sibling=e.nextElementSibling;
             if(sibling&&sibling.matches('hr,[class*="divider"],[class*="separator"]')&&!clean(sibling)&&!sibling.querySelector(interactive+',svg,img,iframe'))mark(sibling,'contact-divider');
             break;
           }
         }
       }
       const rows=[];
       for(const step of cart.querySelectorAll('.ec-cart-step.ec-cart-step--empty')){
         if(step.querySelector(interactive+',iframe'))continue;
         const entries=leaves(step);
         const headings=entries.filter(({t})=>Object.prototype.hasOwnProperty.call(stepCopy,t.toLowerCase()));
         if(headings.length!==1)continue;
         const heading=headings[0],spec=stepCopy[heading.t.toLowerCase()];
         const descriptions=entries.filter(({t})=>spec.description.test(t));
         if(descriptions.length!==1)continue;
         const desc=descriptions[0];
         let row=step.querySelector(':scope > .ec-cart-step__wrap');
         if(!row||!row.contains(heading.e)||!row.contains(desc.e))row=step;
         mark(row,'step',spec.key);mark(heading.e,'step-heading');mark(desc.e,'step-description');
         const short={shipping:'Choose your shipping method.',delivery:'Choose your shipping method.',payment:'Select your payment method.',confirmation:'Place your order and receive confirmation.'}[spec.key];
         if(short)mark(desc.e,'short-description',short);
         rows.push({step,row});
       }
       // Join only a contiguous run of verified native informational steps.
       let run=[];
       const join=()=>{
         if(run.length>1){
           for(const x of run)mark(x.row,'joined');
           mark(run[0].row,'first');mark(run[run.length-1].row,'last');
         }
         run=[];
       };
       for(const x of rows){
         if(run.length&&run[run.length-1].step.nextElementSibling!==x.step)join();
         run.push(x);
       }
       join();
     }
   }
   for(const [e,as] of marks)for(const a of as.keys())if(!wanted.get(e)?.has(a))e.removeAttribute(a);
   marks=wanted;
   for(const [e,p] of hints)if(!wantedHints.has(e)){if(e.getAttribute('placeholder')===p.hint){if(p.old===null)e.removeAttribute('placeholder');else e.setAttribute('placeholder',p.old);}e.removeAttribute('data-magma-mobile-checkout-hint');hints.delete(e);}
 }
 function schedule(){if(!disposed&&!frame)frame=requestAnimationFrame(render);}
 function start(){
   if(disposed)return;
   observer=new MutationObserver(records=>{
     if(!mobile.matches&&!marks.size)return;
     if(marks.size||document.querySelector(scope))schedule();
   });
   observer.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class']});
   mobile.addEventListener?.('change',schedule);window.addEventListener('pageshow',schedule);schedule();
 }
 window[key]={version:'stage5-v2.0-mobile',diagnostics:()=>({mobile:mobile.matches,checkout:document.querySelectorAll(scope).length,marks:[...marks.values()].reduce((o,m)=>{for(const k of m.keys())o[k]=(o[k]||0)+1;return o;},{})}),dispose(){disposed=true;observer?.disconnect();if(frame)cancelAnimationFrame(frame);mobile.removeEventListener?.('change',schedule);window.removeEventListener('pageshow',schedule);for(const [e,as] of marks)for(const a of as.keys())e.removeAttribute(a);marks.clear();for(const [e,p] of hints){if(e.getAttribute('placeholder')===p.hint){if(p.old===null)e.removeAttribute('placeholder');else e.setAttribute('placeholder',p.old);}e.removeAttribute('data-magma-mobile-checkout-hint');}hints.clear();delete window[key];}};
 if(document.body)start();else document.addEventListener('DOMContentLoaded',start,{once:true});
})();

/* MAGMA Stage 4 V3.3 — optional mobile cart Continue Shopping link.
 * Uses only a verified same-origin native Store breadcrumb destination.
 * No checkout events, cart state, or existing links are modified.
 */
(function magmaCartContinue33(){
 'use strict';
 if(window.__magmaCartContinue33)return;
 const scope='.ec-store.ec-store__cart-page:not(.ec-store__checkout-page)';
 const mobile=matchMedia('(max-width:767px)');
 const attr='data-magma-cart33-continue';
 const norm=s=>String(s||'').replace(/\s+/g,' ').trim();
 const visible=e=>!!(e&&e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden');
 let frame=0,observer,disposed=false;
 function render(){
   frame=0;if(disposed)return;
   const keep=new Set();
   if(mobile.matches)for(const root of document.querySelectorAll(scope)){
     if(!visible(root))continue;
     const native=[...root.querySelectorAll('a[href]')].find(a=>!a.hasAttribute(attr)&&/^(continue shopping|back to store)$/i.test(norm(a.textContent))&&visible(a));
     if(native)continue;
     const crumbs=[...root.querySelectorAll('.breadcrumbs a[href],.ec-breadcrumbs a[href],a.ec-breadcrumbs__link[href]')];
     const store=crumbs.find(a=>/^(store|shop)$/i.test(norm(a.textContent))&&visible(a));
     if(!store)continue;
     let dest;try{dest=new URL(store.getAttribute('href'),location.href);}catch{continue;}
     if(dest.origin!==location.origin||!/^https?:$/.test(dest.protocol)||dest.href===location.href||store.getAttribute('href')==='#'||/cart|checkout/i.test(dest.pathname+dest.hash))continue;
     const cart=root.querySelector('.ec-cart');if(!cart)continue;
     const button=[...cart.querySelectorAll('[data-magma-cart15-button],.ec-cart__button--checkout button')].find(e=>visible(e)&&/^checkout$/i.test(norm(e.textContent)));
     if(!button||button.disabled||button.getAttribute('aria-disabled')==='true')continue;
     const host=button.closest('.ec-cart__button--checkout')||button.closest('.form-control--button');
     if(!host||!host.parentElement||!cart.contains(host)||host.contains(host.parentElement))continue;
     let link=host.nextElementSibling;
     if(!link||!link.hasAttribute(attr)){
       link=document.createElement('a');link.setAttribute(attr,'');link.textContent='Continue Shopping';link.href=dest.href;
       host.insertAdjacentElement('afterend',link);
     }
     if(link.href!==dest.href)link.href=dest.href;
     keep.add(link);
   }
   for(const e of document.querySelectorAll('['+attr+']'))if(!keep.has(e))e.remove();
 }
 function schedule(){if(!disposed&&!frame)frame=requestAnimationFrame(render);}
 function start(){if(disposed)return;observer=new MutationObserver(()=>{if(mobile.matches&&document.querySelector(scope)||document.querySelector('['+attr+']'))schedule();});observer.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class','href','disabled','aria-disabled']});mobile.addEventListener?.('change',schedule);window.addEventListener('pageshow',schedule);schedule();}
 window.__magmaCartContinue33={version:'stage4-v3.3-mobile',dispose(){disposed=true;observer?.disconnect();if(frame)cancelAnimationFrame(frame);mobile.removeEventListener?.('change',schedule);window.removeEventListener('pageshow',schedule);for(const e of document.querySelectorAll('['+attr+']'))e.remove();delete window.__magmaCartContinue33;}};
 if(document.body)start();else document.addEventListener('DOMContentLoaded',start,{once:true});
})();

/* MAGMA Desktop Cart V1.0 — desktop-only visual markers and missing placeholders.
 * Preserve native labels, values, links, controls, totals and consent.
 */
(function magmaDesktopCart10(){
 'use strict';
 const key='__magmaDesktopCart10';if(window[key])return;
 const scope='.ec-store.ec-store__cart-page:not(.ec-store__checkout-page)';
 const desktop=matchMedia('(min-width:768px)');
 const prefix='data-magma-desktop-cart-';
 const norm=s=>String(s||'').replace(/\s+/g,' ').trim();
 const clean=e=>norm(e?.textContent);
 const visible=e=>!!(e&&e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden');
 const steps={
   'shipping options':{key:'shipping',rx:/^select how the order will be shipped to you\.?$/i,copy:'Choose your shipping method.'},
   'delivery information':{key:'delivery',rx:/^specify your details to choose a shipping method\.?$/i,copy:'Enter your delivery details.'},
   'payment information':{key:'payment',rx:/^choose a payment method and enter your credentials\.?$/i,copy:'Select your payment method.'},
   'order confirmation':{key:'confirmation',rx:/^place your order and receive a confirmation email\.?$/i,copy:'Place your order and receive confirmation.'}
 };
 const interactive='input,select,textarea,button,a,[role="button"],[role="link"]';
 let marks=new Map(),placeholders=new Map(),frame=0,observer,disposed=false;
 function leaves(root){
   const out=[],w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;
   while((n=w.nextNode())){
     const e=n.parentElement,t=norm(n.nodeValue);
     if(!e||!t||e.children.length||clean(e)!==t||e.closest('script,style,svg,iframe,input,textarea,select,option,[contenteditable="true"]')||!visible(e))continue;
     out.push({e,t});
   }
   return out;
 }
 function render(){
   frame=0;if(disposed)return;
   const wanted=new Map(),fields=new Set();
   function mark(e,k,v=''){
     if(!e)return;
     const a=prefix+k;if(!wanted.has(e))wanted.set(e,new Map());wanted.get(e).set(a,v);
     if(e.getAttribute(a)!==v)e.setAttribute(a,v);
   }
   function field(e,hint){
     if(!visible(e))return;
     mark(e,'field');fields.add(e);
     if(norm(e.getAttribute('placeholder')))return;
     // Use a single actual input placeholder; desktop CSS suppresses the duplicate native visual hint.
     if(!placeholders.has(e))placeholders.set(e,{old:e.getAttribute('placeholder'),value:hint});
     e.setAttribute('placeholder',hint);
   }
   if(desktop.matches)for(const root of document.querySelectorAll(scope)){
     if(!visible(root))continue;
     for(const cart of root.querySelectorAll('.ec-cart')){
       if(!visible(cart))continue;
       for(const e of cart.querySelectorAll('input[type="email"],input[autocomplete="email"]'))field(e,'Your Email Address');
       for(const coupon of cart.querySelectorAll('.ec-cart-coupon')){
         const es=[...coupon.querySelectorAll('input.form-control__text:not([type]),input.form-control__text[type="text"]')].filter(visible);
         if(es.length===1)field(es[0],'Enter Promo Code');
       }
       for(const box of cart.querySelectorAll('.form-control--checkbox,label')){
         if(box.querySelector('input[type="checkbox"]')&&/loyalty program|receive promotions/i.test(clean(box)))mark(box,'consent');
       }
       for(const link of cart.querySelectorAll('a[href]'))if(/^continue shopping$/i.test(clean(link)))mark(link,'continue-link');
       for(const {e,t} of leaves(cart)){
         if(e.closest('.ec-cart-item,button,a,[role="button"],[role="link"],.ec-footer'))continue;
         if(/^apply a promo coupon$/i.test(t))mark(e,'label','Promo Code');
         if(/^next$/i.test(t))mark(e,'label','What Happens Next?');
         if(/^enter your email address\.?\s*this address will be used to send you order status updates\.?$/i.test(t)&&!e.closest('label'))mark(e,'email-help');
       }
       const rows=[];
       for(const step of cart.querySelectorAll('.ec-cart-step.ec-cart-step--empty')){
         if(step.querySelector(interactive+',iframe'))continue;
         const entries=leaves(step),hs=entries.filter(({t})=>Object.prototype.hasOwnProperty.call(steps,t.toLowerCase()));
         if(hs.length!==1)continue;
         const h=hs[0],spec=steps[h.t.toLowerCase()],ds=entries.filter(({t})=>spec.rx.test(t));
         if(ds.length!==1)continue;
         let row=step.querySelector(':scope > .ec-cart-step__wrap');
         if(!row||!row.contains(h.e)||!row.contains(ds[0].e))row=step;
         mark(row,'step',spec.key);mark(ds[0].e,'description',spec.copy);rows.push({step,row});
       }
       let run=[];
       function join(){if(run.length>1){for(const x of run)mark(x.row,'joined');mark(run[0].row,'first');mark(run[run.length-1].row,'last');}run=[];}
       for(const x of rows){if(run.length&&run[run.length-1].step.nextElementSibling!==x.step)join();run.push(x);}join();
     }
   }
   for(const [e,as] of marks)for(const a of as.keys())if(!wanted.get(e)?.has(a))e.removeAttribute(a);
   marks=wanted;
   for(const [e,p] of placeholders)if(!fields.has(e)){if(e.getAttribute('placeholder')===p.value){if(p.old===null)e.removeAttribute('placeholder');else e.setAttribute('placeholder',p.old);}placeholders.delete(e);}
 }
 function schedule(){if(!disposed&&!frame)frame=requestAnimationFrame(render);}
 function start(){if(disposed)return;observer=new MutationObserver(()=>{if((desktop.matches&&document.querySelector(scope))||marks.size)schedule();});observer.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class']});desktop.addEventListener?.('change',schedule);window.addEventListener('pageshow',schedule);schedule();}
 window[key]={version:'desktop-cart-v2.1',diagnostics:()=>({desktop:desktop.matches,marks:[...marks.values()].reduce((o,m)=>{for(const k of m.keys())o[k]=(o[k]||0)+1;return o;},{})}),dispose(){disposed=true;observer?.disconnect();if(frame)cancelAnimationFrame(frame);desktop.removeEventListener?.('change',schedule);window.removeEventListener('pageshow',schedule);for(const [e,as] of marks)for(const a of as.keys())e.removeAttribute(a);for(const [e,p] of placeholders)if(e.getAttribute('placeholder')===p.value){if(p.old===null)e.removeAttribute('placeholder');else e.setAttribute('placeholder',p.old);}marks.clear();placeholders.clear();delete window[key];}};
 if(document.body)start();else document.addEventListener('DOMContentLoaded',start,{once:true});
})();

/* MAGMA Desktop Checkout V1.0 — independent desktop-only presentation markers. */
(function magmaDesktopCheckout10(){
 'use strict';
 const key='__magmaDesktopCheckout10';if(window[key])return;
 const scope='.ec-store.ec-store__checkout-page';
 const mobile=matchMedia('(min-width:768px)');
 const prefix='data-magma-desktop-checkout-';
 const norm=s=>String(s||'').replace(/\s+/g,' ').trim();
 const clean=e=>norm(e?.textContent);
 const interactive='input,select,textarea,button,a,[role="button"],[role="link"]';
 const brands=[
 ['Cocoloco',['Cocoloco','Coco Loco']],['Le Orange',['Le Orange']],
 ['AGNI Hookah',['AGNI Hookah','AGNI']],['Alpha Hookah',['Alpha Hookah','Alpha']],['AEON',['AEON Hookah','AEON']],['El Bomber',['El Bomber Hookah','El Bomber','ElBomber']],['Union',['Union Hookah','Union']],['MattPear',['MattPear Hookah','MattPear']],['Conceptic Design',['Conceptic Design Hookah','Conceptic Design']],['Misha',['Misha Hookah','Misha']],['Don',['Don Hookah','Don']],['Tangiers',['Tangiers Noir','Tangiers Burley','Tangiers F-Line','Tangiers']],['Element',['Element Air','Element Water','Element Earth','Element Fire','Element']],['SATYR',['SATYR Aroma Collection','SATYR Brilliant Collection','SATYR Old School Collection','SATYR Old School','SATYR']],['Al Fakher',['Al Fakher']],['Musthave',['Musthave','Must Have']],['Darkside Shake',['Darkside Shake']],['Darkside',['Darkside Hookah','Darkside']],['Adalya',['Adalya']],['Blackburn',['Blackburn']],['Bonche',['Bonche']],['Banger',['Banger']],['Deus',['Deus']],['Starway',['Starway']],['Starline',['Starline']],['Sarma',['Sarma Classic Line','Sarma Hard Line','Sarma 360° Soft Line','Sarma']],['Sebero',['Sebero Black Line','Sebero Classic Line','Sebero Arctic Mix','Sebero']],['Eternal Smoke',['Eternal Smoke']],['Sapphire Crown',['Sapphire Crown']],['Fumari',['Fumari']],['Nakhla',['Nakhla']],['Serbetli',['Serbetli']],['Vadra',['Vadra']],['Xperience',['Xperience']],['Severniy',['Severniy']]
 ];
 const prefixes=brands.flatMap(([brand,aliases])=>aliases.map(prefix=>({brand,prefix}))).sort((a,b)=>b.prefix.length-a.prefix.length);
 function splitTitle(value,item){
   const pair=window.__magmaTitlePartsV3.parts(value,null,item);if(pair)return pair;
   const full=norm(value);
   for(const {brand,prefix} of prefixes){
     if(full.slice(0,prefix.length).toLowerCase()!==prefix.toLowerCase()||!(/^[\s–—-]/.test(full.slice(prefix.length))))continue;
     const model=full.slice(prefix.length).replace(/^\s*(?:[-–—]\s*)?/,'').trim();
     if(model&&!/^\d+\s*(?:g|gr|grams)$/i.test(model))return {brand,model};
   }
   return null;
 }
 const stepCopy={
   'shipping options':{key:'shipping',description:/^select how the order will be shipped to you\.?$/i},
   'delivery information':{key:'delivery',description:/^specify your details to choose a shipping method\.?$/i},
   'payment information':{key:'payment',description:/^choose a payment method and enter your credentials\.?$/i},
   'order confirmation':{key:'confirmation',description:/^place your order and receive a confirmation email\.?$/i}
 };
 let marks=new Map(),placeholders=new Map(),frame=0,observer,disposed=false;
 function leaves(root){
   const out=[],walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;
   while((n=walker.nextNode())){
     const e=n.parentElement,t=norm(n.nodeValue);
     if(!e||!t||e.children.length||clean(e)!==t||e.closest('script,style,svg,iframe,input,textarea,select,option,[contenteditable="true"]'))continue;
     out.push({e,t});
   }
   return out;
 }
 function render(){
   frame=0;if(disposed)return;
   const wanted=new Map(),fields=new Set();
   function mark(e,k,v=''){
     if(!e)return;
     const a=prefix+k;if(!wanted.has(e))wanted.set(e,new Map());wanted.get(e).set(a,v);
     if(e.getAttribute(a)!==v)e.setAttribute(a,v);
   }
   if(mobile.matches)for(const root of document.querySelectorAll(scope)){
     for(const link of root.querySelectorAll('a,[role="link"]'))if(/^back to store$/i.test(clean(link)))mark(link,'back');
     for(const cart of root.querySelectorAll('.ec-cart')){
       const namedFields=new Set(cart.querySelectorAll('input[autocomplete="name"],input[type="tel"],input[autocomplete="tel"],.form-control--type-name > input.form-control__text,.form-control--type-phone > input.form-control__text'));
       for(const cell of cart.querySelectorAll('.ec-form__cell')){
         const label=[...cell.querySelectorAll('label,.ec-form__label,.form-control__label,.ec-header-h6')].find(e=>/^first and last name\s*\*?$/i.test(clean(e)));
         const nameText=label||leaves(cell).find(({t})=>/^first and last name\s*\*?$/i.test(t))?.e;
         if(!nameText)continue;
         mark(nameText,'name-label');
         const candidates=[...cell.querySelectorAll('input.form-control__text:not([type="hidden"]):not([type="tel"]):not([type="email"]):not([type="checkbox"]):not([type="radio"])')];
         if(candidates.length===1)namedFields.add(candidates[0]);
       }
       for(const field of namedFields){
         if(field.disabled||field.type==='hidden'||!field.getClientRects().length)continue;
         const isPhone=field.type==='tel'||field.autocomplete==='tel'||!!field.closest('.form-control--type-phone');
         mark(field,'field');fields.add(field);
         if(!norm(field.getAttribute('placeholder'))){
           const hint=isPhone?'Phone Number':'Full Name';
           if(!placeholders.has(field))placeholders.set(field,{old:field.getAttribute('placeholder'),value:hint});
           field.setAttribute('placeholder',hint);
         }
       }
       // Normalize only known address hints, never entered values or required attributes.
       for(const field of cart.querySelectorAll('input.form-control__text[placeholder]')){
         if(field.disabled||!field.getClientRects().length)continue;
         const old=field.getAttribute('placeholder'),p=norm(old);
         const hint=/^street address,\s*apartment,\s*suite,\s*floor,\s*etc\.?$/i.test(p)?'Street Address, Apartment, Suite, Floor, Etc.':/^zip or zip\+4$/i.test(p)?'ZIP or ZIP+4':null;
         if(!hint)continue;
         mark(field,'field');fields.add(field);
         if(old!==hint){
           if(!placeholders.has(field))placeholders.set(field,{old,value:hint});
           field.setAttribute('placeholder',hint);
         }
       }
       for(const item of cart.querySelectorAll('.ec-cart-item')){
         const candidates=[...item.querySelectorAll('.ec-cart-item__title,.ec-cart-item__name,.ec-cart-item__title a,.ec-cart-item__name a')];
         const title=candidates.find(e=>!e.children.length&&splitTitle(e.textContent,item));
         if(title){const parsed=splitTitle(title.textContent,item);mark(title,'first',window.__mhOrderV4(parsed.brand,parsed.model,parsed.shisha)?'yes':'no');mark(title,'brand',parsed.brand);mark(title,'model',parsed.model);}
       }
       for(const label of cart.querySelectorAll('label,.form-control__label,.ec-form__label')){
         if(!label.children.length&&/^first and last name$/i.test(clean(label)))mark(label,'name-label');
       }
       for(const {e,t} of leaves(cart)){
         // Known field labels and floating placeholders only; never alter entered values.
         if(/^(first and last name|street address,\s*apartment,\s*suite,\s*floor,\s*etc\.?|full name|phone number|city|state|country)$/i.test(t)&&!e.closest('.ec-cart-item,button,a,[role="button"],select,option')&&e.closest('.ec-form__cell,.form-control,label,.ec-form__label'))mark(e,'case-label');
         if(/^first and last name$/i.test(t)&&!e.closest('.ec-cart-item,button,a,[role="button"]'))mark(e,'name-label');
         if(e.closest('.ec-cart-item,button,a,[role="button"],label'))continue;
         if(/^shipping\s*&\s*delivery$/i.test(t))mark(e,'shipping');
         if(/^all fields are required unless they(?:['’]re| are) explicitly marked as optional\.?$/i.test(t))mark(e,'help');
         if(/^next$/i.test(t))mark(e,'next');
       }
       for(const control of cart.querySelectorAll('a,button,[role="button"],[role="link"]')){
         const text=clean(control);
         if(/^continue$/i.test(text)&&control.matches('button,[role="button"]'))mark(control,'continue');
         if(!/^change email$/i.test(text))continue;
         mark(control,'change-email');
         // Mark the smallest self-contained email/contact block; never store the actual address.
         for(let e=control.parentElement,d=0;e&&e!==cart&&d<4;e=e.parentElement,d++){
           const text=clean(e);
           if(text.length>200||e.querySelector('input,select,textarea,iframe'))break;
           if([...e.querySelectorAll(interactive)].some(a=>a!==control&&!a.contains(control)&&!control.contains(a)))break;
           const rest=norm(text.replace(/change email/i,''));
           if(/^(?:email\s*)?[^\s@]+@[^\s@]+\.[^\s@]+$/i.test(rest)){
             if(/^email\s/i.test(rest))mark(e,'native-heading');
             mark(e,'contact');
             const emailStep=e.closest('.ec-cart-step');
             if(emailStep&&!emailStep.querySelector('input,select,textarea,iframe')){
               mark(emailStep,'email-step');
               if(!/^email\s/i.test(rest)){
                 const headings=leaves(emailStep).filter(({e:h,t})=>/^email$/i.test(t)&&!e.contains(h)&&!h.closest(interactive));
                 if(headings.length===1)mark(headings[0].e,'email-heading');
               }
             }
             // Only remove verified empty decoration or an otherwise identical contact-only wrapper.
             for(let p=e.parentElement,d=0;p&&p!==cart&&d<2;p=p.parentElement,d++){
               if(clean(p)!==clean(e)||p.querySelector('input,select,textarea,iframe'))break;
               mark(p,'contact-wrap');
               const sibling=p.nextElementSibling;
               if(sibling&&sibling.matches('hr,[class*="divider"],[class*="separator"]')&&!clean(sibling)&&!sibling.querySelector(interactive+',svg,img,iframe'))mark(sibling,'contact-divider');
             }
             const sibling=e.nextElementSibling;
             if(sibling&&sibling.matches('hr,[class*="divider"],[class*="separator"]')&&!clean(sibling)&&!sibling.querySelector(interactive+',svg,img,iframe'))mark(sibling,'contact-divider');
             break;
           }
         }
       }
       // Only style recognized native shipping/payment steps; leave provider frames and inputs in place.
       const sectionKeys={'payment information':'payment','payment method':'payment','payment options':'payment','payment':'payment','delivery information':'delivery','shipping options':'shipping','shipping method':'shipping','delivery method':'shipping'};
       for(const step of cart.querySelectorAll('.ec-cart-step:not(.ec-cart-step--empty)')){
         const entries=leaves(step);
         const headings=entries.filter(({e,t})=>Object.prototype.hasOwnProperty.call(sectionKeys,t.toLowerCase())&&!e.closest('label,button,a,[role="button"]'));
         if(headings.length===1){
           const h=headings[0],kind=sectionKeys[h.t.toLowerCase()];
           mark(h.e,'section',kind);
           if(kind==='payment'||kind==='shipping'||kind==='delivery'){
             for(const radio of step.querySelectorAll('input[type="radio"]')){
               const row=radio.closest('.form-control--radio')||radio.closest('label');
               if(!row||!step.contains(row)||row.querySelectorAll('input[type="radio"]').length!==1||row.querySelector('iframe,input:not([type="radio"]):not([type="hidden"]),select,textarea'))continue;
               if(clean(row))mark(row,'option');
             }
           }
           const edit=[...step.querySelectorAll('a,button,[role="button"]')].filter(e=>/^(change|edit)(?:\s+(?:shipping|delivery|address|payment|shipping method|delivery information|payment method))?$/i.test(clean(e)));
           for(const e of edit)mark(e,'edit');
           if(edit.length&&!step.querySelector('input,select,textarea,iframe'))mark(step,'completed');
         }
       }
       for(const button of cart.querySelectorAll('button,[role="button"]')){
         if(/^(place order|place my order|pay now|complete order|submit order|confirm order)$/i.test(clean(button)))mark(button,'final');
       }
       const rows=[];
       for(const step of cart.querySelectorAll('.ec-cart-step.ec-cart-step--empty')){
         if(step.querySelector(interactive+',iframe'))continue;
         const entries=leaves(step);
         const headings=entries.filter(({t})=>Object.prototype.hasOwnProperty.call(stepCopy,t.toLowerCase()));
         if(headings.length!==1)continue;
         const heading=headings[0],spec=stepCopy[heading.t.toLowerCase()];
         const descriptions=entries.filter(({t})=>spec.description.test(t));
         if(descriptions.length!==1)continue;
         const desc=descriptions[0];
         let row=step.querySelector(':scope > .ec-cart-step__wrap');
         if(!row||!row.contains(heading.e)||!row.contains(desc.e))row=step;
         mark(row,'step',spec.key);mark(heading.e,'step-heading');mark(desc.e,'step-description');
         const short={shipping:'Choose your shipping method.',delivery:'Choose your shipping method.',payment:'Select your payment method.',confirmation:'Place your order and receive confirmation.'}[spec.key];
         if(short)mark(desc.e,'short-description',short);
         rows.push({step,row});
       }
       // Join only a contiguous run of verified native informational steps.
       let run=[];
       const join=()=>{
         if(run.length>1){
           for(const x of run)mark(x.row,'joined');
           mark(run[0].row,'first');mark(run[run.length-1].row,'last');
         }
         run=[];
       };
       for(const x of rows){
         if(run.length&&run[run.length-1].step.nextElementSibling!==x.step)join();
         run.push(x);
       }
       join();
     }
   }
   for(const [e,as] of marks)for(const a of as.keys())if(!wanted.get(e)?.has(a))e.removeAttribute(a);
   marks=wanted;
   for(const [e,p] of placeholders)if(!fields.has(e)){if(e.getAttribute('placeholder')===p.value){if(p.old===null)e.removeAttribute('placeholder');else e.setAttribute('placeholder',p.old);}placeholders.delete(e);}
 }
 function schedule(){if(!disposed&&!frame)frame=requestAnimationFrame(render);}
 function start(){
   if(disposed)return;
   observer=new MutationObserver(records=>{
     if(!mobile.matches&&!marks.size)return;
     if(marks.size||document.querySelector(scope))schedule();
   });
   observer.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class']});
   mobile.addEventListener?.('change',schedule);window.addEventListener('pageshow',schedule);schedule();
 }
 window[key]={version:'desktop-checkout-v1.9',diagnostics:()=>({mobile:mobile.matches,checkout:document.querySelectorAll(scope).length,marks:[...marks.values()].reduce((o,m)=>{for(const k of m.keys())o[k]=(o[k]||0)+1;return o;},{})}),dispose(){disposed=true;observer?.disconnect();if(frame)cancelAnimationFrame(frame);mobile.removeEventListener?.('change',schedule);window.removeEventListener('pageshow',schedule);for(const [e,as] of marks)for(const a of as.keys())e.removeAttribute(a);for(const [e,p] of placeholders)if(e.getAttribute('placeholder')===p.value){if(p.old===null)e.removeAttribute('placeholder');else e.setAttribute('placeholder',p.old);}placeholders.clear();marks.clear();delete window[key];}};
 if(document.body)start();else document.addEventListener('DOMContentLoaded',start,{once:true});
})();


/* MAGMA Desktop full item layout V1.8 — expand Ecwid's native review list before
 * applying row geometry. Never replace or reconstruct order data or payment controls.
 */
(function magmaDesktopExpandedRows18(){
 'use strict';
 const key='__magmaDesktopExpandedRows18';
 if(window[key])return;
 const desktop=matchMedia('(min-width:768px)');
 const cartScope='.ec-store.ec-store__cart-page:not(.ec-store__checkout-page) .ec-cart';
 const checkoutScope='.ec-store.ec-store__checkout-page .ec-cart';
 const titleSelector='.ec-cart-item__title,.ec-cart-item__name';
 const detailSelector=titleSelector+',.ec-cart-item__price,.ec-cart-item__count,.ec-cart-item__wrap-primary,.ec-cart-item__wrap-secondary,.ec-cart-item__options,.ec-cart-item__image';
 const prefix='data-magma-desktop-';
 const norm=s=>String(s||'').replace(/\s+/g,' ').trim();
 const visible=e=>!!e&&e.getClientRects().length>0&&getComputedStyle(e).visibility!=='hidden';
 let marked=new Map(),attempted=new WeakMap(),headers=new Map(),fallbacks=new Map(),frame=0,observer,clicks=0,retry=0,disposed=false;
 let snapshot=null,requesting=false,requestId=0,apiBound=false,lastRequest=0;
 const mobileHidden=new Map();
 function fullRows(root){
   return [...root.querySelectorAll('.ec-cart-item:not(.ec-cart-item--summary)')].filter(row=>
     row.querySelector(':scope > .ec-cart-item__image')&&
     row.querySelector(':scope > .ec-cart-item__wrap')&&
     row.querySelector(titleSelector)&&visible(row)&&visible(row.querySelector(titleSelector)));
 }
 function disclosure(root,closing=false){
   const rx=closing?/^(?:(?:\d+\s+items?)\s*)?(?:less info|show less|hide details|hide order details|fewer details)$/i:/^(?:(?:\d+\s+items?)\s*)?(?:more info|show more(?: info)?|show all items|view all items|show items|view items|show order details)$/i;
   const candidates=[...root.querySelectorAll('button,a,[role="button"],[tabindex],span,div')];
   // Prefer an exact leaf label, then its native clickable wrapper.
   for(const e of candidates.reverse()){
     if((!visible(e)&&!e.closest('[data-magma-desktop-disclosure-hidden]'))||e.closest('.ec-cart-item__title,.ec-cart-item__name,.ec-cart-summary,[data-magma-desktop-summary-header]'))continue;
     const text=norm(e.textContent);
     if(!rx.test(text)&&!(e.getAttribute('aria-expanded')===(closing?'true':'false')&&/^\d+\s+items?$/i.test(text)))continue;
     let target=e.closest('button,a,[role="button"],[tabindex]');
     if(!target||!root.contains(target))target=e;
     if(target.matches(':disabled,[aria-disabled="true"]')||target.querySelector(titleSelector)||target.closest('form,.ec-cart-step'))continue;
     if(target.matches('a[href]')&&!/^(?:#|javascript:void\(0\);?)?$/.test(target.getAttribute('href')||''))continue;
     const t=norm(target.textContent);
     if(!rx.test(t)&&!/^\d+\s+items?$/i.test(t))target=e;
     return target;
   }
   return null;
 }
 function mobileDisclosure(list,closing=false){
   if(desktop.matches)return null;
   // The mobile compact summary often contains just "3 items" and a price,
   // with no literal More Info label. Only search inside the product panel.
   const nodes=[...list.querySelectorAll('button,a,[role="button"],[tabindex],[aria-expanded],div,span')].reverse();
   const countPrice=/^\d+\s+items?\s*(?:[$€£]\s*[\d,.]+)?$/i;
   for(const node of nodes){
     if(!visible(node)||node.closest('.ec-cart-item__title,.ec-cart-item__name,[data-magma-desktop-summary-header]'))continue;
     const t=norm(node.textContent);
     if(!countPrice.test(t))continue;
     for(let e=node;e&&e!==list;e=e.parentElement){
       if(e.querySelector(titleSelector)||e.querySelector('input,select,textarea,iframe,table,.ec-cart-summary'))break;
       const state=e.getAttribute('aria-expanded');
       if(state===(closing?'false':'true'))continue;
       const role=e.matches('button,a,[role="button"],[tabindex],[aria-expanded]');
       const pointer=getComputedStyle(e).cursor==='pointer';
       if(!role&&!pointer)continue;
       if(e.matches(':disabled,[aria-disabled="true"]'))continue;
       if(e.matches('a[href]')&&!/^(?:#|javascript:void\(0\);?)?$/.test(e.getAttribute('href')||''))continue;
       if(closing&&state!=='true')continue;
       return e;
     }
   }
   return null;
 }
 function queueRetry(){
   if(!retry&&!disposed)retry=setTimeout(()=>{retry=0;schedule();},400);
 }
 function summaryHeader(list){
   let header=headers.get(list);
   if(header&&header.parentElement===list)return;
   if(typeof window.Ecwid?.openPage!=='function')return;
   header=document.createElement('div');
   header.setAttribute('data-magma-desktop-summary-header','');
   const title=document.createElement('span');
   title.textContent='Order Summary';
   const edit=document.createElement('button');
   edit.type='button';edit.textContent='Edit Cart';
   edit.setAttribute('data-magma-desktop-edit-cart','');
   edit.setAttribute('aria-label','Edit cart items and quantities');
   edit.addEventListener('click',()=>{if(typeof window.Ecwid?.openPage==='function')window.Ecwid.openPage('cart');});
   header.append(title,edit);list.prepend(header);headers.set(list,header);
 }

 function readItems(cart){
   if(!Array.isArray(cart?.items)||!cart.items.length)return null;
   const items=[];
   for(const item of cart.items){
     const p=item?.product,q=Number(item?.quantity);
     if(!p||!norm(p.name)||!Number.isInteger(q)||q<1)return null;
     const v=p.isCustomerSetPrice?p.selectedPrice:p.price;
     const unit=typeof v==='number'&&Number.isFinite(v)&&v>=0?v:null;
     let image='';
     const raw=p.mediaItem?.type==='PICTURE'?(p.mediaItem.image160pxUrl||p.mediaItem.image400pxUrl||''):'';
     try{const u=new URL(raw);if(u.protocol==='https:')image=u.href;}catch(_){}
     const options=Object.entries(item.options||{}).filter(([k,v])=>typeof v==='string'||typeof v==='number').map(([k,v])=>norm(k)+': '+norm(v));
     items.push({name:norm(p.name),quantity:q,unit,image,options});
   }
   const totalQty=items.reduce((a,x)=>a+x.quantity,0);
   if(typeof cart.productsQuantity==='number'&&cart.productsQuantity!==totalQty)return null;
   // Never substitute a calculated checkout total. Show base item amounts only
   // if they reconcile with Ecwid's actual merchandise subtotal.
   const sum=items.reduce((a,x)=>a+(x.unit===null?NaN:x.unit*x.quantity),0);
   const prices=typeof cart.subtotal==='number'&&Number.isFinite(sum)&&Math.abs(sum-cart.subtotal)<0.015;
   return {items,prices};
 }
 function receive(cart){
   if(disposed||!document.querySelector(checkoutScope))return;
   snapshot=readItems(cart);schedule();
 }
 function requestCart(){
   if(disposed||!document.querySelector(checkoutScope))return;
   const api=window.Ecwid;
   if(typeof api?.Cart?.get!=='function'){queueRetry();return;}
   if(!apiBound){
     apiBound=true;
     api.OnCartChanged?.add?.(cart=>{
       if(disposed||!document.querySelector(checkoutScope))return;
       requestId++;requesting=false;receive(cart);
     });
     api.OnPageLoaded?.add?.(()=>{
       if(disposed)return;
       snapshot=null;requestId++;requesting=false;lastRequest=0;schedule();
     });
   }
   if(requesting||Date.now()-lastRequest<1000)return;
   lastRequest=Date.now();requesting=true;const id=++requestId;
   try{api.Cart.get(cart=>{if(id!==requestId)return;requesting=false;receive(cart);});}
   catch(_){requesting=false;}
   setTimeout(()=>{if(!disposed&&requesting&&id===requestId){requesting=false;schedule();}},2000);
 }
 function element(tag,mark,text){
   const e=document.createElement(tag);
   if(mark)e.setAttribute(prefix+mark,'');
   if(text!==undefined)e.textContent=text;
   return e;
 }
 function editButton(){
   const button=element('button','edit-cart','Edit Cart');button.type='button';
   button.setAttribute('aria-label','Edit cart items and quantities');
   button.addEventListener('click',()=>{if(typeof window.Ecwid?.openPage==='function')window.Ecwid.openPage('cart');});
   return button;
 }
 function currency(amount){
   try{const v=window.Ecwid?.formatCurrency?.(amount);if(typeof v==='string'&&v.trim())return v;}catch(_){}
   return new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(amount);
 }
 function mobileFallback(list){
   if(!snapshot||!list.parentElement||typeof window.Ecwid?.openPage!=='function')return null;
   // Only replace the product-only panel when the actual native totals exist separately.
   const side=list.closest('.ec-cart__sidebar-inner')||list.parentElement;
   const totals=[...side.querySelectorAll('table.ec-cart-summary,.ec-cart-summary,.ec-cart__total,.ec-cart__total-row')].find(e=>!list.contains(e)&&!e.contains(list));
   if(!totals||list.querySelector('table,.ec-cart-summary,.ec-cart__total,.ec-cart__total-row,form,input,select,textarea,iframe'))return null;
   const signature='mobile:'+JSON.stringify(snapshot);
   let saved=fallbacks.get(list);
   if(saved?.signature===signature&&saved.panel.parentElement===list.parentElement)return saved.panel;
   function make(tag,cls,value,style){
     const e=document.createElement(tag);
     if(cls)e.className=cls;if(value!==undefined)e.textContent=value;
     if(style)for(const [k,v] of Object.entries(style))e.style.setProperty(k,v,'important');
     return e;
   }
   const panel=make('section',null,undefined,{display:'block','box-sizing':'border-box',width:'100%','max-width':'100%','min-width':'0',padding:'14px 14px 4px',margin:'0',background:'#15141b',border:'1px solid #332f3b','border-bottom':'0','border-radius':'14px 14px 0 0',color:'#f6f4f1'});
   panel.setAttribute('data-magma-mobile-order-v20','');panel.setAttribute('aria-label','Order Summary');
   const head=make('div','magma-mor-head',undefined,{display:'flex','align-items':'center','justify-content':'space-between','flex-wrap':'wrap',gap:'8px','padding-bottom':'12px','border-bottom':'1px solid #2b2730',font:'600 14px/1.4 Sora,Arial,sans-serif'});
   const edit=make('button','magma-mor-edit','Edit Cart',{'min-height':'38px',padding:'5px 10px',border:'1px solid #332f3b','border-radius':'8px',background:'transparent',color:'#ff7796',font:'500 12px/1.4 Sora,Arial,sans-serif'});
   edit.type='button';edit.setAttribute('aria-label','Edit cart items and quantities');edit.addEventListener('click',()=>{if(typeof window.Ecwid?.openPage==='function')window.Ecwid.openPage('cart');});
   head.append(make('span',null,'Order Summary'),edit);panel.append(head);
   const rows=make('div');rows.setAttribute('role','list');
   for(const item of snapshot.items){
     const row=make('div','magma-mor-row',undefined,{display:'grid','grid-template-columns':'48px minmax(0,1fr)','align-items':'center',gap:'10px',padding:'12px 0','min-width':'0','border-bottom':'1px solid #2b2730'});row.setAttribute('role','listitem');
     const thumb=make('div','magma-mor-img',undefined,{display:'flex','align-items':'center','justify-content':'center','box-sizing':'border-box',width:'48px',height:'48px',padding:'3px',background:'#211e29','border-radius':'8px'});
     if(item.image){const img=make('img',null,undefined,{display:'block',width:'100%',height:'100%','object-fit':'contain'});img.src=item.image;img.alt='';thumb.append(img);}else thumb.setAttribute('aria-hidden','true');
     const details=make('div',null,undefined,{'min-width':'0'});
     details.append(make('div','magma-mor-name',item.name,{font:'600 13px/1.45 Sora,Arial,sans-serif',color:'#f6f4f1','overflow-wrap':'break-word'}));
     for(const option of item.options)details.append(make('div','magma-mor-option',option,{font:'400 12px/1.45 Sora,Arial,sans-serif',color:'#b4aebc','overflow-wrap':'break-word'}));
     const meta=make('div','magma-mor-meta',undefined,{display:'flex','justify-content':'space-between','flex-wrap':'wrap',gap:'4px 6px','margin-top':'5px',font:'500 12px/1.45 Sora,Arial,sans-serif',color:'#b4aebc'});
     meta.append(make('span',null,'Qty: '+item.quantity));
     if(snapshot.prices)meta.append(make('strong',null,currency(item.unit*item.quantity),{'white-space':'nowrap','margin-inline-start':'auto',color:'#f6f4f1'}));
     details.append(meta);row.append(thumb,details);rows.append(row);
   }
   rows.lastElementChild?.style.setProperty('border-bottom','0','important');
   panel.append(rows);
   if(snapshot.prices)panel.append(make('div','magma-mor-note','Item prices before discounts, tax and delivery.',{font:'400 11px/1.45 Sora,Arial,sans-serif',color:'#b4aebc',padding:'8px 0 10px'}));
   if(saved?.panel.parentElement===list.parentElement)saved.panel.replaceWith(panel);else {saved?.panel.remove();list.before(panel);}
   fallbacks.set(list,{signature,panel});return panel;
 }
 function setMobileHidden(list){
   if(!mobileHidden.has(list))mobileHidden.set(list,{value:list.style.getPropertyValue('display'),priority:list.style.getPropertyPriority('display')});
   if(list.style.getPropertyValue('display')!=='none'||list.style.getPropertyPriority('display')!=='important')list.style.setProperty('display','none','important');
   list.setAttribute('data-magma-mobile-order-replaced','');
 }
 function restoreMobileHidden(list){
   const old=mobileHidden.get(list);if(!old)return;
   if(list.style.getPropertyValue('display')==='none'&&list.style.getPropertyPriority('display')==='important'){
     if(old.value)list.style.setProperty('display',old.value,old.priority);else list.style.removeProperty('display');
   }
   list.removeAttribute('data-magma-mobile-order-replaced');mobileHidden.delete(list);
 }
 function fallback(list){
   if(!desktop.matches)return mobileFallback(list);
   if(!snapshot||!list.parentElement||typeof window.Ecwid?.openPage!=='function')return null;
   // Never hide anything containing native totals, fields, or payment frames.
   if(list.querySelector('table,.ec-cart-summary,form,input,select,textarea,iframe'))return null;
   const signature='desktop:'+JSON.stringify(snapshot);
   let saved=fallbacks.get(list);
   if(saved?.signature===signature&&saved.panel.parentElement===list.parentElement)return saved.panel;
   const panel=element('section','fallback-summary');panel.setAttribute('aria-label','Order Summary');
   const header=element('div','summary-header');header.append(element('span',null,'Order Summary'),editButton());panel.append(header);
   const items=element('div','fallback-items');items.setAttribute('role','list');
   for(const item of snapshot.items){
     const row=element('div','fallback-row');row.setAttribute('role','listitem');
     const thumb=element('div','fallback-thumb');
     if(item.image){const img=element('img');img.src=item.image;img.alt='';img.loading='lazy';thumb.append(img);}
     else thumb.setAttribute('aria-hidden','true');
     const detail=element('div');
     detail.append(element('div','fallback-name',item.name));
     for(const option of item.options)detail.append(element('div','fallback-option',option));
     const meta=element('div','fallback-meta');meta.append(element('span',null,'Qty: '+item.quantity));
     if(snapshot.prices)meta.append(element('span','fallback-price',currency(item.unit*item.quantity)));
     detail.append(meta);row.append(thumb,detail);items.append(row);
   }
   panel.append(items);
   if(snapshot.prices)panel.append(element('div','fallback-note','Item prices before discounts, tax and delivery.'));
   if(saved?.panel.parentElement)saved.panel.replaceWith(panel);else list.before(panel);
   fallbacks.set(list,{signature,panel});return panel;
 }
 function render(){
   frame=0;if(disposed)return;
   const wanted=new Map(),wantedHeaders=new Set(),wantedFallbacks=new Set(),wantedMobileHidden=new Set();
   function mark(e,name){
     if(!e)return;
     const a=prefix+name;
     if(!wanted.has(e))wanted.set(e,new Set());
     wanted.get(e).add(a);
     if(!e.hasAttribute(a))e.setAttribute(a,'');
   }
   {
     if(desktop.matches)for(const root of document.querySelectorAll(cartScope)){
       for(const row of fullRows(root)){
         mark(row,'order-row');
         const inner=row.querySelector('.ec-cart-item__control-inner');
         if(!inner)continue;
         let control=inner.closest('.ec-cart-item__control')||inner;
         if(!row.contains(control)||control.querySelector(detailSelector))control=inner;
         while(control.parentElement&&control.parentElement!==row){
           const parent=control.parentElement;
           if(parent.matches(detailSelector)||parent.querySelector(detailSelector))break;
           if(parent.querySelectorAll('.ec-cart-item__control-inner').length!==1)break;
           if(norm(parent.textContent)&&!/^(remove|remove item|delete|×|x)$/i.test(norm(parent.textContent)))break;
           control=parent;
         }
         mark(row,'order-removable');mark(control,'remove-control');
         for(let p=control.parentElement;p&&p!==row;p=p.parentElement)mark(p,'remove-ancestor');
       }
     }
     for(const root of document.querySelectorAll(checkoutScope)){
       const candidates=desktop.matches?root.querySelectorAll('.ec-cart__sidebar-inner .ec-cart__products'):root.querySelectorAll('.ec-cart__products');
       for(const list of candidates){
         if(!desktop.matches&&list.closest('.ec-cart-step'))continue;
         const side=list.closest('.ec-cart__sidebar-inner');
         const more=disclosure(list)||mobileDisclosure(list)||(side&&disclosure(side));
         const rows=fullRows(list);
         if(!snapshot)requestCart();
         // A previously hidden compact list stays replaced as long as its
         // current, validated cart snapshot remains available.
         if(snapshot&&(!desktop.matches||more||!rows.length||fallbacks.has(list))){
           const panel=fallback(list);
           if(panel){wantedFallbacks.add(list);if(desktop.matches)mark(list,'fallback-hidden');else{wantedMobileHidden.add(list);setMobileHidden(list);}continue;}
         }
         if(more&&!more.hasAttribute('data-magma-desktop-disclosure-hidden')){
           const now=Date.now(),state=attempted.get(more)||{count:0,last:0};
           if(state.count<4){
             if(now-state.last>=750){state.last=now;state.count++;attempted.set(more,state);clicks++;more.click();}
             queueRetry();
           }
           if(!snapshot)queueRetry();
           continue;
         }
         if(!rows.length){if(!snapshot)queueRetry();continue;}
         mark(list,'order-expanded');
         wantedHeaders.add(list);summaryHeader(list);
         const less=disclosure(list,true)||mobileDisclosure(list,true)||(side&&disclosure(side,true));
         if(less&&!less.querySelector(titleSelector)&&!less.closest('.ec-cart-item'))mark(less,'disclosure-hidden');
         for(const row of rows){
           mark(row,'order-row');
           for(let p=row.parentElement;p&&p!==list;p=p.parentElement){
             if(!p.matches('.ec-cart-item')&&!p.querySelector('iframe,input,select,textarea'))mark(p,'order-list');
           }
         }
       }
     }
   }
   for(const list of mobileHidden.keys())if(!wantedMobileHidden.has(list))restoreMobileHidden(list);
   for(const [e,attrs] of marked)for(const a of attrs)if(!wanted.get(e)?.has(a))e.removeAttribute(a);
   marked=wanted;
   for(const [list,header] of headers)if(!wantedHeaders.has(list)){header.remove();headers.delete(list);}
   for(const [list,saved] of fallbacks)if(!wantedFallbacks.has(list)){saved.panel.remove();fallbacks.delete(list);}
   if(!document.querySelector(checkoutScope)){snapshot=null;requestId++;requesting=false;lastRequest=0;if(retry){clearTimeout(retry);retry=0;}}
 }
 function schedule(){if(!disposed&&!frame)frame=requestAnimationFrame(render);}
 function start(){
   if(disposed)return;
   observer=new MutationObserver(()=>{if(marked.size||document.querySelector(checkoutScope)||(desktop.matches&&document.querySelector(cartScope)))schedule();});
   observer.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class','aria-expanded','hidden']});
   desktop.addEventListener?.('change',schedule);window.addEventListener('pageshow',schedule);schedule();
 }
 window[key]={version:'full-order-v2.5-mobile-independent',diagnostics:()=>({desktop:desktop.matches,rows:document.querySelectorAll('[data-magma-desktop-order-row]').length,expanded:document.querySelectorAll('[data-magma-desktop-order-expanded]').length,removeControls:document.querySelectorAll('[data-magma-desktop-remove-control]').length,expansionAttempts:clicks,fallbacks:fallbacks.size,mobilePanels:mobileHidden.size,cssVersion:getComputedStyle(document.documentElement).getPropertyValue('--magma-mobile-review-version').trim()}),dispose(){disposed=true;observer?.disconnect();if(frame)cancelAnimationFrame(frame);desktop.removeEventListener?.('change',schedule);window.removeEventListener('pageshow',schedule);for(const [e,attrs] of marked)for(const a of attrs)e.removeAttribute(a);marked.clear();for(const header of headers.values())header.remove();headers.clear();for(const saved of fallbacks.values())saved.panel.remove();fallbacks.clear();for(const list of mobileHidden.keys())restoreMobileHidden(list);if(retry)clearTimeout(retry);delete window[key];}};
 if(document.body)start();else document.addEventListener('DOMContentLoaded',start,{once:true});
})();

/* MAGMA Stage 6.1 desktop and mobile Favorites. Scope by verified page heading.
 * Preserve native saved state, links, product card layout and empty-state actions.
 */
(function magmaFavorites61(){
 'use strict';
 const key='__magmaFavorites61';if(window[key])return;
 const desktop=matchMedia('(min-width:768px)');
 const prefix='data-magma-favorites61';
 const classes=['footer__link--all-products','footer__link--my-account','footer__link--track-order','footer__link--favorites','footer__link--shopping-cart'];
 const norm=s=>String(s||'').replace(/\s+/g,' ').trim();
 const visible=e=>!!e&&e.getClientRects().length>0&&getComputedStyle(e).visibility!=='hidden';
 const emptyRx=/^(?:your favorites(?: list)? (?:is|are) empty|you (?:have|haven't got) no (?:favorite|saved) (?:products|items)(?: yet)?|you (?:have not|haven't) (?:added|saved) any (?:products|items)(?: to (?:your )?favorites)?(?: yet)?|no (?:favorite|saved) (?:products|items)(?: yet)?|there are no (?:favorite|saved) (?:products|items)(?: yet)?|you don't have any (?:favorite|saved) (?:products|items)(?: yet)?)[.!]?$/i;
 let marked=new Map(),counts=new Map(),frame=0,observer,disposed=false;
 function render(){
   frame=0;if(disposed)return;
   const wanted=new Map(),wantedCounts=new Set();
   function mark(e,k='',v=''){
     if(!e)return;
     const a=prefix+(k?'-'+k:'');if(!wanted.has(e))wanted.set(e,new Set());wanted.get(e).add(a);
     if(e.getAttribute(a)!==v)e.setAttribute(a,v);
   }
   for(const root of document.querySelectorAll('.ec-store')){
     if(root.matches('.ec-store__product-page,.ec-store__cart-page,.ec-store__checkout-page,.ec-store__category-page,.ec-store__search-page'))continue;
     const heading=[...root.querySelectorAll('h1,.ec-header-h1,[role="heading"][aria-level="1"]')].find(e=>visible(e)&&/^my favorites$/i.test(norm(e.textContent))&&!e.closest('.grid-product,.ec-footer'));
     if(!heading)continue;
     mark(root);
     if(!desktop.matches){
       mark(heading,'heading');
       const parents=new Set([...root.querySelectorAll('.grid-product')].map(card=>card.parentElement));
       for(const parent of parents){
         if(!parent||parent===root||!root.contains(parent)||parent.closest('.grid-product,.ec-footer'))continue;
         const children=[...parent.children].filter(e=>!e.matches('script,style,template')&&visible(e));
         if(children.length&&children.every(e=>e.matches('.grid-product')))mark(parent,'grid');
       }
     }
     for(const card of root.querySelectorAll('.grid-product')){
       for(const control of card.querySelectorAll('button,a,[role="button"]')){
         const t=norm(control.textContent),label=norm(control.getAttribute('aria-label'));
         const saved=/^(?:favorited|saved|remove from favorites?|unfavorite)$/i;
         const unsaved=/^(?:favorite|add to favorites?|save to favorites?|save|not favorited)$/i;
         const native=control.closest('.favorite-product__button-add,.favorite-product__button-saved');
         const state=saved.test(t)||saved.test(label)||native?.matches('.favorite-product__button-saved')?'saved':unsaved.test(t)||unsaved.test(label)||native?.matches('.favorite-product__button-add')?'unsaved':null;
         if(!state||!visible(control))continue;
         mark(control,'action',state);
         // Keep native action in its original DOM. Only use a flex footer if its
         // top-level card branch contains the favorite action and nothing else interactive.
         const inner=control.closest('.grid-product__wrap-inner');
         if(inner&&card.contains(inner)){
           let branch=control;
           while(branch.parentElement&&branch.parentElement!==inner)branch=branch.parentElement;
           const other=branch!==control&&[...branch.querySelectorAll('a,button,input,select,textarea,[role="button"]')].some(e=>e!==control&&!control.contains(e)&&!e.contains(control)&&visible(e));
           if(branch.parentElement===inner&&!other&&!branch.querySelector('.grid-product__image,.grid-product__title,.grid-product__price')&&branch!==control){
             mark(branch,'action-row');
             if([...inner.children].filter(visible).at(-1)===branch)mark(inner,'layout');
             for(let e=control.parentElement;e&&e!==branch;e=e.parentElement){
               if(!norm(e.textContent)||norm(e.textContent)===t)mark(e,'action-wrap');else break;
             }
           }else if(control.parentElement!==inner&&!other){
             const wrap=control.parentElement;
             if(wrap&&!wrap.querySelector('.grid-product__image,.grid-product__title,.grid-product__price')&&[...wrap.querySelectorAll('a,button,input,select,textarea,[role="button"]')].every(e=>e===control||control.contains(e)||e.contains(control)||!visible(e)))mark(wrap,'action-wrap');
           }
         }
         // Reset the positioning of decorative icon wrappers, not the label or native button.
         for(const svg of control.querySelectorAll('svg')){
           for(let e=svg.parentElement;e&&e!==control;e=e.parentElement){
             if(norm(e.textContent)||e.querySelector('button,a,input,select,textarea,[role="button"]')||e.querySelectorAll('svg').length!==1)break;
             mark(e,'icon');
           }
         }
       }
     }
     let count=null;
     for(const footer of root.querySelectorAll('.ec-footer')){
       const links=classes.map(c=>[...footer.querySelectorAll('a.'+c)].filter(visible));
       const fav=links[3][0],match=norm(fav?.textContent).match(/^favorites\s*\((\d+)\)$/i);
       if(match)count=Number(match[1]);
       // Only style the known five-link native layout, preserving link targets.
       if(links.some(l=>l.length!==1)||!footer.querySelector(':scope > .ec-footer__row')||!links.every(l=>l[0].closest('.ec-footer__cell')?.parentElement?.matches('.ec-footer__row')))continue;
       const cells=[...footer.querySelectorAll(':scope > .ec-footer__row > .ec-footer__cell')].filter(visible);
       if(cells.length!==5||new Set(links.map(l=>l[0].closest('.ec-footer__cell'))).size!==5)continue;
       mark(footer,'nav');
       for(const [link] of links){
         mark(link,'link');
         if(link.children.length===1&&link.firstElementChild.matches('.svg-icon')){
           const raw=norm([...link.childNodes].filter(n=>n.nodeType===3).map(n=>n.nodeValue).join(' '));
           if(raw)mark(link,'text',raw);
         }
       }
     }
     if(!root.querySelector('.grid-product')){
       const copy=[...root.querySelectorAll('p,h2,h3,div,span')].find(e=>!e.children.length&&visible(e)&&!e.closest('.ec-footer,button,a')&&emptyRx.test(norm(e.textContent)));
       if(copy){
         count=0;
         let panel=copy.closest('.ec-empty,.ec-empty-page,.ec-empty-state,[class*="empty-state"],[class*="empty-page"]');
         if(!panel||!root.contains(panel)||panel.contains(heading)||panel.querySelector('.ec-footer,.grid-product,form,input,iframe'))panel=copy.parentElement;
         if(panel&&panel!==root&&!panel.contains(heading)&&!panel.querySelector('.ec-footer,.grid-product,form,input,iframe')&&norm(panel.textContent).length<400){
           mark(panel,'empty');mark(copy,'empty-copy');
           const svg=panel.querySelector('svg');if(svg&&!svg.closest('a,button,[role="button"]'))mark(svg,'empty-icon');
         }
       }
     }
     // Use the native Favorites count, never guess the number from a partial grid.
     if(Number.isSafeInteger(count)&&count>=0){
       wantedCounts.add(root);
       let node=counts.get(root);
       if(!node||node.parentElement!==heading.parentElement||node.previousElementSibling!==heading){
         node?.remove();node=document.createElement('div');node.setAttribute(prefix+'-count','');node.setAttribute('aria-live','polite');heading.after(node);counts.set(root,node);
       }
       const label=count+' saved product'+(count===1?'':'s');
       if(node.textContent!==label)node.textContent=label;
     }
   }
   for(const [e,attrs] of marked)for(const a of attrs)if(!wanted.get(e)?.has(a))e.removeAttribute(a);
   marked=wanted;
   for(const [root,node] of counts)if(!wantedCounts.has(root)){node.remove();counts.delete(root);}
 }
 function schedule(){if(!disposed&&!frame)frame=requestAnimationFrame(render);}
 function start(){if(disposed)return;observer=new MutationObserver(()=>{if(desktop.matches||marked.size||document.querySelector('.ec-store'))schedule();});observer.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class','aria-label','aria-pressed','hidden']});desktop.addEventListener?.('change',schedule);window.addEventListener('pageshow',schedule);schedule();}
 window[key]={version:'favorites-responsive-v1.0',diagnostics:()=>({desktop:desktop.matches,pages:document.querySelectorAll('['+prefix+']').length,buttons:document.querySelectorAll('['+prefix+'-action]').length,nav:document.querySelectorAll('['+prefix+'-nav]').length,counts:counts.size}),dispose(){disposed=true;observer?.disconnect();if(frame)cancelAnimationFrame(frame);desktop.removeEventListener?.('change',schedule);window.removeEventListener('pageshow',schedule);for(const [e,attrs] of marked)for(const a of attrs)e.removeAttribute(a);marked.clear();for(const node of counts.values())node.remove();counts.clear();delete window[key];}};
 if(document.body)start();else document.addEventListener('DOMContentLoaded',start,{once:true});
})();

/* MAGMA Stage 6.2 — My Account page markers. Native auth, forms and navigation untouched. */
(function magmaAccount62(){
 'use strict';
 const key='__magmaAccount62';if(window[key])return;
 const prefix='data-magma-account62';
 const norm=s=>String(s||'').replace(/\s+/g,' ').trim();
 const visible=e=>!!e&&e.getClientRects().length>0&&getComputedStyle(e).visibility!=='hidden';
 const explicit='.ec-store__account-page,.ec-store__account-settings-page,.ecwid-productBrowser-AccountSettingsPage';
 const blocked='.ec-store__cart-page,.ec-store__checkout-page,.ec-store__product-page,.ec-store__category-page,.ec-store__search-page,.ec-store__favorites-page,.ec-store__orders-page,.ecwid-productBrowser-OrdersPage';
 const emailSelector="input[type='email'],input[autocomplete~='email']";
 const loginCopy=/^(?:sign in|log in|login|continue|send (?:me )?(?:a )?(?:sign[- ]in |login |log[- ]in )?link|sign in with email|send (?:a )?code|get (?:a )?sign[- ]in link)$/i;
 let marked=new Map(),observer,frame=0,disposed=false;
 function render(){
   frame=0;if(disposed)return;
   const wanted=new Map();
   function mark(e,k='',v=''){
     if(!e)return;
     const a=prefix+(k?'-'+k:'');if(!wanted.has(e))wanted.set(e,new Set());wanted.get(e).add(a);
     if(e.getAttribute(a)!==v)e.setAttribute(a,v);
   }
   const route=location.pathname+' '+location.hash;
   const accountRoute=/(?:^|\/|~)account(?:\/(?:settings|login|signin|sign-in))?\/?(?=$|[?#\s])/i.test(route);
   const otherAccountRoute=/(?:^|\/|~)account\/(?:orders?|favorites|wishlist|subscription|addresses)(?:\/|$|[?#\s])/i.test(route);
   if(!otherAccountRoute)for(const root of document.querySelectorAll('.ec-store')){
     if(root.matches(blocked)||root.closest('.ecwid-productBrowser-OrdersPage')||root.querySelector('.grid-product,.ec-cart,.ecwid-productBrowser-OrdersPage'))continue;
     const heading=[...root.querySelectorAll('h1,.ec-header-h1,[role="heading"][aria-level="1"]')].find(e=>visible(e)&&!e.closest('.ec-footer'));
     if(/^(?:my favorites|favorites|track orders|my orders|order history)$/i.test(norm(heading?.textContent)))continue;
     const official=root.matches(explicit)||root.closest('.ecwid-productBrowser-AccountSettingsPage')||root.querySelector('.ecwid-productBrowser-AccountSettingsPage');
     const knownHeading=/^(?:my account|account settings|your account|sign in(?: to your account)?|log in(?: to your account)?|login)$/i.test(norm(heading?.textContent));
     if(!official&&!(accountRoute&&knownHeading))continue;
     mark(root);
     // Style only a simple sign-in form after verifying its single email field and native submit.
     const emails=[...root.querySelectorAll(emailSelector)].filter(e=>visible(e)&&!e.closest('.ec-footer'));
     if(emails.length===1){
       const email=emails[0];
       const candidates=[];
       for(let e=email.parentElement;e&&e!==root;e=e.parentElement){
         if(e.contains(heading)||e.querySelector('.ec-footer,.grid-product,iframe'))break;
         const fields=[...e.querySelectorAll("input:not([type='hidden']),textarea,select")].filter(visible);
         if(fields.some(f=>f!==email&&!f.matches("input[type='password'],input[type='checkbox']")))break;
         const controls=[...e.querySelectorAll("button,input[type='submit'],[role='button']")].filter(c=>visible(c)&&(loginCopy.test(norm(c.textContent||c.value||c.getAttribute('aria-label')))||c.matches("button[type='submit'],input[type='submit']")));
         if(controls.length!==1)continue;
         if(e.matches('form,.ec-sign-in,.ec-login,.ec-account__sign-in,.ec-account__login')||e.querySelector('form'))candidates.push({panel:e,submit:controls[0]});
       }
       const found=candidates[0];
       if(found&&(knownHeading||loginCopy.test(norm(found.submit.textContent||found.submit.value)))){mark(found.panel,'panel');mark(found.submit,'submit');}
     }
     // Only known account-specific native section containers; no DOM relocation.
     for(const e of root.querySelectorAll('.ec-account__settings,.ec-account__profile,.ec-account__addresses,.ec-account__section,.ec-account-settings__section')){
       if(visible(e)&&!e.contains(heading)&&!e.querySelector('.ec-footer,.grid-product,iframe')&&!e.closest('[data-magma-account62-panel]'))mark(e,'section');
     }
     for(const link of root.querySelectorAll('.ec-footer a:is(.footer__link--all-products,.footer__link--my-account,.footer__link--track-order,.footer__link--favorites,.footer__link--shopping-cart)')){
       if(link.children.length===1&&link.firstElementChild.matches('.svg-icon')){
         const label=norm([...link.childNodes].filter(n=>n.nodeType===3).map(n=>n.nodeValue).join(' '));
         if(label)mark(link,'label',label);
       }
     }
   }
   for(const [e,attrs] of marked)for(const a of attrs)if(!wanted.get(e)?.has(a))e.removeAttribute(a);
   marked=wanted;
 }
 function schedule(){if(!disposed&&!frame)frame=requestAnimationFrame(render);}
 function start(){
   if(disposed)return;
   observer=new MutationObserver(schedule);
   observer.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class','hidden','aria-label']});
   window.addEventListener('hashchange',schedule);window.addEventListener('popstate',schedule);window.addEventListener('pageshow',schedule);schedule();
 }
 window[key]={version:'account-v1.0',diagnostics:()=>({pages:document.querySelectorAll('['+prefix+']').length,panels:document.querySelectorAll('['+prefix+'-panel]').length,sections:document.querySelectorAll('['+prefix+'-section]').length}),dispose(){disposed=true;observer?.disconnect();if(frame)cancelAnimationFrame(frame);window.removeEventListener('hashchange',schedule);window.removeEventListener('popstate',schedule);window.removeEventListener('pageshow',schedule);for(const [e,attrs] of marked)for(const a of attrs)e.removeAttribute(a);marked.clear();delete window[key];}};
 if(document.body)start();else document.addEventListener('DOMContentLoaded',start,{once:true});
})();

/* MAGMA account V1.2 — independent native sidebar and content detection. */
(function magmaAccount63(){
 'use strict';
 const key='__magmaAccount63';if(window[key])return;
 const prefix='data-magma-account63';
 const norm=s=>String(s||'').replace(/\s+/g,' ').trim();
 const visible=e=>{if(!e)return false;const b=e.getBoundingClientRect(),c=getComputedStyle(e);return b.width>2&&b.height>2&&c.visibility!=='hidden'&&c.display!=='none'&&c.opacity!=='0';};
 const blocked='.ec-store__cart-page,.ec-store__checkout-page,.ec-store__product-page,.ec-store__category-page,.ec-store__search-page,.ec-store__favorites-page';
 const official='.ec-store__account-page,.ec-store__account-settings-page,.ecwid-productBrowser-AccountSettingsPage';
 let marked=new Map(),labels=new Map(),frame=0,observer,disposed=false,serial=0;
 function exact(root,rx,allowControls=false){
   const items=[...root.querySelectorAll('h1,h2,h3,h4,h5,h6,[role="heading"],div,span,p,strong,b')].filter(e=>!e.closest('.ec-footer')&&(allowControls||!e.closest('button,a,[role="button"]'))&&norm(e.textContent).length<120&&rx.test(norm(e.textContent))&&visible(e));
   return items.find(e=>!items.some(other=>other!==e&&e.contains(other)))||null;
 }
 function ancestor(nodes,root){
   if(!nodes.length)return null;let e=nodes[0].parentElement;
   while(e&&e!==root&&!nodes.every(n=>e.contains(n)))e=e.parentElement;
   return e&&e!==root&&root.contains(e)?e:null;
 }
 function render(){
   frame=0;if(disposed)return;
   const wanted=new Map(),wantedLabels=new Set();
   function mark(e,k='',v=''){if(!e)return;const a=prefix+(k?'-'+k:'');if(!wanted.has(e))wanted.set(e,new Set());wanted.get(e).add(a);if(e.getAttribute(a)!==v)e.setAttribute(a,v);}
   function addLabel(input,copy){
     let container=input.closest('.form-control')||input.parentElement;
     if(!container||!container.parentElement||container.querySelectorAll('input:not([type="hidden"])').length>1)container=input;
     const native=[...(input.labels||[])].filter(l=>!l.hasAttribute(prefix+'-label'));
     const existing=native.find(l=>visible(l)&&norm(l.textContent).length>0&&l.getBoundingClientRect().height>8);
     if(existing){mark(existing,'native-label');return;}
     wantedLabels.add(input);let rec=labels.get(input);
     if(!rec){const el=document.createElement('label');el.setAttribute(prefix+'-label','');el.textContent=copy;const old=input.id;if(!old){let id;do{id='magma-account-field-'+(++serial);}while(document.getElementById(id));input.id=id;}el.htmlFor=input.id;rec={el,old,assigned:input.id};labels.set(input,rec);}
     if(rec.el.parentElement!==container.parentElement||rec.el.nextElementSibling!==container)container.before(rec.el);
   }
   for(const root of document.querySelectorAll('.ec-store')){
     if(root.matches(blocked))continue;
     const account=exact(root,/^(?:my )?account$/i);
     const cart=exact(root,/^shopping cart$/i),fav=exact(root,/^favorites$/i),reviews=exact(root,/^reviews$/i)||root.querySelector('[data-magma-account17-guest-reviews] [data-magma-account63-section-heading], [data-magma-account17-guest-reviews] [data-magma-account17-icon]');
     const route=/(?:^|\/|~)account(?:\/(?:settings|login|signin|sign-in|orders))?\/?(?=$|[?#\s])/i.test(location.pathname+' '+location.hash);
     const recognized=root.hasAttribute('data-magma-account62')||root.matches(official)||root.closest(official)||!!root.querySelector('.ecwid-productBrowser-AccountSettingsPage')||route;
     if(!recognized&&!(account&&cart&&fav&&reviews))continue;
     if(!account&&!(cart&&fav&&reviews))continue;
     const leftNodes=[account,cart,fav,reviews].filter(Boolean);
     const pass=[...root.querySelectorAll("input[type='password']")].find(visible);
     const orderTitle=exact(root,/^(?:orders|order history)$/i);
     const registerTitle=exact(root,/^create (?:an|new) account$/i);
      const signTitle=registerTitle||exact(root,/^sign in$/i);
     const orderRef=exact(root,/^order\s*#\S+(?:\s.*)?$/i);
     const support=exact(root,/^(?:have questions\?\s*contact us|need help with your order\?|order support)$/i);
     const guest=!!pass||!!signTitle||!!exact(root,/^(?:guest account|welcome to magma)$/i);
     mark(root,'',guest?'guest':'signed-in');
     if(account)mark(account,'heading');
     // Identify sidebar independently; the sign-in panel may be hidden on mobile.
     let left=ancestor(leftNodes,root);
     if(left&&left.querySelector('.ec-footer'))left=null;
     const emailSel="input[type='email'],input[autocomplete~='email'],input[autocomplete~='username'],input[name*='email' i],input[name*='login' i]";
     let email=[...root.querySelectorAll(emailSel)].find(visible);
     let form=null;
     if(pass){form=pass.closest('form')||ancestor([pass,email].filter(Boolean),root);if(!email&&form)email=[...form.querySelectorAll("input[type='text'],input:not([type])")].find(visible);}
     const action=[...root.querySelectorAll('button,input[type="submit"],[role="button"]')].find(e=>visible(e)&&/^(?:sign in|register|create (?:an|new) account)$/i.test(norm(e.textContent||e.value))&&(!left||!left.contains(e)));
     const rightNodes=guest?[signTitle,pass,email,action].filter(e=>e&&(!left||!left.contains(e))):[orderTitle,orderRef,support].filter(Boolean);
     let right=ancestor(rightNodes,root);
     if(right&&right.querySelector('.ec-footer'))right=null;
     if(left&&right&&!left.contains(right)&&!right.contains(left)){
       const common=ancestor([left,right],root)||root;
       const branch=e=>{while(e.parentElement&&e.parentElement!==common)e=e.parentElement;return e;};
       const l=branch(left),rr=branch(right);
       if(l!==rr&&!l.querySelector('.ec-footer')&&!rr.querySelector('.ec-footer')){left=l;right=rr;}
     }
     if(left)mark(left,'left');
     if(right&&(!left||!left.contains(right)&&!right.contains(left)))mark(right,'right');
     if(signTitle&&(!left||!left.contains(signTitle)))mark(signTitle,'heading');
     if(orderTitle)mark(orderTitle,'heading');
     const sideHeads=[cart,fav,reviews].filter(Boolean);
     for(const h of sideHeads){
       mark(h,'section-heading');let e=h.parentElement;
       while(e&&e!==root&&e!==left&&!e.contains(account)&&!sideHeads.some(x=>x!==h&&e.contains(x))){
         if(norm(e.textContent).length>norm(h.textContent).length+2&&!e.querySelector('.ec-footer')){mark(e,'side-section');break;}e=e.parentElement;
       }
     }
     if(guest){
       if(pass){mark(pass,'field');addLabel(pass,'Password');}
       if(email){mark(email,'field');addLabel(email,'Email Address');}
        if(registerTitle&&right&&right.contains(registerTitle)){
          mark(right,'registration');
          const additional=[...right.querySelectorAll('input[type="text"],input:not([type])')].filter(e=>e!==email&&visible(e)&&!e.disabled&&!e.closest('[aria-hidden="true"],[hidden]')&&!/honeypot|captcha|trap|website/i.test([e.name,e.id,e.autocomplete].join(' ')));
          for(const field of additional){
            const hint=[field.name,field.id,field.autocomplete,field.getAttribute('aria-label'),field.placeholder,...[...(field.labels||[])].filter(l=>!l.hasAttribute(prefix+'-label')).map(l=>l.textContent)].join(' ');
            const label=/given.?name|first.?name/i.test(hint)?'First Name':/family.?name|last.?name|surname/i.test(hint)?'Last Name':/full.?name|\bname\b|customer.?name/i.test(hint)?'Full Name':additional.length===1?'Full Name':null;
            if(label){mark(field,'field');addLabel(field,label);}
          }
        }
       if(action)mark(action,'submit');
       for(const e of root.querySelectorAll('a,button,[role="button"]'))if(visible(e)&&/^(forgot your password\?|forgot password\?|create new account|create an account)$/i.test(norm(e.textContent)))mark(e,'auth-link');
     }else{
       if(support)mark(support,'support-heading');
       const scope=right||root;
       const orders=[...scope.querySelectorAll('div,span,strong,b,h2,h3,h4')].filter(e=>visible(e)&&/^order\s*#\S+/i.test(norm(e.textContent))&&norm(e.textContent).length<110);
       for(const h of orders.filter(e=>!orders.some(x=>x!==e&&e.contains(x)))){mark(h,'order-heading');for(let e=h.parentElement;e&&e!==scope;e=e.parentElement){
         if(e.contains(orderTitle)||e.contains(support)||e.querySelector('.ec-footer'))break;
         if(e.querySelector('img')&&/buy again|more actions/i.test(norm(e.textContent))){mark(e,'order');break;}
       }}
       for(const e of scope.querySelectorAll('span,div,strong,b'))if(!e.children.length&&visible(e)&&/^(paid|delivered|shipped|awaiting payment|processing|ready for pickup|cancelled|canceled)$/i.test(norm(e.textContent)))mark(e,'status',norm(e.textContent).toLowerCase());
       for(const b of scope.querySelectorAll('button,a,[role="button"]'))if(visible(b)&&/^(buy again|more actions|view details)$/i.test(norm(b.textContent)))mark(b,'order-action');
       const pickup=exact(scope,/^(?:pickup|store pickup)$/i);if(pickup)mark(pickup,'support-heading');
     }

     // V1.4: account-specific copy only; edit existing text nodes, not native controls.
     const copyMap=new Map([
       ['account','My Account'],['orders','Order History'],
       ['sign in','Sign In'],['shopping cart','Shopping Cart'],
       ['guest account','Welcome to MAGMA'],['you are not signed in','Manage your orders and saved items in one place.'],['not signed in','Manage your orders and saved items in one place.'],['sign in or create an account.','Manage your orders and saved items in one place.'],
       ['your shopping cart is empty','Your cart is empty.'],
       ['you haven’t favorited anything yet','No saved items yet.'],
       ["you haven't favorited anything yet",'No saved items yet.'],
       ['you don’t have any products waiting for reviews. buy something from the store and share your thoughts.','No products awaiting review.'],
       ["you don't have any products waiting for reviews. buy something from the store and share your thoughts.",'No products awaiting review.'],
       ['enter your email and password to sign in to your account.','Sign in to view your orders and manage your account.'],
       ['forgot your password?','Forgot Password?'],['create new account','Create an Account'],
       ['view favorites','View Favorites'],['have another account?','Switch accounts?'],
       ['pickup','Store Pickup'],['where to pick up the order:','Pickup Location'],
       ['store hours:','Store Hours'],['buy again','Buy Again'],
       ['view details','View Details'],['total','Order Total'],
       ['have questions? contact us','Order Support'],['need help with your order?','Order Support']
     ]);
     const muted=new Set(['manage your orders and saved items in one place.','sign in or create an account.','not signed in','your cart is empty.','no saved items yet.','no products awaiting review.','sign in to view your orders and manage your account.','switch accounts?']);
     for(const panel of [left,right].filter(Boolean)){
       const walker=document.createTreeWalker(panel,NodeFilter.SHOW_TEXT);
       const nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);
       for(const node of nodes){
         const el=node.parentElement;if(!el||el.closest('.ec-footer,.ec-breadcrumbs,.breadcrumbs,script,style,textarea,select,option,[contenteditable]'))continue;
         const raw=node.nodeValue||'',old=norm(raw).toLowerCase(),replacement=copyMap.get(old);
         if(replacement&&raw.trim()!==replacement)node.nodeValue=raw.replace(raw.trim(),replacement);
         const now=norm(node.nodeValue).toLowerCase();
         // Only mark a standalone label; never reflow an entire native action.
         if(norm(el.textContent).toLowerCase()!==now)continue;
         if(muted.has(now))mark(el,now.startsWith('sign in to view')?'intro':'muted-copy');
         if(/^(pickup location|store hours):?$/i.test(now))mark(el,'detail-label');
         if(/^order total$/i.test(now))mark(el,'total-label');
         if(/^published\s*\(\d+\)$/i.test(now))mark(el,'review-count');
         if(/^\d+\s+items?$/i.test(now))mark(el,'item-count');
         if(/^view favorites$/i.test(now))mark(el,'favorites-link');
         if(/^[^\s@]+@[^\s@]+\.[^\s@]+$/i.test(now)&&panel===left&&!el.closest('a[href^="mailto:"]'))mark(el,'profile-email');
         if(/^(?:phone|email):\s*.+/i.test(now)&&panel===right)mark(el,'contact-line');
       }
       // A single native text element can contain several text nodes. Handle
       // only exact, non-interactive, childless copy to preserve links and form bindings.
       for(const el of panel.querySelectorAll('p,span,div')){
         if(el.children.length||el.closest('a,button,[role="button"],.ec-breadcrumbs,.breadcrumbs,.ec-footer,[contenteditable]'))continue;
         const t=norm(el.textContent).toLowerCase(),replacement=copyMap.get(t);
         if(replacement&&el.textContent.trim()!==replacement&&el.childNodes.length===1&&el.firstChild.nodeType===3)el.firstChild.nodeValue=replacement;
       }
     }
     if(right&&guest){
       const links=[...right.querySelectorAll('a,button,[role="button"]')].filter(e=>visible(e)&&/^(forgot password\?|forgot your password\?|create an account|create new account)$/i.test(norm(e.textContent)));
       if(links.length===2){
         const row=ancestor(links,right);
         if(row&&!row.querySelector('input,select,textarea')&&[...row.querySelectorAll('a,button,[role="button"]')].filter(visible).every(e=>links.includes(e)))mark(row,'auth-row');
       }
     }
     if(right&&!guest){
       const dateRx=/^(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\s+\d{1,2},\s+\d{4}(?:\s+\d{1,2}:\d{2}\s*(?:AM|PM))?$/i;
       const dateEls=[...right.querySelectorAll('time,span,div,p')].filter(e=>visible(e)&&!e.closest('.ec-footer')&&dateRx.test(norm(e.textContent)));
       for(const d of dateEls.filter(e=>!dateEls.some(x=>x!==e&&e.contains(x))))mark(d,'order-date');
       // Reflow only verified header rows with three distinct direct branches.
       for(const ref of right.querySelectorAll('[data-magma-account63-order-heading]')){
         for(const d of dateEls){
           const row=ancestor([ref,d],right);if(!row||row.querySelector('img,button,input')||norm(row.textContent).length>125)continue;
           const branch=e=>{while(e.parentElement&&e.parentElement!==row)e=e.parentElement;return e;};
           const rb=branch(ref),db=branch(d),kids=[...row.children].filter(visible);
           if(rb===db||kids.length!==3||!kids.includes(rb)||!kids.includes(db))continue;
           const pb=kids.find(e=>e!==rb&&e!==db);
           if(!/^(?:US\s*)?\$\s*[\d,.]+$/.test(norm(pb?.textContent)))continue;
           mark(row,'order-meta');mark(rb,'order-number-cell');mark(db,'order-date-cell');mark(pb,'order-price-cell');break;
         }
       }
     }

   }
   for(const [e,attrs] of marked)for(const a of attrs)if(!wanted.get(e)?.has(a))e.removeAttribute(a);marked=wanted;
   for(const [input,rec] of labels)if(!wantedLabels.has(input)){rec.el.remove();if(!rec.old&&input.id===rec.assigned)input.removeAttribute('id');labels.delete(input);}
 }
 function schedule(){if(!disposed&&!frame)frame=requestAnimationFrame(render);}
 function start(){if(disposed)return;observer=new MutationObserver(schedule);observer.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class','hidden','aria-label']});window.addEventListener('pageshow',schedule);window.addEventListener('hashchange',schedule);window.addEventListener('popstate',schedule);window.addEventListener('resize',schedule);schedule();}
 window[key]={version:'account-v1.4',diagnostics:()=>({pages:document.querySelectorAll('['+prefix+']').length,left:document.querySelectorAll('['+prefix+'-left]').length,right:document.querySelectorAll('['+prefix+'-right]').length,labels:labels.size,fields:document.querySelectorAll('['+prefix+'-field]').length,orders:document.querySelectorAll('['+prefix+'-order]').length}),dispose(){disposed=true;observer?.disconnect();if(frame)cancelAnimationFrame(frame);for(const event of ['pageshow','hashchange','popstate','resize'])window.removeEventListener(event,schedule);for(const [e,attrs] of marked)for(const a of attrs)e.removeAttribute(a);for(const [input,rec] of labels){rec.el.remove();if(!rec.old&&input.id===rec.assigned)input.removeAttribute('id');}marked.clear();labels.clear();delete window[key];}};
 if(document.body)start();else document.addEventListener('DOMContentLoaded',start,{once:true});
})();


/* MAGMA mobile V1.5 — native shortcut alignment and account/cart copy markers.
 * Presentation only. No link targets, order data, authentication or checkout state changes.
 */
(function magmaMobileAccountUtility15(){
 'use strict';
 const key='__magmaMobileAccountUtility15';if(window[key])return;
 const mobile=matchMedia('(max-width:767.98px)'),prefix='data-magma-mobile15';
 const norm=s=>String(s||'').replace(/\s+/g,' ').trim();
 const visible=e=>!!e&&e.getClientRects().length>0&&getComputedStyle(e).visibility!=='hidden';
 const types={'footer__link--all-products':'Search Products','footer__link--my-account':'My Account','footer__link--track-order':'Track Orders','footer__link--favorites':'Favorites','footer__link--shopping-cart':'Shopping Cart'};
 const navSel=Object.keys(types).map(c=>'a.'+c).join(',');
 let marks=new Map(),observer,frame=0,disposed=false;
 function render(){
  frame=0;if(disposed)return;
  const wanted=new Map();
  function mark(e,k,v=''){if(!e)return;const a=prefix+'-'+k;if(!wanted.has(e))wanted.set(e,new Set());wanted.get(e).add(a);if(e.getAttribute(a)!==v)e.setAttribute(a,v);}
  if(mobile.matches)for(const root of document.querySelectorAll('.ec-store')){
   const cart=root.matches('.ec-store__cart-page:not(.ec-store__checkout-page)');
   for(const footer of root.querySelectorAll('.ec-footer')){
    for(const link of footer.querySelectorAll(navSel)){
     const type=Object.keys(types).find(c=>link.classList.contains(c));if(!type)continue;
     const raw=norm(link.textContent),count=raw.match(/\(\s*(\d+)\s*\)/);
     const label=cart?({'footer__link--my-account':'Account','footer__link--track-order':'Orders','footer__link--all-products':'Search','footer__link--shopping-cart':'Cart'}[type]||types[type]):types[type];
     mark(link,'shortcut',type);
     // Only replace visual text if native accessible text is still present.
     if(raw&&link.children.length===1&&link.firstElementChild.matches('.svg-icon'))mark(link,'nav-label',label+(count&&/favorites|shopping-cart/.test(type)?' ('+count[1]+')':''));
    }
   }
   if(cart){
    const scope=root.querySelector('.ec-cart');if(!scope)continue;
    for(const e of scope.querySelectorAll('p,span,div')){
     if(e.closest('.ec-cart-item,.ec-footer,button,a,[role="button"],label')||!visible(e))continue;
     const t=norm(e.textContent);
     if(/^(?:order status updates will be sent to the email address specified in your account\.|we’ll send order updates to this email\.|we'll send order updates to this email\.)$/i.test(t)&&![...e.children].some(x=>norm(x.textContent)===t))mark(e,'email-copy');
    }
    for(const e of scope.querySelectorAll('a,button,[role="button"]'))if(visible(e)&&/^change email$/i.test(norm(e.textContent)))mark(e,'change-email');
   }
   if(!root.hasAttribute('data-magma-account63'))continue;
   const left=root.querySelector('[data-magma-account63-left]'),right=root.querySelector('[data-magma-account63-right]');
   for(const panel of [left,right].filter(Boolean)){
    for(const e of panel.querySelectorAll('p,div,span,strong,b,h1,h2,h3,h4')){
     if(!visible(e)||e.closest('.ec-footer,.ec-breadcrumbs,.breadcrumbs,button,a,[role="button"],label'))continue;
     const t=norm(e.textContent);
     if(!t||t.length>220||[...e.children].some(x=>norm(x.textContent)===t))continue;
     if(/^(?:enter your email and password to sign in to your account\.|sign in to view your orders and manage your account\.)$/i.test(t))mark(e,'intro');
     if(/^(?:you are not signed in|not signed in|your shopping cart is empty|your cart is empty\.|you haven[’']t favorited anything yet|no saved items yet\.|you don[’']t have any products waiting for reviews\. buy something from the store and share your thoughts\.|no products awaiting review\.)$/i.test(t))mark(e,'secondary');
     if(/^(?:where to pick up the order:|pickup location|store hours:?)$/i.test(t))mark(e,'detail-label');
     if(/^(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{1,2},\s+\d{4}(?:\s+\d{1,2}:\d{2}\s*(?:AM|PM))?$/i.test(t))mark(e,'date');
     if(/^(?:phone|email):\s*.+$/i.test(t)&&panel===right)mark(e,'contact');
     if(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(t))mark(e,'email');
    }
    if(panel===right){
     const links=[...panel.querySelectorAll('a,button,[role="button"]')].filter(e=>visible(e)&&/^(?:forgot (?:your )?password\?|create (?:new|an) account)$/i.test(norm(e.textContent)));
     for(const link of links){
      mark(link,'auth-link');
      let e=link.parentElement;
      if(e&&e!==panel&&norm(e.textContent)===norm(link.textContent)&&!e.querySelector('input,select,textarea'))mark(e,'auth-wrap');
     }
     if(links.length===2){
      let row=links[0].parentElement;while(row&&row!==panel&&!row.contains(links[1]))row=row.parentElement;
      if(row&&row!==panel&&!row.querySelector('input,select,textarea')&&[...row.querySelectorAll('a,button,[role="button"]')].filter(visible).every(e=>links.includes(e)))mark(row,'auth-row');
     }
     for(const e of panel.querySelectorAll('a[href^="mailto:"],a[href^="tel:"]'))mark(e,'contact-link');
    }
   }
  }
  for(const [e,attrs] of marks)for(const a of attrs)if(!wanted.get(e)?.has(a))e.removeAttribute(a);marks=wanted;
 }
 function schedule(){if(!disposed&&!frame)frame=requestAnimationFrame(render);}
 function start(){if(disposed)return;observer=new MutationObserver(schedule);observer.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class','hidden','aria-current']});mobile.addEventListener?.('change',schedule);window.addEventListener('pageshow',schedule);schedule();}
 window[key]={version:'mobile-account-utility-v1.5',diagnostics:()=>({mobile:mobile.matches,shortcuts:document.querySelectorAll('['+prefix+'-shortcut]').length,accountPanels:document.querySelectorAll('[data-magma-account63-left],[data-magma-account63-right]').length,emailCopy:document.querySelectorAll('['+prefix+'-email-copy]').length}),dispose(){disposed=true;observer?.disconnect();if(frame)cancelAnimationFrame(frame);mobile.removeEventListener?.('change',schedule);window.removeEventListener('pageshow',schedule);for(const [e,attrs] of marks)for(const a of attrs)e.removeAttribute(a);marks.clear();delete window[key];}};
 if(document.body)start();else document.addEventListener('DOMContentLoaded',start,{once:true});
})();

/* MAGMA Account V1.6 — verified native groups, actions and popup presentation only. */
(function magmaAccount16(){
 'use strict';
 const key='__magmaAccount16';if(window[key])return;
 const prefix='data-magma-account16',old='data-magma-account63';
 const norm=s=>String(s||'').replace(/\s+/g,' ').trim();
 const visible=e=>!!e&&e.getClientRects().length>0&&getComputedStyle(e).visibility!=='hidden';
 const controls='button,a,[role="button"],[role="menuitem"]';
 let marks=new Map(),observer,frame=0,disposed=false;
 function leaf(scope,rx){return [...scope.querySelectorAll('h1,h2,h3,h4,p,span,div,strong,b,small')].find(e=>(visible(e)||e.hasAttribute('data-magma-account17-redundant-pickup-label'))&&rx.test(norm(e.textContent))&&![...e.children].some(c=>rx.test(norm(c.textContent))));}
 function common(nodes,stop){if(nodes.length<2)return null;let p=nodes[0].parentElement;while(p&&p!==stop&&!nodes.every(n=>p.contains(n)))p=p.parentElement;return p&&p!==stop?p:null;}
 function render(){
  frame=0;if(disposed)return;const wanted=new Map();
  function mark(e,k,v=''){if(!e)return;const a=prefix+'-'+k;if(!wanted.has(e))wanted.set(e,new Set());wanted.get(e).add(a);if(e.getAttribute(a)!==v)e.setAttribute(a,v);}
  function textChange(scope,from,to){const w=document.createTreeWalker(scope,NodeFilter.SHOW_TEXT);while(w.nextNode()){const n=w.currentNode,e=n.parentElement;if(e&&!e.closest('script,style,input,textarea,select,option,[contenteditable],.ec-footer,.ec-breadcrumbs,.breadcrumbs')&&norm(n.nodeValue)===from)n.nodeValue=n.nodeValue.replace(n.nodeValue.trim(),to);}}
  let hasOrders=false;
  for(const root of document.querySelectorAll('.ec-store['+old+']')){
   const left=root.querySelector('['+old+'-left]'),right=root.querySelector('['+old+'-right]');
   if(left){
    const profile=leaf(left,/^(?:guest account|welcome to magma)$/i)||left.querySelector('['+old+'-profile-email]');
    if(profile){let p=profile.parentElement;while(p&&p!==left&&!p.querySelector(controls)&&!p.querySelector('svg'))p=p.parentElement;if(p&&p!==left&&!p.querySelector('['+old+'-side-section],['+old+'-heading]')&&norm(p.textContent).length<220)mark(p,'profile');}
    const sections=[...left.querySelectorAll('['+old+'-side-section]')];
    for(const section of sections){
     if(!visible(section))continue;const h=section.querySelector('['+old+'-section-heading]');
     if(h)mark(section,'section',norm(h.textContent).toLowerCase());
    }
    textChange(left,'Your cart is empty.','Your cart is currently empty.');
    textChange(left,'No products awaiting review.','No reviews pending.');
    for(const e of left.querySelectorAll('a,span,div')){
     if(e.children.length||!visible(e))continue;
     const m=norm(e.textContent).match(/^Published\s*\((\d+)\)$/i);
     if(m&&e.childNodes.length===1&&e.firstChild.nodeType===3)e.firstChild.nodeValue=m[1]+' published review'+(m[1]==='1'?'':'s');
    }
   }
   if(!right)continue;
   const guest=root.getAttribute(old)==='guest';
   if(guest){
    textChange(right,'Sign in to view your orders and manage your account.','Access your orders and manage your account.');
    for(const e of right.querySelectorAll('p,div,span'))if(!e.children.length&&norm(e.textContent)==='Access your orders and manage your account.')mark(e,'intro');
    const auth=[...right.querySelectorAll(controls)].filter(e=>visible(e)&&/^(forgot (?:your )?password\?|create (?:new|an) account)$/i.test(norm(e.textContent)));
    const row=common(auth,right);
    if(row&&!row.querySelector('input,select,textarea')&&[...row.querySelectorAll(controls)].filter(visible).every(e=>auth.includes(e)))mark(row,'auth-row');
    continue;
   }
   hasOrders=true;
   const buttons=[...right.querySelectorAll(controls)].filter(e=>visible(e)&&/^(buy again|more actions|view details)$/i.test(norm(e.textContent)));
   for(const b of buttons)mark(b,'action',norm(b.textContent).toLowerCase().replace(/\s+/g,'-'));
   const buys=buttons.filter(e=>/^buy again$/i.test(norm(e.textContent))),mores=buttons.filter(e=>/^more actions$/i.test(norm(e.textContent)));
   for(const buy of buys){
    for(const more of mores){
     const row=common([buy,more],right);
     if(!row||row.querySelector('img,input,textarea')||norm(row.textContent).length>130||[...row.querySelectorAll(controls)].filter(visible).some(e=>!([buy,more].includes(e)||buy.contains(e)||more.contains(e)||/print order/i.test(norm(e.textContent)))))continue;
     const branch=e=>{while(e.parentElement&&e.parentElement!==row)e=e.parentElement;return e;};
     const a=branch(buy),b=branch(more);if(a!==b){mark(row,'actions');mark(a,'action-cell');mark(b,'action-cell');break;}
    }
   }
   const pickup=leaf(right,/^store pickup$/i),loc=leaf(right,/^pickup location$/i),hours=leaf(right,/^store hours:?$/i),support=leaf(right,/^(?:need help with your order\?|order support)$/i);
   if(pickup)mark(pickup,'pickup-title');
   if(loc)mark(loc,'detail-label');if(hours)mark(hours,'detail-label');
   const details=common([pickup,loc,hours].filter(Boolean),right);
   if(details&&!details.querySelector('img,input,button')&&!details.contains(support)&&!details.querySelector('['+old+'-order-heading]')&&norm(details.textContent).length<550)mark(details,'pickup');
   if(support){mark(support,'support-title');let p=support.parentElement;while(p&&p!==right&&!/phone:|email:/i.test(norm(p.textContent)))p=p.parentElement;if(p&&p!==right&&!p.querySelector('img,['+old+'-order-heading]')&&!p.contains(pickup))mark(p,'support');}
   for(const e of right.querySelectorAll('p,div,span')){
    if(!visible(e)||e.children.length||e.closest(controls))continue;
    if(/^(?:daily from )?\d{1,2}(?::\d{2})?\s*(?:AM|PM)\s*(?:to|–|-)\s*\d{1,2}(?::\d{2})?\s*(?:AM|PM)$/i.test(norm(e.textContent)))mark(e,'hours');
    if(/^(?:phone|email):\s*.+/i.test(norm(e.textContent)))mark(e,'contact');
   }
   for(const meta of right.querySelectorAll('['+old+'-order-meta]'))mark(meta,'order-meta');
   for(const card of right.querySelectorAll('['+old+'-order]'))mark(card,'order-card');
  }
  if(hasOrders){
   // Ecwid may portal its order action popup outside the store. Identify only the Print order menu.
   for(const el of document.querySelectorAll('a,button,[role="menuitem"],li,div,span')){
    if(!visible(el)||!/^print order$/i.test(norm(el.textContent))||[...el.children].some(c=>/^print order$/i.test(norm(c.textContent))))continue;
    const item=el.closest('a,button,[role="menuitem"],li')||el;mark(item,'menu-item');
    let menu=item.closest('[role="menu"],[class*="dropdown__menu"],[class*="dropdown__content"],[class*="popover__content"],[class*="popup__content"],[class*="context-menu"]');
    if(!menu){let p=item.parentElement;for(let n=0;p&&n<4;n++,p=p.parentElement){if(p.matches('body,.ec-store')||p.hasAttribute(old+'-right')||p.querySelector('input,img')||norm(p.textContent).length>180)break;const st=getComputedStyle(p);if(/absolute|fixed/.test(st.position)||/dropdown|popover|popup|menu/i.test(String(p.className))){menu=p;break;}}}
    if(menu&&!menu.matches('.ec-store,body')&&!menu.hasAttribute(old+'-right'))mark(menu,'menu');
   }
  }
  for(const [e,attrs] of marks)for(const a of attrs)if(!wanted.get(e)?.has(a))e.removeAttribute(a);marks=wanted;
 }
 function schedule(){if(!disposed&&!frame)frame=requestAnimationFrame(render);}
 function start(){if(disposed)return;observer=new MutationObserver(schedule);observer.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class','hidden','aria-expanded',old,old+'-left',old+'-right']});window.addEventListener('pageshow',schedule);window.addEventListener('resize',schedule);schedule();}
 window[key]={version:'account-v1.6',diagnostics:()=>({actions:document.querySelectorAll('['+prefix+'-action]').length,menus:document.querySelectorAll('['+prefix+'-menu]').length,sections:document.querySelectorAll('['+prefix+'-section]').length}),dispose(){disposed=true;observer?.disconnect();if(frame)cancelAnimationFrame(frame);window.removeEventListener('pageshow',schedule);window.removeEventListener('resize',schedule);for(const [e,attrs] of marks)for(const a of attrs)e.removeAttribute(a);marks.clear();delete window[key];}};
 if(document.body)start();else document.addEventListener('DOMContentLoaded',start,{once:true});
})();

/* MAGMA Account V1.7 — identity actions, native order controls, compact mobile groups. */
(function magmaAccount17(){
 'use strict';
 const key='__magmaAccount17';if(window[key])return;
 const old='data-magma-account63',prev='data-magma-account16',prefix='data-magma-account17';
 const norm=s=>String(s||'').replace(/\s+/g,' ').trim();
 const visible=e=>!!e&&e.getClientRects().length>0&&getComputedStyle(e).visibility!=='hidden';
 const interactive='a,button,[role="button"],[role="menuitem"],input[type="button"],input[type="submit"]';
 let marks=new Map(),proxies=new Map(),observer,frame=0,disposed=false;
 function exact(scope,rx){return [...scope.querySelectorAll('h1,h2,h3,h4,p,div,span,strong,b,a,button,label')].filter(e=>(visible(e)||e.hasAttribute(prefix+'-redundant-pickup-label'))&&!e.closest('.ec-footer,[data-magma-account17-proxy]')&&rx.test(norm(e.textContent))&&!Array.from(e.children).some(c=>rx.test(norm(c.textContent))));}
 function common(nodes,stop){if(nodes.length<2)return null;let p=nodes[0].parentElement;while(p&&p!==stop&&!nodes.every(n=>p.contains(n)))p=p.parentElement;return p&&p!==stop?p:null;}
 function action(node,scope,rx){
  const native=node.closest(interactive);
  if(native&&scope.contains(native)&&rx.test(norm(native.textContent||native.value)))return native;
  let chosen=node,p=node.parentElement;
  for(let i=0;p&&p!==scope&&i<4;i++,p=p.parentElement){
   if(!rx.test(norm(p.textContent))||p.querySelector('input,textarea,select,[data-magma-account16-menu],[role="menu"]'))break;
   if(p.querySelector(interactive)&&!p.contains(chosen))break;
   if(p.matches('[role="button"],[tabindex],.ec-link,[class*="dropdown"],[class*="action"],[class*="link"],[class*="button"]')||p.querySelector('svg,.svg-icon'))chosen=p;
  }
  return chosen;
 }
 function render(){
  frame=0;if(disposed)return;const wanted=new Map(),keep=new Set();
  function mark(e,k,v=''){if(!e)return;const a=prefix+'-'+k;if(!wanted.has(e))wanted.set(e,new Set());wanted.get(e).add(a);if(e.getAttribute(a)!==v)e.setAttribute(a,v);}
  for(const root of document.querySelectorAll('.ec-store['+old+']')){
   const left=root.querySelector('['+old+'-left]'),right=root.querySelector('['+old+'-right]'),guest=root.getAttribute(old)==='guest';
   if(left&&right&&left.parentElement===right.parentElement)mark(left.parentElement,'layout');
   if(left){
    for(const h of left.querySelectorAll('['+old+'-section-heading]')){
     const t=norm(h.textContent).toLowerCase();if(/^(shopping cart|favorites|saved items|reviews)$/.test(t))mark(h,'icon',t==='shopping cart'?'cart':t==='reviews'?'reviews':'favorites');
    }
    const profileText=guest?exact(left,/^(?:guest account|welcome to magma)$/i)[0]:left.querySelector('['+old+'-profile-email]')||exact(left,/^[^\s@]+@[^\s@]+\.[^\s@]+$/)[0];
    let profile=left.querySelector('['+prev+'-profile]');
    if(profileText){
     let p=profileText.parentElement;
     for(let i=0;p&&p!==left&&i<5;i++,p=p.parentElement){
      if(p.querySelector('['+old+'-heading],['+old+'-side-section]')||norm(p.textContent).length>200)break;
      if(guest?/(?:not signed in|sign in or create an account|manage your orders and saved items)/i.test(norm(p.textContent)):/\bedit\b/i.test(norm(p.textContent)))profile=p;
     }
    }
    if(profile){mark(profile,'profile');if(profileText)mark(profileText,'identity-text');
     if(!guest){const email=profileText;for(const e of exact(profile,/^edit$/i))mark(action(e,profile,/^edit$/i),'edit');
       if(email){let p=email.parentElement;while(p&&p!==profile&&norm(p.textContent).length<180&&!p.querySelector('[data-magma-account17-proxy]')){if(/\bedit\b/i.test(norm(p.textContent))){mark(p,'identity-line');break;}p=p.parentElement;}}
     }
     for(const svg of profile.querySelectorAll('svg'))if(!svg.closest('a,button,[role="button"]'))mark(svg,'avatar');
    }
    if(guest){
     const title=exact(left,/^(?:guest account|welcome|welcome to magma)$/i)[0];if(title)mark(title,'welcome');
     if(profile){for(const e of exact(profile,/^(?:not signed in|sign in or create an account\.|manage your orders and saved items in one place\.)$/i))mark(e,'guest-status');for(const e of exact(profile,/^sign in$/i))mark(action(e,profile,/^sign in$/i),'guest-link');}
     for(const sec of left.querySelectorAll('['+old+'-side-section],['+prefix+'-guest-reviews]'))if(sec.hasAttribute(prefix+'-guest-reviews')||/^reviews$/i.test(norm(sec.querySelector('['+old+'-section-heading]')?.textContent)))mark(sec,'guest-reviews');}
    else if(profile){
     let rec=proxies.get(left);
     // Preserve the actual Ecwid control. A proxy invokes it, without relocating framework-owned nodes.
     const candidates=[...left.querySelectorAll(interactive)].filter(e=>!e.hasAttribute(prefix+'-proxy')&&/^sign out$/i.test(norm(e.textContent||e.value)));
     const original=candidates.find(visible)||candidates.find(e=>rec?.original===e);
     if(original){
      let row=original;
      for(let p=original.parentElement;p&&p!==left&&!p.contains(profile);p=p.parentElement){
       if(!/^(?:(?:switch accounts\?|have another account\?)\s*)?sign out$/i.test(norm(p.textContent))||[...p.querySelectorAll(interactive)].some(e=>e!==original&&!original.contains(e)))break;row=p;
      }
      if(row!==original&&!row.contains(profile)){
       if(!rec||rec.original!==original){
        rec?.button.remove();const button=document.createElement('button');button.type='button';button.setAttribute(prefix+'-proxy','');button.textContent='Sign Out';button.addEventListener('click',()=>{if(original.isConnected&&!original.matches(':disabled,[aria-disabled="true"]'))original.click();});
        rec={button,original};proxies.set(left,rec);
       }
       // The existing proxy is placed at card level so its header position is not affected by nested profile wrappers.
       if(rec.button.parentElement!==left)left.append(rec.button);
       mark(row,'old-signout');keep.add(left);
      }
     }
    }
   }
   if(!right)continue;
   if(guest){
    const links=exact(right,/^(forgot (?:your )?password\?|create (?:new|an) account)$/i);
    for(const e of links){let p=e.parentElement;for(let i=0;p&&p!==right&&i<5;i++,p=p.parentElement){
     if(p.querySelector('input,textarea,select')||norm(p.textContent).length>100||p.querySelector('['+old+'-heading]'))break;
     mark(p,'auth-tail');
    }}
    continue;
   }
   const buyNodes=exact(right,/^buy again$/i),moreNodes=exact(right,/^more actions$/i),detailNodes=exact(right,/^view details$/i);
   const buys=[...new Set(buyNodes.map(e=>action(e,right,/^buy again$/i)))],mores=[...new Set(moreNodes.map(e=>action(e,right,/^more actions$/i)))];
   // Keep a previously recognized native trigger during its open-menu state.
   for(const e of right.querySelectorAll('[data-magma-account17-action="more"]'))if(visible(e)&&/^more actions(?:\s*print order)?$/i.test(norm(e.textContent))&&!mores.some(n=>e.contains(n)||n.contains(e)))mores.push(e);
   for(const e of buys)mark(e,'action','buy');
   for(const e of mores)mark(e,'action','more');
   for(const e of detailNodes)mark(action(e,right,/^view details$/i),'action','details');
   for(const buy of buys)for(const more of mores){
    const row=common([buy,more],right);
    if(!row||row.querySelector('img,input,textarea')||norm(row.textContent).length>160||!/^(?:buy again\s*more actions|more actions\s*buy again)(?:\s*print order)?$/i.test(norm(row.textContent)))continue;
    const branch=e=>{while(e.parentElement&&e.parentElement!==row)e=e.parentElement;return e;};
    const b=branch(buy),m=branch(more);if(b===m)continue;
    mark(row,'actions');mark(b,'action-cell');mark(m,'action-cell');break;
   }
   for(const d of detailNodes){
    let p=d.parentElement;
    for(let i=0;p&&p!==right&&i<7;i++,p=p.parentElement){
     if(/store pickup|pickup location|buy again|more actions/i.test(norm(p.textContent))||p.querySelector('['+old+'-order-heading]'))break;
     const imgs=[...p.querySelectorAll('img')].filter(visible);
     if(imgs.length===1){mark(p,'product');mark(imgs[0],'product-image');break;}
    }
   }
   for(const e of right.querySelectorAll('['+prev+'-pickup],['+prev+'-support]'))mark(e,e.hasAttribute(prev+'-pickup')?'pickup':'support');
   for(const e of right.querySelectorAll('['+prev+'-pickup]')){
     for(const n of e.querySelectorAll('div,span,p'))if(!n.children.length&&visible(n)&&norm(n.textContent)&&!n.hasAttribute(prev+'-pickup-title')&&!n.hasAttribute(old+'-support-heading')&&!n.hasAttribute(old+'-detail-label')&&!n.hasAttribute(prev+'-detail-label'))mark(n,'pickup-copy');
   }
   for(const e of right.querySelectorAll('['+prev+'-support]')){
     const heading=e.querySelector('['+prev+'-support-title],['+old+'-support-heading]');if(heading)mark(heading,'help-title');
     for(const n of e.querySelectorAll('a[href^="tel:"],a[href^="mailto:"]'))mark(n,'contact-link');
   }
   for(const e of right.querySelectorAll('[data-magma-account16-menu]')){
     const trigger=e.closest('[data-magma-account17-action="more"]');if(trigger)mark(e,'nested-menu');
   }
   for(const e of exact(right,/^pickup location:?$/i))mark(e,'redundant-pickup-label');
   for(const e of right.querySelectorAll('['+old+'-order-meta]'))mark(e,'order-meta');
  }
  for(const [e,rec] of proxies)if(!keep.has(e)){rec.button.remove();proxies.delete(e);}
  for(const [e,attrs] of marks)for(const a of attrs)if(!wanted.get(e)?.has(a))e.removeAttribute(a);marks=wanted;
 }
 function schedule(){if(!disposed&&!frame)frame=requestAnimationFrame(render);}
 function start(){if(disposed)return;observer=new MutationObserver(schedule);observer.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class','hidden','aria-expanded',old,old+'-left',old+'-right',prev+'-profile']});window.addEventListener('pageshow',schedule);window.addEventListener('resize',schedule);schedule();}
 window[key]={version:'account-v1.8',diagnostics:()=>({layouts:document.querySelectorAll('['+prefix+'-layout]').length,icons:document.querySelectorAll('['+prefix+'-icon]').length,actions:document.querySelectorAll('['+prefix+'-action]').length,actionRows:document.querySelectorAll('['+prefix+'-actions]').length,signOut:proxies.size}),dispose(){disposed=true;observer?.disconnect();if(frame)cancelAnimationFrame(frame);window.removeEventListener('pageshow',schedule);window.removeEventListener('resize',schedule);for(const [e,attrs] of marks)for(const a of attrs)e.removeAttribute(a);for(const rec of proxies.values())rec.button.remove();marks.clear();proxies.clear();delete window[key];}};
 if(document.body)start();else document.addEventListener('DOMContentLoaded',start,{once:true});
})();

/* MAGMA Account V1.9 — native identity, registration and support UI; anchored order menu. */
(function magmaAccount19(){
 'use strict';
 const key='__magmaAccount19';if(window[key])return;
 const q='data-magma-account19-',old='data-magma-account63',v='data-magma-account17';
 const norm=s=>String(s||'').replace(/\s+/g,' ').trim();
 const visible=e=>!!e&&e.getClientRects().length>0&&getComputedStyle(e).visibility!=='hidden';
 const controls='a,button,[role="button"],[tabindex]';
 const own='['+q+'owned]';
 let marks=new Map(),extras=new Map(),observer,frame=0,disposed=false,lastTrigger=null,anchorFrame=0,anchors=new Map(),stableTriggers=new Map();
 function textNodes(scope,rx){return [...scope.querySelectorAll('div,span,p,strong,b,a,button,label,h1,h2,h3,h4')].filter(e=>!e.closest(own)&&rx.test(norm(e.textContent))&&![...e.children].some(c=>rx.test(norm(c.textContent))));}
 function leaf(scope,rx){return textNodes(scope,rx).find(e=>visible(e)||e.hasAttribute(q+'native-contact')||e.hasAttribute(q+'redundant')||e.closest('['+q+'redundant]'));}
 function control(e,scope){const c=e?.closest(controls);return c&&scope.contains(c)?c:e;}
 function render(){
  frame=0;if(disposed)return;const wanted=new Map(),keep=new Set();
  function mark(e,k,val=''){if(!e)return;const a=q+k;if(!wanted.has(e))wanted.set(e,new Set());wanted.get(e).add(a);if(e.getAttribute(a)!==val)e.setAttribute(a,val);}
  function extra(anchor,k,create){let rec=extras.get(anchor);if(rec&&rec.k!==k){rec.el.remove();extras.delete(anchor);rec=null;}if(!rec){const el=create();el.setAttribute(q+'owned','');rec={el,k};extras.set(anchor,rec);}keep.add(anchor);if(rec.el.parentElement!==anchor.parentElement||rec.el.previousElementSibling!==anchor)anchor.after(rec.el);return rec.el;}
  const orderRoots=[], nextAnchors=new Map();
  for(const root of document.querySelectorAll('.ec-store['+old+']')){
   const guest=root.getAttribute(old)==='guest',left=root.querySelector('['+old+'-left]'),right=root.querySelector('['+old+'-right]');
   if(left){
    const title=guest?leaf(left,/^welcome to magma$/i):leaf(left,/^[^\s@]+@[^\s@]+\.[^\s@]+$/);
    const profile=left.querySelector('['+v+'-profile]')||left.querySelector('[data-magma-account16-profile]');
    if(profile)mark(profile,'profile');
    if(title&&profile){
     // The original icon may be a CSS-bordered wrapper, not an SVG stroke.
     const svgs=[...left.querySelectorAll('svg,.svg-icon')].filter(e=>!e.closest('['+old+'-side-section],.ec-breadcrumbs,.breadcrumbs,button,a,'+own)&&visible(e));
     const icon=svgs.find(e=>profile.contains(e))||svgs.find(e=>{const a=e.getBoundingClientRect(),b=title.getBoundingClientRect();return Math.abs(a.top-b.top)<100&&a.width>=15&&a.width<=80;});
     if(icon){let wrap=icon;for(let p=icon.parentElement;p&&p!==profile&&p!==left;p=p.parentElement){if(norm(p.textContent)||p.querySelector('button,a,input')||p.getBoundingClientRect().width>80)break;wrap=p;}mark(wrap,'avatar');if(wrap!==icon)mark(icon,'avatar-original');}
    }
    if(guest&&right){
     // Keep the actual native sign-in action; never bind to the registration form or submit.
     const registrationView=right.hasAttribute(old+'-registration');
     const loginRx=/^(?:sign in\.?|i have a password[.!]?\s*sign in[.!]?)$/i;
     const authCandidates=[...right.querySelectorAll('a,button,[role="button"],[tabindex],span,div')].filter(e=>visible(e)&&loginRx.test(norm(e.textContent))&&!e.matches('h1,h2,h3,h4,[role="heading"],input[type="submit"]')&&!e.hasAttribute(old+'-submit')&&!e.closest('['+old+'-submit]')&&!e.querySelector('input,textarea,select,form,button[type="submit"]'));
     const nativeLogin=registrationView&&(authCandidates.find(e=>e.matches('a,button,[role="button"],[tabindex]')&&/^sign in\.?$/i.test(norm(e.textContent)))||authCandidates.find(e=>e.matches('a,button,[role="button"],[tabindex]'))||authCandidates.find(e=>/^sign in\.?$/i.test(norm(e.textContent))&&!e.children.length)||authCandidates.find(e=>!e.children.length));
     if(nativeLogin)mark(nativeLogin,'auth-login');
     if(nativeLogin){
      const parent=nativeLogin.parentElement;
      if(parent&&parent!==right&&!parent.querySelector('input,select,textarea,form')&&/^i have a password[.!]?\s*sign in[.!]?$/i.test(norm(parent.textContent)))mark(parent,'auth-login-row');
     }
     const guestLinks=[...left.querySelectorAll('['+v+'-guest-link],a,button,[role="button"]')].filter(e=>/^sign in\.?$/i.test(norm(e.textContent))&&!e.querySelector('input,form,textarea,select')&&!e.querySelector('['+old+'-heading]'));
     const hasSignInForm=!registrationView&&!!right.querySelector('['+old+'-submit]');
     for(const link of guestLinks){if(nativeLogin||hasSignInForm)mark(link,'auth-duplicate');else mark(link,'auth-side');}
     const status=leaf(left,/^(?:manage your orders and saved items in one place\.|sign in or create an account\.)$/i);
     const createLeaf=textNodes(right,/^create (?:an|new) account$/i).find(e=>visible(e)&&e.closest('a,button,[role="button"]')&&!e.closest('h1,h2,h3,h4,[role="heading"]')&&!right.hasAttribute('data-magma-account63-registration'));
     // Never select a generic focusable ancestor: it may be the sign-in form.
     const create=createLeaf?.closest('a,button,[role="button"]')||createLeaf;
     const registration=create&&right.contains(create)&&/^create (?:an|new) account$/i.test(norm(create.textContent))?create:null;
     const redundant=leaf(left,/^sign in$/i);
     if(registration&&registration.isConnected&&status){
      if(redundant){const c=control(redundant,left);if(c&&c!==status)mark(c,'redundant');}
      const el=extra(status,'register',()=>{const box=document.createElement('div');box.setAttribute(q+'register','');const txt=document.createElement('span');txt.textContent='New to MAGMA? ';const btn=document.createElement('button');btn.type='button';btn.textContent='Create an account';box.append(txt,btn);return box;});
      const btn=el.querySelector('button');
      // The welcome block is inside a native clickable account/sign-in wrapper.
      // Stop the original event before it bubbles into that wrapper.
      btn.onclick=event=>{event.preventDefault();event.stopPropagation();event.stopImmediatePropagation();
       if(!registration.isConnected||registration.matches(':disabled,[aria-disabled="true"]'))return;
       const target=createLeaf?.isConnected&&registration.contains(createLeaf)?createLeaf:registration;
       target.click();
      };
      mark(status,'welcome-copy');
     }
     if(title)mark(title,'welcome-title');
     if(title){for(let e=title.parentElement;e&&e!==left;e=e.parentElement){if(e.querySelector('['+old+'-heading],['+old+'-side-section]'))break;mark(e,'welcome-path');}}
     const accountHeading=left.querySelector('['+old+'-heading]');if(accountHeading){for(let e=accountHeading.parentElement;e&&e!==left;e=e.parentElement){if(e.contains(title)||e.querySelector('['+old+'-side-section]'))break;mark(e,'heading-path');}}
     if(title){for(let e=title;e&&e!==left;e=e.parentElement){for(let sib=e.previousElementSibling;sib;sib=sib.previousElementSibling){if(norm(sib.textContent)||sib.querySelector('img,svg,input,button,a')||sib.matches('img,svg,input,button,a'))break;mark(sib,'guest-spacer');}}}
     if(profile){let e=profile.parentElement;for(let n=0;e&&e!==left&&n<3;n++,e=e.parentElement){if(e.querySelector('['+old+'-heading],['+old+'-side-section]'))break;mark(e,'guest-wrap');}}
    }
    if(!guest){
     const section=[...left.querySelectorAll('['+old+'-side-section]')].find(e=>/^favorites$/i.test(norm(e.querySelector('['+old+'-section-heading]')?.textContent)));
     if(section){
      mark(section,'favorites');
      const imgs=[...section.querySelectorAll('img')].filter(visible);
      for(const img of imgs){mark(img,'thumb');let p=img.parentElement;for(let n=0;p&&p!==section&&n<4;n++,p=p.parentElement){if(p.querySelectorAll('img').length!==1||norm(p.textContent).length>5)break;mark(p,'thumb-wrap');}}
      const count=leaf(section,/^\d+\s+items?$/i),link=leaf(section,/^view favorites$/i);if(count)mark(count,'fav-count');if(link)mark(control(link,section),'fav-link');
     }
     if(profile){
      const name=[...profile.querySelectorAll('strong,b,div,span')].find(e=>visible(e)&&!e.children.length&&norm(e.textContent).length>1&&norm(e.textContent).length<80&&!/@|^edit$|sign out/i.test(norm(e.textContent)));if(name)mark(name,'name');
      const proxy=left.querySelector('['+v+'-proxy]');if(proxy&&proxy.parentElement===left){mark(proxy,'signout');mark(left,'auth-header');}
     }
    }
   }
   if(!right||guest)continue;orderRoots.push(right);
   const support=right.querySelector('[data-magma-account16-support],[data-magma-account17-support]');
   const heading=support?.querySelector('[data-magma-account16-support-title],[data-magma-account17-help-title]')||leaf(right,/^order support$/i);
   if(heading&&support){
    // Read native contact values; leave native rows in place as a fallback.
    const phoneRx=/^Phone:\s*(\+?[\d\s().-]{7,30})$/i,emailRx=/^Email:\s*([^\s@]+@[^\s@]+\.[^\s@]+)$/i;
    const phone=leaf(support,phoneRx),email=leaf(support,emailRx);
    if(phone&&email&&phone!==email&&!phone.contains(email)&&!email.contains(phone)){
     const number=norm(phone.textContent).match(phoneRx)[1],address=norm(email.textContent).match(emailRx)[1];
     const el=extra(heading,'support',()=>{const box=document.createElement('div');box.setAttribute(q+'contacts','');const intro=document.createElement('p');intro.textContent='Our team is here to help with your order.';const tel=document.createElement('a');tel.setAttribute(q+'contact','phone');const mail=document.createElement('a');mail.setAttribute(q+'contact','email');box.append(intro,tel,mail);return box;});
     const tel=el.querySelector('['+q+'contact="phone"]'),mail=el.querySelector('['+q+'contact="email"]');
     const href='tel:'+number.replace(/[^\d+]/g,'');if(tel.getAttribute('href')!==href)tel.setAttribute('href',href);if(tel.textContent!==number)tel.textContent=number;
     if(mail.getAttribute('href')!=='mailto:'+address)mail.setAttribute('href','mailto:'+address);if(mail.textContent!==address)mail.textContent=address;
     mark(phone,'native-contact');mark(email,'native-contact');mark(heading,'support-title');mark(support,'support');
     // Compact only the trailing order-support path, never other order content.
     for(let node=support;node&&node!==right;node=node.parentElement){
       const following=[];for(let sib=node.nextElementSibling;sib;sib=sib.nextElementSibling)following.push(sib);
       if(following.some(s=>norm(s.textContent)||s.matches('button,a,input,select,textarea,[role="status"],[role="alert"]')||s.querySelector('button,a,input,select,textarea,img,svg,[role="status"],[role="alert"]')))break;
       mark(node,'bottom-path');
       for(const sib of following)if(sib.matches('div,span,p,section,hr'))mark(sib,'bottom-spacer');
     }
    }
   }
   for(const e of right.querySelectorAll('[data-magma-account16-pickup],[data-magma-account17-pickup]'))mark(e,'pickup');
  }
  // Position the actual native popup, never recreate or intercept its menu actions.
  if(orderRoots.length){
   const rawTriggers=orderRoots.flatMap(r=>[...r.querySelectorAll('[data-magma-account17-action="more"],[data-magma-account16-action="more-actions"]')]).filter(visible);
   const outerTriggers=rawTriggers.filter(t=>!rawTriggers.some(o=>o!==t&&o.contains(t)&&/^more actions(?:\s*print order)?$/i.test(norm(o.textContent))));
   // Keep the same element identity and layout while the native menu is mounted.
   for(const [t,rec] of stableTriggers)if(!t.isConnected||!rec.cell.isConnected||!orderRoots.some(r=>r.contains(t))||!visible(t))stableTriggers.delete(t);
   for(const t of outerTriggers){
    if([...stableTriggers.keys()].some(o=>o===t||o.contains(t)||t.contains(o)))continue;
    const buySel='[data-magma-account17-action="buy"],[data-magma-account16-action="buy-again"]';
    let row=t.closest('[data-magma-account17-actions],[data-magma-account16-actions]');
    if(!row){for(let p=t.parentElement,n=0;p&&n<5;n++,p=p.parentElement){if(orderRoots.includes(p)||p.querySelector('img,input,textarea'))break;if(p.querySelector(buySel)&&/^(?:buy again\s*more actions|more actions\s*buy again)(?:\s*print order)?$/i.test(norm(p.textContent))){row=p;break;}}}
    let cell=t.closest('[data-magma-account17-action-cell],[data-magma-account16-action-cell]');
    if(!cell&&row){cell=t;while(cell.parentElement&&cell.parentElement!==row)cell=cell.parentElement;}
    if(!cell)cell=t.parentElement;
    if(!cell||!orderRoots.some(r=>r.contains(cell))||cell.querySelector(buySel))cell=t;
    stableTriggers.set(t,{cell,row});
   }
   const triggers=[...stableTriggers.keys()];
   for(const trigger of triggers){
    const rec=stableTriggers.get(trigger),cell=rec.cell;
    mark(trigger,'trigger');mark(cell,'more-cell');mark(cell,'stable-cell');
    if(rec.row?.isConnected)mark(rec.row,'stable-row');
    for(const nested of rawTriggers)if(nested!==trigger&&trigger.contains(nested))mark(nested,'trigger-inner');
    // The actual text/control is the native click target, never the popup or decorative chevron.
    const leaf=[trigger,...trigger.querySelectorAll('button,a,[role="button"],span,div')].filter(e=>visible(e)&&/^more actions$/i.test(norm(e.textContent))&&![...e.children].some(ch=>/^more actions$/i.test(norm(ch.textContent))))[0];
    if(leaf)rec.target=leaf;
    else if(!rec.target?.isConnected)rec.target=trigger;
    if(rec.target){
     mark(rec.target,'native-target');
     // Expand the real label's pointer surface without intercepting trusted clicks or moving the label.
     // Only the path inside the already-identified trigger is modified.
     if(rec.target!==trigger&&trigger.contains(rec.target)){
      mark(rec.target,'hit-target');
      for(let p=rec.target.parentElement;p&&p!==trigger;p=p.parentElement)mark(p,'hit-path');
     }
    }
    for(const icon of cell.querySelectorAll('svg,.svg-icon,[class*="arrow"],[class*="chevron"]')){
     if(icon.closest('[data-magma-account16-menu],[data-magma-account19-popup]')||icon.contains(trigger)||(!visible(icon)&&!icon.hasAttribute(q+'more-arrow')&&!icon.closest('['+q+'more-arrow]')))continue;
     if(icon.closest('svg')&&icon.tagName.toLowerCase()!=='svg')continue;
     const wrapper=icon.closest('.svg-icon')||icon;
     if(!wrapper.closest('[data-magma-account16-menu]'))mark(wrapper,'more-arrow');
    }
   }
   for(const item of document.querySelectorAll('[data-magma-account16-menu-item]')){
    if(!visible(item)||!/^print order$/i.test(norm(item.textContent)))continue;
    let menu=item.closest('[data-magma-account16-menu]');
    if(!menu||triggers.some(t=>menu.contains(t))) {
     menu=null;for(let p=item.parentElement,n=0;p&&p!==document.body&&n<5;n++,p=p.parentElement){if(triggers.some(t=>p.contains(t)))break;if(/absolute|fixed/.test(getComputedStyle(p).position)||p.matches('[role="menu"],[class*="dropdown__menu"],[class*="dropdown__content"],[class*="popover__content"]')){menu=p;break;}}
    }
    if(!menu||menu.closest('[hidden],[aria-hidden="true"]'))continue;
    const ms=getComputedStyle(menu);
    if(ms.display==='none'||ms.visibility==='hidden')continue;
    const rect=menu.getBoundingClientRect();
    const trigger=triggers.find(t=>t===lastTrigger||(lastTrigger&&(t.contains(lastTrigger)||lastTrigger.contains(t))))||triggers.find(t=>t.getAttribute('aria-expanded')==='true'||t.querySelector('[aria-expanded="true"]'))||triggers.find(t=>t.contains(menu))||triggers.slice().sort((a,b)=>Math.abs(a.getBoundingClientRect().bottom-rect.top)-Math.abs(b.getBoundingClientRect().bottom-rect.top))[0];
    if(!trigger)continue;mark(menu,'popup');mark(item,'popup-item');
    // Keep the same physical button as anchor, even after Ecwid repositions a portal.
    nextAnchors.set(menu,trigger);alignMenu(menu,trigger);

   }
  }
  for(const [anchor,rec] of extras)if(!keep.has(anchor)){rec.el.remove();extras.delete(anchor);}
  for(const [e,attrs] of marks)for(const a of attrs)if(!wanted.get(e)?.has(a)){e.removeAttribute(a);if(a===q+'popup'){e.style.removeProperty('--magma-popup-x');e.style.removeProperty('--magma-popup-y');e.style.removeProperty('--magma-popup-width');}}marks=wanted;
  anchors=nextAnchors;if(!orderRoots.length)stableTriggers.clear();if(anchors.size&&!anchorFrame)anchorFrame=requestAnimationFrame(trackAnchors);
 }
 function alignMenu(menu,trigger){
  if(!menu.isConnected||!trigger.isConnected||!visible(menu)||!visible(trigger))return false;
  const tr=trigger.getBoundingClientRect();if(tr.width<1||tr.height<1)return false;
  const targetWidth=Math.min(tr.width,innerWidth-16);
  let cssWidth=parseFloat(menu.style.getPropertyValue('--magma-popup-width'))||targetWidth;
  if(!menu.style.getPropertyValue('--magma-popup-width'))menu.style.setProperty('--magma-popup-width',cssWidth+'px');
  let mr=menu.getBoundingClientRect();
  if(mr.width>0&&Math.abs(mr.width-targetWidth)>.35){
   cssWidth=cssWidth*targetWidth/mr.width;
   if(Number.isFinite(cssWidth)&&cssWidth>0)menu.style.setProperty('--magma-popup-width',cssWidth+'px');
   mr=menu.getBoundingClientRect();
  }
  const top=tr.bottom+mr.height+5<=innerHeight-8||tr.top-mr.height-5<8?tr.bottom+5:tr.top-mr.height-5;
  const left=Math.max(0,Math.min(tr.left,innerWidth-mr.width));
  if(Math.abs(mr.left-left)<=.35&&Math.abs(mr.top-top)<=.35&&menu.style.getPropertyValue('--magma-popup-x')&&menu.style.getPropertyValue('--magma-popup-y'))return true;
  const st=getComputedStyle(menu),x=parseFloat(st.left)||0,y=parseFloat(st.top)||0;
  const set=(a,b)=>{menu.style.setProperty('--magma-popup-x',a+'px');menu.style.setProperty('--magma-popup-y',b+'px');};
  set(x,y);const p=menu.getBoundingClientRect();
  const step=32;set(x+step,y);const px=menu.getBoundingClientRect();set(x,y+step);const py=menu.getBoundingClientRect();
  const a=(px.left-p.left)/step,b=(py.left-p.left)/step,c=(px.top-p.top)/step,d=(py.top-p.top)/step,det=a*d-b*c;
  if(Math.abs(det)<.0001){set(x,y);return true;}
  const dx=left-p.left,dy=top-p.top;let nx=x+(d*dx-b*dy)/det,ny=y+(a*dy-c*dx)/det;
  set(nx,ny);const actual=menu.getBoundingClientRect(),ex=left-actual.left,ey=top-actual.top;
  if(Math.abs(ex)>.35||Math.abs(ey)>.35){nx+=(d*ex-b*ey)/det;ny+=(a*ey-c*ex)/det;set(nx,ny);}
  return true;
 }
 function trackAnchors(){anchorFrame=0;if(disposed)return;for(const [menu,trigger] of anchors){if(!alignMenu(menu,trigger))anchors.delete(menu);}if(anchors.size)anchorFrame=requestAnimationFrame(trackAnchors);}
 function schedule(){if(!disposed&&!frame)frame=requestAnimationFrame(render);}
 function click(e){
  if(!e.target?.closest?.('['+q+'popup], [data-magma-account16-menu], [data-magma-account16-menu-item]')){
   const path=e.composedPath?.()||[];
   const outer=path.find(n=>stableTriggers.has(n));
   const fallback=path.filter(n=>n?.matches?.('[data-magma-account17-action="more"],[data-magma-account16-action="more-actions"]')).pop();
   if(outer||fallback)lastTrigger=outer||fallback;
  }
  // Native trusted pointer and keyboard events are never cancelled or replayed.
  schedule();
 }
 function start(){if(disposed)return;observer=new MutationObserver(schedule);observer.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class','hidden','aria-expanded',old,old+'-left',old+'-right',v+'-profile','data-magma-account16-menu','data-magma-account16-menu-item']});document.addEventListener('click',click,true);window.addEventListener('resize',schedule);window.addEventListener('scroll',schedule,true);schedule();}
 window[key]={version:'account-v1.15',diagnostics:()=>({profiles:document.querySelectorAll('['+q+'profile]').length,avatars:document.querySelectorAll('['+q+'avatar]').length,contacts:document.querySelectorAll('['+q+'contacts]').length,popups:document.querySelectorAll('['+q+'popup]').length,thumbs:document.querySelectorAll('['+q+'thumb]').length}),dispose(){disposed=true;observer?.disconnect();if(frame)cancelAnimationFrame(frame);if(anchorFrame)cancelAnimationFrame(anchorFrame);anchors.clear();stableTriggers.clear();document.removeEventListener('click',click,true);window.removeEventListener('resize',schedule);window.removeEventListener('scroll',schedule,true);for(const [e,attrs] of marks)for(const a of attrs)e.removeAttribute(a);for(const rec of extras.values())rec.el.remove();marks.clear();extras.clear();delete window[key];}};
 if(document.body)start();else document.addEventListener('DOMContentLoaded',start,{once:true});
})();

/* MAGMA empty shopping cart — Browse Store hover and touch feedback v1.1. */
(function () {
  'use strict';
  const id='magma-empty-cart-browse-hover-v1';
  if(window.__magmaEmptyCartBrowseHoverV1)return;
  window.__magmaEmptyCartBrowseHoverV1=true;
  const scope='.ec-store.ec-store__cart-page:not(.ec-store__checkout-page)';
  const attr='data-magma-empty-cart-browse';
  let frame=0;
  const marked=new Set();
  function render(){
    frame=0;
    const next=new Set();
    {
      for(const root of document.querySelectorAll(scope)){
        for(const el of root.querySelectorAll('button,a,[role="button"],.form-control__button')){
          if(el.closest('.ec-footer')||el.matches(':disabled,[aria-disabled="true"]'))continue;
          const label=(el.textContent||'').replace(/\s+/g,' ').trim();
          if(!/^browse store$/i.test(label))continue;
          if(el.querySelector('button,a,[role="button"],.form-control__button'))continue;
          next.add(el);
          if(!el.hasAttribute(attr))el.setAttribute(attr,'');
        }
      }
    }
    for(const el of marked)if(!next.has(el))el.removeAttribute(attr);
    marked.clear();for(const el of next)marked.add(el);
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(render);}
  function start(){
    if(!document.getElementById(id)){
      const style=document.createElement('style');style.id=id;
      const target='html'+'#ecwid_html'.repeat(64)+' body#ecwid_body '+scope+' ['+attr+']';
      const hover=target+':hover:not(:disabled):not([aria-disabled="true"])';
      const active=target+':active:not(:disabled):not([aria-disabled="true"])';
      const red='{background-color:#ff1044!important;border-color:#ff1044!important;color:#fff!important;}';
      const white=' .form-control__button-text{color:#fff!important;}';
      style.textContent=target+'{transition:background-color 200ms ease,border-color 200ms ease,color 200ms ease!important;}'
        +'@media(hover:hover) and (pointer:fine){'+hover+red+hover+white+hover+'{cursor:pointer;}}'
        +active+red+active+white
        +'@media(hover:none),(pointer:coarse){'+active+'{transition-duration:60ms!important;}}'
        +'@media(prefers-reduced-motion:reduce){'+target+','+active+'{transition:none!important;}}';
      document.head.appendChild(style);
    }
    new MutationObserver(schedule).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class','aria-disabled','disabled']});
    window.addEventListener('pageshow',schedule);schedule();
  }
  if(document.body&&document.head)start();else document.addEventListener('DOMContentLoaded',start,{once:true});
})();

/* MAGMA checkout shipping method — desktop/mobile signature theme v1.0.
 * Native rates, radio inputs, address editing and checkout navigation remain untouched.
 */
(function(){
 'use strict';
 const key='__magmaShippingThemeV1',id='magma-shipping-theme-v1';
 if(window[key])return;
 const scope='.ec-store.ec-store__checkout-page',prefix='data-magma-ship-theme-';
 const radios='input[type="radio"],[role="radio"]';
 const clean=e=>(e?.textContent||'').replace(/\s+/g,' ').trim();
 const visible=e=>!!e?.getClientRects().length&&!e.closest('[hidden],[aria-hidden="true"]');
 const leaves=(root,rx)=>Array.from(root.querySelectorAll('h1,h2,h3,h4,h5,h6,div,span,p,label,legend')).filter(e=>visible(e)&&rx.test(clean(e))&&!Array.from(e.children).some(c=>rx.test(clean(c))));
 const controls=root=>Array.from(root.querySelectorAll(radios)).filter(e=>!e.matches('[role="radio"]')||!e.querySelector('input[type="radio"]')).filter(e=>!e.closest('[hidden],[aria-hidden="true"]'));
 let marks=new Map(),frame=0,observer;
 function render(){
  frame=0;const next=new Map();
  function mark(e,k){
   if(!e)return;
   const a=prefix+k;
   if(!next.has(e))next.set(e,new Set());
   next.get(e).add(a);if(!e.hasAttribute(a))e.setAttribute(a,'');
  }
  for(const root of document.querySelectorAll(scope)){
   const cart=root.querySelector('.ec-cart')||root;
   const heading=leaves(cart,/^shipping\s+method$/i).find(e=>!e.closest('button,a,[role="button"],[role="radio"]'));
   if(!heading)continue;
   let section=null;
   for(let e=heading.parentElement,n=0;e&&e!==cart&&n<9;e=e.parentElement,n++){
    if(!controls(e).length)continue;
    if(leaves(e,/^(payment method|payment information|payment options)$/i).length)break;
    section=e;break;
   }
   if(!section)continue;
   // Prefer a single native step when it contains the recognized heading and shipping choices only.
   const native=heading.closest('.ec-cart-step:not(.ec-cart-step--empty)');
   if(native&&native.contains(section)&&controls(native).length>=controls(section).length&&!leaves(native,/^(payment method|payment information|payment options)$/i).length)section=native;
   mark(heading,'heading');
   const choices=controls(section);
   const parents=choices.map(c=>c.parentElement).filter(Boolean);
   let group=parents[0];
   while(group&&group!==section&&!choices.every(c=>group.contains(c)))group=group.parentElement;
   if(group&&choices.length>1&&group!==section&&!group.contains(heading)&&!group.querySelector('button,a,[role="button"]'))mark(group,'group');
   for(const radio of choices){
    let row=radio.closest('.ec-radiogroup__item,.ec-radio-group__item,.ec-radiogroup__option,.ec-radio-group__option,.ec-shipping-method,.form-control--radio,label,[role="radio"]')||radio.parentElement;
    if(!row||!section.contains(row)||controls(row).length!==1||row.contains(heading))row=radio.parentElement;
    if(!row||!section.contains(row))continue;
    // Outer native row includes price and delivery estimate; stop before any other controls or heading.
    for(let p=row.parentElement,n=0;p&&p!==section&&p!==group&&n<5;p=p.parentElement,n++){
     if(p.contains(heading)||controls(p).length!==1||p.querySelector('button,a,[role="button"],iframe,select,textarea,input:not([type="radio"]):not([type="hidden"])'))break;
     if(/please choose a shipping method|fedex service marks|what happens next/i.test(clean(p)))break;
     row=p;
    }
    if(!row||!clean(row)||row===section||row.contains(heading))continue;
    mark(row,'row');mark(radio,'radio');
    for(const e of leaves(row,/^(?:estimated arrival on:?.*|estimated delivery:?.*)$/i))mark(e,'estimate');
    for(const e of leaves(row,/^\$\s*\d[\d,.]*$/))mark(e,'price');
   }
   for(const e of leaves(section,/^please choose a shipping method:?\s*$/i))mark(e,'hint');
   for(const e of leaves(cart,/^FedEx service marks are owned by Federal Express Corporation and are used by permission\.?$/i))mark(e,'disclaimer');
   for(const link of cart.querySelectorAll('a,button,[role="button"],[role="link"]')){
    if(!visible(link))continue;
    if(/^change address$/i.test(clean(link))){
     mark(link,'address-edit');
     for(let e=link.parentElement,n=0;e&&e!==cart&&n<6;e=e.parentElement,n++){
      const t=clean(e).replace(/change address/i,'').trim();
      if(e.contains(heading)||e.querySelector('input,select,textarea,iframe')||t.length>420||Array.from(e.querySelectorAll('a,button,[role="button"],[role="link"]')).some(a=>a!==link&&!a.contains(link)&&!link.contains(a)))break;
      if(t.length>8){mark(e,'address');break;}
     }
    }
    if(section.contains(link)&&/^continue$/i.test(clean(link))&&link.matches('button,[role="button"],.form-control__button'))mark(link,'continue');
   }
  }
  for(const [e,attrs] of marks)for(const a of attrs)if(!next.get(e)?.has(a))e.removeAttribute(a);
  marks=next;
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(render);}
 function start(){
  if(!document.getElementById(id)){
   const style=document.createElement('style');style.id=id;
   const base='html'+'#ecwid_html'.repeat(65)+' body#ecwid_body '+scope+' ';
   const sel=k=>base+'['+prefix+k+']';
   const rule=(k,body)=>sel(k)+'{'+body+'}';
   const row=sel('row'),radio=sel('radio'),cont=sel('continue'),edit=sel('address-edit');
   const checked=row+':has(input[type="radio"]:checked),'+row+'[aria-checked="true"],'+row+':has([role="radio"][aria-checked="true"])';
   const enabled=':not(:disabled):not([aria-disabled="true"])';
   style.textContent=
    rule('heading','font:700 19px/1.35 Sora,Arial,sans-serif!important;color:#f6f4f1!important;margin:0 0 7px!important;')
    +rule('hint','font:400 13px/1.5 Sora,Arial,sans-serif!important;color:#bfb9c4!important;margin:0 0 12px!important;')
    +rule('group','background:transparent!important;border:0!important;box-shadow:none!important;padding:0!important;')
    +rule('row','box-sizing:border-box!important;min-width:0!important;max-width:100%!important;background:#17161b!important;border:1px solid #403943!important;border-radius:9px!important;margin:0 0 7px!important;padding:12px 14px!important;color:#f6f4f1!important;font-family:Sora,Arial,sans-serif!important;box-shadow:none!important;transition:background-color 200ms ease,border-color 200ms ease!important;')
    +checked+'{background:#251a22!important;border-color:#ff1044!important;box-shadow:none!important;}'
    +row+':has(input[type="radio"]:focus-visible),'+row+':has([role="radio"]:focus-visible){outline:2px solid #ff7796!important;outline-offset:2px!important;}'
    +radio+'{accent-color:#ff1044!important;}'
    +row+' :is(.form-control__radio-view,.form-control__radio-icon){border-color:#857d89!important;color:#857d89!important;}'
    +row+':has(input[type="radio"]:checked) :is(.form-control__radio-view,.form-control__radio-icon),'+row+'[aria-checked="true"] :is(.form-control__radio-view,.form-control__radio-icon),'+row+':has([role="radio"][aria-checked="true"]) :is(.form-control__radio-view,.form-control__radio-icon){border-color:#ff1044!important;color:#ff1044!important;}'
    +row+':has(input[type="radio"]:checked) .form-control__radio-view::after,'+row+':has(input[type="radio"]:checked) .form-control__radio-view::before{border-color:#ff1044!important;}'
    +rule('estimate','font:400 11px/1.45 Sora,Arial,sans-serif!important;color:#bfb9c4!important;')
    +rule('price','font:600 13px/1.4 Sora,Arial,sans-serif!important;color:#f6f4f1!important;white-space:nowrap!important;')
    +rule('address','box-sizing:border-box!important;min-width:0!important;background:#17161b!important;border:1px solid #403943!important;border-radius:10px!important;padding:13px 15px!important;margin:0 0 14px!important;font:400 13px/1.55 Sora,Arial,sans-serif!important;color:#f6f4f1!important;overflow-wrap:anywhere!important;')
    +rule('address-edit','color:#ff7796!important;font:500 12px/1.4 Sora,Arial,sans-serif!important;text-decoration:none!important;')
    +rule('disclaimer','font:400 11px/1.5 Sora,Arial,sans-serif!important;color:#a9a3ae!important;margin:8px 0 12px!important;')
    +cont+enabled+'{background:#ff1044!important;border-color:#ff1044!important;color:#fff!important;transition:background-color 200ms ease,border-color 200ms ease!important;}'
    +cont+enabled+' .form-control__button-text{color:#fff!important;}'
    +'@media(hover:hover) and (pointer:fine){'+row+':hover{border-color:#ad4561!important;}'+checked.split(',').map(x=>x+':hover').join(',')+'{border-color:#ff1044!important;}'+edit+':hover{color:#ff1044!important;}'+cont+enabled+':hover{background:#e50e3d!important;border-color:#e50e3d!important;}}'
    +cont+enabled+':active{background:#cf0b36!important;border-color:#cf0b36!important;}'
    +'@media(max-width:767px){'+rule('heading','font-size:16px!important;')+rule('row','padding:10px 11px!important;margin-bottom:6px!important;')+rule('address','padding:11px 12px!important;margin-bottom:12px!important;')+rule('price','font-size:12px!important;')+'}'
    +'@media(prefers-reduced-motion:reduce){'+row+','+cont+'{transition:none!important;}}';
   document.head.appendChild(style);
  }
  observer=new MutationObserver(schedule);observer.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class','aria-checked','aria-hidden','hidden']});
  window.addEventListener('pageshow',schedule);schedule();
 }
 window[key]={version:'1.0',diagnostics:()=>Array.from(marks.values()).reduce((o,as)=>{for(const a of as)o[a]=(o[a]||0)+1;return o;},{})};
 if(document.body&&document.head)start();else document.addEventListener('DOMContentLoaded',start,{once:true});
})();

/* MAGMA checkout payment information — desktop/mobile signature theme v1.0.
 * Presentation only: native payment choice, billing edit, notes and submit remain intact.
 */
(function(){
 'use strict';
 const key='__magmaPaymentThemeV1',id='magma-payment-theme-v1';
 if(window[key])return;
 const scope='.ec-store.ec-store__checkout-page',prefix='data-magma-pay-theme-';
 const action='button,a,[role="button"],[role="link"],.form-control__button';
 const radios='input[type="radio"],[role="radio"]';
 const clean=e=>(e?.textContent||'').replace(/\s+/g,' ').trim();
 const visible=e=>!!e?.getClientRects().length&&!e.closest('[hidden],[aria-hidden="true"]');
 const leaves=(root,rx)=>Array.from(root.querySelectorAll('h1,h2,h3,h4,h5,h6,div,span,p,label,legend')).filter(e=>visible(e)&&rx.test(clean(e))&&!Array.from(e.children).some(c=>rx.test(clean(c))));
 const controls=root=>Array.from(root.querySelectorAll(radios)).filter(e=>!e.matches('[role="radio"]')||!e.querySelector('input[type="radio"]')).filter(e=>!e.closest('[hidden],[aria-hidden="true"]'));
 let marks=new Map(),frame=0;
 function render(){
  frame=0;const next=new Map();
  function mark(e,k){
   if(!e)return;
   const a=prefix+k;
   if(!next.has(e))next.set(e,new Set());
   next.get(e).add(a);if(!e.hasAttribute(a))e.setAttribute(a,'');
  }
  for(const root of document.querySelectorAll(scope)){
   const cart=root.querySelector('.ec-cart')||root;
   const actions=Array.from(cart.querySelectorAll(action)).filter(e=>visible(e)&&!e.querySelector(action));
   const pay=actions.find(e=>/^go to payment$/i.test(clean(e)));
   if(!pay)continue;
   const headings=leaves(cart,/^payment information$/i).filter(e=>!e.closest('.ec-cart-step--empty,'+action));
   const heading=headings.find(e=>e.compareDocumentPosition(pay)&Node.DOCUMENT_POSITION_FOLLOWING);
   if(!heading)continue;
   mark(heading,'heading');mark(pay,'submit');
   let section=heading.closest('.ec-cart-step:not(.ec-cart-step--empty)');
   if(!section||!section.contains(pay)){
    section=heading.parentElement;
    while(section&&section!==cart&&!section.contains(pay))section=section.parentElement;
   }
   if(!section)section=cart;
   const between=e=>!!(heading.compareDocumentPosition(e)&Node.DOCUMENT_POSITION_FOLLOWING)&&!!(e.compareDocumentPosition(pay)&Node.DOCUMENT_POSITION_FOLLOWING)&&!e.contains(pay)&&!e.contains(heading);
   // Style only the actual payment method choices, not billing address controls.
   for(const radio of controls(section)){
    let row=radio.closest('.ec-radiogroup__item,.ec-radio-group__item,.ec-radiogroup__option,.ec-radio-group__option,.form-control--radio,label,[role="radio"]')||radio.parentElement;
    if(!row||!section.contains(row)||controls(row).length!==1)row=radio.parentElement;
    if(!row||!between(row))continue;
    for(let p=row.parentElement,n=0;p&&p!==section&&n<5;p=p.parentElement,n++){
     if(!between(p)||controls(p).length!==1||p.querySelector(action+',iframe,textarea,select,input:not([type="radio"]):not([type="hidden"])')||/billing address|special requests|order note/i.test(clean(p)))break;
     row=p;
    }
    if(!/debit|credit card|paypal|payment|bank transfer/i.test(clean(row)))continue;
    mark(row,'option');mark(radio,'radio');
   }
   function summary(link,kind,rx,stop){
    mark(link,kind+'-edit');
    for(let e=link.parentElement,n=0;e&&e!==cart&&n<6;e=e.parentElement,n++){
     const t=clean(e).replace(rx,'').trim();
     if(e.contains(heading)||e.contains(pay)||e.querySelector('input,select,textarea,iframe')||t.length>420||stop.test(t)||Array.from(e.querySelectorAll(action)).some(a=>a!==link&&!a.contains(link)&&!link.contains(a)))break;
     if(t.length>7){mark(e,kind);break;}
    }
   }
   for(const link of actions){
    const text=clean(link);
    if(/^change address$/i.test(text)&&link.compareDocumentPosition(heading)&Node.DOCUMENT_POSITION_FOLLOWING)
     summary(link,'delivery',/change address/i,/change method|change email|billing address/i);
    else if(/^change method$/i.test(text)&&link.compareDocumentPosition(heading)&Node.DOCUMENT_POSITION_FOLLOWING)
     summary(link,'shipping',/change method/i,/change address|change email|billing address/i);
    else if(/^use other address$/i.test(text)&&between(link))
     summary(link,'billing',/use other address/i,/special requests|order note|debit\s*\/?\s*credit card/i);
   }
   for(const e of leaves(section,/^billing address is the same as shipping$/i))if(between(e))mark(e,'billing-heading');
   for(const e of leaves(section,/^any special requests on your order\??$/i))if(between(e))mark(e,'note-heading');
   const notes=Array.from(section.querySelectorAll('textarea')).filter(e=>visible(e)&&between(e));
   for(const field of notes){
    const fieldCell=field.closest('.ec-form__cell,.form-control')||field.parentElement;
    const label=clean(fieldCell),placeholder=field.getAttribute('placeholder')||'';
    if(!/special requests|order note|leave us a note/i.test(label+' '+placeholder)&&notes.length!==1)continue;
    mark(field,'note');
   }
  }
  for(const [e,attrs] of marks)for(const a of attrs)if(!next.get(e)?.has(a))e.removeAttribute(a);
  marks=next;
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(render);}
 function start(){
  if(!document.getElementById(id)){
   const style=document.createElement('style');style.id=id;
   const base='html'+'#ecwid_html'.repeat(66)+' body#ecwid_body '+scope+' ';
   const sel=k=>base+'['+prefix+k+']';
   const rule=(k,body)=>sel(k)+'{'+body+'}';
   const option=sel('option'),note=sel('note'),submit=sel('submit');
   const checked=[option+':has(input[type="radio"]:checked)',option+'[aria-checked="true"]',option+':has([role="radio"][aria-checked="true"])'];
   const customRadio=' :is(.form-control__radio-view,.form-control__radio-icon)';
   const cards=['delivery','shipping','billing'];
   const links=cards.map(k=>sel(k+'-edit'));
   const enabled=':not(:disabled):not([aria-disabled="true"]):not(.form-control--disabled *):not(.form-control--loading *)';
   const cardBody='box-sizing:border-box!important;min-width:0!important;max-width:100%!important;background:#17161b!important;border:1px solid #403943!important;border-radius:10px!important;padding:13px 15px!important;margin:0 0 10px!important;font:400 13px/1.55 Sora,Arial,sans-serif!important;color:#f6f4f1!important;overflow-wrap:anywhere!important;';
   style.textContent=
    rule('heading','font:700 19px/1.35 Sora,Arial,sans-serif!important;color:#f6f4f1!important;margin:0 0 12px!important;')
    +cards.map(k=>rule(k,cardBody)).join('')
    +links.join(',')+'{color:#ff7796!important;font:500 12px/1.45 Sora,Arial,sans-serif!important;text-decoration:none!important;transition:color 200ms ease!important;}'
    +links.map(x=>x+':focus-visible').join(',')+'{outline:2px solid #ff7796!important;outline-offset:2px!important;}'
    +rule('billing-heading','font:600 14px/1.45 Sora,Arial,sans-serif!important;color:#f6f4f1!important;margin:0 0 5px!important;')
    +rule('option','box-sizing:border-box!important;min-width:0!important;max-width:100%!important;background:#17161b!important;border:1px solid #403943!important;border-radius:9px!important;margin:0 0 12px!important;padding:13px 15px!important;color:#f6f4f1!important;font-family:Sora,Arial,sans-serif!important;box-shadow:none!important;transition:background-color 200ms ease,border-color 200ms ease!important;')
    +checked.join(',')+'{background:#251a22!important;border-color:#ff1044!important;box-shadow:none!important;}'
    +rule('radio','accent-color:#ff1044!important;')
    +option+customRadio+'{border-color:#857d89!important;color:#857d89!important;}'
    +checked.map(x=>x+customRadio).join(',')+'{border-color:#ff1044!important;color:#ff1044!important;}'
    +checked.map(x=>x+' .form-control__radio-view::after').join(',')+'{border-color:#ff1044!important;}'
    +option+':has(input[type="radio"]:focus-visible),'+option+':has([role="radio"]:focus-visible){outline:2px solid #ff7796!important;outline-offset:2px!important;}'
    +rule('note-heading','font:600 14px/1.45 Sora,Arial,sans-serif!important;color:#f6f4f1!important;margin:0 0 7px!important;')
    +rule('note','box-sizing:border-box!important;width:100%!important;max-width:100%!important;min-height:88px!important;background:#17161b!important;color:#f6f4f1!important;border:1px solid #403943!important;border-radius:9px!important;padding:11px 12px!important;font:400 13px/1.5 Sora,Arial,sans-serif!important;resize:vertical!important;transition:border-color 200ms ease!important;')
    +note+'::placeholder{color:#a9a3ae!important;opacity:1!important;}'
    +note+':focus{border-color:#ff1044!important;outline:2px solid #ff7796!important;outline-offset:1px!important;}'
    +submit+enabled+'{background:#ff1044!important;border-color:#ff1044!important;color:#fff!important;border-radius:9px!important;min-height:46px!important;transition:background-color 200ms ease,border-color 200ms ease!important;}'
    +submit+enabled+' .form-control__button-text{color:#fff!important;}'
    +'@media(hover:hover) and (pointer:fine){'+option+':hover{border-color:#ad4561!important;}'+checked.map(x=>x+':hover').join(',')+'{border-color:#ff1044!important;}'+links.map(x=>x+':hover').join(',')+'{color:#ff1044!important;}'+submit+enabled+':hover{background:#e50e3d!important;border-color:#e50e3d!important;}}'
    +submit+enabled+':active{background:#cf0b36!important;border-color:#cf0b36!important;}'
    +'@media(max-width:767px){'+rule('heading','font-size:16px!important;')+cards.map(k=>rule(k,'padding:11px 12px!important;margin-bottom:9px!important;')).join('')+rule('option','padding:11px 12px!important;')+rule('note','font-size:16px!important;min-height:84px!important;')+'}'
    +'@media(prefers-reduced-motion:reduce){'+[option,note,submit,...links].join(',')+'{transition:none!important;}}';
   document.head.appendChild(style);
  }
  new MutationObserver(schedule).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class','aria-checked','aria-hidden','hidden']});
  window.addEventListener('pageshow',schedule);schedule();
 }
 window[key]={version:'1.0',diagnostics:()=>Array.from(marks.values()).reduce((o,as)=>{for(const a of as)o[a]=(o[a]||0)+1;return o;},{})};
 if(document.body&&document.head)start();else document.addEventListener('DOMContentLoaded',start,{once:true});
})();

/* MAGMA checkout finish V1.1 — full-width cards, single native choice frame,
 * consistent totals, spacing and accessible focus. No checkout logic changes.
 */
(function(){
 'use strict';
 const key='__magmaCheckoutFinishV11',id='magma-checkout-finish-v11';
 if(window[key])return;
 const store='.ec-store:is(.ec-store__cart-page,.ec-store__checkout-page)';
 const q='data-magma-finish-',choice='[data-magma-ship-theme-row],[data-magma-pay-theme-option]';
 const card='[data-magma-ship-theme-address],[data-magma-pay-theme-delivery],[data-magma-pay-theme-shipping],[data-magma-pay-theme-billing],[data-magma-checkout-contact],[data-magma-desktop-checkout-contact],[data-magma-mobile-order-v20],[data-magma-desktop-fallback-summary],[data-magma-cart17-step-group],[data-magma-cart16-step-group]';
 const mobile=matchMedia('(max-width:767px)');
 let marks=new Map(),frame=0;
 function render(){
  frame=0;const next=new Map();
  function mark(e,k){
   if(!e)return;const a=q+k;
   if(!next.has(e))next.set(e,new Set());
   next.get(e).add(a);if(!e.hasAttribute(a))e.setAttribute(a,'');
  }
  for(const root of document.querySelectorAll(store)){
   const cart=root.querySelector('.ec-cart');if(!cart)continue;
   for(const row of cart.querySelectorAll(choice)){
    // Keep the outer selected card as the only border. Mark just the native
    // radio row's ancestors, never the actual radio or its indicator.
    const input=row.querySelector('input[type="radio"],[role="radio"]');
    if(input){
     for(let e=input.parentElement;e&&e!==row;e=e.parentElement){
      if(e.matches('input,svg,[class*="radio-view"],[class*="radio-icon"]'))continue;
      if(e.querySelector('iframe,textarea,select,input:not([type="radio"]):not([type="hidden"])'))break;
      if((e.textContent||'').trim()||e.matches('.form-control,.form-control--radio,label,[role="radio"],[class*="radiogroup"],[class*="radio-group"]'))mark(e,'inner-choice');
     }
     // Some Ecwid versions render the clickable surface as the adjacent label.
     for(const e of row.querySelectorAll('label,.form-control--radio,.ec-radiogroup__item,.ec-radio-group__item,[role="radio"]')){
      if(e===row||e===input||e.matches('input,[class*="radio-view"],[class*="radio-icon"]')||e.querySelector('iframe,textarea,select,input:not([type="radio"]):not([type="hidden"])'))continue;
      if(e.contains(input)||(e.matches('label')&&e.control===input)||e.querySelector('input[type="radio"]'))mark(e,'inner-choice');
     }
    }
   }
   if(mobile.matches){
    // Stretch only card-containing single-column wrappers, not desktop columns,
    // product rows, payment iframes or the mobile site header/footer.
    for(const panel of cart.querySelectorAll(card+','+choice)){
     for(let p=panel.parentElement,n=0;p&&p!==cart&&n<5;p=p.parentElement,n++){
      if(p.matches('table,tbody,tr,td,label,button,a,.ec-cart-item')||p.querySelector('iframe')||p.matches('.ec-cart__products'))break;
      if(p.matches('.ec-cart-step,.ec-cart-step__wrap,.ec-cart__sidebar,.ec-cart__sidebar-inner,.ec-cart__body,.ec-cart__main,.ec-cart__content,.ec-cart__steps')||((p.textContent||'').trim()===(panel.textContent||'').trim()&&p.children.length<=2))mark(p,'stretch');
      else break;
     }
    }
   }
   // Remove empty divider immediately following a themed address summary only.
   for(const panel of cart.querySelectorAll('[data-magma-ship-theme-address],[data-magma-pay-theme-delivery],[data-magma-pay-theme-shipping]')){
    const e=panel.nextElementSibling;
    if(e&&e.matches('hr,[class*="divider"],[class*="separator"]')&&!e.textContent.trim()&&!e.querySelector('input,button,a,svg,img,iframe'))mark(e,'redundant-divider');
   }
   for(const note of cart.querySelectorAll('textarea[data-magma-pay-theme-note]')){
    const label=note.closest('.form-control,.ec-form__cell');
    // Restore a hint only when the native placeholder is missing, without
    // modifying typed text, floating labels or provider-owned fields.
    if(!note.getAttribute('placeholder')&&!label?.querySelector('.form-control__placeholder')){
     note.setAttribute('placeholder','Leave us a note about your order...');
    }
   }
  }
  for(const [e,attrs] of marks)for(const a of attrs)if(!next.get(e)?.has(a))e.removeAttribute(a);
  marks=next;
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(render);}
 function start(){
  if(!document.getElementById(id)){
   const style=document.createElement('style');style.id=id;
   const base='html'+'#ecwid_html'.repeat(68)+' body#ecwid_body '+store+' .ec-cart ';
   const sel=s=>base+s;
   const css=(s,b)=>sel(s)+'{'+b+'}';
   const full='box-sizing:border-box!important;width:100%!important;max-width:100%!important;min-width:0!important;align-self:stretch!important;margin-inline:0!important;';
   const surface='border:0!important;outline:0!important;box-shadow:none!important;background:transparent!important;border-radius:0!important;';
   const outer=sel(':is('+choice+')');
   const checked=[outer+':has(input[type="radio"]:checked)',outer+'[aria-checked="true"]',outer+':has([role="radio"][aria-checked="true"])'];
   const inner=outer+' ['+q+'inner-choice]';
   style.textContent=
    css(':is('+card+','+choice+')',full)
    +css(':is('+choice+')','padding:12px 14px!important;margin-block:0 8px!important;border-radius:9px!important;')
    +inner+'{'+surface+'margin:0!important;min-width:0!important;}'
    +inner+':is(.form-control--radio,label,.ec-radiogroup__item,.ec-radio-group__item,[role="radio"]){padding:0!important;}'
    +checked.join(',')+'{background:#251a22!important;border:1px solid #ff1044!important;box-shadow:none!important;}'
    +outer+':has(:focus-visible){outline:2px solid #ff7796!important;outline-offset:2px!important;}'
    +css('[data-magma-ship-theme-group]','border:0!important;outline:0!important;box-shadow:none!important;background:transparent!important;padding:0!important;margin-inline:0!important;'+full)
    +css('[data-magma-pay-theme-option]','min-height:60px!important;margin-bottom:12px!important;')
    +css('[data-magma-pay-theme-billing]','padding:13px 15px!important;margin-bottom:14px!important;min-height:0!important;height:auto!important;')
    +css(':is([data-magma-pay-theme-billing-edit],[data-magma-pay-theme-delivery-edit],[data-magma-pay-theme-shipping-edit],[data-magma-ship-theme-address-edit])','display:inline-block!important;margin-top:5px!important;')
    +css('[data-magma-pay-theme-note]','width:100%!important;min-height:84px!important;max-width:100%!important;margin:0!important;')
    +css('[data-magma-pay-theme-note]::placeholder','color:#a9a3ae!important;opacity:1!important;')
    +css(':is([data-magma-pay-theme-submit],[data-magma-ship-theme-continue])','width:100%!important;max-width:100%!important;min-height:46px!important;')
    +css('['+q+'redundant-divider]','display:none!important;')
    +css('table.ec-cart-summary','box-sizing:border-box!important;width:100%!important;max-width:100%!important;')
    +css('table.ec-cart-summary tr:not(.ec-cart-summary__row--total) > :is(td,th):first-child','padding-inline-start:12px!important;')
    +css('table.ec-cart-summary tr:not(.ec-cart-summary__row--total) > :is(td,th):last-child','padding-inline-end:12px!important;text-align:end!important;font-variant-numeric:tabular-nums!important;')
    +css('table.ec-cart-summary tr.ec-cart-summary__row--total > :is(td,th):first-child','padding-inline-start:12px!important;')
    +css('table.ec-cart-summary tr.ec-cart-summary__row--total > :is(td,th):last-child','padding-inline-end:12px!important;')
    +'@media(max-width:767px){'
    +css('['+q+'stretch]',full)
    +css(':is('+choice+')','padding:10px 11px!important;margin-bottom:7px!important;')
    +css('[data-magma-pay-theme-option]','min-height:54px!important;margin-bottom:12px!important;')
    +css('[data-magma-pay-theme-billing]','padding:12px!important;margin-bottom:12px!important;')
    +css('[data-magma-pay-theme-note]','font-size:16px!important;')
    +css(':is(.ec-cart__sidebar,.ec-cart__sidebar-inner,.ec-cart__body,.ec-cart__main,.ec-cart__content,.ec-cart__steps)','box-sizing:border-box!important;min-width:0!important;max-width:100%!important;')
    +'}';
   document.head.appendChild(style);
  }
  new MutationObserver(schedule).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class','data-magma-ship-theme-row','data-magma-pay-theme-option','data-magma-pay-theme-note','data-magma-ship-theme-address','data-magma-pay-theme-billing','data-magma-pay-theme-delivery','data-magma-pay-theme-shipping']});
  if(mobile.addEventListener)mobile.addEventListener('change',schedule);else mobile.addListener(schedule);
  window.addEventListener('pageshow',schedule);schedule();
 }
 window[key]={version:'1.1',diagnostics:()=>Array.from(marks.values()).reduce((o,as)=>{for(const a of as)o[a]=(o[a]||0)+1;return o;},{})};
 if(document.body&&document.head)start();else document.addEventListener('DOMContentLoaded',start,{once:true});
})();

/* MAGMA checkout polish V1.3.2 — cart through Go to Payment, desktop and mobile.
 * Replaces payment V1.2. All changes are presentation-only; no input values,
 * payment providers, order amounts, consent state or checkout events are altered.
 */
(function(){
 'use strict';
 const key='__magmaCheckoutPolishV13',id='magma-checkout-polish-v132';
 if(window[key])return;
 const scope='.ec-store:is(.ec-store__cart-page,.ec-store__checkout-page) .ec-cart';
 const q='data-magma-polish13-';
 const clean=e=>(e?.textContent||'').replace(/\s+/g,' ').trim();
 const visible=e=>!!e?.getClientRects().length&&!e.closest('[hidden],[aria-hidden="true"]');
 const action='button,a,[role="button"],[role="link"]';
 const otherInput='iframe,textarea,select,input:not([type="radio"]):not([type="hidden"])';
 const debit=/^debit\s*\/\s*credit\s+card$/i;
 const headings=/^(shopping cart|checkout|order summary|promo code|email address|contact email|shipping\s*&\s*delivery|shipping method|shipping options|delivery information|payment information|payment method|billing address|billing address is the same as shipping|order confirmation|what happens next\??|any special requests on your order\??)$/i;
 const fields=/^(country|first and last name|first name|last name|full name|name|phone(?: number)?|address(?: line [12])?|street address(?:,\s*apartment,\s*suite,\s*floor,\s*etc\.?)?|apartment(?:,\s*suite,\s*etc\.?)?|city|state|province|state\s*\/\s*province|zip(?: or zip\+4)?|postal code|company(?: name)?|email(?: address)?)\s*\*?$/i;
 const safeValue=/^(?:name|given-name|family-name|additional-name|organization|street-address|address-line[123]|address-level[1234]|country-name)$/i;
 const addressLabel=/^(?:first and last name|first name|last name|full name|name|address(?: line [12])?|street address.*|apartment.*|city|state|province|company(?: name)?)\s*\*?$/i;
 let marks=new Map(),frame=0;
 function render(){
  frame=0;const next=new Map();
  function mark(e,k){if(!e)return;const a=q+k;if(!next.has(e))next.set(e,new Set());next.get(e).add(a);if(!e.hasAttribute(a))e.setAttribute(a,'');}
  for(const cart of document.querySelectorAll(scope)){
   if(!visible(cart))continue;
   const root=cart.closest('.ec-store');
   if(!root)continue;
   for(const e of cart.querySelectorAll('h1,h2,h3,h4,h5,h6,legend,label,span,div,p')){
    if(e.closest('.ec-cart-item,[data-magma-mobile-order-v20],script,style,svg,iframe,select,option,[contenteditable="true"]'))continue;
    const t=clean(e);if(!t||t.length>95||!visible(e)||Array.from(e.children).some(c=>clean(c)===t))continue;
    if(headings.test(t)&&!e.closest(action))mark(e,'heading');
    if(fields.test(t)&&!e.closest(action)&&e.closest('.ec-form__cell,.form-control,.ec-form__label,label,.ec-cart-step'))mark(e,'field-label');
    if(/^(change email|change address|change method|use other address|back to store|go to payment)$/i.test(t)&&e.closest(action))mark(e,'action-label');
   }
   for(const input of cart.querySelectorAll('input:not([type]),input[type="text"],input[type="tel"],input[type="email"],input[type="search"]')){
    if(!visible(input)||input.disabled||input.readOnly)continue;
    const hint=input.getAttribute('placeholder')||'';
    if(hint&&!/@|https?:|www\./i.test(hint))mark(input,'placeholder');
    if(!input.matches('input:not([type]),input[type="text"]')||input.closest('.ec-cart-coupon'))continue;
    const ac=(input.getAttribute('autocomplete')||'').trim().split(/\s+/).pop();
    const cell=input.closest('.ec-form__cell');
    const labels=[...(input.labels||[]),...Array.from(cell?.querySelectorAll('label,.ec-form__label,.form-control__label,.form-control__placeholder,.ec-header-h6')||[])];
    if(safeValue.test(ac||'')||addressLabel.test(hint.trim())||labels.some(e=>addressLabel.test(clean(e)))||input.closest('.form-control--type-name'))mark(input,'proper-value');
   }
   for(const e of cart.querySelectorAll('[data-magma-ship-theme-address],[data-magma-pay-theme-delivery],[data-magma-pay-theme-billing]'))mark(e,'address');
   if(!root.matches('.ec-store__checkout-page'))continue;
   const paymentHeading=Array.from(cart.querySelectorAll('[data-magma-pay-theme-heading],h1,h2,h3,h4,h5,h6,.ec-header-h4,.ec-header-h5,.ec-header-h6')).find(e=>/^payment information$/i.test(clean(e))&&visible(e)&&!e.closest('.ec-cart-step--empty'));
   if(paymentHeading){
    mark(paymentHeading,'payment-heading');
    // Reduce the native step's accumulated top whitespace, including its wrapper.
    const step=paymentHeading.closest('.ec-cart-step:not(.ec-cart-step--empty)');
    for(let e=paymentHeading.parentElement,n=0;e&&e!==cart&&n<5;e=e.parentElement,n++){
     if(e.querySelector('iframe')||e.contains(cart.querySelector('[data-magma-pay-theme-delivery]')))break;
     mark(e,'payment-top');
     if(e===step)break;
    }
    if(step&&!step.querySelector('iframe')){
     mark(step,'payment-top');
     const previous=step.previousElementSibling;
     if(previous&&previous.matches('.ec-cart-step')&&!previous.querySelector('input,textarea,select,iframe')&&/change (?:address|method)/i.test(clean(previous)))mark(previous,'before-payment');
    }
   }
   // Use the proven outer choice marker; also cover equivalent native rows
   // where Ecwid uses a different capitalization or spacing around the slash.
   const choices=Array.from(cart.querySelectorAll('[data-magma-pay-theme-option]')).filter(e=>debit.test(clean(e))&&visible(e));
   for(const row of choices){
    const input=row.querySelector('input[type="radio"]');
    const role=row.matches('[role="radio"]')?row:row.querySelector('[role="radio"]');
    if(!input&&!role)continue;
    mark(row,'debit');
    // Include the radio's actual ancestor chain even if an inner wrapper
    // has no text of its own. Preserve the actual input and radio artwork.
    for(let e=(input||role)?.parentElement;e&&e!==row&&row.contains(e);e=e.parentElement){
     if(!e.matches('input,svg,svg *,[class*="radio-view"],[class*="radio-icon"],[class*="radio__view"],[class*="radio__icon"]')&&!e.querySelector(otherInput))mark(e,'choice-shell');
    }
    // Native groups containing only this one choice may have their own
    // frame and spacing. Never reach the heading, other methods or billing.
    for(let e=row.parentElement,n=0;e&&e!==cart&&n<4;e=e.parentElement,n++){
     if(!debit.test(clean(e))||e.querySelector(otherInput)||e.querySelectorAll('[data-magma-pay-theme-option]').length!==1)break;
     mark(e,'choice-parent');
    }
    const candidates=Array.from(row.querySelectorAll('*')).filter(e=>!e.matches('input,svg,svg *,[class*="radio-view"],[class*="radio-icon"],[class*="radio__view"],[class*="radio__icon"]')&&debit.test(clean(e))&&!e.querySelector(otherInput));
    for(const e of candidates){
     if(Array.from(e.children).some(c=>debit.test(clean(c)))||e.contains(input)||e.contains(role)||e.matches('label,.form-control,[role="radio"]'))mark(e,'choice-shell');
     else if(!e.querySelector('input,svg,[role="radio"]'))mark(e,'choice-label');
    }
    // Style any verified native visual radio without touching the real input's
    // position, focus, checked state or event target.
    const views=Array.from(row.querySelectorAll('.form-control__radio-view,.form-control__radio-icon,[class*="radio__icon"],[class*="radio__view"],[class*="radio-indicator"],[class*="radio__indicator"]')).filter(e=>!e.matches('svg,input')&&!clean(e)&&!e.querySelector('input,button,a')&&e.getBoundingClientRect().width>=10&&e.getBoundingClientRect().width<=40&&e.getBoundingClientRect().height>=10&&e.getBoundingClientRect().height<=40);
    const view=views.find(e=>!views.some(p=>p!==e&&p.contains(e)));
    if(view)mark(view,'indicator');
    else if(input){
     const st=getComputedStyle(input),rect=input.getBoundingClientRect();
     if(Number(st.opacity)>.5&&st.visibility==='visible'&&st.clipPath==='none'&&rect.width>=10&&rect.width<=36&&rect.height>=10&&rect.height<=36)mark(input,'native-indicator');
    }
   }
  }
  for(const [e,as] of marks)for(const a of as)if(!next.get(e)?.has(a))e.removeAttribute(a);
  marks=next;
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(render);}
 function start(){
  if(!document.getElementById(id)){
   const style=document.createElement('style');style.id=id;
   const base='html'+'#ecwid_html'.repeat(72)+' body#ecwid_body '+scope+' ';
   const sel=k=>base+'['+q+k+']';
   const rule=(k,b)=>sel(k)+'{'+b+'}';
   const row=sel('debit'),shell=row+' ['+q+'choice-shell]',label=row+' ['+q+'choice-label]';
   const view=row+' ['+q+'indicator]',native=row+' input['+q+'native-indicator]';
   const selected=[row+':has(input[type="radio"]:checked)',row+'[aria-checked="true"]',row+':has([role="radio"][aria-checked="true"])'];
   const flat='background-image:none!important;box-shadow:none!important;text-shadow:none!important;filter:none!important;backdrop-filter:none!important;';
   const circle='box-sizing:border-box!important;width:18px!important;height:18px!important;min-width:18px!important;min-height:18px!important;max-width:18px!important;max-height:18px!important;flex:0 0 18px!important;border:1.5px solid #857d89!important;border-radius:50%!important;background:#17161b!important;box-shadow:none!important;';
   const checked='border-color:#ff1044!important;background:radial-gradient(circle at center,#ff1044 0 4px,transparent 4.5px),#251a22!important;';
   style.textContent=
    rule('heading','text-transform:capitalize!important;')
    +rule('field-label','text-transform:capitalize!important;')
    +rule('action-label','text-transform:capitalize!important;')
    +rule('proper-value','text-transform:capitalize!important;')
    +sel('placeholder')+'::placeholder{text-transform:capitalize!important;}'
    +rule('address','text-transform:capitalize!important;')
    +rule('payment-heading','text-transform:capitalize!important;margin-block:0 10px!important;padding-block:14px 0!important;')
    +rule('payment-top','margin-block-start:0!important;padding-block-start:0!important;min-height:0!important;')
    +rule('before-payment','margin-block-end:10px!important;padding-block-end:10px!important;')
    +row+'{box-sizing:border-box!important;width:100%!important;max-width:100%!important;min-width:0!important;height:auto!important;min-height:50px!important;max-height:none!important;padding:10px 12px!important;margin-block:0 10px!important;border-radius:9px!important;border:1px solid #403943!important;background:#17161b!important;position:relative!important;isolation:isolate!important;'+flat+'}'
    +selected.join(',')+'{background:#251a22!important;border:1px solid #ff1044!important;'+flat+'}'
    +shell+'{box-sizing:border-box!important;height:auto!important;min-height:0!important;max-height:none!important;margin:0!important;padding:0!important;background:transparent!important;border:0!important;'+flat+'}'
    +sel('choice-parent')+'{box-sizing:border-box!important;height:auto!important;min-height:0!important;max-height:none!important;margin-block:0!important;padding:0!important;border:0!important;background:transparent!important;'+flat+'}'
    +row+' > ['+q+'choice-shell]{min-height:28px!important;padding:0!important;}'
    +row+'::before,'+row+'::after,'+shell+'::before,'+shell+'::after,'+sel('choice-parent')+'::before,'+sel('choice-parent')+'::after{background-image:none!important;box-shadow:none!important;filter:none!important;backdrop-filter:none!important;}'
    +row+':not(label,[role="radio"])::before,'+row+':not(label,[role="radio"])::after{content:none!important;display:none!important;}'
    +sel('choice-parent')+':not(label,[role="radio"])::before,'+sel('choice-parent')+':not(label,[role="radio"])::after{content:none!important;display:none!important;}'
    +label+'{font:600 14px/1.45 Sora,Arial,sans-serif!important;color:#f6f4f1!important;margin:0!important;padding:0!important;min-height:0!important;height:auto!important;white-space:normal!important;'+flat+'}'
    +view+'{'+circle+'}'
    +view+'::before,'+view+'::after{content:none!important;display:none!important;}'
    +view+' svg{visibility:hidden!important;}'
    +selected.map(x=>x+' ['+q+'indicator]').join(',')+'{'+checked+'}'
    +native+'{appearance:none!important;-webkit-appearance:none!important;'+circle+'}'
    +native+':checked{'+checked+'}'
    +row+' input[type="radio"]{accent-color:#ff1044!important;}'
    +row+':has(:focus-visible){outline:2px solid #ff7796!important;outline-offset:2px!important;}'
    +base+'[data-magma-pay-theme-note]{resize:vertical!important;min-height:84px!important;}'
    +base+'[data-magma-pay-theme-note]::placeholder{color:#a9a3ae!important;opacity:1!important;}'
    +'@media(max-width:767px){'+rule('before-payment','margin-block-end:8px!important;padding-block-end:8px!important;')+row+'{padding:9px 12px!important;min-height:48px!important;}'+base+'[data-magma-pay-theme-note]{font-size:16px!important;}}'
    +'@media(forced-colors:active){'+native+'{appearance:auto!important;-webkit-appearance:auto!important;}}';
   document.head.appendChild(style);
  }
  new MutationObserver(schedule).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class','data-magma-pay-theme-option','data-magma-pay-theme-heading','data-magma-ship-theme-address','data-magma-pay-theme-delivery','data-magma-pay-theme-billing','placeholder','aria-checked']});
  window.addEventListener('pageshow',schedule);window.addEventListener('resize',schedule);schedule();
 }
 window[key]={version:'1.3.2',diagnostics:()=>Array.from(marks.values()).reduce((o,as)=>{for(const a of as)o[a]=(o[a]||0)+1;return o;},{})};
 if(document.body&&document.head)start();else document.addEventListener('DOMContentLoaded',start,{once:true});
})();

/* MAGMA cart and shipping V1.4 — native navigation, image containment,
 * real address line 2, single-line shipping labels, guarded live rate ordering.
 */
(function(){
 'use strict';
 const key='__magmaCartShippingV14',id='magma-cart-shipping-v14';
 if(window[key])return;
 const cartScope='.ec-store.ec-store__cart-page:not(.ec-store__checkout-page)';
 const checkoutScope='.ec-store.ec-store__checkout-page';
 const q='data-magma-cs14-';
 const rowSelector='[data-magma-ship-theme-row]';
 const clean=e=>(e?.textContent||'').replace(/\s+/g,' ').trim();
 const visible=e=>!!e?.getClientRects().length&&!e.closest('[hidden],[aria-hidden="true"]');
 const action='a,button,[role="link"],[role="button"]';
 const rateRegex=/^\$\s*([\d,]+(?:\.\d{2})?)$/;
 const titleRegex=/^(?:UPS|USPS|FedEx|DHL|Canada Post|Royal Mail)\b(?!.*(?:estimated|arrival|delivery on|\$)).{1,55}$/i;
 let frame=0,marks=new Map(),nav=new Map(),orders=new Map();
 function render(){
  frame=0;const next=new Map(),liveNav=new Set(),liveOrders=new Set();
  function mark(e,k){if(!e)return;const a=q+k;if(!next.has(e))next.set(e,new Set());next.get(e).add(a);if(!e.hasAttribute(a))e.setAttribute(a,'');}
  for(const root of document.querySelectorAll(cartScope)){
   for(const row of root.querySelectorAll('.ec-cart-item:not(.ec-cart-item--summary)')){
    const image=row.querySelector(':scope > .ec-cart-item__image,:scope > .ec-cart-item__pic,:scope > .ec-cart-item__picture');
    const detail=row.querySelector(':scope > .ec-cart-item__wrap');
    if(image&&detail&&image.querySelector('img')){mark(row,'cart-row');mark(image,'cart-image');mark(detail,'cart-detail');}
   }
  }
  for(const root of document.querySelectorAll(checkoutScope)){
   // Only replace the recognized native back-to-store link, using Ecwid's
   // official cart route. Keep the original visible if the API is unavailable.
   if(typeof window.Ecwid?.openPage==='function'){
    for(const link of root.querySelectorAll('a,[role="link"],button')){
     if(link.hasAttribute(q+'back')||!/^back to store$/i.test(clean(link))||!link.parentElement||link.closest('.ec-cart-item,.ec-footer'))continue;
     if(!visible(link)&&!nav.has(link))continue;
     liveNav.add(link);
     let btn=nav.get(link);
     if(!btn||!btn.isConnected){
      btn=document.createElement('button');btn.type='button';btn.setAttribute(q+'back','');
      btn.textContent='← Back to Cart';
      btn.addEventListener('click',()=>window.Ecwid.openPage('cart'));
      link.after(btn);nav.set(link,btn);
     }
     mark(link,'old-back');
    }
   }
   // Only shorten native line-1 labels when line 2 actually exists.
   const line2=Array.from(root.querySelectorAll('input[type="text"],input:not([type])')).filter(e=>visible(e)&&(/address-line2/i.test(e.autocomplete||'')||/^(?:address.?line.?2|street2|address2)$/i.test(e.name||'')||/^(?:apartment|apt\.?|suite|unit|address line 2)\b/i.test(e.getAttribute('placeholder')||'')));
   if(line2.length){
    for(const e of root.querySelectorAll('span,label,div')){
     if(!visible(e)||e.closest('.ec-cart-item,button,a')||!/^street address,\s*apartment,\s*suite,\s*floor,\s*etc\.?$/i.test(clean(e))||Array.from(e.children).some(c=>clean(c)===clean(e)))continue;
     // Do not replace the accessible label or customer-entered address.
     mark(e,'line-one-label');
    }
    for(const e of line2)mark(e,'line-two');
   }
   const rows=Array.from(root.querySelectorAll(rowSelector)).filter(visible);
   const prices=new Map();
   for(const row of rows){
    const leaves=Array.from(row.querySelectorAll('span,div,p,label,strong,b')).filter(e=>visible(e)&&!Array.from(e.children).some(c=>clean(c)===clean(e)));
    const title=leaves.find(e=>titleRegex.test(clean(e))&&!e.querySelector('input,button,a,svg'));
    if(title){mark(title,'ship-title');for(let e=title.parentElement,n=0;e&&e!==row&&n<4;e=e.parentElement,n++){if(e.querySelector('input[type="radio"],[role="radio"]')||/\$\s*\d/.test(clean(e)))break;mark(e,'ship-title-wrap');}}
    const rates=leaves.map(e=>({e,m:rateRegex.exec(clean(e))})).filter(x=>x.m);
    const amounts=Array.from(new Set(rates.map(x=>Number(x.m[1].replace(/,/g,'')))));
    if(amounts.length===1&&Number.isFinite(amounts[0]))prices.set(row,amounts[0]);
    else if(!amounts.length&&leaves.some(e=>/^free$/i.test(clean(e))))prices.set(row,0);
    mark(row,'ship-row');
   }
   // Only reorder a complete, homogeneous group of native rows, with
   // unambiguous displayed prices. No DOM moves or synthetic selection.
   if(rows.length>1&&prices.size===rows.length){
    let group=rows[0].parentElement;
    while(group&&group!==root&&!rows.every(e=>group.contains(e)))group=group.parentElement;
    if(group&&group!==root){
     const branches=rows.map(row=>{let e=row;while(e.parentElement&&e.parentElement!==group)e=e.parentElement;return e;});
     const children=Array.from(group.children).filter(visible);
     if(new Set(branches).size===rows.length&&children.length===branches.length&&children.every(e=>branches.includes(e))&&branches.every(e=>!e.querySelector('iframe,select,textarea,input:not([type="radio"]):not([type="hidden"])'))){
      mark(group,'sort-group');
      const sorted=rows.map((row,i)=>({branch:branches[i],price:prices.get(row),i})).sort((a,b)=>a.price-b.price||a.i-b.i);
      sorted.forEach((x,i)=>{
       liveOrders.add(x.branch);
       if(!orders.has(x.branch))orders.set(x.branch,{value:x.branch.style.getPropertyValue('--magma-rate-order'),priority:x.branch.style.getPropertyPriority('--magma-rate-order')});
       if(x.branch.style.getPropertyValue('--magma-rate-order')!==String(i))x.branch.style.setProperty('--magma-rate-order',String(i));
       mark(x.branch,'sort-branch');
      });
     }
    }
   }
  }
  for(const [el,btn] of nav)if(!liveNav.has(el)){btn.remove();nav.delete(el);}
  for(const [el,old] of orders)if(!liveOrders.has(el)){if(old.value)el.style.setProperty('--magma-rate-order',old.value,old.priority);else el.style.removeProperty('--magma-rate-order');orders.delete(el);}
  for(const [e,attrs] of marks)for(const a of attrs)if(!next.get(e)?.has(a))e.removeAttribute(a);
  marks=next;
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(render);}
 function start(){
  if(!document.getElementById(id)){
   const style=document.createElement('style');style.id=id;
   const base='html'+'#ecwid_html'.repeat(74)+' body#ecwid_body ';
   const sel=(scope,k)=>base+scope+' ['+q+k+']';
   const cart=k=>sel(cartScope,k),check=k=>sel(checkoutScope,k);
   const image=cart('cart-image'),detail=cart('cart-detail'),row=cart('cart-row'),shipping=check('ship-row'),title=check('ship-title');
   style.textContent=
    row+'{box-sizing:border-box!important;min-width:0!important;position:relative!important;column-gap:10px!important;}'
    +image+'{box-sizing:border-box!important;flex:0 0 64px!important;width:64px!important;min-width:64px!important;max-width:64px!important;height:64px!important;position:relative!important;inset:auto!important;align-self:center!important;display:flex!important;align-items:center!important;justify-content:center!important;padding:4px!important;margin:0!important;overflow:hidden!important;isolation:isolate!important;}'
    +image+' img{display:block!important;box-sizing:border-box!important;width:100%!important;height:100%!important;max-width:100%!important;max-height:100%!important;object-fit:contain!important;object-position:center!important;transform:none!important;scale:none!important;translate:none!important;margin:0!important;}'
    +image+' :is(a,span,div):has(img){max-width:100%!important;max-height:100%!important;overflow:hidden!important;}'
    +detail+'{min-width:0!important;box-sizing:border-box!important;flex:1 1 0%!important;margin-inline-start:0!important;}'
    +check('old-back')+'{display:none!important;}'
    +check('back')+'{display:inline-flex!important;align-items:center!important;gap:6px!important;min-height:32px!important;border:0!important;background:transparent!important;color:#ff7796!important;font:500 13px/1.4 Sora,Arial,sans-serif!important;padding:0!important;margin:0!important;cursor:pointer!important;text-align:start!important;box-shadow:none!important;}'
    +check('back')+':focus-visible{outline:2px solid #ff7796!important;outline-offset:3px!important;}'
    +check('line-two')+'{text-transform:capitalize!important;}'
    +shipping+'{padding:10px 12px!important;min-width:0!important;box-shadow:none!important;}'
    +title+'{font:600 14px/1.4 Sora,Arial,sans-serif!important;white-space:nowrap!important;overflow-wrap:normal!important;word-break:normal!important;}'
    +check('ship-title-wrap')+'{min-width:0!important;max-width:100%!important;}'
    +check('sort-group')+'{display:flex!important;flex-direction:column!important;align-items:stretch!important;gap:7px!important;border:0!important;outline:0!important;box-shadow:none!important;background:transparent!important;padding:0!important;}'
    +check('sort-branch')+'{order:var(--magma-rate-order,0)!important;min-width:0!important;margin-block:0!important;}'
    +'@media(max-width:767px){'+row+'{column-gap:8px!important;}'+image+'{flex-basis:52px!important;width:52px!important;min-width:52px!important;max-width:52px!important;height:52px!important;}'+shipping+'{padding:9px 8px!important;}'+title+'{font-size:12px!important;}'
    +shipping+' [data-magma-finish-inner-choice]{padding-inline:0!important;}'
    +'}@media(max-width:359px){'+title+'{font-size:12px!important;white-space:normal!important;}}'
    +'@media(hover:hover) and (pointer:fine){'+check('back')+':hover{color:#ff1044!important;}}';
   document.head.appendChild(style);
  }
  new MutationObserver(schedule).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class','data-magma-ship-theme-row','aria-checked','hidden']});
  window.addEventListener('pageshow',schedule);window.addEventListener('resize',schedule);schedule();
 }
 window[key]={version:'1.4',diagnostics:()=>({sorted:orders.size,backLinks:nav.size,marks:Array.from(marks.values()).reduce((o,as)=>{for(const a of as)o[a]=(o[a]||0)+1;return o;},{})})};
 if(document.body&&document.head)start();else document.addEventListener('DOMContentLoaded',start,{once:true});
})();

/* MAGMA checkout V1.9.6 — native shipping selection, refined checkbox, payment simplification.
 * Shipping selection and Continue remain entirely native. Preserve price sorting.
 * Simplify payment presentation only when the sole native card method is checked.
 */
(function(){
 'use strict';
 const key='__magmaCheckoutV193',id='magma-checkout-v193';
 if(window[key])return;
 const scope='.ec-store.ec-store__checkout-page .ec-cart',q='data-magma-v15-';
 const paymentDesktop=matchMedia('(min-width:768px)');
 const clean=e=>(e?.textContent||'').replace(/[\s\u00a0\u200b-\u200d\ufeff]+/g,' ').trim();
 const visible=e=>!!e?.getClientRects().length&&!e.closest('[hidden],[aria-hidden="true"],.ec-form__cell--autofill-hidden')&&getComputedStyle(e).visibility!=='hidden';
 const radio='input[type="radio"],[role="radio"]';
 const controls='input,textarea,select,button,a,[role="button"],[role="link"],iframe';
 const rowSelector='[data-magma-ship-theme-row]';
 const unitTitle=/^(?:apt\s*\/\s*suite\s*\/\s*unit confirmation|confirm apartment\s*\/\s*unit details|apartment\s*\/\s*suite\s*\/\s*unit(?: confirmation)?)\s*\*?$/i;
 const unitOption=/^(?:apartment\s*\/\s*unit number provided|i confirm that my address has no apartment, suite, or unit number\.|no apartment\s*\/\s*unit number|unit number entered|no unit number|i entered my apartment, suite or unit number|no apartment, suite or unit applies)$/i;
 const debit=/^debit\s*\/\s*credit\s+card$/i;
 const rateName=/^(?:UPS|USPS|FedEx|DHL|Canada Post|Royal Mail)\b(?!.*(?:estimated|arrival|delivery on|\$)).{1,70}$/i;
 const amounts=t=>Array.from(new Set(Array.from(t.matchAll(/\$\s*([\d,]+(?:\.\d{2})?)(?![\d.])/g),m=>Number(m[1].replace(/,/g,''))))).filter(Number.isFinite);
 const branch=(root,e)=>{while(e&&e.parentElement!==root)e=e.parentElement;return e;};
 function common(items,stop){let e=items[0]?.parentElement;while(e&&e!==stop&&!items.every(x=>e.contains(x)))e=e.parentElement;return e&&e!==stop?e:null;}
 function leaves(root,rx){return Array.from(root.querySelectorAll('div,span,p,label,legend,strong,b,h2,h3,h4,h5,h6')).filter(e=>visible(e)&&rx.test(clean(e))&&!Array.from(e.children).some(c=>rx.test(clean(c))));}
 function neutral(e){return e.matches('div,section')&&!e.hasAttribute('role')&&!e.hasAttribute('aria-label')&&!e.hasAttribute('aria-labelledby')&&!e.matches('.ec-cart-step,.ec-cart-step__wrap')&&!e.querySelector('iframe');}
 function decoration(e){return !clean(e)&&!e.querySelector(controls+',svg,img')&&!e.matches(controls+',svg,img');}
 let marks=new Map(),styles=new Map(),frame=0,report={},unitStates=new Map(),summaries=new Map(),paymentProofs=new Map();
 const errors=new Map();
 let errorSequence=0;
 function fieldName(input){
  const ac=(input.getAttribute('autocomplete')||'').toLowerCase().trim().split(/\s+/).pop();
  const names={'name':'Full Name','given-name':'First Name','family-name':'Last Name','tel':'Phone Number','tel-national':'Phone Number','email':'Email Address','street-address':'Street Address','address-line1':'Street Address','address-line2':'Apartment, Suite, Unit #','address-level2':'City','address-level1':'State / Province','postal-code':'ZIP / Postal Code','country':'Country','country-name':'Country'};
  if(names[ac])return names[ac];
  if(input.type==='email')return 'Email Address';if(input.type==='tel')return 'Phone Number';
  const cell=input.closest('.ec-form__cell,.form-control')||input.parentElement;
  const labels=[input.getAttribute('aria-label'),input.getAttribute('placeholder'),...Array.from(input.labels||[]).map(clean),...Array.from(cell?.querySelectorAll('.form-control__placeholder,.form-control__label,.ec-form__label,label')||[]).map(clean)].filter(Boolean);
  const rules=[[/^(?:first and last name|full name|name)\b/i,'Full Name'],[/^first name\b/i,'First Name'],[/^last name\b/i,'Last Name'],[/^phone\b/i,'Phone Number'],[/^email\b/i,'Email Address'],[/^(?:street address|address line 1|address$)/i,'Street Address'],[/^(?:apartment|apt\b|suite|unit|address line 2)/i,'Apartment, Suite, Unit #'],[/^city\b/i,'City'],[/^(?:state|province|region)\b/i,'State / Province'],[/^(?:zip|postal code)\b/i,'ZIP / Postal Code'],[/^country\b/i,'Country']];
  for(const label of labels)for(const [rx,name] of rules)if(rx.test(label.trim()))return name;
  const n=(input.name||input.id||'').toLowerCase();
  if(/(?:first.?name|given.?name)/.test(n))return 'First Name';
  if(/last.?name|family.?name/.test(n))return 'Last Name';
  if(/full.?name|customer.?name/.test(n))return 'Full Name';
  if(/zip|postal.?code/.test(n))return 'ZIP / Postal Code';
  if(/city/.test(n))return 'City';
  return '';
 }
 function fieldError(input,unitState){
  if(input.disabled||input.readOnly||!visible(input)||input===unitState?.apt)return '';
  const label=fieldName(input);
  const cell=input.closest('.ec-form__cell,.form-control')||input.parentElement;
  const hints=[input.getAttribute('aria-label'),input.getAttribute('placeholder'),...Array.from(cell?.querySelectorAll('label,.form-control__label,.form-control__placeholder,.ec-form__label')||[]).map(clean)].filter(Boolean).join(' ');
  const optional=/\boptional\b/i.test(hints)||cell?.matches('.form-control--optional,[data-optional="true"]');
  const knownRequired=['Full Name','First Name','Last Name','Phone Number','Street Address','City','State / Province','ZIP / Postal Code','Country','Email Address'].includes(label);
  const required=input.required||input.getAttribute('aria-required')==='true'||(unitState&&knownRequired&&!optional);
  if(required&&!String(input.value||'').trim()){
   const verb=input.tagName==='SELECT'?'select':'enter';
   return label?'Please '+verb+' your '+label.toLowerCase()+'.':'Please complete this required field.';
  }
  if(input.validity&&!input.validity.valid)return input.validationMessage||('Please check '+(label?'your '+label.toLowerCase():'this field')+'.');
  return '';
 }
 function clearError(input){
  const old=errors.get(input);if(!old)return;
  old.el.remove();old.anchor.removeAttribute(q+'invalid');input.removeAttribute(q+'invalid-input');
  if(input.getAttribute('aria-describedby')===old.applied){if(old.before===null)input.removeAttribute('aria-describedby');else input.setAttribute('aria-describedby',old.before);}
  errors.delete(input);
 }
 function showError(input,message,unit){
  if(!input?.isConnected)return;
  let rec=errors.get(input);
  const anchor=unit||input.closest('.form-control')||input;
  if(rec&&rec.anchor!==anchor){clearError(input);rec=null;}
  if(!rec){
   const el=document.createElement('p');el.id='magma-validation-'+(++errorSequence);el.setAttribute(q+'error','');el.setAttribute('role','alert');
   if(unit)unit.append(el);else anchor.after(el);
   const before=input.getAttribute('aria-describedby'),applied=[before,el.id].filter(Boolean).join(' ');
   input.setAttribute('aria-describedby',applied);anchor.setAttribute(q+'invalid','');input.setAttribute(q+'invalid-input','');
   rec={el,anchor,before,applied};errors.set(input,rec);
  }
  if(rec.el.textContent!==message)rec.el.textContent=message;
 }
 function validateAddress(cart,state){
  if(!state?.apt?.isConnected||!visible(state.apt))return true;
  const step=state.apt.closest('.ec-cart-step:not(.ec-cart-step--empty)')||state.apt.closest('form')||cart;
  const fields=Array.from(step.querySelectorAll('input:not([type]),input[type="text"],input[type="tel"],input[type="email"],input[type="number"],select,textarea')).filter(e=>visible(e)&&!e.disabled&&!e.readOnly&&e!==state.apt);
  // Ordinary address fields are validated by Ecwid itself. Our messages
  // explain missing entries, but cannot block native Continue or submit.
  for(const input of fields){
   const msg=fieldError(input,state);
   if(msg)showError(input,msg);else clearError(input);
  }
  // This extra confirmation is the only additional checkout requirement.
  // Read the live native value rather than a second custom confirmation flag.
  if(!state.apt.value.trim()&&!state.checkbox.checked){
   showError(state.checkbox,'Please check this box to confirm that your address has no apartment, suite, or unit number.',state.unit);
   state.unit.scrollIntoView({block:'center'});
   state.checkbox.focus({preventScroll:true});
   return false;
  }
  clearError(state.checkbox);
  return true;
 }
 const checkboxSelector='input[type="checkbox"]';

 const visualRadio='.form-control__radio-view,.form-control__radio-icon,[class*="radio__view"],[class*="radio__icon"],[class*="radio-indicator"],[class*="radio__indicator"]';
 const labelFor=(input,unit)=>Array.from(input.labels||[]).find(e=>unit.contains(e))||input.closest('label');
 function optionFor(input,unit){
  for(let e=labelFor(input,unit)||input.parentElement;e&&e!==unit;e=e.parentElement){
   if(e.querySelectorAll('input[type="radio"]').length>1)break;
   if(unitOption.test(clean(e)))return e;
  }
  return null;
 }
 function paymentAction(step,prior){
  return Array.from(step.querySelectorAll('button,a,[role="button"]')).find(e=>visible(e)&&(e.hasAttribute('data-magma-pay-theme-submit')||/^go to payment$/i.test(clean(e))))||(prior?.action&&step.contains(prior.action)?prior.action:null);
 }
 function paymentBusy(step,action){
  if(step.getAttribute('aria-busy')==='true')return true;
  if(!action||!step.contains(action))return false;
  if(action.matches(':disabled,[aria-disabled="true"]'))return true;
  const loading=action.closest('.form-control--loading,[aria-busy="true"]');
  return !!loading&&step.contains(loading);
 }
 function render(){
  frame=0;const next=new Map(),nextStyles=new Map(),nextUnits=new Map(),nextPaymentProofs=new Map(),liveSummaries=new Set();report={unitPlacement:false,rates:0,sorted:0,payment:0,addresses:0,unitMode:'unavailable',radioViews:0};
  function mark(e,k){if(!e)return;const a=q+k;if(!next.has(e))next.set(e,new Set());next.get(e).add(a);if(!e.hasAttribute(a))e.setAttribute(a,'');}
  function prop(e,k,v,priority=''){if(!nextStyles.has(e))nextStyles.set(e,new Map());nextStyles.get(e).set(k,v);if(!styles.has(e))styles.set(e,new Map());if(!styles.get(e).has(k))styles.get(e).set(k,[e.style.getPropertyValue(k),e.style.getPropertyPriority(k)]);if(e.style.getPropertyValue(k)!==v||e.style.getPropertyPriority(k)!==priority)e.style.setProperty(k,v,priority);}
  for(const cart of document.querySelectorAll(scope)){
   if(!visible(cart))continue;
   // Native payment labels include hidden order-summary text. Identify the
   // sole card method by its native group/name and visible title instead.
   // Keep the selected input in place; only conceal its redundant selector UI.
   const paymentStep=cart.querySelector('.ec-cart-step--payment.ec-cart-step--current');
   if(paymentStep&&visible(paymentStep)){
    const methods=Array.from(paymentStep.querySelectorAll('input[type="radio"][name="checkout-payment-method"]'));
    const input=methods.length===1?methods[0]:null;
    const row=input?.closest('label.ec-radiogroup__item');
    const group=input?.closest('.ec-radiogroup');
    const title=row?.querySelector('.ec-radiogroup__title');
    const hasOtherControls=group&&Array.from(group.querySelectorAll('input,textarea,select,iframe,button,a,[role="button"],[role="link"],[contenteditable="true"]')).some(e=>e!==input&&!e.matches('input[type="hidden"]'));
    const hasOtherRole=group&&Array.from(group.querySelectorAll('[role="radio"]')).some(e=>!e.contains(input));
    const prior=paymentDesktop.matches?paymentProofs.get(group):null;
    const action=paymentDesktop.matches?paymentAction(paymentStep,prior):null;
    const disabled=input&&(input.disabled||(paymentDesktop.matches&&input.matches(':disabled')));
    // Native submission may disable its already-selected method. On desktop,
    // retain only the exact previously proven group/input/value during busy;
    // a disabled initial or replacement method never inherits this proof.
    const retainBusy=paymentDesktop.matches&&disabled&&prior?.input===input&&prior?.step===paymentStep&&prior?.value===input.value&&paymentBusy(paymentStep,action);
    if(input?.checked&&(!disabled||retainBusy)&&row&&group&&paymentStep.contains(group)&&debit.test(clean(title))&&!hasOtherControls&&!hasOtherRole){
     mark(paymentStep,'single-payment-hidden');mark(group,'payment-method-hidden');
     prop(group,'display','none','important');
     report.paymentCardHidden=true;
     if(paymentDesktop.matches)nextPaymentProofs.set(group,{input,step:paymentStep,value:input.value,action});
     if(retainBusy)report.paymentBusyRetained=true;
    }
   }
   // Compact the actual active step, retaining a 14px heading inset.
   for(const heading of leaves(cart,/^(?:shipping\s*&\s*delivery|shipping method)$/i)){
    if(heading.closest('.ec-cart-step--empty'))continue;
    const step=heading.closest('.ec-cart-step');
    if(!step||step.querySelector('iframe'))continue;
    mark(heading,'stage-heading');
    for(let e=heading.parentElement,n=0;e&&e!==cart&&n<6;e=e.parentElement,n++){
     if(!step.contains(e)&&e!==step)break;
     mark(e,'stage-top');if(e===step)break;
    }
    const prev=step.previousElementSibling;
    if(prev&&prev.matches('.ec-cart-step')&&!prev.querySelector('input:not([type="hidden"]),textarea,select,iframe')&&/change (?:email|address)/i.test(clean(prev)))mark(prev,'stage-previous');
   }
   // Identify the apartment field independently of the extra-field renderer.
   const hint='Apartment, Suite, Unit #';
   const aptRx=/^(?:apartment|apt\b|suite\b|unit\b|building\b|address line 2)/i;
   const apt=Array.from(cart.querySelectorAll('input[type="text"],input:not([type])')).find(e=>{
    if(!visible(e))return false;
    const cell=e.closest('.ec-form__cell,.form-control')||e.parentElement;
    return /address-line2/i.test(e.autocomplete||'')||/^(?:address.?line.?2|street2|address2)$/i.test(e.name||'')||aptRx.test(e.getAttribute('placeholder')||'')||e.hasAttribute('data-magma-cs14-line-two')||Array.from(cell?.querySelectorAll('label,.form-control__placeholder,.form-control__label')||[]).some(l=>aptRx.test(clean(l)));
   });
   let field=null;
   if(apt){
    mark(apt,'apt');field=apt.closest('.ec-form__cell')||apt.closest('.form-control')||apt.parentElement;
    for(let e=apt.parentElement;e&&field&&field.contains(e);e=e.parentElement){
     if(e.querySelectorAll('input:not([type="hidden"]),select,textarea').length!==1)break;mark(e,'apt-width');
    }
    // Ecwid's visible placeholder is often a span rather than an input attribute.
    // Update exact native text nodes, not parent textContent (which destroys controls).
    const nativeLabels=Array.from(field?.querySelectorAll('label,span,div')||[]).filter(e=>aptRx.test(clean(e))&&!e.querySelector('input,select,textarea')&&!Array.from(e.children).some(c=>aptRx.test(clean(c))));
    for(const label of nativeLabels){
     const walker=document.createTreeWalker(label,NodeFilter.SHOW_TEXT);let node;
     while((node=walker.nextNode()))if(aptRx.test(node.nodeValue.trim())){if(node.nodeValue!==hint)node.nodeValue=hint;break;}
     mark(label,'apt-label');
    }
    if(apt.getAttribute('aria-label')!==hint)apt.setAttribute('aria-label',hint);
    if(nativeLabels.length){if(apt.getAttribute('placeholder'))apt.setAttribute('placeholder','');}
    else if(apt.getAttribute('placeholder')!==hint)apt.setAttribute('placeholder',hint);
   }
   const unitHeading=Array.from(cart.querySelectorAll('div,span,p,label,legend,h2,h3,h4,h5,h6')).find(e=>unitTitle.test(clean(e))&&!Array.from(e.children).some(c=>unitTitle.test(clean(c)))&&!e.closest('.ec-cart-item'));
   if(unitHeading){
    let unit=null,checkbox=null;
    for(let e=unitHeading.parentElement,n=0;e&&e!==cart&&n<10;e=e.parentElement,n++){
     if(e.querySelector('input:not([type="checkbox"]):not([type="hidden"]),textarea,select,iframe,button'))break;
     const checks=Array.from(e.querySelectorAll(checkboxSelector));
     if(checks.length===1&&/my address has no apartment/i.test(clean(e))){unit=e;checkbox=checks[0];break;}
    }
    if(unit&&checkbox){
     mark(unit,'unit');mark(unitHeading,'unit-heading');
     const checkLabel=Array.from(unit.querySelectorAll('label,span,div,p')).find(e=>/^i confirm that my address has no apartment, suite, or unit number\.?$/i.test(clean(e))&&!Array.from(e.children).some(c=>/^i confirm that my address has no apartment/i.test(clean(c))));
     if(checkLabel)mark(checkLabel,'unit-label');
     if(apt&&field){
      const prior=unitStates.get(cart),filled=!!apt.value.trim();
      const state={apt,unit,checkbox,resetDone:!!prior?.resetDone,filled};
      nextUnits.set(cart,state);
      // Only reset once per address visit, even if Ecwid replaces inputs.
      // Do not replay a native click on every render or during submission.
      if(!state.resetDone){
       state.resetDone=true;
       if(checkbox.checked&&!checkbox.disabled){
        checkbox.click();schedule();
       }
      }
      // If the customer adds a unit after confirming absence, clear that
      // confirmation once on the blank-to-filled transition.
      else if(filled&&!prior?.filled&&checkbox.checked&&!checkbox.disabled){
       checkbox.click();schedule();
      }
      if(filled)clearError(checkbox);
      if(filled){mark(unit,'unit-hidden');report.unitMode='entered';}else report.unitMode='confirmation';
      // Keep the native checkbox below the actual second address field.
      const host=common([field,unit],cart);
      if(host&&!host.querySelector('iframe')&&!host.matches('label,fieldset,table')&&host.querySelectorAll(checkboxSelector).length===1){
       const flatten=new Set();let valid=true;
       for(const item of [field,unit])for(let e=item.parentElement;e&&e!==host;e=e.parentElement){if(!neutral(e)){valid=false;break;}flatten.add(e);}
       const layout=[];
       function walk(e){for(const c of e.children){if(flatten.has(c))walk(c);else if(visible(c)||c===field||c===unit)layout.push(c);}}
       if(valid){walk(host);if(layout.includes(field)&&layout.includes(unit)&&layout.length<=24){
        mark(host,'unit-layout');for(const e of flatten)mark(e,'unit-contents');
        const ordered=layout.filter(e=>e!==unit);ordered.splice(ordered.indexOf(field)+1,0,unit);
        ordered.forEach((e,i)=>{mark(e,'unit-branch');prop(e,'--magma-unit-order',String(i));});report.unitPlacement=true;
       }}
      }
     }
     // Theme Ecwid's real checkbox artwork, not the previous hidden radios.
     const view=Array.from(unit.querySelectorAll('.form-control__checkbox-view,.form-control__checkbox-icon,[class*="checkbox__view"],[class*="checkbox__icon"]')).find(e=>!clean(e)&&!e.querySelector('input')&&e.getBoundingClientRect().width>=8&&e.getBoundingClientRect().width<=40);
     if(view)mark(view,'checkbox-view');else{const st=getComputedStyle(checkbox),b=checkbox.getBoundingClientRect();if(Number(st.opacity)>.5&&b.width>=8&&b.width<=36)mark(checkbox,'checkbox-native');}
     const label=Array.from(checkbox.labels||[]).find(e=>unit.contains(e))||checkbox.closest('label')||checkbox.closest('.form-control--checkbox');
     if(label&&unit.contains(label)&&/my address has no apartment/i.test(clean(label)))mark(label,'checkbox-row');
    }
   }
   for(const e of leaves(cart,/^all fields are required unless they(?:['’]re| are) explicitly marked as optional\.?$/i))mark(e,'delivery-help');
   // Independent wrapper cleanup, even if price sorting cannot be verified.
   const rows=Array.from(cart.querySelectorAll(rowSelector)).filter(visible).filter(e=>!e.querySelector(rowSelector));
   report.rates=rows.length;
   const prices=new Map();
   for(const row of rows){
    mark(row,'rate');mark(row,'radio-option');
    const title=leaves(row,rateName).find(e=>!e.querySelector('input,button,a,svg'));
    if(title){mark(title,'rate-name');if(/^USPS Priority Mail Express$/i.test(clean(title)))mark(title,'long-rate');
     for(let e=title.parentElement,n=0;e&&e!==row&&n<5;e=e.parentElement,n++){
      if(e.querySelector(radio)||amounts(clean(e)).length)break;mark(e,'rate-text-wrap');
     }
    }
    const a=amounts(clean(row));
    if(a.length===1)prices.set(row,a[0]);
    else if(!a.length&&/\bfree\b/i.test(clean(row)))prices.set(row,0);
    for(const e of leaves(row,/^\$\s*[\d,]+(?:\.\d{2})?$/))mark(e,'rate-price');
    for(const e of row.querySelectorAll('[data-magma-finish-inner-choice]'))mark(e,'rate-inner');
   }
   if(rows.length>1){
    const group=common(rows,cart);
    if(group&&!group.querySelector('iframe')){
     // Border cleanup is independent of sorting and includes grouping
     // elements such as fieldsets, even when they contain extra controls.
     mark(group,'rate-group');
     for(const k of ['border','outline','box-shadow','background-image'])prop(group,k,'none','important');
     for(let e=group.parentElement,n=0;e&&e!==cart&&n<7;e=e.parentElement,n++){
      if(!rows.every(x=>e.contains(x)))break;
      if(e.matches('.ec-cart-step,.ec-cart-step__wrap')){mark(e,'rate-step-shell');break;}
      const bounds=e.getBoundingClientRect(),g=group.getBoundingClientRect();
      if(/continue|shipping method/i.test(clean(e))&&Math.abs(bounds.height-g.height)>50){mark(e,'rate-step-shell');break;}
      mark(e,'rate-group-shell');
      for(const k of ['border','outline','box-shadow','background-image'])prop(e,k,'none','important');
     }
     // Find one flex/grid item per rate, flattening only noninteractive
     // grouping wrappers with multiple rates. Extra siblings are retained.
     const flatten=new Set(),layout=[];
     let valid=true;
     function collect(parent){
      for(const c of parent.children){
       const included=rows.filter(row=>c===row||c.contains(row));
       if(included.length>1){
        if(!neutral(c)){valid=false;continue;}
        flatten.add(c);collect(c);
       }else if(included.length===1)layout.push({el:c,row:included[0]});
       else if(visible(c)||c.hasAttribute(q+'rate-extra'))layout.push({el:c,row:null});
      }
     }
     collect(group);
     const entries=layout.filter(x=>x.row);
     if(valid&&entries.length===rows.length&&new Set(entries.map(x=>x.row)).size===rows.length&&prices.size===rows.length){
      mark(group,'rate-sort');
      for(const e of flatten)mark(e,'rate-contents');
      const sorted=entries.slice().sort((a,b)=>prices.get(a.row)-prices.get(b.row));
      let j=0;
      layout.map(x=>x.row?sorted[j++]:x).forEach((x,index)=>{
       mark(x.el,'rate-order');if(!x.row)mark(x.el,'rate-extra');
       else if(x.el!==x.row)mark(x.el,'rate-branch');
       prop(x.el,'order',String(index),'important');
      });
      report.sorted=rows.length;
     }
    }
   }
   // Capitalize the displayed address card itself AND its actual text
   // children, which can have native text-transform:none overrides.
   for(const link of cart.querySelectorAll('a,button,[role="button"],[role="link"]')){
    if(!visible(link)||!/^change address$/i.test(clean(link)))continue;
    for(let e=link.parentElement,n=0;e&&e!==cart&&n<6;e=e.parentElement,n++){
     const t=clean(e).replace(/change address/i,'').trim();
     if(e.querySelector('input,textarea,select,iframe')||t.length>420||/change (?:method|email)|payment information|shipping method/i.test(t)||Array.from(e.querySelectorAll('a,button,[role="button"],[role="link"]')).some(a=>a!==link&&!a.contains(link)&&!link.contains(a)))break;
     if(t.length>8){mark(e,'address');report.addresses++;break;}
    }
    mark(link,'edit-address');
   }
   for(const e of cart.querySelectorAll('[data-magma-pay-theme-delivery],[data-magma-ship-theme-address],[data-magma-pay-theme-billing]'))mark(e,'address');
   const h=leaves(cart,/^payment information$/i).find(e=>!e.closest('.ec-cart-step--empty'));
   if(h)mark(h,'payment-heading');
   // Identify payment methods ONLY between the active payment heading and
   // the first billing/notes/submit boundary. Billing radios are unrelated.
   const heading=Array.from(cart.querySelectorAll('[data-magma-pay-theme-heading],h1,h2,h3,h4,h5,h6,div,span')).find(e=>visible(e)&&/^payment information$/i.test(clean(e))&&!e.closest('.ec-cart-step--empty')&&!Array.from(e.children).some(c=>/^payment information$/i.test(clean(c))));
   const after=(a,b)=>!!a&&!!b&&!!(a.compareDocumentPosition(b)&4)&&!a.contains(b);
   const boundaryRx=/^(?:billing address(?: is the same as shipping)?|use other address|any special requests on your order\??|go to payment)$/i;
   const boundary=heading&&Array.from(cart.querySelectorAll('[data-magma-pay-theme-billing],[data-magma-pay-theme-billing-heading],[data-magma-pay-theme-note-heading],[data-magma-pay-theme-submit],h1,h2,h3,h4,h5,h6,div,span,p,label,button,a')).find(e=>after(heading,e)&&visible(e)&&(e.hasAttribute('data-magma-pay-theme-billing')||boundaryRx.test(clean(e))));
   const inMethods=e=>!!heading&&!!boundary&&after(heading,e)&&after(e,boundary);
   const candidates=new Set();
   // Retain the same live native row across observer rerenders even after
   // visually clipping it; do not rely on a clipped element's dimensions.
   for(const row of summaries.keys())if(row.isConnected&&cart.contains(row)&&debit.test(clean(row))&&inMethods(row))candidates.add(row);
   for(const row of cart.querySelectorAll('[data-magma-pay-theme-option]')){
    if((visible(row)||row.hasAttribute(q+'payment-single'))&&debit.test(clean(row))&&inMethods(row))candidates.add(row);
   }
   for(const label of leaves(cart,debit).filter(e=>!e.closest('.ec-cart-step--empty')&&inMethods(e))){
    let row=null;
    for(let e=label.parentElement,n=0;e&&e!==cart&&n<10;e=e.parentElement,n++){
     if(!inMethods(e)||!debit.test(clean(e))||e.querySelector('iframe,textarea,select,input:not([type="radio"]):not([type="hidden"])'))break;
     if(e.querySelector(radio)||e.matches(radio))row=e;
    }
    if(row)candidates.add(row);
   }
   const paymentRows=new Set(Array.from(candidates).filter(e=>!Array.from(candidates).some(other=>other!==e&&other.contains(e))));
   const methodControls=Array.from(cart.querySelectorAll(radio)).filter(e=>inMethods(e)&&!e.closest('[hidden],[aria-hidden="true"]')&&(!e.matches('[role="radio"]')||!e.querySelector('input[type="radio"]')));
   const markedAlternatives=Array.from(cart.querySelectorAll('[data-magma-pay-theme-option]')).filter(e=>inMethods(e)&&visible(e)&&!debit.test(clean(e)));
   report.paymentMethodControls=methodControls.length;report.paymentAlternatives=markedAlternatives.length;
   for(const row of paymentRows){
    const input=row.matches('input[type="radio"]')?row:row.querySelector('input[type="radio"]'),role=row.matches('[role="radio"]')?row:row.querySelector('[role="radio"]');
    if(!input&&!role)continue;
    report.payment++;mark(row,'payment');
    const selected=!!input?.checked||role?.getAttribute('aria-checked')==='true';
    // Do not simplify if another genuine method exists, or if the card
    // method is not selected. Duplicate nested representations are allowed.
    const otherMethod=methodControls.some(e=>e!==row&&!row.contains(e)&&!e.contains(row));
    const sole=paymentRows.size===1&&inMethods(row)&&!otherMethod&&!markedAlternatives.length&&selected&&row.parentElement&&!row.querySelector('button,a,iframe,textarea,select,input:not([type="radio"]):not([type="hidden"])');
    if(sole){
     mark(row,'payment-single');
     let summary=summaries.get(row);
     if(!summary||!summary.isConnected){
      summary=document.createElement('div');summary.setAttribute(q+'payment-summary','');
      const title=document.createElement('span');title.setAttribute(q+'payment-summary-title','');title.textContent='Debit / Credit Card';
      const help=document.createElement('span');help.setAttribute(q+'payment-summary-help','');help.textContent='Enter your card details on the next step.';
      summary.append(title,help);row.after(summary);summaries.set(row,summary);
     }
     liveSummaries.add(row);
     // Preserve the actual selected native input. Only its presentation is clipped.
     for(const [k,v] of Object.entries({'position':'absolute','width':'1px','height':'1px','min-height':'0','max-height':'1px','padding':'0','margin':'-1px','border':'0','clip-path':'inset(50%)','overflow':'hidden','white-space':'nowrap','box-shadow':'none','background-image':'none'}))prop(row,k,v,'important');
     report.singlePaymentSummary=true;continue;
    }
    mark(row,'radio-option');
    const label=leaves(row,debit).find(e=>!e.querySelector('input,svg,[role="radio"]'));
    if(label)mark(label,'payment-label');
    // The outermost single-option wrapper owns the ONLY visual frame.
    for(const [k,v] of Object.entries({'height':'44px','min-height':'44px','max-height':'44px','padding':'0 12px','box-shadow':'none','background-image':'none','filter':'none','overflow':'visible','display':'flex','align-items':'center','box-sizing':'border-box','width':'100%'}))prop(row,k,v,'important');
    for(const e of row.querySelectorAll('div,span,label,section,fieldset')){
     if(e.matches(visualRadio)||e.closest(visualRadio)||e.querySelector('iframe,textarea,select,input:not([type="radio"]):not([type="hidden"])'))continue;
     if(debit.test(clean(e))||e.contains(input)||e.contains(role)){
      mark(e,'payment-inner');
      for(const [k,v] of Object.entries({'min-height':'0','height':'auto','max-height':'none','padding':'0','margin':'0','box-shadow':'none','background-image':'none','background-color':'transparent','border':'0'}))prop(e,k,v,'important');
     }
    }
   }
   // Repaint the actual Ecwid visual radio rather than its often-hidden input.
   for(const [option,attrs] of next){
    if(!attrs.has(q+'radio-option'))continue;
    const input=option.querySelector('input[type="radio"]');
    const candidates=Array.from(option.querySelectorAll(visualRadio)).filter(e=>!clean(e)&&!e.querySelector('input')&&e.getBoundingClientRect().width>=8&&e.getBoundingClientRect().width<=40&&e.getBoundingClientRect().height>=8&&e.getBoundingClientRect().height<=40);
    const view=candidates.find(e=>!candidates.some(p=>p!==e&&p.contains(e)));
    if(view){mark(view,'radio-view');report.radioViews++;}
    else if(input){
     const cs=getComputedStyle(input),b=input.getBoundingClientRect();
     if(Number(cs.opacity)>.5&&cs.visibility==='visible'&&b.width>=8&&b.width<=36&&b.height>=8&&b.height<=36)mark(input,'radio-native');
    }
   }
  }
  for(const [e,old] of styles)for(const [k,[v,p]] of old)if(!nextStyles.get(e)?.has(k)){if(v)e.style.setProperty(k,v,p);else e.style.removeProperty(k);old.delete(k);}
  for(const [e,old] of styles)if(!old.size)styles.delete(e);
  for(const [e,as] of marks)for(const a of as)if(!next.get(e)?.has(a))e.removeAttribute(a);
  // A native remount can copy presentation attributes. Do not treat copied
  // markers as proof or let the desktop prepaint rule conceal an unproven node.
  if(paymentDesktop.matches)for(const e of document.querySelectorAll(scope+' :is(['+q+'single-payment-hidden],['+q+'payment-method-hidden])'))for(const k of ['single-payment-hidden','payment-method-hidden'])if(e.hasAttribute(q+k)&&!next.get(e)?.has(q+k))e.removeAttribute(q+k);
  for(const [row,summary] of summaries)if(!liveSummaries.has(row)){summary.remove();summaries.delete(row);}
  for(const input of errors.keys())if(!input.isConnected||!errors.get(input).anchor.isConnected)clearError(input);
  marks=next;unitStates=nextUnits;paymentProofs=nextPaymentProofs;
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(render);}
 function start(){
  if(!document.getElementById(id)){
   const style=document.createElement('style');style.id=id;
   const base='html'+'#ecwid_html'.repeat(92)+' body#ecwid_body '+scope+' ';
   const sel=k=>base+'['+q+k+']',rule=(k,b)=>sel(k)+'{'+b+'}';
   const pay=sel('payment'),inner=sel('payment-inner'),shell=sel('payment-shell'),rate=sel('rate'),group=sel('rate-group');
   const flat='background-image:none!important;box-shadow:none!important;filter:none!important;backdrop-filter:none!important;text-shadow:none!important;';
   const transparent='border:0!important;outline:0!important;background:transparent!important;'+flat;
   const compact='box-sizing:border-box!important;min-height:0!important;height:auto!important;max-height:none!important;margin:0!important;padding:0!important;'+flat;
   const checked=[pay+':has(input[type="radio"]:checked)',pay+'[aria-checked="true"]',pay+':has([role="radio"][aria-checked="true"])'];
   style.textContent=
    rule('unit','box-sizing:border-box!important;width:100%!important;min-width:0!important;padding:12px 13px!important;margin:0 0 10px!important;border:1px solid #403943!important;border-radius:9px!important;background:#17161b!important;font:400 12px/1.5 Sora,Arial,sans-serif!important;box-shadow:none!important;outline:0!important;')
    +rule('unit-heading','font:600 13px/1.4 Sora,Arial,sans-serif!important;color:#f6f4f1!important;margin:0 0 8px!important;')
    +rule('error','display:block!important;font:400 12px/1.45 Sora,Arial,sans-serif!important;color:#ff8aa4!important;margin:5px 0 8px!important;padding:0!important;text-transform:none!important;white-space:normal!important;overflow-wrap:anywhere!important;')
    +rule('invalid','border-color:#ff1044!important;')
    +sel('invalid')+' :is(input:not([type="checkbox"]):not([type="radio"]),select,textarea),'+sel('invalid-input')+':not([type="checkbox"]):not([type="radio"]){border-color:#ff1044!important;}'
    +sel('unit')+' ['+q+'error]{margin:7px 0 0!important;}'

    +rule('unit-help','display:none!important;')
    +rule('unit-hidden','display:none!important;')
    +rule('unit-provided','display:none!important;')
    +rule('unit-label','font:400 12px/1.4 Sora,Arial,sans-serif!important;color:#f6f4f1!important;')
    +sel('unit')+' input[type="radio"]{accent-color:#ff1044!important;}'
    +sel('unit')+' :is(label,.form-control--radio){font:400 12px/1.4 Sora,Arial,sans-serif!important;margin-block:3px!important;min-height:24px!important;}'
    +rule('unit-layout','display:flex!important;flex-direction:column!important;align-items:stretch!important;gap:0!important;')
    +rule('unit-contents','display:contents!important;')
    +rule('unit-branch','order:var(--magma-unit-order,0)!important;min-width:0!important;')
    +rule('apt-width','box-sizing:border-box!important;width:100%!important;min-width:0!important;max-width:100%!important;margin-inline:0!important;padding-inline:0!important;align-self:stretch!important;')
    +rule('apt','box-sizing:border-box!important;width:100%!important;min-width:0!important;max-width:100%!important;margin-inline:0!important;')
    +sel('apt-placeholder')+'::placeholder{font-size:12px!important;}'
    +rule('apt-label','white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important;')
    +rule('delivery-help','font:400 12px/1.5 Sora,Arial,sans-serif!important;color:#bfb9c4!important;margin:4px 0 12px!important;')
    +rule('stage-heading','font:700 16px/1.4 Sora,Arial,sans-serif!important;')
    +rule('checkbox-view','box-sizing:border-box!important;width:20px!important;height:20px!important;min-width:20px!important;min-height:20px!important;max-width:20px!important;max-height:20px!important;flex:0 0 20px!important;border:1.5px solid #ff1044!important;border-radius:4px!important;background:#17161b!important;box-shadow:none!important;align-self:flex-start!important;margin-top:1px!important;')
    +sel('checkbox-view')+'::before,'+sel('checkbox-view')+'::after{content:none!important;display:none!important;}'
    +sel('checkbox-view')+' svg{visibility:hidden!important;}'
    +sel('unit')+':has(input[type="checkbox"]:checked) ['+q+'checkbox-view]{background:#ff1044 url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 20 20%27%3E%3Cpath d=%27M4.5 10.2 8.2 14 15.5 6%27 fill=%27none%27 stroke=%27white%27 stroke-width=%272.4%27 stroke-linecap=%27round%27 stroke-linejoin=%27round%27/%3E%3C/svg%3E") center/17px 17px no-repeat!important;}'
    +rule('checkbox-native','accent-color:#ff1044!important;width:20px!important;height:20px!important;flex:0 0 20px!important;')
    +sel('unit')+' :is(label,.form-control--checkbox){font:400 12px/1.5 Sora,Arial,sans-serif!important;align-items:flex-start!important;gap:10px!important;}'
    +rule('checkbox-row','align-items:flex-start!important;min-height:24px!important;margin:0!important;')
    +sel('unit')+':has(input[type="checkbox"]:checked){border-color:#743447!important;}'
    +sel('unit')+':has(input:focus-visible){outline:0!important;border-color:#ff7796!important;}'
    +sel('unit')+':has(input:focus-visible) ['+q+'checkbox-view]{outline:2px solid #ff7796!important;outline-offset:2px!important;}'
    +sel('checkbox-native')+':focus-visible{outline:2px solid #ff7796!important;outline-offset:2px!important;}'
    +rule('rate-step-shell','border-inline:0!important;box-shadow:none!important;')
    +sel('rate-group')+' :is(fieldset,[role="radiogroup"]):has(['+q+'rate]){border:0!important;outline:0!important;box-shadow:none!important;}'
    +sel('rate-group')+' :is(fieldset,[role="radiogroup"]):has(['+q+'rate])::before,'+sel('rate-group')+' :is(fieldset,[role="radiogroup"]):has(['+q+'rate])::after{content:none!important;display:none!important;}'
    +rule('stage-top','margin-block-start:0!important;padding-block-start:0!important;min-height:0!important;')
    +rule('stage-heading','margin-block:0 8px!important;padding-block-start:12px!important;')
    +rule('stage-previous','margin-block-end:4px!important;padding-block-end:8px!important;')
    +'@media(max-width:767px){'+base+'.ec-cart__sidebar,html'+'#ecwid_html'.repeat(78)+' body#ecwid_body '+scope+' .ec-cart__sidebar-inner{margin-block-start:0!important;padding-block-start:0!important;}'+base+'[data-magma-mobile-order-v20]{margin-block-start:0!important;}'+'html'+'#ecwid_html'.repeat(78)+' body#ecwid_body .ec-store.ec-store__checkout-page .ec-cart{margin-block-start:8px!important;padding-block-start:0!important;}'+'}'
    +rule('rate-group',transparent+'padding:0!important;margin-inline:0!important;')
    +rule('rate-group-shell',transparent+'padding:0!important;')
    +[group,sel('rate-group-shell')].flatMap(x=>[x+'::before',x+'::after']).join(',')+'{border:0!important;box-shadow:none!important;background:transparent!important;content:none!important;}'
    +rule('rate-decoration','display:none!important;')
    +rule('rate-branch',transparent+'padding:0!important;margin:0!important;min-width:0!important;')
    +rule('rate-sort','display:flex!important;flex-direction:column!important;align-items:stretch!important;gap:7px!important;')
    +rule('rate-contents','display:contents!important;')
    +rule('rate-order','min-width:0!important;')
    +group+' :is(fieldset,[role="radiogroup"]):not(['+q+'rate]):not(:has(['+q+'rate] ['+q+'rate])){border:0!important;box-shadow:none!important;}'
    +rule('rate','box-sizing:border-box!important;padding:10px 12px!important;min-width:0!important;min-height:48px!important;'+flat)
    +rule('rate-inner','padding-block:0!important;min-height:0!important;height:auto!important;'+flat)
    +rule('rate-name','font:600 14px/1.35 Sora,Arial,sans-serif!important;white-space:nowrap!important;overflow-wrap:normal!important;word-break:keep-all!important;')
    +sel('rate-name')+' br{display:none!important;}'
    +rule('rate-text-wrap','min-width:0!important;')
    +rule('rate-price','white-space:nowrap!important;font-variant-numeric:tabular-nums!important;')
    +rule('address','text-transform:capitalize!important;')
    +sel('address')+' :is(div,span,p,strong,b,a,button){text-transform:capitalize!important;}'
    +rule('edit-address','text-transform:capitalize!important;')
    +rule('payment-heading','padding-block-start:14px!important;margin-block:0 10px!important;')
    +rule('payment-shell',compact+transparent)
    +rule('payment-inner',compact+'border:0!important;background:transparent!important;')
    +pay+'{box-sizing:border-box!important;height:44px!important;min-height:44px!important;max-height:44px!important;padding:0 12px!important;margin:0 0 10px!important;border-radius:9px!important;background:#17161b!important;border:1px solid #403943!important;position:relative!important;isolation:isolate!important;overflow:hidden!important;display:flex!important;align-items:center!important;'+flat+'}'
    +pay+' > ['+q+'payment-inner]{flex:1 1 auto!important;align-self:center!important;min-width:0!important;}'
    +pay+' *{box-shadow:none!important;filter:none!important;}'
    +pay+' *::before,'+pay+' *::after{box-shadow:none!important;filter:none!important;}'
    +pay+' :is(div,section)['+q+'payment-inner]::before,'+pay+' :is(div,section)['+q+'payment-inner]::after{background-image:none!important;}'
    +checked.join(',')+'{border-color:#ff1044!important;background:#251a22!important;'+flat+'}'
    +[pay,inner,shell].flatMap(x=>[x+'::before',x+'::after']).join(',')+'{background-image:none!important;box-shadow:none!important;filter:none!important;backdrop-filter:none!important;}'
    +[pay,shell].flatMap(x=>[x+':not(label,[role="radio"])::before',x+':not(label,[role="radio"])::after']).join(',')+'{content:none!important;display:none!important;}'
    +rule('payment-label','font:500 14px/1.4 Sora,Arial,sans-serif!important;min-height:0!important;height:auto!important;padding:0!important;margin:0!important;')
    +pay+' ['+q+'payment-inner]:not(label,[role="radio"])::before,'+pay+' ['+q+'payment-inner]:not(label,[role="radio"])::after{content:none!important;display:none!important;}'
    +sel('radio-view')+','+sel('radio-native')+'{box-sizing:border-box!important;appearance:none!important;-webkit-appearance:none!important;width:17px!important;height:17px!important;min-width:17px!important;min-height:17px!important;max-width:17px!important;max-height:17px!important;flex:0 0 17px!important;border:1.5px solid #ff1044!important;border-radius:50%!important;background:#17161b!important;box-shadow:none!important;align-self:center!important;}'
    +sel('radio-view')+'::before,'+sel('radio-view')+'::after{content:none!important;display:none!important;}'
    +sel('radio-view')+' svg{visibility:hidden!important;}'
    +sel('radio-option')+':has(input[type="radio"]:checked) ['+q+'radio-view],'+sel('radio-option')+':has([role="radio"][aria-checked="true"]) ['+q+'radio-view],'+sel('radio-native')+':checked{background:radial-gradient(circle at center,#ff1044 0 4px,transparent 4.5px),#17161b!important;border-color:#ff1044!important;}'
    +sel('unit-radio-option')+'{align-items:flex-start!important;gap:9px!important;}'
    +sel('unit-radio-option')+' ['+q+'radio-view]{align-self:flex-start!important;margin-block-start:1px!important;}'
    +'@media(forced-colors:active){'+sel('radio-native')+'{appearance:auto!important;-webkit-appearance:auto!important;}}'
    +pay+':has(:focus-visible){outline:2px solid #ff7796!important;outline-offset:2px!important;}'
    +rule('payment-summary','display:flex!important;flex-direction:column!important;gap:3px!important;padding:0 0 12px!important;margin:0 0 10px!important;border:0!important;background:transparent!important;box-shadow:none!important;font-family:Sora,Arial,sans-serif!important;')
    +rule('payment-summary-title','font:600 14px/1.4 Sora,Arial,sans-serif!important;color:#f6f4f1!important;')
    +rule('payment-summary-help','font:400 12px/1.45 Sora,Arial,sans-serif!important;color:#bfb9c4!important;')
    +sel('payment-single')+'{position:absolute!important;width:1px!important;min-width:0!important;max-width:1px!important;height:1px!important;min-height:0!important;max-height:1px!important;padding:0!important;margin:-1px!important;border:0!important;clip-path:inset(50%)!important;overflow:hidden!important;box-shadow:none!important;}'
    +sel('payment-single')+':focus-within + ['+q+'payment-summary]{outline:2px solid #ff7796!important;outline-offset:3px!important;}'
    // Apply a deterministic fallback to the original proven theme marker,
    // even if the higher-level label matcher has not identified the row.
    +base+'[data-magma-pay-theme-option]:not(['+q+'payment-single]){box-sizing:border-box!important;min-height:44px!important;height:44px!important;max-height:44px!important;padding:0 12px!important;display:flex!important;align-items:center!important;box-shadow:none!important;background-image:none!important;overflow:visible!important;}'
    +base+'[data-magma-pay-theme-option] :is(.form-control,.form-control--radio,.ec-radiogroup__item,.ec-radio-group__item,label):has(input[type="radio"]){min-height:0!important;height:auto!important;margin:0!important;padding:0!important;box-shadow:none!important;background-image:none!important;border:0!important;}'
    +base+'[data-magma-pay-theme-option]::before,'+base+'[data-magma-pay-theme-option]::after{box-shadow:none!important;background-image:none!important;filter:none!important;}'
    +sel('single-payment-hidden')+' ['+q+'payment-summary]{display:none!important;}'
    +'@media(min-width:768px){'+sel('single-payment-hidden')+'.ec-cart-step--payment.ec-cart-step--current ['+q+'payment-method-hidden]{display:none!important;}}'
    +'@media(max-width:767px){'+rule('rate','padding:8px 9px!important;')+rule('rate-name','font-size:12px!important;')+rule('long-rate','font-size:clamp(10px,2.8vw,12px)!important;') +rule('payment','padding:0 12px!important;')+'}';
   document.head.appendChild(style);
  }
  new MutationObserver(records=>{
   if(records.some(r=>!['disabled','aria-disabled','aria-busy'].includes(r.attributeName)||(paymentDesktop.matches&&r.target.closest?.('.ec-cart-step--payment.ec-cart-step--current'))))schedule();
  }).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class','hidden','aria-hidden','aria-checked','disabled','aria-disabled','aria-busy','data-magma-ship-theme-row','data-magma-pay-theme-option','data-magma-pay-theme-heading','data-magma-cs14-line-two','data-magma-pay-theme-delivery','data-magma-ship-theme-address']});
  // Preserve native validation; augment its messages and the active
  // address step only. Never intercept carrier or payment selection.
  function onEdit(event){
   const input=event.target;
   for(const state of unitStates.values()){
    if(input===state.checkbox&&input.checked)clearError(input);
    if(input===state.apt&&input.value.trim())clearError(state.checkbox);
   }
   if(errors.has(input)&&input.matches?.('input:not([type="checkbox"]):not([type="radio"]),select,textarea')){
    const state=Array.from(unitStates.values()).find(x=>x.apt.closest('.ec-cart')?.contains(input));
    const msg=fieldError(input,state);if(msg)showError(input,msg);else clearError(input);
   }
   schedule();
  }
  document.addEventListener('input',onEdit,true);
  document.addEventListener('change',onEdit,true);
  document.addEventListener('invalid',event=>{
   const input=event.target;
   if(!input.closest?.('.ec-store:is(.ec-store__cart-page,.ec-store__checkout-page)')||!visible(input)||input.matches('input[type="radio"],input[type="checkbox"]'))return;
   const msg=fieldError(input,null);if(msg)showError(input,msg);
   // Do not prevent native validation messages or focus behavior.
  },true);
  document.addEventListener('click',event=>{
   if(!event.isTrusted)return;
   const target=event.target?.closest?.('button,a,[role="button"]');
   if(!target||!/^continue$/i.test(clean(target)))return;
   for(const [cart,state] of unitStates){
    if(!cart.contains(target)||!state.apt.isConnected||!visible(state.apt))continue;
    const step=state.apt.closest('.ec-cart-step:not(.ec-cart-step--empty)');
    if(step&&!step.contains(target))continue;
    if(!validateAddress(cart,state)){event.preventDefault();event.stopImmediatePropagation();return;}
   }
  },true);
  // Native form submission is intentionally not intercepted.
  if(paymentDesktop.addEventListener)paymentDesktop.addEventListener('change',schedule);else paymentDesktop.addListener(schedule);
  window.addEventListener('pageshow',schedule);window.addEventListener('resize',schedule);schedule();
 }
 window[key]={version:'1.9.6',diagnostics:()=>({...report})};
 if(document.body&&document.head)start();else document.addEventListener('DOMContentLoaded',start,{once:true});
})();


/* MAGMA shipping choice V1.1 — require the customer's native shipping choice.
 * Ecwid may retain a rate estimate internally; never invent a null/zero rate.
 * Only the shipping step is gated. Native rate calculation and payment remain intact.
 */
(function(){
 'use strict';
 const key='__magmaShippingChoiceV1',styleId='magma-shipping-choice-v1';
 if(window[key])return;
 const url=new URL(location.href),q=url.searchParams;
 const site=url.origin==='https://wix.ecwid.com'&&parent===top&&parent!==window&&(/^\/wix\/app\/store(?:\/|$)/.test(url.pathname)||(q.get('deviceType')==='mobile'&&/^\/wix\/app\/mobile(?:\/|$)/.test(url.pathname)))&&
  q.get('viewMode')==='site'&&q.get('compId')==='TPASection_mhdutxbi'&&['desktop','mobile'].includes(q.get('deviceType'));
 const enabled=matchMedia(site?'all':'(max-width:767px)');
 const radio='input[type="radio"][name="delivery-shipping-option"]';
 const stepSelector='.ec-store.ec-store__checkout-page .ec-cart-step--delivery.ec-cart-step--current';
 const attr='data-magma-shipping-choice',estimateAttr='data-magma-shipping-estimate';
 const errorId='magma-shipping-choice-error';
 const clean=e=>(e?.textContent||'').replace(/[\s\u00a0]+/g,' ').trim();
 const visible=e=>!!e?.getClientRects().length&&!e.closest('[hidden],[aria-hidden="true"]')&&getComputedStyle(e).visibility!=='hidden';
 let choice=null,automatic=null,pageType=null,inDelivery=false,frame=0,observer,step=null,error=null;
 let loadedEvent=null,switchEvent=null,readyEvent=null,disposed=false,keyboardStep=null,keyboardAt=0;
 const estimates=new Map();
 function context(){
  if(!enabled.matches)return null;
  for(const candidate of document.querySelectorAll(stepSelector)){
   if(!visible(candidate))continue;
   const inputs=Array.from(candidate.querySelectorAll(radio)).filter(e=>!e.disabled&&(visible(e)||visible(e.closest('label')||e)));
   if(inputs.length)return {step:candidate,inputs,group:inputs[0].closest('fieldset')||candidate};
  }
  return null;
 }
 function quote(input){
  const row=input.closest('.ec-radiogroup__item')||input.closest('label');
  return {value:input.value,price:[...row?.querySelectorAll('.ec-radiogroup__data-title,.ec-radiogroup__title,.ec-radiogroup__price')||[]].map(clean).join('|')};
 }
 function same(a,b){return !!a&&!!b&&a.value===b.value&&a.price===b.price;}
 function confirmed(ctx){return !!ctx&&!!choice&&ctx.inputs.some(input=>input.checked&&same(quote(input),choice));}
 function restoreAutomatic(){
  const saved=automatic;automatic=null;
  if(!saved?.input.isConnected||saved.input.disabled||!same(quote(saved.input),saved.quote))return;
  const current=saved.input.closest(stepSelector);
  if(!current||!visible(current))return;
  const group=saved.input.closest('fieldset')||current;
  if(group&&!Array.from(group.querySelectorAll(radio)).some(input=>input.checked))saved.input.checked=true;
 }
 function clearError(){if(error){error.remove();error=null;}}
 function showError(ctx){
  if(!ctx)return;
  if(!error?.isConnected){
   error=document.createElement('p');error.id=errorId;error.setAttribute('role','alert');
   error.textContent='Please select a shipping method to continue.';
   ctx.group.after(error);
  }
  error.scrollIntoView({block:'nearest'});
  // Focus offers the choices without selecting a radio as a side effect.
  const group=ctx.group,hadTabindex=group.hasAttribute('tabindex');
  if(!hadTabindex)group.setAttribute('tabindex','-1');
  group.focus({preventScroll:true});
  if(!hadTabindex)group.removeAttribute('tabindex');
 }
 function markEstimates(ctx,pending){
  const wanted=new Set();
  if(ctx&&pending){
   const cart=ctx.step.closest('.ec-cart');
   for(const title of cart?.querySelectorAll('.ec-cart-summary__row--shipping .ec-cart-summary__title,.ec-cart-summary__row--total .ec-cart-summary__title')||[]){
    const label=clean(title);
    if(!/^(?:shipping|total)$/i.test(label))continue;
    wanted.add(title);
    if(!estimates.has(title))estimates.set(title,title.getAttribute('aria-label'));
    if(!title.hasAttribute(estimateAttr))title.setAttribute(estimateAttr,'');
    const next='Estimated '+label.toLowerCase();
    if(title.getAttribute('aria-label')!==next)title.setAttribute('aria-label',next);
   }
  }
  for(const [title,old] of estimates)if(!wanted.has(title)){
   title.removeAttribute(estimateAttr);
   if(/^Estimated (?:shipping|total)$/.test(title.getAttribute('aria-label')||'')){
    if(old===null)title.removeAttribute('aria-label');else title.setAttribute('aria-label',old);
   }
   estimates.delete(title);
  }
 }
 function render(){
  frame=0;if(disposed)return;attach();
  if(!enabled.matches){
   // Undo only our pending radio change when the viewport leaves the mobile breakpoint outside the production store.
   restoreAutomatic();choice=null;inDelivery=false;keyboardStep=null;
   step?.removeAttribute(attr);step=null;markEstimates(null,false);clearError();return;
  }
  const ctx=context();
  if(!ctx){
   if(step){step.removeAttribute(attr);step=null;}
   markEstimates(null,false);clearError();
   // A temporary missing list during a same-step re-render does not erase intent.
   if(document.querySelector('.ec-store.ec-store__checkout-page .ec-cart-step--current:not(.ec-cart-step--delivery)')){
    choice=null;automatic=null;inDelivery=false;
   }
   return;
  }
  if(!inDelivery){choice=null;inDelivery=true;}
  if(step&&step!==ctx.step)step.removeAttribute(attr);
  step=ctx.step;
  // A removed or repriced option requires a new deliberate choice.
  if(choice&&!ctx.inputs.some(input=>same(quote(input),choice)))choice=null;
  const selected=confirmed(ctx);
  // Keep intent while a replacement list is briefly unchecked, but do not
  // treat a different rate restored by Ecwid as the customer's choice.
  if(choice&&!selected&&ctx.inputs.some(input=>input.checked))choice=null;
  if(!selected){
   // Do not dispatch change/click: this clears preselection in the controls
   // without asking Ecwid to recalculate using a nonexistent shipping method.
   for(const input of ctx.inputs)if(input.checked){automatic={input,quote:quote(input)};input.checked=false;}
  }
  const state=selected?'selected':'pending';
  if(step.getAttribute(attr)!==state)step.setAttribute(attr,state);
  markEstimates(ctx,!selected);
  if(selected)clearError();
 }
 function schedule(){if(!disposed&&!frame)frame=requestAnimationFrame(render);}
 function accept(input){
  const ctx=context();
  if(!ctx||!ctx.inputs.includes(input)||!input.checked)return;
  if(!inDelivery)inDelivery=true;
  choice=quote(input);automatic=null;clearError();schedule();
 }
 function onChoice(event){
  if(!event.isTrusted){if(event.target?.matches?.(radio))schedule();return;}
  const input=event.target;
  if(!input?.matches?.(radio))return;
  if(event.type==='change'&&(input.closest('.ec-cart-step')!==keyboardStep||Date.now()-keyboardAt>1500))return;
  // Native radio click covers pointer, label, keyboard and assistive activation,
  // including choosing the same rate that Ecwid had used as its estimate.
  accept(input);
 }
 function onKey(event){
  if(!enabled.matches||!event.isTrusted||!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' ','Spacebar'].includes(event.key)||!event.target?.matches?.(radio))return;
  keyboardStep=event.target.closest('.ec-cart-step');keyboardAt=Date.now();
 }
 function onContinue(event){
  const target=event.target?.closest?.('button,a,[role="button"]');
  if(!target||!/^continue(?: to payment(?: details)?)?$/i.test(clean(target)))return;
  const ctx=context();
  if(!ctx||!ctx.step.contains(target)||confirmed(ctx))return;
  event.preventDefault();event.stopImmediatePropagation();showError(ctx);schedule();
 }
 function onSubmit(e){
  const ctx=context();
  if(!ctx||confirmed(ctx)||!e.target?.contains(ctx.step)&&!ctx.step.contains(e.target))return;
  e.preventDefault();e.stopImmediatePropagation();showError(ctx);schedule();
 }
 function onSwitch(next){
  if(!enabled.matches||next?.type!=='CHECKOUT_PAYMENT_DETAILS')return true;
  const ctx=context();
  if(ctx&&!confirmed(ctx)){
   showError(ctx);schedule();return false;
  }
  return true;
 }
 function onLoaded(next){
  const nextType=next?.type||null;
  if(!enabled.matches)restoreAutomatic();
  if(!enabled.matches||(nextType!=='CHECKOUT_DELIVERY'&&!context())){
   choice=null;automatic=null;inDelivery=false;keyboardStep=null;clearError();
  }else if(!inDelivery){choice=null;inDelivery=true;}
  pageType=nextType;schedule();
 }
 function attach(){
  const api=window.Ecwid;if(!api)return;
  if(!loadedEvent&&api.OnPageLoaded?.add){loadedEvent=api.OnPageLoaded;loadedEvent.add(onLoaded);}
  if(!switchEvent&&api.OnPageSwitch?.add){switchEvent=api.OnPageSwitch;switchEvent.add(onSwitch);}
  if(!readyEvent&&api.OnAPILoaded?.add){readyEvent=api.OnAPILoaded;readyEvent.add(schedule);}
 }
 function restored(e){
  if(e.persisted){choice=null;automatic=null;keyboardStep=null}
  schedule();
 }
 function start(){
  const style=document.createElement('style');style.id=styleId;
  const base='html'+'#ecwid_html'.repeat(100)+' body#ecwid_body .ec-store.ec-store__checkout-page ';
  const pending=base+'['+attr+'="pending"] .ec-radiogroup__item:has('+radio+')';
  style.textContent=(site?'@media all{':'@media(max-width:767px){')+
   pending+'{background:#17161b!important;border-color:#403943!important;box-shadow:none!important;}'
   +pending+' .form-control__radio-view{background:#17161b!important;box-shadow:none!important;}'
   +pending+' .form-control__radio-view-inner{opacity:0!important;}'
   +base+'#'+errorId+'{display:block!important;margin:8px 0 12px!important;padding:0!important;font:400 12px/1.45 Sora,Arial,sans-serif!important;color:#ff8aa4!important;}'
   +base+'['+estimateAttr+']::before{content:"Estimated "!important;}}';
  if(site){
   const summary='.ec-store.ec-store__checkout-page .ec-cart:has(.ec-cart-step--delivery.ec-cart-step--current['+attr+'="pending"]) table.ec-cart__summary:has(.ec-cart-summary__row--items)';
   style.textContent+='@layer magmaPendingRate{'+summary+' :is(.ec-cart-summary__row--shipping,.ec-cart-summary__row--total,.ec-cart-summary__row--taxes){display:none!important}'+
    summary+'::after{content:"Choose a shipping method to see your total";display:table-caption!important;caption-side:bottom!important;color:#d5d2da!important;white-space:normal!important;font:400 13px/1.5 Sora,Arial,sans-serif!important;padding:8px 0!important}}';
  }
  document.head.appendChild(style);
  observer=new MutationObserver(()=>{if(step||automatic||estimates.size||enabled.matches&&document.querySelector(stepSelector))schedule();});
  observer.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class','checked','disabled','hidden','aria-hidden','value']});
  document.addEventListener('click',onChoice,true);
  document.addEventListener('change',onChoice,true);
  document.addEventListener('keydown',onKey,true);
  document.addEventListener('click',onContinue,true);document.addEventListener('submit',onSubmit,true);
  window.addEventListener('pageshow',restored);
  if(enabled.addEventListener)enabled.addEventListener('change',schedule);else enabled.addListener(schedule);
  attach();schedule();
 }
 window[key]={version:'1.1',site,diagnostics:()=>({enabled:enabled.matches,pageType,inDelivery,selected:confirmed(context()),choice:choice?.value||null}),dispose(){
  disposed=true;observer?.disconnect();if(frame)cancelAnimationFrame(frame);
  loadedEvent?.remove?.(onLoaded);switchEvent?.remove?.(onSwitch);readyEvent?.remove?.(schedule);
  document.removeEventListener('click',onChoice,true);document.removeEventListener('change',onChoice,true);document.removeEventListener('keydown',onKey,true);document.removeEventListener('click',onContinue,true);document.removeEventListener('submit',onSubmit,true);
  window.removeEventListener('pageshow',restored);step?.removeAttribute(attr);markEstimates(null,false);clearError();
  if(enabled.removeEventListener)enabled.removeEventListener('change',schedule);else enabled.removeListener(schedule);
  restoreAutomatic();
  document.getElementById(styleId)?.remove();delete window[key];
 }};
 if(document.body&&document.head)start();else document.addEventListener('DOMContentLoaded',start,{once:true});
})();


/* MAGMA checkout refinement V2.4 — shared desktop/mobile presentation.
 * One visual surface per completed step; native fields, values, payment
 * selection, billing controls and checkout event handlers are unchanged.
 */
(function(){
 'use strict';
 const key='__magmaCheckoutRefinementV2',id='magma-checkout-refinement-v2';
 if(window[key])return;
 const pageBase='html'+'#ecwid_html'.repeat(110)+' body#ecwid_body ';
 const store='.ec-store:is(.ec-store__cart-page,.ec-store__checkout-page)';
 const scope=store+' .ec-cart';
 const base=pageBase+scope+' ';
 const checkoutBase=pageBase+'.ec-store.ec-store__checkout-page .ec-cart ';
 const cartBase=pageBase+'.ec-store.ec-store__cart-page:not(.ec-store__checkout-page) .ec-cart ';
 const done='.ec-cart-step--done:not(.ec-cart-step--current):is(.ec-cart-step--email,.ec-cart-step--address,.ec-cart-step--delivery)';
 const outer=done+' > .ec-cart-step__wrap';
 const block=outer+' > .ec-cart-step__block';
 const inner=block+' > .ec-cart-step__wrap';
 const title=inner+' > .ec-cart-step__title';
 const body=inner+' > .ec-cart-step__body';
 const section=body+' > .ec-cart-step__section';
 const edit=section+' > .ec-cart-step__change';
 const billing='[data-magma-pay-theme-billing]';
 const billingEdit='[data-magma-pay-theme-billing-edit]';
 const current='.ec-cart-step--current';
 const active=current+' > .ec-cart-step__wrap';
 const activeTitle=active+' > .ec-cart-step__title';
 const cartEmail=current+'.ec-cart-step--email';
 const cartEmailPanel=cartEmail+' > div:has(> .ec-cart__email)';
 const cartButton=cartEmail+' .ec-cart__button--checkout > button.form-control__button';
 const cartEnabled=cartButton+':not(:disabled):not([aria-disabled="true"]):not(.form-control--disabled *):not(.form-control--loading *)';
 const future=':is([data-magma-desktop-checkout-step],[data-magma-checkout-step])';
 const futureFirst=':is([data-magma-desktop-checkout-first],[data-magma-checkout-first])';
 const futureLast=':is([data-magma-desktop-checkout-last],[data-magma-checkout-last])';
 const futureJoined=':is([data-magma-desktop-checkout-joined],[data-magma-checkout-joined])';
 const futureHeader=':is([data-magma-desktop-checkout-next],[data-magma-checkout-next],[data-magma-cart15-next])';
 const desktopSummary=':is([data-magma-desktop-fallback-summary],.ec-cart__products[data-magma-desktop-order-expanded]):not([data-magma-desktop-fallback-hidden]):not([data-magma-mobile-order-replaced])';
 const fieldParent=current+' .form-control:not(.form-control--select):has(> input.form-control__text:not([type="hidden"]))';
 const input=current+' .form-control:not(.form-control--select) > input.form-control__text:not([type="hidden"]):not([type="radio"]):not([type="checkbox"])';
 const select=current+' .form-control--select';
 const selectFace=select+' > input.form-control__text';
 const floating=current+' .form-control--label:has(> input.form-control__text:not([type="hidden"]):not([type="radio"]):not([type="checkbox"]))';
 const floatingInput=input.replace('.form-control:not(','.form-control.form-control--label:not(');
 const floatingSelectFace=select+'.form-control--label > input.form-control__text';
 const placeholder=':is('+fieldParent+','+select+':has(> input.form-control__text:not([type="hidden"]))) :is(.form-control__placeholder,.form-control__placeholder-inner)';
 const couponInput='.ec-cart__credits-and-coupons input.form-control__text';
 const couponParent='.ec-cart__credits-and-coupons .form-control:has(> input.form-control__text)';
 const couponApply='.ec-cart-coupon__button--apply > button.form-control__button';
 const mobileCouponInput=':is('+couponInput+','+input.replace(current,current+' .ec-cart__credits-and-coupons')+')';
 const mobileCouponParent=':is('+couponParent+','+fieldParent.replace(current,current+' .ec-cart__credits-and-coupons')+')';
 const mobilePromo=cartEmailPanel+' > .ec-cart__credits-and-coupons';
 const mobileEmail=cartEmailPanel+' > .ec-cart__email';
 const mobileCheckout=mobileEmail+' + .ec-cart__checkout';
 const mobileEmailInput=input.replace(current,current+' .ec-cart__email');
 const mobileEmailParent=fieldParent.replace(current,current+' .ec-cart__email');
 const mobileAddress=current+'.ec-cart-step--address';
 const mobileAddressForm=mobileAddress+' form.ec-form:has(.ec-form__cell--street)';
 const mobileAddressContinue=mobileAddress+' .ec-form:has(> .ec-form__row--continue)';
 const textarea=current+' textarea.form-control__textarea';
 const next=current+' .ec-form__row--continue';
 const button=next+' .form-control--button > button.form-control__button';
 const enabled=button+':not(:disabled):not([aria-disabled="true"]):not(.form-control--disabled *):not(.form-control--loading *)';
 const heading=current+' :is([data-magma-pay-theme-heading],[data-magma-v15-stage-heading])';
 const neutral='box-sizing:border-box!important;min-width:0!important;max-width:100%!important;background:transparent!important;border:0!important;border-radius:0!important;box-shadow:none!important;';
 const surface='box-sizing:border-box!important;width:100%!important;min-width:0!important;max-width:100%!important;background:#15141b!important;border:1px solid #332f3b!important;border-radius:14px!important;box-shadow:none!important;';
 const fieldSurface=surface+'background:#0f0e13!important;border-radius:10px!important;';
 const copy='font:400 14px/1.55 Sora,Arial,sans-serif!important;color:#f6f4f1!important;';
 const rule=(selector,css)=>base+selector+'{'+css+'}';
 const checkoutRule=(selector,css)=>checkoutBase+selector+'{'+css+'}';
 const cartRule=(selector,css)=>cartBase+selector+'{'+css+'}';
 const emptyRule=(suffix,css)=>pageBase+store+' .ec-cart.ec-cart--empty'+suffix+'{'+css+'}';
 const icon=path=>'url("data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#ff1044" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+path+'</svg>')+'")';
 const mail=icon('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>');
 const pin=icon('<path d="M20 10c0 6-8 11-8 11S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>');
 const truck=icon('<path d="M3 6h11v11H3zM14 10h4l3 4v3h-7"/><circle cx="7" cy="18" r="2"/><circle cx="18" cy="18" r="2"/>');
 function start(){
  if(document.getElementById(id))return;
  const style=document.createElement('style');style.id=id;
  style.textContent=
   // Completed Email, Address and Shipping cards share one native owner.
   rule(done,neutral+'width:100%!important;margin:0 0 12px!important;padding:0!important;min-height:0!important;')
   +rule(outer,neutral+'width:100%!important;margin:0!important;padding:0!important;')
   +rule(block,surface+'display:block!important;margin:0!important;padding:16px 18px!important;min-height:0!important;height:auto!important;max-height:none!important;')
   +rule(block+' > .ec-cart-step__icon--done','display:none!important;')
   +rule(inner,neutral+'display:block!important;width:100%!important;margin:0!important;padding:0!important;min-height:0!important;height:auto!important;')
   +rule(title,'display:flex!important;align-items:center!important;gap:9px!important;position:static!important;inset:auto!important;width:auto!important;min-width:0!important;max-width:none!important;min-height:0!important;height:auto!important;max-height:none!important;margin:0 0 7px!important;padding:0!important;border:0!important;background:transparent!important;opacity:1!important;visibility:visible!important;overflow:visible!important;clip:auto!important;clip-path:none!important;white-space:normal!important;text-indent:0!important;font:600 15px/1.4 Sora,Arial,sans-serif!important;color:#f6f4f1!important;')
   +rule(title+'::before','content:""!important;display:block!important;position:static!important;inset:auto!important;transform:none!important;flex:0 0 19px!important;width:19px!important;height:19px!important;margin:0!important;padding:0!important;border:0!important;border-radius:0!important;box-shadow:none!important;mask:none!important;-webkit-mask:none!important;background-color:transparent!important;background-repeat:no-repeat!important;background-position:center!important;background-size:19px 19px!important;')
   +rule(title+'::after','content:none!important;display:none!important;')
   +rule(title.replace(done,done+'.ec-cart-step--email')+'::before','background-image:'+mail+'!important;')
   +rule(title.replace(done,done+'.ec-cart-step--address')+'::before','background-image:'+pin+'!important;')
   +rule(title.replace(done,done+'.ec-cart-step--delivery')+'::before','background-image:'+truck+'!important;')
   +rule(body,neutral+'width:100%!important;margin:0!important;padding:0!important;')
   +rule(section,neutral+'display:flex!important;flex-wrap:wrap!important;align-items:center!important;gap:7px 16px!important;width:100%!important;margin:0!important;padding:0!important;min-height:0!important;height:auto!important;'+copy)
   +rule(section+'::before','content:none!important;display:none!important;')
   +rule(section+'::after','content:none!important;display:none!important;')
   +rule(section+' > .ec-cart-step__text','flex:1 1 240px!important;min-width:0!important;max-width:100%!important;margin:0!important;padding:0!important;overflow-wrap:anywhere!important;word-break:normal!important;'+copy)
   +rule(section+' .ec-cart-step__text :is(p,span,div)','margin-block:0!important;line-height:1.55!important;')
   +rule(edit,'display:inline-flex!important;align-items:center!important;flex:0 0 auto!important;float:none!important;position:static!important;margin:0!important;padding:4px 0!important;min-height:30px!important;font:500 13px/1.4 Sora,Arial,sans-serif!important;color:#ff7796!important;text-decoration:none!important;white-space:normal!important;')
   +rule(block+':focus-visible','outline:2px solid #ff7796!important;outline-offset:3px!important;')
   +rule(edit+':focus-visible','outline:2px solid #ff7796!important;outline-offset:3px!important;border-radius:3px!important;')
   // Keep billing compact, with native customer text and edit action intact.
   +rule(billing,fieldSurface+'padding:16px 18px!important;margin:0 0 16px!important;min-height:0!important;height:auto!important;max-height:none!important;'+copy)
   +rule(billing+' > p','margin:0!important;line-height:1.55!important;')
   +rule(billing+' > p + p','margin-block-start:6px!important;')
   +rule(billing+' > p:first-child','font-weight:600!important;')
   +rule(billing+' > p:has('+billingEdit+')','margin-block-start:10px!important;')
   +rule(billingEdit,'display:inline-flex!important;align-items:center!important;min-height:30px!important;margin:0!important;padding:4px 0!important;font:500 13px/1.4 Sora,Arial,sans-serif!important;color:#ff7796!important;text-decoration:none!important;')
   +rule(billingEdit+':focus-visible','outline:2px solid #ff7796!important;outline-offset:3px!important;border-radius:3px!important;')
   +rule(heading,'font:700 20px/1.35 Sora,Arial,sans-serif!important;color:#f6f4f1!important;margin:0 0 14px!important;padding:0!important;background-image:none!important;')
   +rule(current+' [data-magma-v15-delivery-help]::after','content:none!important;display:none!important;')
   +rule('[data-magma-pay-theme-note-heading]','font:600 14px/1.5 Sora,Arial,sans-serif!important;color:#f6f4f1!important;margin:0 0 8px!important;')
   // One form panel owns each active checkout stage; native anchors stay outside it.
   +rule(current,neutral+'width:100%!important;margin:18px 0 0!important;padding:0!important;')
   +rule(active,surface+'padding:22px!important;border-radius:16px!important;margin:0!important;overflow:visible!important;')
   +rule(active+' > .ec-cart-step__body',neutral+'width:100%!important;margin:0!important;padding:0!important;')
   +rule(activeTitle,'position:static!important;inset:auto!important;display:block!important;width:auto!important;min-height:0!important;height:auto!important;margin:0 0 18px!important;padding:0 0 15px!important;border:0!important;border-bottom:1px solid #2b2730!important;background:transparent!important;font:600 20px/1.35 Sora,Arial,sans-serif!important;letter-spacing:-.025em!important;color:#f6f4f1!important;')
   +rule(current+' .ec-form__title.ec-header-h6','font:600 14px/1.45 Sora,Arial,sans-serif!important;color:#e1dce6!important;letter-spacing:0!important;margin:0 0 7px!important;')
   +rule(current+' .ec-form__row:not(.ec-form__row--continue)','margin-block-start:0!important;margin-block-end:16px!important;')
   +rule(current+' .ec-cart-step__mandatory-fields-notice','font:400 12px/1.55 Sora,Arial,sans-serif!important;color:#b4aebc!important;margin:0 0 18px!important;')
   +rule(current+' .ec-form__cell[data-magma-v15-apt-width]:not([data-magma-v15-unit-branch])','box-sizing:border-box!important;width:100%!important;max-width:100%!important;padding-inline:4px!important;')
   +rule(current+' [data-magma-v15-unit]','background:#0f0e13!important;border-color:#332f3b!important;border-radius:10px!important;padding:13px!important;')
   +rule(current+' [data-magma-v15-unit][data-magma-v15-invalid]','border-color:#ff738f!important;')
   +rule(current+' [data-magma-v15-unit-heading]','font:600 13px/1.5 Sora,Arial,sans-serif!important;color:#e1dce6!important;')
   +rule(current+' [data-magma-v15-unit-label]','font:400 12px/1.6 Sora,Arial,sans-serif!important;color:#b4aebc!important;')
   // Reserve separate label/value lines; native visibility and animation states remain intact.
   // Only the native select overlay height changes to match its presentation face.
   +rule(fieldParent,'height:auto!important;min-height:56px!important;background:transparent!important;border:0!important;box-shadow:none!important;')
   +rule(input,fieldSurface+'height:56px!important;min-height:56px!important;max-height:none!important;padding-block:16px!important;padding-inline:13px!important;'+copy+'line-height:22px!important;'+'transition:border-color 160ms ease,box-shadow 160ms ease!important;')
   +rule(select,fieldSurface+'height:56px!important;min-height:56px!important;margin-inline:0!important;transition:border-color 160ms ease,box-shadow 160ms ease!important;')
   +rule(selectFace,'box-sizing:border-box!important;width:100%!important;height:54px!important;min-height:54px!important;max-height:54px!important;padding-block:16px!important;padding-inline:13px 38px!important;border:0!important;border-radius:10px!important;background:transparent!important;box-shadow:none!important;'+copy+'line-height:22px!important;')
   +rule(select+' > select.form-control__select','height:54px!important;min-height:54px!important;max-height:54px!important;')
   +rule(floatingInput,'padding-block:24px 8px!important;')
   +rule(floatingSelectFace,'padding-block:24px 8px!important;')
   +rule(floating+' .form-control__label','top:7px!important;left:14px!important;bottom:auto!important;height:14px!important;min-height:0!important;max-height:14px!important;margin:0!important;padding:0!important;max-width:calc(100% - 28px)!important;font:500 12px/14px Sora,Arial,sans-serif!important;color:#b4aebc!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important;')
   +rule(floating+'.form-control--select .form-control__label','top:6px!important;left:13px!important;max-width:calc(100% - 52px)!important;')
   +rule(fieldParent+' .form-control__placeholder','padding-inline:14px!important;')
   +rule(select+' .form-control__placeholder','padding-inline:13px 38px!important;')
   +rule(placeholder,'font-size:14px!important;line-height:22px!important;')
   +rule(current+' .form-control--textarea','box-sizing:border-box!important;width:100%!important;min-height:0!important;height:auto!important;background:transparent!important;border:0!important;padding:0!important;box-shadow:none!important;')
   +rule(textarea,fieldSurface+'min-height:108px!important;padding:12px 13px!important;resize:vertical!important;'+copy+'transition:border-color 160ms ease,box-shadow 160ms ease!important;')
   +rule(input+'::placeholder','color:#b4aebc!important;opacity:1!important;')
   +rule(textarea+'::placeholder','color:#b4aebc!important;opacity:1!important;')
   +rule(input+':focus','border-color:#ff1044!important;outline:2px solid #ff7796!important;outline-offset:2px!important;')
   +rule(select+':focus-within','border-color:#ff1044!important;outline:2px solid #ff7796!important;outline-offset:2px!important;')
   +rule(textarea+':focus','border-color:#ff1044!important;outline:2px solid #ff7796!important;outline-offset:2px!important;')
   +rule(input.replace('.form-control:not(','.form-control.form-control--error:not('),'border-color:#ff738f!important;')
   +rule(input+':is([aria-invalid="true"],[data-magma-v15-invalid-input])','border-color:#ff738f!important;')
   +rule(current+' .form-control--error :is(input.form-control__text,textarea.form-control__textarea)','border-color:#ff738f!important;')
   +rule(current+' .form-control--select.form-control--error','border-color:#ff738f!important;')
   +rule(current+' :is(input.form-control__text,textarea.form-control__textarea)[aria-invalid="true"]','border-color:#ff738f!important;')
   +rule(current+' :is(input.form-control__text,textarea.form-control__textarea)[data-magma-v15-invalid-input]','border-color:#ff738f!important;')
   +rule(current+' .form-control--select:has([data-magma-v15-invalid-input])','border-color:#ff738f!important;')
   +rule(current+' .form-control--select[data-magma-v15-invalid]','border-color:#ff738f!important;')
   // Stretch the native Continue/Go to Payment chain, including its half column.
   +rule(next,'box-sizing:border-box!important;width:100%!important;max-width:100%!important;margin-block-start:16px!important;margin-inline:0!important;')
   +rule(next+' > .ec-form__cell','box-sizing:border-box!important;width:100%!important;min-width:0!important;max-width:100%!important;flex-basis:100%!important;margin-inline:0!important;padding-inline:0!important;')
   +rule(next+' .form-control--button','box-sizing:border-box!important;width:100%!important;max-width:100%!important;')
   +rule(button,'box-sizing:border-box!important;display:flex!important;align-items:center!important;justify-content:center!important;width:100%!important;max-width:100%!important;min-height:50px!important;height:auto!important;padding:12px 18px!important;border-radius:10px!important;font:600 15px/1.45 Sora,Arial,sans-serif!important;')
   +rule(enabled,'background:#ff1044!important;border:1px solid #ff1044!important;color:#fff!important;box-shadow:none!important;transition:background-color 160ms ease,border-color 160ms ease!important;')
   +rule(enabled+':focus-visible','outline:2px solid #ff7796!important;outline-offset:3px!important;')
   // Cart email uses the same panel language and its own native CTA chain.
   +cartRule(cartEmailPanel,surface+'padding:22px!important;border-radius:16px!important;margin:0!important;overflow:visible!important;')
   +cartRule(cartEmail+' .ec-cart__email','margin:0 0 16px!important;padding:0!important;')
   +cartRule(cartEmail+' .ec-cart__checkout','display:flex!important;flex-direction:column!important;align-items:stretch!important;margin:0!important;padding:0!important;')
   +cartRule(cartEmail+' .ec-cart__buttons','order:0!important;display:flex!important;flex-direction:column!important;align-items:stretch!important;gap:10px!important;width:100%!important;max-width:100%!important;margin:0!important;')
   +cartRule(cartEmail+' .ec-cart__buttons > div:not(.ec-cart__cert)','box-sizing:border-box!important;flex:0 0 auto!important;width:100%!important;max-width:100%!important;margin:0!important;padding:0!important;')
   +cartRule(cartEmail+' .ec-cart__button--checkout','box-sizing:border-box!important;display:block!important;width:100%!important;max-width:100%!important;margin:0!important;')
   +cartRule(cartButton,'box-sizing:border-box!important;display:flex!important;align-items:center!important;justify-content:center!important;width:100%!important;max-width:100%!important;min-height:50px!important;height:auto!important;padding:12px 18px!important;border-radius:10px!important;font:600 15px/1.45 Sora,Arial,sans-serif!important;')
   +cartRule(cartEnabled,'background:#ff1044!important;border:1px solid #ff1044!important;color:#fff!important;box-shadow:none!important;transition:background-color 160ms ease,border-color 160ms ease!important;')
   +cartRule(cartEnabled+':focus-visible','outline:2px solid #ff7796!important;outline-offset:3px!important;')
   +cartRule(cartEmail+' .ec-cart__cert','order:1!important;box-sizing:border-box!important;display:block!important;float:none!important;width:100%!important;max-width:100%!important;margin:10px 0 0!important;padding:0!important;text-align:center!important;font:400 12px/1.5 Sora,Arial,sans-serif!important;color:#b4aebc!important;')
   // Cart products and promo controls use the same surface and field rhythm.
   +cartRule('.ec-cart__products','background:#15141b!important;border-color:#332f3b!important;border-radius:14px 14px 0 0!important;')
   +cartRule('.ec-cart-summary','background:#15141b!important;border-color:#332f3b!important;border-radius:0 0 14px 14px!important;')
   +cartRule('.ec-cart-summary :is(td,th)','background:#15141b!important;border-color:#332f3b!important;')
   +cartRule('.ec-cart-summary tr:last-child > :is(td,th):first-child','border-bottom-left-radius:13px!important;')
   +cartRule('.ec-cart-summary tr:last-child > :is(td,th):last-child','border-bottom-right-radius:13px!important;')
   +cartRule(couponParent,'height:auto!important;min-height:56px!important;background:transparent!important;border:0!important;box-shadow:none!important;')
   +cartRule(couponInput,fieldSurface+'height:56px!important;min-height:56px!important;max-height:none!important;padding:16px 13px!important;'+copy+'line-height:22px!important;')
   +cartRule(couponParent+' :is(.form-control__placeholder,.form-control__placeholder-inner)','font:400 14px/22px Sora,Arial,sans-serif!important;')
   +cartRule(couponParent+' .form-control__placeholder','padding-inline:14px!important;')
   +cartRule('.ec-cart-coupon__buttons','height:auto!important;min-height:56px!important;')
   +cartRule('.ec-cart-coupon__button--apply','height:auto!important;min-height:56px!important;')
   +cartRule(couponApply,'box-sizing:border-box!important;min-height:56px!important;height:56px!important;padding:12px 14px!important;border-radius:10px!important;font:600 14px/22px Sora,Arial,sans-serif!important;')
   +cartRule(couponInput+':focus','border-color:#ff1044!important;outline:2px solid #ff7796!important;outline-offset:2px!important;')
   +cartRule(couponInput+':is([aria-invalid="true"],[data-magma-v15-invalid-input])','border-color:#ff738f!important;')
   +cartRule('.ec-cart__credits-and-coupons .form-control--error input.form-control__text','border-color:#ff738f!important;')
   // Preserve the generated What Happens Next wording and the native row order.
   +rule(futureHeader,'margin:28px 0 12px!important;padding:0 0 10px!important;border-bottom:1px solid #2b2730!important;')
   +rule(':is([data-magma-desktop-checkout-next],[data-magma-checkout-next],[data-magma-cart15-next][data-magma-desktop-cart-label])::after','font:600 17px/1.45 Sora,Arial,sans-serif!important;letter-spacing:-.015em!important;color:#f6f4f1!important;')
   +rule('[data-magma-cart15-next]:not([data-magma-desktop-cart-label])','font:600 17px/1.45 Sora,Arial,sans-serif!important;letter-spacing:-.015em!important;color:#f6f4f1!important;')
   +rule(future,'background:#15141b!important;border-color:#332f3b!important;padding:15px 16px 15px 48px!important;')
   +rule(future+'::before','left:16px!important;width:20px!important;height:20px!important;')
   +rule(future+futureJoined,'border-radius:0!important;')
   +rule(future+futureFirst,'border-top-color:#332f3b!important;border-radius:14px 14px 0 0!important;')
   +rule(future+futureLast,'border-radius:0 0 14px 14px!important;')
   +rule(future+futureFirst+futureLast,'border-radius:14px!important;')
   +rule(':is([data-magma-desktop-checkout-step-heading],[data-magma-checkout-step-heading],[data-magma-cart15-step-heading],[data-magma-cart-step-heading])','font:600 14px/1.45 Sora,Arial,sans-serif!important;color:#e8e3ed!important;margin:0 0 4px!important;')
   +rule(':is([data-magma-desktop-checkout-step-description],[data-magma-checkout-step-description],[data-magma-cart15-step-description],[data-magma-cart-step-description]):not([data-magma-checkout-short-description],[data-magma-desktop-checkout-short-description],[data-magma-desktop-cart-description])','font:400 12px/1.6 Sora,Arial,sans-serif!important;color:#b4aebc!important;margin:0!important;')
   +rule(':is([data-magma-checkout-short-description],[data-magma-desktop-checkout-short-description],[data-magma-desktop-cart-description])::after','font:400 12px/1.6 Sora,Arial,sans-serif!important;color:#b4aebc!important;')
   +cartRule(':is([data-magma-cart17-step-group],[data-magma-cart16-step-group])','background:#15141b!important;border-color:#332f3b!important;border-radius:14px!important;padding:4px 15px!important;')
   +cartRule(':is([data-magma-cart17-step-group],[data-magma-cart16-step-group]) [data-magma-cart16-step]','border-color:#2b2730!important;padding-block:14px!important;')
   // Native checkout totals stay joined to the complete product summary above.
   +checkoutRule('.ec-cart__sidebar-inner .ec-cart-summary','background:#15141b!important;border-color:#332f3b!important;border-radius:0 0 14px 14px!important;')
   +checkoutRule('.ec-cart__sidebar-inner .ec-cart-summary :is(td,th)','background:#15141b!important;color:#f6f4f1!important;padding:9px 14px!important;font-size:13px!important;line-height:1.5!important;')
   +checkoutRule('.ec-cart__sidebar-inner .ec-cart-summary tr.ec-cart-summary__row--total > :is(td,th)','border-top-color:#2b2730!important;padding-block:13px!important;font-size:16px!important;font-weight:600!important;font-variant-numeric:tabular-nums!important;')
   +checkoutRule('.ec-cart__sidebar-inner .ec-cart-summary tr:last-child > :is(td,th):first-child','border-bottom-left-radius:13px!important;')
   +checkoutRule('.ec-cart__sidebar-inner .ec-cart-summary tr:last-child > :is(td,th):last-child','border-bottom-right-radius:13px!important;')
   // Empty cart has its own root surface; the native browse action remains the only CTA.
   +emptyRule('','box-sizing:border-box!important;display:block!important;width:100%!important;max-width:520px!important;margin:32px auto 48px!important;padding:32px!important;background:#15141b!important;border:1px solid #332f3b!important;border-radius:16px!important;text-align:center!important;')
   +emptyRule(' > .ec-cart__message','margin:0 0 22px!important;padding:0!important;font:600 20px/1.5 Sora,Arial,sans-serif!important;color:#f6f4f1!important;')
   +emptyRule(' > .ec-cart__button','margin:0!important;padding:0!important;')
   +emptyRule(' [data-magma-empty-cart-browse]','box-sizing:border-box!important;min-height:48px!important;max-width:100%!important;padding:12px 24px!important;background:#ff1044!important;border:1px solid #ff1044!important;border-radius:10px!important;font:600 14px/1.45 Sora,Arial,sans-serif!important;color:#fff!important;')
   +emptyRule(' [data-magma-empty-cart-browse]:focus-visible','outline:2px solid #ff7796!important;outline-offset:3px!important;')
   +'@media(min-width:768px){'
   +checkoutRule(desktopSummary,surface+'padding:16px 16px 4px!important;margin:0!important;border-bottom:0!important;border-radius:14px 14px 0 0!important;')
   +checkoutRule('[data-magma-desktop-summary-header]','padding:0 0 12px!important;margin:0 0 2px!important;border-color:#2b2730!important;font:600 15px/1.45 Sora,Arial,sans-serif!important;color:#f6f4f1!important;')
   +checkoutRule('[data-magma-desktop-edit-cart]','min-height:36px!important;padding:5px 10px!important;border-color:#403648!important;border-radius:8px!important;font:500 12px/1.4 Sora,Arial,sans-serif!important;color:#ff7796!important;')
   +checkoutRule('[data-magma-desktop-fallback-row]','grid-template-columns:48px minmax(0,1fr)!important;gap:11px!important;padding-block:12px!important;border-color:#2b2730!important;')
   +checkoutRule('[data-magma-desktop-fallback-thumb]','width:48px!important;height:48px!important;border-radius:9px!important;background:#211e29!important;')
   +checkoutRule('[data-magma-desktop-fallback-name]','font:500 13px/1.55 Sora,Arial,sans-serif!important;color:#f6f4f1!important;')
   +checkoutRule(':is([data-magma-desktop-fallback-option],[data-magma-desktop-fallback-meta])','font:400 12px/1.5 Sora,Arial,sans-serif!important;color:#b4aebc!important;')
   +checkoutRule('[data-magma-desktop-fallback-price]','font:600 13px/1.5 Sora,Arial,sans-serif!important;color:#f6f4f1!important;font-variant-numeric:tabular-nums!important;')
   +checkoutRule('[data-magma-desktop-fallback-note]','font:400 11px/1.6 Sora,Arial,sans-serif!important;color:#b4aebc!important;margin-block:12px 4px!important;')
   +checkoutRule('[data-magma-desktop-order-row]','gap:11px!important;padding-block:12px!important;border-color:#2b2730!important;')
   +checkoutRule('[data-magma-desktop-order-row] > .ec-cart-item__image','width:48px!important;min-width:48px!important;max-width:48px!important;height:48px!important;flex-basis:48px!important;border-radius:9px!important;background:#211e29!important;')
   +checkoutRule('[data-magma-desktop-order-row] :is(.ec-cart-item__title,.ec-cart-item__name,.ec-cart-item__title a,.ec-cart-item__name a):not([data-magma-desktop-checkout-brand][data-magma-desktop-checkout-model])','font:500 13px/1.55 Sora,Arial,sans-serif!important;color:#f6f4f1!important;')
   +checkoutRule('[data-magma-desktop-order-row] [data-magma-desktop-checkout-brand][data-magma-desktop-checkout-model]::before','font:500 11px/1.45 Sora,Arial,sans-serif!important;color:#b4aebc!important;')
   +checkoutRule('[data-magma-desktop-order-row] [data-magma-desktop-checkout-brand][data-magma-desktop-checkout-model]::after','font:500 13px/1.55 Sora,Arial,sans-serif!important;color:#f6f4f1!important;')
   +checkoutRule('[data-magma-desktop-order-row] :is(.ec-cart-item__options,.ec-cart-item__option)','font:400 12px/1.5 Sora,Arial,sans-serif!important;color:#b4aebc!important;')
   +'}'
   +'@media(max-width:767px){'
   +rule(block,'padding:14px!important;')
   +rule(current,'margin-block-start:14px!important;')
   +rule(active,'padding:16px!important;border-radius:14px!important;')
   +rule(activeTitle,'font-size:20px!important;margin-block-end:16px!important;padding-block-end:13px!important;')
   +rule(current+' :is(.ec-form__cell-name,.ec-form__cell--phone)','box-sizing:border-box!important;width:100%!important;max-width:100%!important;flex-basis:100%!important;')
   +rule(current+' .ec-form__row:has(> .ec-form__cell--phone)','flex-wrap:wrap!important;')
   +rule(current+' .ec-form__cell--phone','margin-block-start:14px!important;')
   +cartRule(cartEmailPanel,'padding:16px!important;border-radius:14px!important;')
   +cartRule(couponInput,'font-size:16px!important;')
   +cartRule(couponParent+' :is(.form-control__placeholder,.form-control__placeholder-inner)','font-size:16px!important;line-height:22px!important;')
   +emptyRule('','margin-block:22px 32px!important;padding:24px 20px!important;')
   +emptyRule(' > .ec-cart__message','font-size:18px!important;')
   +rule(futureHeader,'margin-block-start:24px!important;')
   +rule(title,'font-size:14px!important;gap:8px!important;')
   +rule(section,'display:block!important;')
   +rule(edit,'margin-block-start:6px!important;min-height:38px!important;font-size:14px!important;')
   +rule(billing,'padding:14px!important;margin-block-end:14px!important;')
   +rule(billingEdit,'min-height:38px!important;font-size:14px!important;')
   +rule(heading,'font-size:20px!important;')
   +rule(input,'font-size:16px!important;')
   +rule(selectFace,'font-size:16px!important;')
   +rule(placeholder,'font-size:16px!important;line-height:22px!important;')
   +rule(textarea,'font-size:16px!important;min-height:100px!important;')
   +rule(button,'min-height:50px!important;font-size:15px!important;')
   // Mobile-only rhythm: one gap owner for native address rows and flattened unit branches.
   +rule(mobileAddressForm,'display:flex!important;flex-direction:column!important;row-gap:16px!important;margin-block:0!important;')
   +rule(mobileAddressForm+' :is(.ec-form__row,[data-magma-v15-unit-branch],[data-magma-v15-unit])','margin-block:0!important;')
   +rule(mobileAddressForm+' .ec-form__row','row-gap:16px!important;')
   +rule(mobileAddressForm+' .ec-form__cell','margin-block:0!important;')
   +rule(mobileAddressForm+' .ec-form__cell:not([data-magma-v15-unit])','padding-block:0!important;')
   +rule(mobileAddressContinue,'margin-block:20px 0!important;padding-block:0!important;')
   +rule(mobileAddressContinue+' > .ec-form__row--continue','margin-block:0!important;')
   +rule(mobileAddressContinue+' > .ec-form__row--continue > .ec-form__cell','margin-block:0!important;')
   // Place the cart entry panel below totals, then keep its native content compact.
   +cartRule('.ec-cart__body:has('+cartEmail+')','margin-block-start:22px!important;padding-block-start:0!important;')
   +cartRule(':is(.ec-cart__body-inner:has('+cartEmail+'),'+cartEmail+')','margin-block-start:0!important;padding-block-start:0!important;')
   +cartRule(cartEmail+' .ec-cart__credits-and-coupons','margin:0 0 20px!important;padding:0!important;')
   +cartRule(cartEmail+' .ec-cart__credits-and-coupons > :first-child:has(> b)','margin:0 0 10px!important;padding:0!important;')
   +cartRule(cartEmail+' .ec-cart__email','margin-block:0 12px!important;')
   +cartRule(cartEmail+' [data-magma-cart15-email]','margin-block:0 8px!important;')
   +cartRule(cartEmail+' .ec-cart__checkout','row-gap:0!important;')
   +cartRule(cartEmail+' .ec-cart__checkout > .ec-cart__agreement','margin-block:0 16px!important;')
   +cartRule(cartEmail+' .ec-cart__agreement .form-control:has(input[type="checkbox"])','margin-block:0!important;')
   +cartRule(cartEmail+' .ec-cart__checkout > .ec-form.ec-form--mb2:empty','margin:0!important;padding:0!important;min-height:0!important;')
   +cartRule(cartEmail+' .ec-cart__cert','margin-block:8px 0!important;min-height:0!important;height:auto!important;')
   // Compact promo controls override the current-step field selector on mobile only.
   +cartRule('[data-magma-cart24-group]','padding:0!important;min-height:0!important;border:0!important;border-radius:0!important;background:transparent!important;box-shadow:none!important;column-gap:8px!important;row-gap:8px!important;')
   +cartRule('[data-magma-cart24-group] > :is([data-magma-cart24-field-branch],[data-magma-cart24-button-branch])','padding:0!important;margin:0!important;border:0!important;border-radius:0!important;background:transparent!important;box-shadow:none!important;')
   +cartRule(mobileCouponParent,'height:auto!important;min-height:44px!important;max-height:none!important;')
   +cartRule(mobileCouponInput,'height:44px!important;min-height:44px!important;max-height:44px!important;padding:10px 13px!important;font-size:16px!important;line-height:22px!important;border-radius:8px!important;')
   +cartRule(':is(.ec-cart-coupon__buttons,.ec-cart-coupon__button--apply)','height:auto!important;min-height:44px!important;')
   +cartRule(couponApply,'height:44px!important;min-height:44px!important;max-height:44px!important;padding:10px 12px!important;border-radius:8px!important;line-height:22px!important;')
   // Give the optional promo and email checkout separate native surfaces on mobile.
   +cartRule(cartEmailPanel,neutral+'width:100%!important;margin:0!important;padding:0!important;min-height:0!important;height:auto!important;overflow:visible!important;')
   +cartRule(mobilePromo,surface+'margin:0 0 16px!important;padding:12px!important;border-radius:12px!important;min-height:0!important;height:auto!important;overflow:visible!important;')
   +cartRule(mobilePromo+' > .ec-cart__credits-and-coupons--title','margin:0 0 8px!important;padding:0!important;min-height:0!important;font:600 14px/20px Sora,Arial,sans-serif!important;')
   +cartRule(mobilePromo+' > .ec-cart__credits-and-coupons--title > b','font:600 14px/20px Sora,Arial,sans-serif!important;')
   +cartRule(mobileEmail,surface+'border-bottom:0!important;border-radius:12px 12px 0 0!important;margin:0!important;padding:14px 14px 12px!important;min-height:0!important;height:auto!important;overflow:visible!important;')
   +cartRule(mobileCheckout,surface+'border-top:0!important;border-radius:0 0 12px 12px!important;margin:0!important;padding:0 14px 14px!important;min-height:0!important;height:auto!important;overflow:visible!important;')
   +cartRule(mobileEmail+' [data-magma-cart15-email]','margin:0 0 10px!important;font:400 12px/1.55 Sora,Arial,sans-serif!important;color:#b4aebc!important;')
   +cartRule(mobileEmail+' [data-magma-cart15-email]::before','margin:0 0 6px!important;font:600 14px/20px Sora,Arial,sans-serif!important;color:#f6f4f1!important;')
   +cartRule(mobileEmailParent,'height:auto!important;min-height:50px!important;max-height:none!important;')
   +cartRule(mobileEmailInput,'height:50px!important;min-height:50px!important;max-height:50px!important;padding-block:13px!important;font-size:16px!important;line-height:22px!important;')
   +cartRule(mobileCheckout+' .ec-cart__agreement :is(.form-control__inline-label,label)','font:400 13px/20px Sora,Arial,sans-serif!important;')
   +cartRule(couponParent+':has(> input[placeholder]:not([placeholder=""])) > .form-control__placeholder','display:none!important;')
   +cartRule(mobileCouponInput+'::placeholder','color:#b4aebc!important;opacity:1!important;')
   +'}'
   +'@media(hover:hover) and (pointer:fine){'
   +rule(edit+':hover','color:#ff1044!important;text-decoration:underline!important;text-underline-offset:3px!important;')
   +rule(billingEdit+':hover','color:#ff1044!important;text-decoration:underline!important;text-underline-offset:3px!important;')
   +rule(enabled+':hover','background:#e60e3d!important;border-color:#e60e3d!important;')
   +cartRule(cartEnabled+':hover','background:#e60e3d!important;border-color:#e60e3d!important;')
   +emptyRule(' [data-magma-empty-cart-browse]:hover','background:#e60e3d!important;border-color:#e60e3d!important;')
   +'}'
   +'@media(prefers-reduced-motion:reduce){'
   +rule(input,'transition:none!important;')+rule(select,'transition:none!important;')+rule(textarea,'transition:none!important;')+rule(button,'transition:none!important;')+cartRule(cartButton,'transition:none!important;')
   +'}';
  document.head.appendChild(style);
 }
 window[key]={version:'2.4',dispose(){document.getElementById(id)?.remove();delete window[key];}};
 if(document.head)start();else document.addEventListener('DOMContentLoaded',start,{once:true});
})();

/* MAGMA desktop delivery details V1.0.
 * The completed address card includes recipient and delivery address.
 * Keep native text nodes used by existing checkout detectors and handlers;
 * provide matching desktop presentation and accessible names instead.
 */
(function(){
 'use strict';
 const key='__magmaDeliveryDetailsV1',id='magma-delivery-details-v1';
 if(window[key])return;
 const desktop=matchMedia('(min-width:768px)');
 const scope='.ec-store.ec-store__checkout-page .ec-cart ';
 const done='.ec-cart-step--address.ec-cart-step--done:not(.ec-cart-step--current)';
 const inner=done+' > .ec-cart-step__wrap > .ec-cart-step__block > .ec-cart-step__wrap';
 const title=inner+' > .ec-cart-step__title';
 const edit=inner+' > .ec-cart-step__body > .ec-cart-step__section > .ec-cart-step__change';
 const base='html'+'#ecwid_html'.repeat(110)+' body#ecwid_body '+scope;
 let owned=new Map(),observer=null,frame=0,stopped=false;
 function restore(node,attrs){
  for(const [name,state] of attrs){
   if(node.getAttribute(name)!==state.value)continue;
   if(state.before===null)node.removeAttribute(name);else node.setAttribute(name,state.before);
  }
 }
 function sync(){
  frame=0;if(stopped)return;
  const next=new Map();
  function label(node,name,value){
   if(!next.has(node))next.set(node,new Map());
   const prior=owned.get(node)?.get(name);
   next.get(node).set(name,prior||{before:node.getAttribute(name),value});
   if(node.getAttribute(name)!==value)node.setAttribute(name,value);
  }
  if(desktop.matches){
   for(const node of document.querySelectorAll(scope+title)){
    label(node,'role','heading');label(node,'aria-level','3');label(node,'aria-label','Delivery Details');
   }
   for(const node of document.querySelectorAll(scope+edit))label(node,'aria-label','Edit Delivery Details');
  }
  for(const [node,attrs] of owned)if(!next.has(node))restore(node,attrs);
  owned=next;
 }
 function schedule(){if(!stopped&&!frame)frame=requestAnimationFrame(sync);}
 function start(){
  if(stopped)return;
  const style=document.createElement('style');style.id=id;
  style.textContent='@media(min-width:768px){'
   +base+title+'{font-size:0!important;line-height:0!important;gap:0!important;}'
   +base+title+'::after{content:"Delivery Details"!important;display:block!important;position:static!important;inset:auto!important;margin:0 0 0 9px!important;padding:0!important;border:0!important;background:none!important;font:600 15px/1.4 Sora,Arial,sans-serif!important;}'
   +base+edit+'{font-size:0!important;line-height:0!important;}'
   +base+edit+'::after{content:"Edit Delivery Details"!important;display:block!important;position:static!important;inset:auto!important;margin:0!important;padding:0!important;border:0!important;background:none!important;font:500 13px/1.4 Sora,Arial,sans-serif!important;}'
   +'}';
  document.head.appendChild(style);
  observer=new MutationObserver(schedule);
  observer.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class']});
  if(desktop.addEventListener)desktop.addEventListener('change',sync);else desktop.addListener(sync);
  sync();
 }
 window[key]={version:'1.0',dispose(){
  stopped=true;observer?.disconnect();if(frame)cancelAnimationFrame(frame);
  if(desktop.removeEventListener)desktop.removeEventListener('change',sync);else desktop.removeListener(sync);
  document.removeEventListener('DOMContentLoaded',start);
  for(const [node,attrs] of owned)restore(node,attrs);owned.clear();
  document.getElementById(id)?.remove();delete window[key];
 }};
 if(document.head&&document.body)start();else document.addEventListener('DOMContentLoaded',start,{once:true});
})();

/* MAGMA cart/checkout column alignment V1.0 — desktop presentation only.
 * Keep native columns and their children in place. Equalize the natural
 * page-header tracks, then let each column's first card follow normally.
 * Native controls, values, checkout events and mobile ordering are untouched.
 */
(function(){
 'use strict';
 const key='__magmaCheckoutAlignmentV1',id='magma-checkout-alignment-v1';
 if(window[key])return;
 const desktop=matchMedia('(min-width:768px)');
 const scope='.ec-store:is(.ec-store__cart-page,.ec-store__checkout-page) .ec-cart:not(.ec-cart--empty)';
 const attr='data-magma-columns-aligned',firstAttr='data-magma-column-first-step';
 const heightVar='--magma-column-title-height';
 const states=new Map(),observed=new Set(),rootWidths=new WeakMap();
 let roots=new Set(),frame=0,observer,resizeObserver,disposed=false;
 const direct=(parent,selector)=>Array.from(parent?.children||[]).find(e=>e.matches(selector))||null;
 const visible=e=>!!e?.getClientRects().length&&!e.closest('[hidden],[aria-hidden="true"]')&&getComputedStyle(e).visibility!=='hidden';
 function context(root){
  if(!visible(root))return null;
  const cs=getComputedStyle(root),flex=/^(?:inline-)?flex$/.test(cs.display);
  if(!flex&&!/^(?:inline-)?grid$/.test(cs.display))return null;
  if(flex&&!/^row(?:-reverse)?$/.test(cs.flexDirection))return null;
  const sidebar=direct(root,'.ec-cart__sidebar'),body=direct(root,'.ec-cart__body');
  if(!visible(sidebar)||!visible(body))return null;
  const a=sidebar.getBoundingClientRect(),b=body.getBoundingClientRect();
  const separate=a.right<=b.left+1||b.right<=a.left+1;
  if(a.width<=0||b.width<=0||!separate||Math.abs(a.top-b.top)>2)return null;
  const sideInner=direct(sidebar,'.ec-cart__sidebar-inner'),bodyInner=direct(body,'.ec-cart__body-inner');
  const sideTitle=direct(sideInner,'.ec-page-title'),bodyTitle=direct(bodyInner,'.ec-page-title');
  if(!visible(sideTitle)||!visible(bodyTitle)||!direct(sideTitle,'h1,h2')||!direct(bodyTitle,'h1,h2'))return null;
  const steps=direct(bodyInner,'.ec-cart__steps');
  const first=Array.from(steps?.children||[]).find(e=>e.matches('.ec-cart-step')&&visible(e))||null;
  return {root,sideTitle,bodyTitle,first};
 }
 function naturalHeight(header){
  const top=header.getBoundingClientRect().top;
  let bottom=top,hasContent=false;
  for(const child of header.children){
   if(!visible(child))continue;
   const cs=getComputedStyle(child);
   if(cs.position==='absolute'||cs.position==='fixed')continue;
   const r=child.getBoundingClientRect();
   if(r.height<=0)continue;
   hasContent=true;
   bottom=Math.max(bottom,r.bottom+(parseFloat(cs.marginBottom)||0));
  }
  return hasContent?Math.max(0,bottom-top):0;
 }
 function restoreFirst(state){
  const saved=state.first;
  if(saved&&saved.node.getAttribute(firstAttr)==='first'){
   if(saved.old===null)saved.node.removeAttribute(firstAttr);else saved.node.setAttribute(firstAttr,saved.old);
  }
  state.first=null;
 }
 function markFirst(state,node){
  if(state.first?.node===node)return;
  restoreFirst(state);
  if(node){state.first={node,old:node.getAttribute(firstAttr)};node.setAttribute(firstAttr,'first');}
 }
 function clear(root){
  const state=states.get(root);if(!state)return;
  restoreFirst(state);
  if(root.getAttribute(attr)==='desktop'){
   if(state.oldAttr===null)root.removeAttribute(attr);else root.setAttribute(attr,state.oldAttr);
  }
  if(state.applied!==null&&root.style.getPropertyValue(heightVar)===state.applied){
   if(state.oldHeight)root.style.setProperty(heightVar,state.oldHeight,state.oldPriority);else root.style.removeProperty(heightVar);
  }
  states.delete(root);
 }
 function syncResize(wanted){
  if(!resizeObserver)return;
  for(const node of observed)if(!wanted.has(node)){resizeObserver.unobserve(node);observed.delete(node);}
  for(const node of wanted)if(!observed.has(node)){resizeObserver.observe(node);observed.add(node);}
 }
 function render(){
  frame=0;if(disposed)return;
  const wantedRoots=new Set(),wantedResize=new Set();
  roots=new Set();
  if(desktop.matches)for(const root of document.querySelectorAll(scope)){
   if(!visible(root))continue;
   roots.add(root);wantedResize.add(root);
   const ctx=context(root);if(!ctx)continue;
   let state=states.get(root);
   if(!state){
    state={oldAttr:root.getAttribute(attr),oldHeight:root.style.getPropertyValue(heightVar),oldPriority:root.style.getPropertyPriority(heightVar),applied:null,first:null,height:0};
    states.set(root,state);
   }
   if(root.getAttribute(attr)!=='desktop')root.setAttribute(attr,'desktop');
   markFirst(state,ctx.first);
   // Read the children after typography/spacing is normalized. Do not use
   // wrapper height/scrollHeight: both include the min-height we apply.
   const sideHeight=naturalHeight(ctx.sideTitle),bodyHeight=naturalHeight(ctx.bodyTitle);
   const height=Math.ceil(Math.max(sideHeight,bodyHeight));
   if(!sideHeight||!bodyHeight||!Number.isFinite(height)){clear(root);continue;}
   const value=height+'px';
   if(root.style.getPropertyValue(heightVar)!==value)root.style.setProperty(heightVar,value);
   state.applied=value;state.height=height;state.sideHeight=sideHeight;state.bodyHeight=bodyHeight;
   wantedRoots.add(root);
   for(const title of [ctx.sideTitle,ctx.bodyTitle])for(const child of title.children)wantedResize.add(child);
  }
  for(const root of states.keys())if(!wantedRoots.has(root))clear(root);
  syncResize(wantedResize);
 }
 function schedule(){if(!disposed&&!frame)frame=requestAnimationFrame(render);}
 function start(){
  if(disposed)return;
  if(!document.getElementById(id)){
   const style=document.createElement('style');style.id=id;
   const base='html'+'#ecwid_html'.repeat(112)+' body#ecwid_body '+scope+'['+attr+'="desktop"]';
   const side=base+' > .ec-cart__sidebar > .ec-cart__sidebar-inner';
   const body=base+' > .ec-cart__body > .ec-cart__body-inner';
   const headers=[side+' > .ec-page-title',body+' > .ec-page-title'];
   const rule=(selectors,css)=>selectors.join(',')+'{'+css+'}';
   style.textContent='@media(min-width:768px){'
    +rule([side],'position:static!important;top:auto!important;inset-block-start:auto!important;transform:none!important;')
    +rule(headers,'box-sizing:border-box!important;display:flex!important;flex-direction:column!important;align-items:stretch!important;justify-content:flex-start!important;gap:8px!important;width:100%!important;min-width:0!important;min-height:var('+heightVar+',0px)!important;height:auto!important;max-height:none!important;padding:0!important;margin:0 0 20px!important;border:0!important;')
    +rule(headers.map(x=>x+' > :is(h1,h2)'),'font:700 30px/1.25 Sora,Arial,sans-serif!important;letter-spacing:-.025em!important;color:#f6f4f1!important;margin:0!important;padding:0!important;')
    +rule(headers.map(x=>x+' > .ec-breadcrumbs'),'font:400 12px/18px Sora,Arial,sans-serif!important;margin:0!important;padding:0!important;')
    +rule([body+' > .ec-cart__steps'],'margin-block-start:0!important;')
    +rule([body+' > .ec-cart__steps > .ec-cart-step['+firstAttr+'="first"]'],'margin-block-start:0!important;')
    +'}';
   document.head.appendChild(style);
  }
  if(typeof ResizeObserver==='function')resizeObserver=new ResizeObserver(entries=>{
   let changed=false;
   for(const entry of entries){
    if(roots.has(entry.target)){
     const width=Math.round(entry.contentRect.width*100)/100;
     if(rootWidths.get(entry.target)!==width){rootWidths.set(entry.target,width);changed=true;}
    }else changed=true;
   }
   if(changed)schedule();
  });
  observer=new MutationObserver(()=>{
   if(!desktop.matches&&!states.size)return;
   if(states.size||document.querySelector(scope))schedule();
  });
  observer.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class','hidden','aria-hidden']});
  if(desktop.addEventListener)desktop.addEventListener('change',schedule);else desktop.addListener(schedule);
  window.addEventListener('resize',schedule);window.addEventListener('pageshow',schedule);
  document.fonts?.ready?.then(schedule);
  schedule();
 }
 window[key]={version:'1.0',diagnostics:()=>({desktop:desktop.matches,aligned:states.size,headers:Array.from(states.values(),state=>({height:state.height,sidebarNatural:state.sideHeight,bodyNatural:state.bodyHeight}))}),dispose(){
  disposed=true;observer?.disconnect();resizeObserver?.disconnect();if(frame)cancelAnimationFrame(frame);
  if(desktop.removeEventListener)desktop.removeEventListener('change',schedule);else desktop.removeListener(schedule);
  window.removeEventListener('resize',schedule);window.removeEventListener('pageshow',schedule);document.removeEventListener('DOMContentLoaded',start);
  for(const root of states.keys())clear(root);observed.clear();roots.clear();
  document.getElementById(id)?.remove();delete window[key];
 }};
 if(document.body&&document.head)start();else document.addEventListener('DOMContentLoaded',start,{once:true});
})();

/* MAGMA cart thumbnail separation — V1.7, independent of optional detail markers. */
(function(){
 const id='magma-cart-thumb-v17';if(document.getElementById(id))return;
 const run=()=>{
 if(document.getElementById(id))return;
 const style=document.createElement('style');style.id=id;
 const base='html'+'#ecwid_html'.repeat(86)+' body#ecwid_body .ec-store.ec-store__cart-page:not(.ec-store__checkout-page) .ec-cart .ec-cart-item:not(.ec-cart-item--summary)';
 const image=base+' > :is(.ec-cart-item__image,.ec-cart-item__pic,.ec-cart-item__picture)';
 style.textContent=base+'{column-gap:12px!important;border-color:#352e37!important;}'+base+'::before,'+base+'::after{border-color:#352e37!important;}'+base+' + .ec-cart-item{border-top-color:#352e37!important;}'+image+'{box-sizing:border-box!important;position:relative!important;inset:auto!important;min-width:64px!important;max-width:64px!important;width:64px!important;flex:0 0 64px!important;height:64px!important;padding:4px 9px 4px 3px!important;overflow:hidden!important;isolation:isolate!important;margin:0!important;}'+image+' img{max-width:100%!important;max-height:100%!important;width:100%!important;height:100%!important;object-fit:contain!important;transform:none!important;scale:none!important;translate:none!important;}'+image+' :is(a,div,span):has(img){max-width:100%!important;max-height:100%!important;overflow:hidden!important;}'+base+' > .ec-cart-item__wrap{min-width:0!important;margin-inline-start:0!important;}@media(max-width:767px){'+image+'{width:58px!important;min-width:58px!important;max-width:58px!important;flex-basis:58px!important;height:58px!important;padding-inline-end:8px!important;}'+base+'{column-gap:10px!important;}}';
 document.head.appendChild(style);
 };if(document.head)run();else document.addEventListener('DOMContentLoaded',run,{once:true});
})();

})();

/* MAGMA desktop header • isolated Wix editor and Feedback integration v26 */
;(() => {
  'use strict';
  try {
    const {origin,pathname,search}=window.location;
    if(origin!=='https://wix.ecwid.com')return;
    const args=new URLSearchParams(search);
    const has=(k,v)=>args.getAll(k).length===1&&args.get(k)===v;
    if(!has('deviceType','desktop'))return;
    const isSearch=pathname==='/wix/app/search'&&has('compId','comp-mi6mning');
    const isCart=pathname==='/wix/app/cart_v2'&&has('compId','comp-mjackm91');
    const isStore=/^\/wix\/app\/store(?:\/|$)/.test(pathname)&&has('compId','TPASection_mhdutxbi');
    if(!isSearch&&!isCart&&!isStore)return;
    const shop='https://www.magmahookah.com';
    const whenReady=fn=>document.readyState==='loading'?document.addEventListener('DOMContentLoaded',fn,{once:true}):fn();
    const apply=()=>{
      if(document.body?.id!=='search_panel'||document.getElementById('magma-search-preview-26'))return;
      const style=document.createElement('style');
      style.id='magma-search-preview-26';
      style.textContent=`
html#ecwid_html body#search_panel{background:transparent!important}
html#ecwid_html body#search_panel .ecwid-search-widget.ec-storefront-v3 button.ecwid-search-widget__btn > span{
  display:grid!important;place-items:center!important;position:static!important;
  width:17px!important;height:17px!important;margin:0!important;padding:0!important;pointer-events:none!important
}
html#ecwid_html body#search_panel .ecwid-search-widget.ec-storefront-v3{
  display:flex!important;align-items:center!important;box-sizing:border-box!important;
  width:100%!important;height:34px!important;border:1px solid #45454a!important;border-radius:24px!important;
  background:linear-gradient(180deg,#19191c,#101013)!important;overflow:hidden!important;
  box-shadow:inset 0 1px #ffffff08!important;transition:border-color .16s ease!important
}
html#ecwid_html body#search_panel .ecwid-search-widget.ec-storefront-v3:hover{border-color:#bd3151!important}
html#ecwid_html body#search_panel .ecwid-search-widget.ec-storefront-v3:focus-within{
  border-color:#ff174d!important;box-shadow:inset 0 0 0 1px #ff174d55!important
}
html#ecwid_html body#search_panel .ecwid-search-widget.ec-storefront-v3 input.ecwid-search-widget__input{
  min-width:0!important;flex:1 1 0%!important;box-sizing:border-box!important;
  padding:0 10px 0 1px!important;color:#fff!important;line-height:normal!important;
  font-size:12px!important;height:32px!important;background:transparent!important
}
html#ecwid_html body#search_panel .ecwid-search-widget.ec-storefront-v3 input::placeholder{color:#d6d5da!important;opacity:1!important}
html#ecwid_html body#search_panel .ecwid-search-widget.ec-storefront-v3 button.ecwid-search-widget__btn{
  order:-1!important;flex:0 0 35px!important;display:grid!important;place-items:center!important;
  height:32px!important;margin:0!important;padding:0!important;background:transparent!important
}
html#ecwid_html body#search_panel .ecwid-search-widget.ec-storefront-v3 button:focus-visible{outline:2px solid white!important;outline-offset:-4px!important}
html#ecwid_html body#search_panel .ecwid-search-widget.ec-storefront-v3 button.ecwid-search-widget__btn > span > svg{display:block!important;width:16px!important;height:17px!important;margin:0!important}
html#ecwid_html body#search_panel .ecwid-search-widget.ec-storefront-v3 button svg path{fill:#dedde1!important}
@media(prefers-reduced-motion:reduce){html#ecwid_html body#search_panel{background:transparent!important}
html#ecwid_html body#search_panel .ecwid-search-widget.ec-storefront-v3 button.ecwid-search-widget__btn > span{
  display:grid!important;place-items:center!important;position:static!important;
  width:17px!important;height:17px!important;margin:0!important;padding:0!important;pointer-events:none!important
}
html#ecwid_html body#search_panel .ecwid-search-widget.ec-storefront-v3{transition:none!important}}`;
      style.textContent+=`
html#ecwid_html body#search_panel button[data-mh-clear]{display:grid!important;place-items:center!important;box-sizing:border-box!important;flex:0 0 26px!important;color:#eee!important;border:0!important;background:none!important;padding:0 5px 1px 0!important;font:18px/30px Arial!important;cursor:pointer!important}
html#ecwid_html body#search_panel button[data-mh-clear][hidden]{display:none!important}
html#ecwid_html body#search_panel .ecwid-search-widget:focus-within .ecwid-search-widget__btn svg path{fill:#ff2554!important}`;
      document.head.append(style);
      const update=()=>{
        const input=document.querySelector('.ecwid-search-widget input.ecwid-search-widget__input');
        if(!input)return;
        if(!input.parentElement.querySelector('button[data-mh-clear]')){
          const clear=document.createElement('button');
          clear.type='button';clear.dataset.mhClear='';clear.setAttribute('aria-label','Clear search');clear.textContent='×';
          const sync=()=>{clear.hidden=!input.value};
          clear.addEventListener('click',()=>{
            input.value='';input.dispatchEvent(new Event('input',{bubbles:true}));input.focus();sync();
          });
          input.addEventListener('input',sync);sync();input.parentElement.append(clear);
        }
        if(input.placeholder==='Search products, brands, and more...')input.placeholder='Search products and brands...';
        if(!input.hasAttribute('aria-label')&&!input.hasAttribute('aria-labelledby'))input.setAttribute('aria-label','Search products and brands');
        const button=input.parentElement.querySelector('button.ecwid-search-widget__btn');
        if(button&&!button.hasAttribute('aria-label'))button.setAttribute('aria-label','Search');
      };
      update();
      new MutationObserver(update).observe(document.body,{subtree:true,childList:true});
    };

    if(isSearch&&has('viewMode','editor')&&has('siteRevision','-1')){
      whenReady(apply);return;
    }
    // The existing Feedback frame and the direct Wix test link use separate
    // activation messages. Never style on a revision number alone.
    if(parent===window||!has('viewMode','site'))return;
    const feedback=has('siteRevision','1205');
    const live=parent===window.top;
    const test=live&&(has('siteRevision','1202')||feedback);
    if(!live&&!feedback)return;
    let started=false,last,frame;
    const send=(value,force)=>{
      if(!force&&last===value)return;
      last=value;
      parent.postMessage({type:'mh26:count',kind:isCart?'cart':'favorites',value},shop);
    };
    const read=(force=false)=>{
      const node=document.querySelector(isCart?'.ec-minicart__counter':'.ec-footer a.footer__link--favorites');
      const s=node?.textContent?.trim()||'';
      const number=isCart?s.match(/^(\d+)$/):s.match(/^favorites\s*\((\d+)\)$/i);
      send(number&&Number.isSafeInteger(Number(number[1]))?Number(number[1]):null,force);
    };
    addEventListener('message',e=>{
      if(e.source!==parent||e.origin!==shop)return;
      if(!(feedback&&e.data?.type==='mh26:feedback')&&!(test&&e.data?.type==='mh27:test')&&
        !(live&&e.data?.type==='mh35:live'))return;
      whenReady(()=>{
        if(isSearch){
          apply();
          if(e.data.header===30 && document.body?.id==='search_panel' &&
            !document.getElementById('mh30-field')){
            const field=document.createElement('style');
            field.id='mh30-field';
            field.textContent=`
html#ecwid_html body#search_panel .ecwid-search-widget.ec-storefront-v3{
  height:36px!important;min-height:36px!important;max-height:36px!important;background:linear-gradient(#151518,#101012)!important;border-color:#414146!important
}
html#ecwid_html body#search_panel .ecwid-search-widget.ec-storefront-v3:hover{border-color:#bd3151!important}
html#ecwid_html body#search_panel .ecwid-search-widget.ec-storefront-v3:focus-within{
  border-color:#ff1044!important;box-shadow:0 0 0 2px #ff10441c,0 0 10px #ff10441c!important
}
html#ecwid_html body#search_panel .ecwid-search-widget.ec-storefront-v3 input.ecwid-search-widget__input{
  height:34px!important;font:400 12px/17px Sora,Arial,sans-serif!important;padding:0 14px 0 2px!important
}
html#ecwid_html body#search_panel .ecwid-search-widget.ec-storefront-v3 input::placeholder{color:#c5c4cc!important}
html#ecwid_html body#search_panel .ecwid-search-widget.ec-storefront-v3 button.ecwid-search-widget__btn{
  flex-basis:40px!important;height:34px!important;padding:0 0 0 3px!important
}
html#ecwid_html body#search_panel .ecwid-search-widget.ec-storefront-v3 button svg path{fill:#adadb7!important}
html#ecwid_html body#search_panel .ecwid-search-widget.ec-storefront-v3:focus-within button svg path{fill:#ff1044!important}`;
            document.head.append(field);
          }
          return;
        }
        if(!started){
          started=true;
          new MutationObserver(()=>{if(!frame)frame=requestAnimationFrame(()=>{frame=0;read()})})
            .observe(document.body,{subtree:true,childList:true,characterData:true});
        }
        read(true);
      });
    });
    parent.postMessage({type:'mh26:ready'},shop);
  }catch(error){console.warn('MAGMA desktop preview unavailable',error);}
})();

/* MAGMA storefront filter heading — shared native title, all devices */
(()=>{
 'use strict';
 const key='__magmaFilterByHeadingV1';
 if(window[key])return;
 window[key]=true;
 const panel='.ec-filters';
 const match=/^(?:refine\s+by|filters|filter products|filter)$/i;
 // Mixed inventories have a meaningful product-type facet. A normal category
 // already identifies the type. Line names apply only to these parent pages.
 const mixed=new Set(['0','209510814','192272864']); // Store, All Products, Accessories
 // Element and Sebero have native Brand values per line. The other
 // collections store lines as child categories under a single Brand.
 const brandLines=new Set(['192268636','192212507']); // Element, Sebero
 const categoryLines=new Set(['195771034','191487103','204798011']); // Sarma, Tangiers, SATYR
 const originalLabels=new WeakMap();
 let frame=0,subscribed=false,currentId='';
 function categoryId(p){
  // Popup filters can be mounted outside the store. For inline panels prefer
  // the owning grid, including during Ecwid's in-place route changes.
  let store=p.closest('.ec-store');
  if(!store){
   const grids=document.querySelectorAll('.ec-store:is(.ec-store__category-page,.ec-store__search-page)');
   if(grids.length===1)store=grids[0];
  }
  if(store?.matches('.ec-store__search-page,[data-magma-search32]'))return '';
  const rendered=store?.className.match(/(?:^|\s)ec-store__category-page--(\d+)(?:\s|$)/);
  return rendered?.[1]||currentId;
 }
 function caption(el,pattern,value){
  const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);let n;
  while((n=w.nextNode())){
   if(n.parentElement?.closest('svg,script,style,select,option,.ec-filter__control,.ec-filter__items-applied'))continue;
   const label=n.nodeValue.trim();
   if(label!==value&&pattern.test(label))n.nodeValue=n.nodeValue.replace(label,value);
  }
  const a=el.getAttribute('aria-label');
  if(a&&a!==value&&pattern.test(a.trim()))el.setAttribute('aria-label',value);
 }
 function sectionTitle(section,label,asLine){
  if(!section)return;
  const pattern=label==='Brand'?/^(?:brand|brand line)$/i:/^(?:category|brand line)$/i;
  for(const el of section.querySelectorAll('.ec-filter__head .form-control__select-text,.ec-filter__body .ec-filter__title')){
   caption(el,pattern,asLine?'Brand Line':label);
  }
 }
 function optionLabels(p,mode,section){
  // Only shorten visible filter text and its matching applied chips.
  // Preserve native values, handlers, counts and product-card names.
  const aliases=new Map();
  function change(el,format){
   const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);let n;
   while((n=walker.nextNode())){
    const prev=originalLabels.get(n);
    const full=prev?.shown===n.nodeValue?prev.full:n.nodeValue;
    const shown=format(full);
    if(n.nodeValue!==shown)n.nodeValue=shown;
    if(shown!==full)originalLabels.set(n,{full,shown});
    else if(prev)originalLabels.delete(n);
   }
  }
  const old=p.getAttribute('data-mh-facet');
  if(old!==mode&&(old==='category-line'||old==='bowls')){
   for(const el of p.querySelectorAll('.form-control__inline-label,.ec-filters__applied-body,.ec-filter__items-applied'))change(el,s=>s);
  }
  if(!section)return;
  for(const el of section.querySelectorAll('.form-control__inline-label')){
   change(el,raw=>{
    const name=raw.trim();
    if(!name)return raw;
    const short=mode==='bowls'?name.replace(/\bhookah\b/gi,'').replace(/\s+/g,' ').trim()
      :name.replace(/\s+\d+\s*g$/i,'');
    if(!short||short===name)return raw;
    aliases.set(name.toLowerCase(),short);
    return raw.replace(name,short);
   });
  }
  if(!aliases.size)return;
  for(const el of [p.querySelector('.ec-filters__applied-body'),section.querySelector('.ec-filter__items-applied')]){
   if(el)change(el,raw=>raw.split(/([,;])/).map(part=>{
    const label=part.trim(),short=aliases.get(label.toLowerCase());
    return short?part.replace(label,short):part;
   }).join(''));
  }
 }
 function update(p){
  const id=categoryId(p);
  const brand=p.querySelector('.ec-filter--attribute-Brand');
  const category=p.querySelector('.ec-filter--category');
  let mode='';
  if(brandLines.has(id)||categoryLines.has(id)){
   // Choice counts can drop while filtering or opening a mobile section.
   // Never switch the source just because a line has been selected.
   mode=category&&(categoryLines.has(id)||!brand)?'category-line':'line';
  }else if(id==='192289189'&&brand)mode='bowls'; // Hookah Bowls only
  else if(id&&!mixed.has(id)&&brand)mode='brand';
  optionLabels(p,mode,mode==='category-line'?category:mode==='bowls'?brand:null);
  if(mode){
   if(p.getAttribute('data-mh-facet')!==mode)p.setAttribute('data-mh-facet',mode);
  }else p.removeAttribute('data-mh-facet');
  sectionTitle(brand,'Brand',mode==='line');
  sectionTitle(category,'Category',mode==='category-line');
  for(const el of p.querySelectorAll('.ec-filters__title')){
   if(!el.closest('.ec-filter'))caption(el,match,'Filter By');
  }
 }
 function render(){
  frame=0;
  if(!subscribed&&typeof window.Ecwid?.OnPageLoaded?.add==='function'){
   subscribed=true;
   window.Ecwid.OnPageLoaded.add(page=>{
    currentId=page?.type==='CATEGORY'?String(page.categoryId??''):'';
    queue();
   });
  }
  for(const p of document.querySelectorAll(panel))update(p);
 }
 function queue(){if(!frame)frame=requestAnimationFrame(render);}
 function relevant(m){
  const target=m.target.nodeType===1?m.target:m.target.parentElement;
  if(m.type==='attributes')return target?.matches('.ec-store,.ec-filters,.ec-filter');
  if(target?.closest(panel))return true;
  return Array.from(m.addedNodes||[]).some(n=>n.nodeType===1&&(n.matches(panel)||n.querySelector(panel)));
 }
 function start(){
  // Ecwid hides the native h2 on desktop and paints a separate label before it.
  const style=document.createElement('style');
  const panelCSS='html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html#ecwid_html body#ecwid_body#ecwid_body .ec-store .ec-filters.ec-filters--inline';
  const field=panelCSS+' .ec-filter--search .ec-filter__keyword-wrap';
  const keyword='.ec-filters--inline .ec-filter--search .ec-filter__keyword-wrap > .form-control--prepend';
  // Only the single-line brand pages linked from Shisha. Match the rendered
  // category, never a product title, brand name, or number of filtered rows.
  const singleBrands=[
   191487105,192257947,191485832,191485071,191485087, // Adalya, Al Fakher, Banger, Blackburn, Bonche
   191140823,191486332,194473779,202794501,            // Darkside, Shake, Xperience, Deus
   192242651,191485857,191486318,192268634,            // Eternal Smoke, Fumari, MustHave, Nakhla
   193602771,191485088,192286381,                     // Sapphire Crown, Serbetli, Severnyi
   192212502,209706299,192289080                      // Starline, Starway, Vadra
  ];
  // The breadcrumb identifies new Shisha brands too. Keep the existing
  // parent IDs as a fallback while Ecwid is mounting the breadcrumb.
  const shishaParent='.ec-store.ec-store__category-page:not(.ec-store__category-page--191136590,.ec-store__search-page,[data-magma-search32]):is('+
   [...brandLines,...categoryLines].map(id=>'.ec-store__category-page--'+id).join(',')+
   ',:has(.ec-breadcrumbs > a[data-category-id="191136590"]:not(.breadcrumbs__link--last)))';
  const single='.ec-store.ec-store__category-page:is('+
   singleBrands.map(id=>'.ec-store__category-page--'+id).join(',')+
   '):not(.ec-store__search-page,[data-magma-search32])';
  style.textContent=`
   @layer mhFilterPanel {
    /* The bottom padding belongs to the whole line grid, even when it wraps.
       Keep the divider inside it and inset by the card gutters. */
    ${shishaParent} .grid__categories:has(> .grid-category):has(+ .grid__wrap-inner > .grid__products > .grid-product) {
     background-image:linear-gradient(90deg,#69313f99,#994459ad 30%,#f0264fde 50%,#994459ad 70%,#69313f99)!important;
     background-size:calc(100% - 16px) 1px!important;
     background-position:center bottom var(--mh-line-offset,12px)!important;
     background-repeat:no-repeat!important;
    }
    @media(max-width:767px){
     ${shishaParent} .grid__categories {--mh-line-offset:16px}
    }

    /* Products are the other flex child of .grid__filters. Removing just
       the inline sidebar lets the store use the full row automatically. */
    ${single} .ec-filters--inline,
    ${single} .grid__sort :is(.grid-sort__item--filter,.magma-mobile31b-filter) {
     display:none!important;
    }
    ${single} .grid__sort[data-magma-mobile31b-toolbar] {
     grid-template-columns:minmax(0,1fr)!important;
    }
    ${single} .grid__sort[data-magma-mobile31b-toolbar] > [data-magma-mobile31b-sort-slot] {
     grid-column:1 / -1!important;grid-row:1!important;
    }

    /* Center the actual glass, not Ecwid's shorter, baseline-sized icon span. */
    ${keyword} > .form-control__ico-btn {
     position:absolute!important;inset:0 auto 0 1px!important;transform:none!important;
     display:flex!important;align-items:center!important;justify-content:center!important;
     width:32px!important;height:100%!important;margin:0!important;padding:0!important;
     box-sizing:border-box!important;line-height:0!important;
    }
    ${keyword} > .form-control__ico-btn > .svg-icon,
    ${keyword} > .form-control__ico-btn > .svg-icon > svg {
     position:static!important;display:block!important;flex:none!important;
     width:14px!important;height:14px!important;margin:0!important;padding:0!important;
    }
    /* The results page has an independent placeholder with its own 1px border. */
    ${keyword} > input.form-control__text[type="search"],
    ${keyword} > .form-control__placeholder {
     border-left-width:0!important;padding-left:33px!important;
    }
    .ec-filters--inline .ec-filters__top::after,
    .ec-filters--popup .ec-filters__title::before {
     content:none!important;display:none!important;
    }
    .ec-filters[data-mh-facet="brand"] .ec-filter--category,
    .ec-filters[data-mh-facet="bowls"] .ec-filter--category,
    .ec-filters[data-mh-facet="line"] .ec-filter--category,
    .ec-filters[data-mh-facet="category-line"] .ec-filter--attribute-Brand {
     display:none!important;
    }
    /* Keep the line filter in the Brand position without moving Ecwid nodes. */
    .ec-filters[data-mh-facet="category-line"] :has(> .ec-filter--price):has(> .ec-filter--category) {
     display:flex!important;flex-direction:column!important;
    }
    .ec-filters[data-mh-facet="category-line"] .ec-filter--category {
     order:-1!important;
    }
   }
   @media(min-width:768px){
    ${panelCSS}.ec-filters--left .ec-filters__top::before {
     content:"Filter By"!important;text-transform:none!important;
    }
    ${field}:focus-within,
    ${field} .form-control:has(input:focus),
    ${field} input:focus {
     outline:none!important;box-shadow:none!important;border-color:transparent!important;
    }
    ${field} .form-control:has(input:focus) {
     box-shadow:inset 0 0 0 1px #ff1044!important;
    }
   }
  `;
  document.head.appendChild(style);
  new MutationObserver(ms=>{if(!frame&&ms.some(relevant))queue();}).observe(document.body,{
   subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class']
  });
  queue();
 }
 if(document.body)start();else document.addEventListener('DOMContentLoaded',start,{once:true});
})();

;(()=>{
if(window.__mhListingOrderV5)return;
window.__mhListingOrderV5=true;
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
function mhSplitName(full){
 const pair=/^(.{1,55}?)\s+[-–—]\s+(.+)$/.exec(full.trim());
 if(pair&&!/^\d/.test(pair[1])&&!/^(?:\d+\s*(?:g|kg|mm)|hookah)$/i.test(pair[2]))return {brand:pair[1].trim(),model:pair[2].trim()};
 const known=/^(Alpha Hookah|Union Hookah|AGNI Hookah|Conceptic Design|Aeon Hookah|El Bomber|MattPear|Crown|Cosmo|ONMO|Cocoloco|Le Orange|XKah|Steamulation|Wookah|Moze|Vyro|Amotion|Maklaud|Hoob|Khalil Mamoon|DSH|Shishabucks|Kaloud|Provost|Japona|Na Grani|AEON|AGNI)(?:\s*[-–—]\s*|\s+)(.+)$/i.exec(full.trim());
 return known&&!/^(?:\d+\s*(?:g|kg|mm)|hookah)$/i.test(known[2])?{brand:known[1],model:known[2]}:null;
}

const seen=new WeakSet();
function attach(){
 for(const host of document.querySelectorAll('magma-shopping')){
 const root=host.shadowRoot;if(!root||seen.has(root))continue;
 seen.add(root);
 const style=document.createElement('style');
 style.textContent=`
 .site-shell :is(.product-card,.hookah-card) .product-name .mh-repeated-brand{display:none!important}
 .site-shell [data-mh-listing-order] :is(.product-info,.hookah-info):has(> .product-brand:not(:empty)) > .product-name{order:-2!important;grid-row:1/2!important;min-height:0!important;margin:0 0 5px!important}
 .site-shell [data-mh-listing-order] :is(.product-info,.hookah-info):has(> .product-name) > .product-brand{order:-1!important;grid-row:2/3!important;margin:0 0 6px!important}
 `;
 function render(){
 // Wix may detach the homepage before the last card mutation runs.
 // An attached style in a detached shadow tree is still owned by this root.
 if(style.parentNode!==root)root.append(style);
 if(!root.host.isConnected)return;
 for(const card of root.querySelectorAll('.product-card,.hookah-card')){
 let label=card.querySelector('.product-brand');
 const dest=card.querySelector('.product-name a')||card.querySelector('.product-name');
 if(dest&&(!label||!label.textContent.trim())){
   const pair=mhSplitName(dest.textContent);
   const info=dest.closest('.product-info,.hookah-info');
   if(pair&&info){if(!label){label=document.createElement('div');label.className='product-brand';info.prepend(label)}label.textContent=pair.brand;}
 }
 if(dest&&label)card.toggleAttribute('data-mh-listing-order',!!label.textContent.trim());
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

// The account preview reuses the short cart markup. Its summary needs its own row.
;(()=>{
 const id='mh-favorites-preview';
 if(document.getElementById(id))return;
 const style=document.createElement('style');style.id=id;
 const preview='[data-magma-account19-favorites] .ec-cart__products--short:has(> .ec-cart-item--summary)';
 style.textContent=`@layer mhFavoritesPreview {
  ${preview} {
   display:flex!important;flex-direction:column!important;align-items:stretch!important;
   gap:9px!important;padding:10px 12px 6px!important;margin:3px 0 0!important;
   box-sizing:border-box!important;width:100%!important;height:auto!important;max-height:none!important;
  }
  ${preview} > .ec-cart__products-inner {
   display:flex!important;flex-wrap:wrap!important;align-items:center!important;justify-content:center!important;
   gap:10px!important;width:100%!important;flex:none!important;margin:0!important;padding:0!important;
  }
  ${preview} > .ec-cart__products-inner > .ec-cart-item {
   flex:0 1 56px!important;width:56px!important;max-width:calc((100% - 20px)/3)!important;min-width:0!important;
  }
  ${preview} .ec-cart-item__image {width:100%!important;padding:0!important}
  ${preview} > .ec-cart-item--summary {
   display:block!important;flex:none!important;box-sizing:border-box!important;width:100%!important;
   height:auto!important;max-height:none!important;padding:4px 0 0!important;margin:0!important;
   border-top:1px solid #ffffff26!important;
  }
  ${preview} .ec-cart-item__sum {
   display:flex!important;align-items:center!important;justify-content:space-between!important;
   flex-wrap:wrap!important;gap:0 8px!important;width:100%!important;margin:0!important;padding:0!important;
  }
  ${preview} .ec-cart-item-sum {
   flex:0 0 auto!important;width:auto!important;margin:0!important;padding:0!important;
   white-space:nowrap!important;font:500 12px/18px Sora,Arial,sans-serif!important;
  }
  ${preview} .ec-cart-item-sum--cta {margin-left:auto!important}
  ${preview} .ec-cart-item-sum--cta .ec-link {
   display:inline-flex!important;align-items:center!important;min-height:32px!important;
   font:600 12px/18px Sora,Arial,sans-serif!important;white-space:nowrap!important;
  }
  @media(pointer:coarse){${preview} .ec-cart-item-sum--cta .ec-link {min-height:44px!important}}
 }`;
 (document.head||document.documentElement).append(style);
})();

/* One focus edge on text fields. Preserve system focus in forced colors. */
;(()=>{
 const id='mh-single-field-focus';
 if(document.getElementById(id))return;
 const style=document.createElement('style');style.id=id;
 const root='html'+'#ecwid_html'.repeat(120)+' body#ecwid_body .ec-store';
 const field=':is(input:not([type]),input[type="text"],input[type="search"],input[type="email"],input[type="tel"],input[type="password"],input[type="number"],input[type="url"],textarea,select)';
 const edge='outline:none!important;outline-offset:0!important;border-color:#ff1044!important;box-shadow:inset 0 0 0 1px #ff1044!important';
 const textBox=':is(input:not([type]),input:is([type=text],[type=email],[type=password],[type=search],[type=tel],[type=url],[type=date],[type=time],[type=datetime-local],[type=month],[type=week]),textarea)';
 const shell=':is(.form-control:not(.form-control--select),.form-control__input-wrap,.form-control__input,.form-control__field,.form-control__text:not(input,textarea),.ec-text-field)';
 const account=':is(.ec-store__account-page,.ec-store__account-settings-page,.ecwid-productBrowser-AccountSettingsPage,[data-magma-account63],[data-magma-account62])';
 style.textContent=`@media (forced-colors:none){
 ${root} ${field}:focus,
 ${root} .form-control--select:has(${field}:focus){${edge}}
 ${root} .form-control--select ${field}:focus{outline:none!important;box-shadow:none!important;border-color:transparent!important}
 ${root} :is(.form-control:not(.form-control--select),.ec-filters__search-block,.ec-text-field):has(${field}:focus){outline:none!important}
 ${root} :has(> :is([data-magma-mobile-phrase-input],[data-magma-desktop-phrase-input],input[name="keyword"],input[name="keywords"]):focus){outline:none!important}

 @layer mhFieldSurfaces {
  /* Keep the corners in register without clipping suggestions or floating labels. */
  .ec-store {--mh-field-radius:9px;--mh-field-fill:#111014}
  .ec-store:is(.ec-store__cart-page,.ec-store__checkout-page) .ec-cart {--mh-field-radius:10px;--mh-field-fill:#0f0e13}
  .ec-store__category-page .ec-filters--inline {--mh-field-radius:8px}
  .ec-store .ec-filters--popup {--mh-field-radius:12px}
  .ec-store ${shell}:has(> ${textBox}),
  .ec-store ${shell} > ${textBox},
  .ec-store input[data-magma-account63-field] {
   border-radius:var(--mh-field-radius)!important;
  }
  .ec-store ${shell}:has(> ${textBox})::before,
  .ec-store ${shell}:has(> ${textBox})::after,
  .ec-store .form-control > :is(.form-control__placeholder,.form-control__fieldset,.form-control__loader) {
   border-radius:inherit!important;
  }

  /* The account field already draws its own border. Remove the square backing. */
  ${account} ${shell}:has(> ${textBox}),
  ${account} ${shell}:has(> ${textBox})::before,
  ${account} ${shell}:has(> ${textBox})::after,
  ${account} .form-control:has(> ${textBox}) > :is(.form-control__fieldset,.form-control__placeholder) {
   background:transparent!important;box-shadow:none!important;border-color:transparent!important;
  }
  ${account} ${textBox}:not(.form-control--select *),
  .ec-store input[data-magma-account63-field] {
   background-color:var(--mh-field-fill,#111014)!important;
  }

  /* The filter frame owns the focus edge, including price inputs with a prefix. */
  .ec-store .ec-filters--inline :is(.ec-filter__keyword-wrap > .form-control,.ec-filter__price-from,.ec-filter__price-to):has(input:focus) {
   box-shadow:inset 0 0 0 1px #ff1044!important;border-color:#ff1044!important;
  }
  .ec-store .ec-filters--inline :is(.ec-filter__keyword-wrap,.ec-filter__price-from,.ec-filter__price-to) input:focus {
   box-shadow:none!important;outline:none!important;
  }

  /* Browser autofill paints above background-color. Keep the dark inset on focus. */
  .ec-store ${textBox}:is(:autofill,:-webkit-autofill) {
   --mh-autofill-edge:0 0 0 0 transparent inset;
   box-shadow:var(--mh-autofill-edge),inset 0 0 0 1000px var(--mh-field-fill)!important;
   -webkit-text-fill-color:#f6f4f1!important;caret-color:#f6f4f1!important;
  }
  .ec-store ${textBox}:is(:autofill,:-webkit-autofill):focus {
   --mh-autofill-edge:inset 0 0 0 1px #ff1044;
  }
  .ec-store ${textBox}:is(:autofill,:-webkit-autofill):is([aria-invalid=true],.form-control--error *,.form-control--invalid *) {
   --mh-autofill-edge:inset 0 0 0 1px #ff7796;
  }
 }
 }`;
 (document.head||document.documentElement).appendChild(style);
})();

// MAGMA live desktop and mobile. The signed-in Ecwid profile is the only identity source.
// Do not cache email, sign a guest in, or ever write the marketing control.
;(()=>{
  'use strict';
  const u=new URL(location.href), q=u.searchParams;
  if(u.origin!=='https://wix.ecwid.com'||parent!==top||parent===window||
     !/^\/wix\/app\/store(?:\/|$)/.test(u.pathname)||q.get('compId')!=='TPASection_mhdutxbi'||
     !['desktop','mobile'].includes(q.get('deviceType'))||q.get('viewMode')!=='site'||window.__mhAccount49)return;
  window.__mhAccount49=true;
  const field='#ec-cart-email-input',step='.ec-cart-step--email.ec-cart-step--current';
  let changed=false,owner=0,rev=0,attempt=0,api,bound=false,timer,settle,late,slow;
  const sent=new WeakSet();
  function note(){
    if(!document.head||document.getElementById('mh49-opt-in'))return;
    const css=document.createElement('style');css.id='mh49-opt-in';
    css.textContent='.ec-cart__agreement .form-control:has(#form-control__checkbox-accept-marketing:not([required]):not([aria-required=true])) .form-control__inline-label::after{content:" (optional)";font-weight:400;white-space:nowrap;color:#c8c5cc}';
    css.textContent+='html#ecwid_html body#ecwid_body .ec-store .ec-cart-step--email.ec-cart-step--current .ec-cart__email[data-mh50-account-confirmed]:has(.ec-cart-email__text a.ec-link) .ec-cart-email__input:has(#ec-cart-email-input:valid:not([aria-invalid=true])):not(:focus-within){display:none!important}';
    css.textContent+=`
    #ecwid_body .ec-cart__email .mh-cart-address-choice{display:flex;align-items:center;justify-content:space-between;gap:4px 14px;flex-wrap:wrap;margin:9px 0 0;font:400 13px/1.5 Sora,Arial,sans-serif;color:#c8c5cc}
    #ecwid_body .ec-cart__email .mh-cart-address-choice button{border:0;background:none;color:#ff668c;cursor:pointer;font:600 13px/1.4 Sora,Arial,sans-serif;min-height:30px;padding:4px 0;text-decoration:underline;text-underline-offset:3px}
    #ecwid_body .ec-cart__email .mh-cart-address-choice button:hover{color:#fff}
    #ecwid_body .ec-cart__email .mh-cart-address-choice button:focus-visible{outline:2px solid #ff668c;outline-offset:3px}`;
    // Ecwid can restore a valid checkout before exposing a profile to the API.
    // Show that address in its original control without a second full-size
    // prompt. Focus, editing, validation and alternate addresses get the editor.
    // The scoped layer wins over legacy field rules without inflated ID chains.
    const filled='.ec-cart-step--email.ec-cart-step--current .ec-cart__email[data-mh53-ready]:not(:has(.mh-cart-address-choice)):has(.ec-cart-email__text a.ec-link) .ec-cart-email__input:not(:focus-within):has(#ec-cart-email-input:required:valid:not(:placeholder-shown):not([aria-invalid=true]))';
    css.textContent+=`@layer magmaCartContact {
      ${filled},${filled} .form-control:has(> #ec-cart-email-input),${filled} #ec-cart-email-input {
        box-sizing:border-box!important;height:32px!important;min-height:32px!important;
        max-height:none!important;background:transparent!important;box-shadow:none!important;
        padding:0!important;margin:0!important;border:0!important
      }
      ${filled} #ec-cart-email-input{font:500 15px/32px Sora,Arial,sans-serif!important;text-overflow:ellipsis!important;color:#f6f4f1!important}
      ${filled} #ec-cart-email-input:hover{text-decoration:underline!important;text-underline-offset:4px}
    }`;
    if(q.get('deviceType')==='mobile')css.textContent+=`
      #ecwid_body .ec-cart__email .mh-cart-address-choice{overflow-wrap:anywhere;max-width:100%;gap:0 10px}
      #ecwid_body .ec-cart__email .mh-cart-address-choice button{min-height:44px}
      #ecwid_body .ec-cart__email .ec-cart-email__text a.ec-link{display:inline-flex;min-height:44px;align-items:center}
      #ecwid_body .ec-cart__agreement .form-control__inline-label{white-space:normal;overflow-wrap:anywhere}
    `;
    document.head.append(css);
  }
  // Some store themes force the editor open even while Ecwid shows its
  // signed-in confirmation. Require a matching valid account email and keep
  // the native Change email link in control. Invalid fields are never hidden.
  const compact='data-mh50-account-confirmed';
  function clearChoice(){
    document.querySelectorAll('.ec-cart__email .mh-cart-address-choice').forEach(p=>p.remove());
  }
  function undo(){
    clearChoice();
    document.querySelectorAll('[data-mh53-ready]').forEach(p=>p.removeAttribute('data-mh53-ready'));
    document.querySelectorAll('['+compact+']').forEach(p=>p.removeAttribute(compact));
  }
  // Keep a previously entered cart address unless the shopper requests a switch.
  // Read the current profile again when clicked, never put the address in markup.
  function offerAccount(input,account){
    const panel=input.closest('.ec-cart__email');
    if(!panel?.querySelector('.ec-cart-email__text a.ec-link')||!input.offsetWidth||
       !api?.Cart?.setCustomerEmail||!input.matches(':valid')||input.readOnly||input.disabled)return;
    panel.removeAttribute(compact);
    if(panel.querySelector('.mh-cart-address-choice'))return;
    const row=document.createElement('div'),label=document.createElement('span'),use=document.createElement('button');
    row.className='mh-cart-address-choice';label.setAttribute('role','status');
    label.textContent='Your cart and account emails differ.';
    use.type='button';use.textContent='Use account email';
    row.append(label,use);panel.append(row);
    let attempt=0;
    use.addEventListener('click',()=>{
      if(!row.isConnected||!input.isConnected||use.disabled||changed)return;
      use.disabled=true;
      const ticket=++attempt;
      const fail=()=>{
        if(!row.isConnected||ticket!==attempt)return;
        attempt++;
        use.disabled=false;label.textContent='Check the email above or enter it manually.';
      };
      const stop=setTimeout(fail,7000);
      try{
        api.Customer.get(c=>{
          if(!row.isConnected||ticket!==attempt||!use.disabled||!input.isConnected||!input.closest(step)||changed||
            Number(c?.id)!==account||!c?.email?.includes('@')){clearTimeout(stop);fail();return}
          try{
            api.Cart.setCustomerEmail(c.email,()=>{
              clearTimeout(stop);
              if(!row.isConnected||ticket!==attempt||!input.isConnected||changed||!use.disabled)return;
              if(input.value!==c.email){
                input.value=c.email;
                input.dispatchEvent(new Event('input',{bubbles:true}));
                input.dispatchEvent(new Event('change',{bubbles:true}));
              }
              row.remove();onRender();
              panel.querySelector('.ec-cart-email__text a.ec-link')?.focus({preventScroll:true});
            },()=>{clearTimeout(stop);fail()});
          }catch(_){clearTimeout(stop);fail()}
        });
      }catch(_){clearTimeout(stop);fail()}
    });
  }
  function compactAccount(input){
    const panel=input.closest('.ec-cart__email'),link=panel?.querySelector('.ec-cart-email__text a.ec-link');
    if(!link||!link.offsetWidth||!/^change\s+email$/i.test(link.textContent.trim())||
       !input.matches(':valid')||input.getAttribute('aria-invalid')==='true'||
       input===document.activeElement||changed||!panel.querySelector('.ec-cart-email__input'))return;
    panel.setAttribute(compact,'');
    if(!link.hasAttribute('href')){link.tabIndex=0;if(!link.hasAttribute('role'))link.setAttribute('role','button')}
  }
  const trigger='.ec-cart__email:is(['+compact+'],[data-mh53-ready]) .ec-cart-email__text a.ec-link';
  document.addEventListener('click',e=>{
    if(!e.target?.closest?.(trigger))return;
    undo();changed=true;rev++;
    requestAnimationFrame(()=>{
      const el=document.querySelector(field);
      if(el?.offsetWidth&&el.closest(step))el.focus({preventScroll:true});
    });
  },true);
  document.addEventListener('keydown',e=>{
    if(!['Enter',' '].includes(e.key))return;
    const l=e.target?.closest?.(trigger);
    if(l&&!l.hasAttribute('href')){e.preventDefault();l.click()}
  },true);
  document.addEventListener('invalid',e=>{if(e.target?.matches?.(field))undo()},true);
  document.addEventListener('input',e=>{if(e.target?.matches?.(field))undo()},true);
  function eligible(el){
    return el&&el.isConnected&&el.closest(step)&&el.type==='email'&&!el.disabled&&!el.readOnly&&
      !el.value.trim()&&!changed&&!sent.has(el)&&document.activeElement!==el&&el.getClientRects().length>0;
  }
  function sync(){
    note();
    const input=document.querySelector(step+' '+field);
    if(!input?.closest(step))return;
    const edit=input.closest('.ec-cart__email')?.querySelector('.ec-cart-email__text a.ec-link');
    if(edit&&/^change\s+email$/i.test(edit.textContent.trim())){
      if(!changed&&input.value&&input.matches(':valid')&&input.required&&
        /specified in\s+your\s+account/i.test(edit.parentElement.textContent))
        input.closest('.ec-cart__email').setAttribute('data-mh53-ready','');
      edit.setAttribute('aria-controls','ec-cart-email-input');
      if(!edit.hasAttribute('title'))edit.title='Change the email for order updates';
    }
    api=window.Ecwid;
    if(!api?.Customer?.get)return;
    const ticket=++rev;
    api.Customer.get(c=>{
      if(ticket!==rev||!c||!(Number(c.id)>0)||typeof c.email!=='string'||!c.email.includes('@')||
        (owner&&Number(c.id)!==owner)||!input.isConnected||changed)return;
      if(input.value){
        if(input.value.trim().toLowerCase()!==c.email.trim().toLowerCase()){offerAccount(input,Number(c.id));return}
        clearChoice();
        const panel=input.closest('.ec-cart__email');
        if(!panel)return;
        compactAccount(input);
        for(const node of panel.querySelectorAll('div,p,span')){
          if(!node.children.length&&/^enter your email address\. this address will be used to send you order status updates\.$/i.test(node.textContent.trim().replace(/\s+/g,' ')))
            node.textContent='We’ll send order updates to this email.';
        }
        return;
      }
      clearChoice();
      if(!eligible(input)||!api?.Cart?.setCustomerEmail)return;
      sent.add(input);
      owner=Number(c.id);
      api.Cart.setCustomerEmail(c.email,afterRender,()=>{});
    });
  }
  function afterRender(){
    clearTimeout(timer);
    timer=setTimeout(sync,180);
  }
  // The store may publish its profile before Wix has attached the form,
  // or replace the whole email row once it restores the cart.
  function onRender(){
    afterRender();
    clearTimeout(settle);clearTimeout(late);clearTimeout(slow);
    settle=setTimeout(sync,950);late=setTimeout(sync,3100);
    slow=setTimeout(()=>{if(document.querySelector(step+' '+field))sync()},8500);
  }
  function bind(){
    api=window.Ecwid;
    if(api?.OnPageLoaded?.add&&api?.OnSetProfile?.add&&!bound){
      bound=true;
      api.OnSetProfile.add(c=>{
        undo();rev++;owner=Number(c?.id)||0;changed=!owner;
        if(owner)onRender();
      });
      api.OnPageLoaded.add(page=>{
        rev++;
        if(page.type==='CART')onRender();
        else{changed=false;undo()}
      });
    }
    if(!bound&&++attempt<60)setTimeout(bind,400);
    if(bound)onRender();else afterRender();
  }
  document.addEventListener('input',e=>{if(e.target?.matches?.(field)&&e.isTrusted){changed=true;rev++}},true);
  document.addEventListener('focusout',e=>{if(e.target?.matches?.(field))afterRender()},true);
  window.addEventListener('pagehide',()=>{rev++;clearTimeout(timer);clearTimeout(settle);clearTimeout(late);clearTimeout(slow)});
  window.addEventListener('pageshow',onRender);
  bind();

  // Only public, visible hookah model data is passed back to the homepage.
  const emit=()=>{
    if(!/\/Hookahs-c191486349(?:[/?#]|$)/i.test(location.href))return;
    const items=[];
    for(const row of document.querySelectorAll('.grid-product__wrap-inner')){
      const link=row.querySelector('a.grid-product__title[href*="-p"]');
      const brand=row.querySelector('.grid-product__subtitle')?.textContent.trim();
      const image=row.querySelector('.grid-product__image img')?.src;
      const priceText=row.querySelector('.grid-product__price')?.innerText.match(/\$[\d,]+\.\d\d/)?.[0];
      if(link&&brand&&image&&priceText&&link.offsetWidth)items.push({url:link.href,brand,image,priceText,
        name:link.textContent.trim(),inStock:!row.closest('.grid-product--out-of-stock')&&!/out of stock/i.test(row.innerText)});
    }
    if(items.length)parent.postMessage({type:'mh48:hookahs',items},'https://www.magmahookah.com');
  };
  addEventListener('message',e=>{
    if(e.source===parent&&e.origin==='https://www.magmahookah.com'&&e.data?.type==='mh35:live'){
      if(document.querySelector(field))onRender();
      clearTimeout(emit.timer);emit.timer=setTimeout(emit,350);
    }
  });
})();

// MAGMA homepage hearts. Use the actual Ecwid Favorite control for
// the requested product inside a separate Ecwid ProductBrowser. Its native
// session stays in the Ecwid origin. No checkout, login or local favorites list.
;(()=>{
  'use strict';
  const u=new URL(location.href),q=u.searchParams,shop='https://www.magmahookah.com';
  const search=u.pathname==='/wix/app/search'&&q.get('compId')==='comp-mi6mning';
  const cart=u.pathname==='/wix/app/cart_v2'&&q.get('compId')==='comp-mjackm91';
  const store=(/^\/wix\/app\/store(?:\/|$)/.test(u.pathname)||(q.get('deviceType')==='mobile'&&/^\/wix\/app\/mobile(?:\/|$)/.test(u.pathname)))&&q.get('compId')==='TPASection_mhdutxbi';
  const mobile=q.get('deviceType')==='mobile';
  if(u.origin!=='https://wix.ecwid.com'||parent===window||q.get('viewMode')!=='site'||window.__mhQuick49)return;
  if(mobile ? !(search||cart||store) : !(search&&q.get('deviceType')==='desktop'&&parent===top))return;
  const receiver=mobile?top:parent;
  window.__mhQuick49=true;
  let widget,request,ready=false,lastPage,busy,watchdog,lastStamp='',lastSelection=0;
  const tell=(type,payload)=>receiver.postMessage({type:'mh49:'+type,...payload},shop);
  const api=()=>widget?.contentWindow?.Ecwid;
  // Optional read-only suggestions in the separate product browser used by
  // homepage favorites. Never redirect the visible Ecwid storefront as you type.
  let suggestion68,requested68='',retrieval68,searchIdle;
  // Only retire an idle desktop browser started exclusively by typeahead.
  // Never interrupt a favorite action or the homepage's price refresh.
  let searchOnly=false;
  function retireSearch(){
    clearTimeout(searchIdle);
    if(searchOnly)searchIdle=setTimeout(()=>{
      if(searchOnly&&!request){suggestion68=null;requested68='';dispose()}
    },60000);
  }
  function start68(){
    if(!suggestion68||request||!ready||!widget||requested68===suggestion68.term)return;
    const term=suggestion68.term;
    try{requested68=term;api().openPage('search',{keyword:term})}catch{requested68=''}
  }
  // A nested Ecwid link can begin with the product currently being viewed.
  // Resolve the result card's own identity before looking at its path.
  function resultSlug68(row,a,name){
    if(!name)return;
    const id=row.closest('[data-product-id]')?.getAttribute('data-product-id')||
     row.querySelector('[data-product-id]')?.getAttribute('data-product-id')||
     row.closest('.grid-product')?.className.match(/(?:^|\s)grid-product--id-(\d+)/)?.[1];
    if(id&&!/^\d{6,13}$/.test(id))return;
    const raw=a?.getAttribute('href')||'';
    const route=raw.includes('#')?raw.slice(raw.lastIndexOf('#')+1):raw;
    const part=route.split('?')[0].match(/(?:^|\/)([^/?#]+?)(?:-p|\/p\/)(\d{6,13})(?:\/|$)/);
    if(part&&(!id||id===part[2])&&!/[\\%]/.test(part[1]))return part[1]+'-p'+part[2];
    if(!id)return;
    const title=name.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^A-Za-z0-9&]+/g,'-').replace(/^-+|-+$/g,'');
    if(title)return title+'-p'+id;
  }
  function results68(page){
    if(!suggestion68||!widget||request)return;
    if(page.type!=='SEARCH'){start68();return}
    const q=String(page.keyword||page.keywords||page.filterParams?.keyword||'').trim().toLowerCase();
    const {serial,term,limit}=suggestion68;
    if(q&&q!==term.toLowerCase())return;
    const version=widget;
    clearTimeout(retrieval68);
    retrieval68=setTimeout(()=>{
      if(request||!widget||widget!==version||lastPage!==page||serial!==suggestion68?.serial)return;
      const items=[];
      for(const row of widget.contentDocument.querySelectorAll('.grid-product__wrap-inner')){
        const a=row.querySelector('a.grid-product__title[href],.grid-product__title a[href],a.grid-product__image[href]');
        const name=row.querySelector('.grid-product__title')?.textContent.trim();
        const brand=row.querySelector('.grid-product__subtitle')?.textContent.trim()||name;
        const photo=row.querySelector('.grid-product__image img');
        const image=limit===5?(photo?.currentSrc||photo?.src):
          [photo?.currentSrc,photo?.src,photo?.getAttribute('data-src'),photo?.getAttribute('data-lazy-src')]
            .find(src=>src?.startsWith('https://'));
        const priceText=row.querySelector('.grid-product__price')?.innerText.match(/\$[\d,]+\.\d\d/)?.[0];
        const slug=resultSlug68(row,a,name);
        if(!name||!slug||!image||!priceText||row.closest('.grid-product--out-of-stock'))continue;
        if(!q&&!term.toLowerCase().split(/\s+/).every(s=>(name+' '+brand).toLowerCase().includes(s)))continue;
        items.push({url:shop+'/online-store/'+slug,image,brand,name,priceText});
        if(items.length>=limit)break;
      }
      if(items.length||!mobile||limit>5)tell('suggestions',{items,serial});
    },140)
  }

  function finish(status,extra={}){
    if(!request)return;
    const {id,seq}=request;request=null;
    clearTimeout(watchdog);clearTimeout(busy);
    tell('result',{id,seq,status,...extra});
    if(searchOnly)retireSearch();
  }
  function dispose(){
    clearTimeout(searchIdle);searchOnly=false;
    ready=false;lastPage=null;lastStamp='';
    if(widget){widget.remove();widget=null}
  }
  function run(){
    if(!ready||!request||!api())return;
    const r=request;
    if(!r.opened){
      r.opened=true;
      if(!(lastPage?.type==='PRODUCT'&&String(lastPage.productId)===r.id)){
        try{api().openPage('product',{id:Number(r.id)});}catch(_){finish('unavailable')}
        return;
      }
    }
    if(lastPage?.type!=='PRODUCT'||String(lastPage.productId)!==r.id)return;
    const doc=widget.contentDocument;
    const native=cls=>[...doc.querySelectorAll('.favorite-product .favorite-product__button-'+cls+' button')]
      .find(b=>b.offsetWidth&&!b.disabled);
    const add=native('add'),remove=native('saved');
    if(!!add!==!!remove){
      if(!!remove===r.save){
        if(!r.first)r.first=Date.now();
        if(Date.now()-r.first>=280){
          const txt=doc.querySelector('.ec-footer .footer__link--favorites')?.textContent||'';
          const count=txt.match(/\((\d+)\)/)?.[1];
          finish('done',{saved:r.save,count:count==null?null:Number(count)});return;
        }
      }else if(!r.clicked){
        r.clicked=true;
        (r.save?add:remove).click();
      }else r.first=0;
    }
    if(r===request){clearTimeout(busy);busy=setTimeout(run,110)}
  }
  function readCategory(){
    if(!widget||lastPage?.type!=='CATEGORY'||String(lastPage.categoryId)!=='191486349')return;
    const items=[];
    for(const row of widget.contentDocument.querySelectorAll('.grid-product__wrap-inner')){
      const link=row.querySelector('a.grid-product__title'),name=link?.textContent.trim();
      const id=mobile?resultSlug68(row,link,name)?.split('-p').pop():link?.href?.match(/(?:-p|\/p\/)(\d+)(?:\D|$)/)?.[1]||
        row.closest('[data-product-id]')?.getAttribute('data-product-id');
      const text=row.querySelector('.grid-product__price')?.innerText||'';
      const priceText=text.match(/\$[\d,]+\.\d\d/)?.[0];
      if(!name||!id||!priceText||!/^\d+$/.test(id))continue;
      items.push({id,priceText,inStock:!row.closest('.grid-product--out-of-stock')&&!/out of stock/i.test(row.innerText)});
    }
    if(items.length>=4){
      const stamp=JSON.stringify(items);
      if(stamp!==lastStamp){lastStamp=stamp;tell('prices',{items})}
    }
  }
  function boot(){
    if(widget||!document.body)return;
    const fr=document.createElement('iframe');
    fr.tabIndex=-1;fr.title='Magma store card actions';
    fr.setAttribute('aria-hidden','true');fr.inert=true;
    fr.style.cssText='position:fixed;left:0;top:0;width:1050px;height:760px;opacity:0;pointer-events:none;z-index:-1;border:0';
    document.body.appendChild(fr);
    widget=fr;
    const w=fr.contentWindow,d=fr.contentDocument;
    const root=d.createElement('div');root.id='mh-home-catalog';d.body.append(root);
    w.ecwid_script_defer=true;
    w.ec={config:{navigation_scrolling:'DISABLED',baseUrl:shop+'/online-store'}};
    w._xnext_initialization_scripts=[{widgetType:'ProductBrowser',id:root.id,
      arg:['id='+root.id,'views=grid(1,60)','defaultCategoryId=191486349']}];
    const script=d.createElement('script');
    script.src='https://app.ecwid.com/script.js?126092259&data_platform=code';
    script.onerror=()=>{if(fr===widget){finish('offline');dispose()}};
    script.onload=()=>{
      if(fr!==widget)return;
      const ec=w.Ecwid;
      if(!ec?.init){finish('unavailable');dispose();return}
      const loaded=p=>{
        if(fr!==widget)return;
        lastPage=p;ready=true;
        if(suggestion68&&!request)results68(p);
        if(p.type==='CATEGORY'){readCategory();setTimeout(readCategory,550)}
        if(request)run();
      };
      try{
        if(ec.OnPageLoaded?.add){ec.OnPageLoaded.add(loaded);ec.init()}
        else{ec.init();ec.OnPageLoaded.add(loaded)}
      }catch(_){finish('unavailable');dispose()}
    };
    d.head.append(script);
  }
  addEventListener('message',event=>{
    if(event.origin!==shop||event.source!==receiver||!event.data)return;
    const {type,id,seq,save}=event.data;
    if(type==='mh49:hello'){tell('ready',mobile?{}:{instant:true});return}
    if(type==='mh49:prepare'){searchOnly=false;boot();return}
    if(type==='mh49:away'){suggestion68=null;requested68='';if(!request)dispose();return}
    if(type==='mh49:suggest'&&!request){
      const {serial,term}=event.data;
      if(!Number.isSafeInteger(serial)||typeof term!=='string'||term.length<2||term.length>95||/[\x00-\x1F\x7F]/.test(term))return;
      // Updated search controls rank a page of matches before selecting five.
      const limit=event.data.rankCandidates===true?60:5;
      suggestion68={serial,term,limit};requested68='';
      if(!mobile){if(!widget)searchOnly=true;retireSearch()}
      // Ecwid may skip OnPageLoaded for an unchanged search.
      if((!mobile||limit>5)&&lastPage?.type==='SEARCH'&&
         String(lastPage.keyword||lastPage.keywords||lastPage.filterParams?.keyword||'').trim()===term){
        requested68=term;results68(lastPage);return;
      }
      try{boot();start68()}catch{}
      return;
    }
    if(type!=='mh49:favorite'||!Number.isSafeInteger(seq)||seq<=lastSelection||
       typeof id!=='string'||!/^\d{6,13}$/.test(id)||typeof save!=='boolean')return;
    lastSelection=seq;
    if(request){tell('result',{id,seq,status:'busy'});return}
    request={id,seq,save};suggestion68=null;requested68='';
    if(searchOnly)retireSearch();
    watchdog=setTimeout(()=>{finish('timeout');dispose()},18500);
    try{boot();run()}catch(_){finish('unavailable');dispose()}
  });
  tell('ready',mobile?{}:{instant:true});
})();

// MAGMA desktop and mobile customer display. Only a short display name crosses the
// storefront boundary. The account record and form values stay in Ecwid.
;(()=>{
  'use strict';
  const u=new URL(location.href),q=u.searchParams,host='https://www.magmahookah.com';
  const store=/^\/wix\/app\/store(?:\/|$)/.test(u.pathname)&&q.get('compId')==='TPASection_mhdutxbi';
  const search=u.pathname==='/wix/app/search'&&q.get('compId')==='comp-mi6mning';
  const cart=u.pathname==='/wix/app/cart_v2'&&q.get('compId')==='comp-mjackm91';
  if(u.origin!=='https://wix.ecwid.com'||parent===window||parent!==top||! (store||search||cart)||
     q.get('viewMode')!=='site'||!['desktop','mobile'].includes(q.get('deviceType'))||window.__mhGreeting54)return;
  window.__mhGreeting54=true;
  const clean=v=>typeof v==='string'?v.normalize('NFC').trim().replace(/\s+/gu,' '):'';
  const proper=s=>s.replace(/\p{L}[\p{L}\p{M}]*/gu,word=>{
    const [head,...tail]=[...word],rest=tail.join('');
    return head.toUpperCase()+(word===word.toUpperCase()?rest.toLowerCase():rest);
  });
  const name=s=>{
    const v=clean(s);
    return v.length<=80&&/^[\p{L}][\p{L}\p{M} .’'-]*$/u.test(v)&&
      !/^(email|e-mail|your email|name|account|my account|customer|guest|guest account|edit|sign out|sign in|unknown|user|n\/a|none|null|undefined)$/i.test(v)?proper(v):'';
  };
  const first=s=>name(s).split(' ')[0].replace(/\.$/,'').slice(0,32);
  const username=s=>{
    const user=clean(s).split('@')[0].split(/[._+\d]/)[0];
    if(user.length<2||user.length>24||/^(info|contact|sales|hello|admin|support|orders?|noreply|no-reply|mail|service|office|shop|checkout|test|example)$/i.test(user))return '';
    return first(user);
  };
  let listening=false,epoch=0,tries=0,last='',settle,late,auth,watched;
  function tell(signed,label='',rank=0,reset=false){
    if(!listening)return;
    const stamp=[signed,label,rank].join('|');
    if(!reset&&stamp===last)return;
    last=stamp;
    parent.postMessage({type:'mh54:welcome',signed,label,rank,reset},host);
  }
  function native(){
    if(!store||!document.querySelector('button[data-magma-account17-proxy]')?.offsetWidth)return null;
    const info=document.querySelector('.ec-cart__account-info');
    if(!info?.offsetWidth)return null;
    const title=info.querySelector('.ec-cart-step--email .ec-cart-step__title');
    const value=info.querySelector('.ec-cart-step--email .ec-cart-step__text');
    const node=info.querySelector('[data-magma-account19-name]')||title;
    const label=name(node?.textContent);
    if(label&&node&&!node.children.length&&node.textContent!==label)node.textContent=label;
    if(watched!==info){
      auth?.disconnect();watched=info;
      auth=new MutationObserver(schedule);
      auth.observe(info,{subtree:true,characterData:true,childList:true});
    }
    return {first:first(label),user:username(value?.textContent)};
  }
  function display(c,reset=false){
    const local=native();
    const active=!!(c&&(Number(c.id)>0||c.registered)&&typeof c.email==='string');
    if(!active&&!local){
      if(reset||store&&document.querySelector('[data-magma-account63="guest"]'))tell(false,'',0,true);
      return;
    }
    const explicit=local?.first||(active&&(first(c.firstName)||first(c.name)||first(c.username)));
    const account=active?first(c.billingPerson?.name):'';
    const user=local?.user||(active&&username(c.email));
    const matches=account&&user&&user.toLowerCase().startsWith(account.toLowerCase());
    const label=explicit||(matches?account:user)||'';
    tell(true,label,explicit?3:matches?2:label?1:0,reset);
  }
  function refresh(){
    const n=++epoch;
    if(store)display(null);
    const api=window.Ecwid;
    if(!api?.Customer?.get||!listening)return;
    try{api.Customer.get(c=>{if(n===epoch)display(c)})}catch(_){}
  }
  function schedule(){
    clearTimeout(settle);clearTimeout(late);settle=setTimeout(refresh,120);late=setTimeout(refresh,1400);
  }
  function bind(){
    const api=window.Ecwid;
    if(!api?.OnSetProfile?.add){
      if(++tries<45)setTimeout(bind,500);
      return;
    }
    api.OnSetProfile.add(c=>{
      epoch++;
      if(!c){clearTimeout(settle);clearTimeout(late);tell(false,'',0,true);return}
      tell(false,'',0,true);schedule();
    });
    api.OnPageLoaded?.add?.(schedule);
    schedule();
  }
  addEventListener('message',e=>{
    if(e.origin!==host||e.source!==parent||e.data?.type!=='mh54:ask')return;
    listening=true;last='';schedule();
  });
  document.addEventListener('click',e=>{
    if(!store)return;
    const b=e.target?.closest?.('button,a');
    if(b&&(b.hasAttribute('data-magma-account17-proxy')||/^sign out$/i.test(clean(b.textContent)))){
      ++epoch;clearTimeout(settle);clearTimeout(late);tell(false,'',0,true);
    }
  },true);
  addEventListener('pageshow',schedule);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)schedule()});
  bind();schedule();
  parent.postMessage({type:'mh54:ready'},host);
})();

// Direct first search on live Wix desktop. Leave Ecwid autocomplete, an
// already mounted store and every mobile/test/editor view on native search.
;(()=>{
  'use strict';
  const url=new URL(location.href),p=url.searchParams,shop='https://www.magmahookah.com';
  if(parent!==top||parent===window||url.origin!=='https://wix.ecwid.com'||url.pathname!=='/wix/app/search'||
     p.get('compId')!=='comp-mi6mning'||p.get('deviceType')!=='desktop'||p.get('viewMode')!=='site'||
     window.__mhDirectSearch55)return;
  window.__mhDirectSearch55=true;
  const box='.ecwid-search-widget',entry=box+' input.ecwid-search-widget__input',button=box+' button.ecwid-search-widget__btn';
  let direct=false,seq=0,pending,passing=false,enter=false;
  function stop(e){e.preventDefault();e.stopImmediatePropagation()}
  function native(id){
    if(!pending||pending.id!==id)return;
    const task=pending;pending=null;clearTimeout(task.timeout);
    if(!task.input.isConnected||task.input.value.trim()!==task.term)return;
    passing=true;
    try{task.input.closest(box)?.querySelector(button)?.click()}finally{passing=false}
  }
  function submit(e,input){
    if(!direct||passing||!input||e.defaultPrevented||e.isComposing||e.keyCode===229||
       e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||input.getAttribute('aria-activedescendant'))return false;
    const term=input.value.trim();
    if(!term||term.length>256||/[\0-\x1f\x7f]/.test(term))return false;
    stop(e);
    if(pending?.term===term)return true;
    clearTimeout(pending?.timeout);
    const id=++seq;
    pending={id,input,term,timeout:setTimeout(()=>native(id),1200)};
    parent.postMessage({type:'mh55:query',term,id},shop);
    return true;
  }
  addEventListener('message',e=>{
    if(e.source!==parent||e.origin!==shop)return;
    const data=e.data;
    if(data?.type==='mh55:mode')direct=data.direct===true;
    if(data?.type==='mh55:result'&&pending&&data.id===pending.id){
      if(data.accepted!==true){native(data.id);return}
      clearTimeout(pending.timeout);pending=null;
    }
  });
  addEventListener('keydown',e=>{
    if(e.key!=='Enter'||!e.target?.matches?.(entry))return;
    if(enter&&e.repeat){stop(e);return}
    enter=submit(e,e.target);
  },true);
  for(const type of ['keypress','keyup'])addEventListener(type,e=>{
    if(e.key==='Enter'&&enter&&e.target?.matches?.(entry)){
      stop(e);if(type==='keyup')enter=false;
    }
  },true);
  addEventListener('click',e=>{
    const b=e.target?.closest?.(button);
    if(b&&e.button===0)submit(e,b.closest(box)?.querySelector(entry));
  },true);
  addEventListener('submit',e=>submit(e,e.target?.querySelector?.(entry)),true);
  parent.postMessage({type:'mh55:ready'},shop);
})();

// Desktop and mobile cart preview only. Keep native shipping quotes, methods, taxes,
// discounts, checkout totals and payment logic entirely under Ecwid control.
;(()=>{
  const u=new URL(location.href),q=u.searchParams;
  if(parent!==top||parent===window||u.origin!=='https://wix.ecwid.com'||
    !(/^\/wix\/app\/store(?:\/|$)/.test(u.pathname)||(q.get('deviceType')==='mobile'&&/^\/wix\/app\/mobile(?:\/|$)/.test(u.pathname)))||q.get('compId')!=='TPASection_mhdutxbi'||
    !['desktop','mobile'].includes(q.get('deviceType'))||q.get('viewMode')!=='site'||document.getElementById('mh56-estimate'))return;
  const style=document.createElement('style');
  style.id='mh56-estimate';
  const table='table.ec-cart__summary:has(.ec-cart-summary__row--items):has(.ec-cart-summary__row--shipping)';
  const noPayment=':not(:has(.ec-cart-step--payment.ec-cart-step--current,.ec-cart-step--delivery.ec-cart-step--done,.ec-cart-step--address.ec-cart-step--done,.ec-cart-step--payment.ec-cart-step--done))';
  const cart='.ec-store.ec-store__cart-page:not(.ec-store__checkout-page) .ec-cart'+noPayment;
  const entering='.ec-store.ec-store__checkout-page .ec-cart:has(.ec-cart-step--address.ec-cart-step--current,.ec-cart-step--email.ec-cart-step--current)'+noPayment;
  const scope=':is('+cart+','+entering+') '+table;
  style.textContent='@layer magmaCartEstimate{'+
   scope+' :is(.ec-cart-summary__row--shipping,.ec-cart-summary__row--taxes,.ec-cart-summary__row--total){display:none!important}'+
   scope+' .ec-cart-summary__row--items > td{font-weight:600!important;font-size:16px!important;line-height:24px!important}'+
   scope+'::after{content:"Shipping and tax calculated at checkout";display:table-caption!important;caption-side:bottom!important;box-sizing:border-box!important;padding:7px 0 0!important;text-align:left!important;white-space:normal!important;color:#c7c5cd!important;font:400 13px/1.55 Sora,Arial,sans-serif!important}'+
   entering+' '+table+'::after{content:"Shipping and tax calculated after you enter your address"}'+
   '}';
  if(q.get('deviceType')==='mobile')style.textContent+='@layer magmaCartEstimate{'+scope+'::after{padding:8px 10px!important;font-size:12px!important;overflow-wrap:anywhere!important}}';
  (document.head||document.documentElement).append(style);
})();

// Let the product description card occupy the entire Ecwid panel.
;(()=>{
 const id='mh-product-description-fit';
 if(document.getElementById(id))return;
 const style=document.createElement('style');style.id=id;
 style.textContent=`@layer mhDescription {
  .ec-store.ec-store__product-page .product-details__description:has(.magma-layout-v81) {
    border:0!important;
    padding:0!important;
    background:transparent!important;
    box-shadow:none!important;
  }
  .ec-store.ec-store__product-page .product-details__description > .product-details__general-info:has(.magma-layout-v81) {
    margin-bottom:0!important;
  }
 }`;
 (document.head||document.documentElement).append(style);
})();

// MAGMA • Product photos. Reserve the desktop zoom inside the tile, including lazy and alternate images.
;(()=>{
 'use strict';
 const d=document;
 if(d.getElementById('mh-product-photos'))return;
 const sheet=d.createElement('style');
 sheet.id='mh-product-photos';
 sheet.textContent=`@layer mhProductPhotos {
 /* Four Shisha category logos. Fit the visible lettering within both width and
    height limits, allowing for the transparent borders of the original PNGs. */
 .ec-store .grid-category__image[data-category-id="192212507"] {--mh-logo-w:84%;--mh-logo-h:82%}
 .ec-store .grid-category__image[data-category-id="202794501"] {--mh-logo-w:115%;--mh-logo-h:272%}
 .ec-store .grid-category__image[data-category-id="191485088"] {--mh-logo-w:98%;--mh-logo-h:164%;--mh-logo-y:47.25%}
 .ec-store .grid-category__image[data-category-id="192286381"] {--mh-logo-w:108%;--mh-logo-h:167%;--mh-logo-x:49.6%}
 .ec-store .grid-category__image:is([data-category-id="192212507"],[data-category-id="202794501"],[data-category-id="191485088"],[data-category-id="192286381"]) :is(.grid-category__bg-image,.grid-category__picture) {
   position:absolute!important;inset:0!important;width:100%!important;height:100%!important;
   margin:0!important;padding:0!important;transform:none!important;scale:none!important;
 }
 .ec-store .grid-category__image:is([data-category-id="192212507"],[data-category-id="202794501"],[data-category-id="191485088"],[data-category-id="192286381"]) img.grid-category__picture-img {
   position:absolute!important;inset:50% auto auto 50%!important;
   width:var(--mh-logo-w)!important;height:var(--mh-logo-h)!important;
   max-width:none!important;max-height:none!important;min-width:0!important;min-height:0!important;
   object-fit:contain!important;object-position:var(--mh-logo-x,50%) var(--mh-logo-y,50%)!important;
   transform:translate(calc(0% - var(--mh-logo-x,50%)),calc(0% - var(--mh-logo-y,50%)))!important;
   scale:none!important;translate:none!important;padding:0!important;margin:0!important;
 }
 /* The rounded mask follows the artwork, not the surrounding 4:3 panel.
    Take back only the transparent margin outside its visible edge. */
 .ec-store .grid-product .grid-product__image-wrap :is(.grid-product__picture,.grid-product__picture-additional)[data-mh-poster] {
   padding:3px!important;scale:var(--mh-poster-fit,1)!important;
 }
 @media (hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference) {
   .ec-store .grid-product .grid-product__image-wrap :is(.grid-product__picture,.grid-product__picture-additional)[data-mh-poster] {
     padding:calc(3px + 2%)!important;
   }
 }
 .ec-store .grid-product .grid-product__image {
   position:relative!important; overflow:hidden!important; background-color:transparent!important;
 }
 .ec-store .grid-product :is(.grid-product__bg,.grid-product__image-wrap,.grid-product__picture,.grid-product__picture-additional,.grid-product__shadow) {
   background-color:transparent!important;
 }
 .ec-store .grid-product .grid-product__image .grid-product__image-wrap,
 .ec-store .grid-product .grid-product__image-wrap :is(.grid-product__picture,.grid-product__picture-additional) {
   position:absolute!important; inset:0!important; margin:0!important;
   width:100%!important; height:100%!important; max-width:100%!important; max-height:100%!important;
   min-width:0!important; min-height:0!important; box-sizing:border-box!important;
   transform:none!important; translate:none!important; transform-origin:center!important;
   object-fit:contain!important; object-position:center!important;
   background-size:contain!important; background-position:center!important; background-repeat:no-repeat!important;
 }
 .ec-store .grid-product .grid-product__image .grid-product__image-wrap {
   padding:0!important; scale:1!important;
 }
 .ec-store .grid-product .grid-product__image-wrap :is(.grid-product__picture,.grid-product__picture-additional) {
   padding:5px!important; background-origin:content-box!important; scale:none!important;
 }
 @media (hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference) {
   .ec-store .grid-product .grid-product__image-wrap :is(.grid-product__picture,.grid-product__picture-additional) {
     padding:calc(5px + 2%)!important;
   }
   .ec-store .grid-product:hover .grid-product__image .grid-product__image-wrap {scale:1.04!important}
 }
 .ec-store .product-details__gallery :is(.details-gallery__picture,.details-gallery__thumb-img,.details-gallery__thumb-bg,.details-gallery__image-bg),
 .ec-store .ec-cart-item :is(.ec-cart-item__image,.ec-cart-item__pic,.ec-cart-item__picture,.ec-cart-item__picture-inner,img),
 .magma-mor-img,.magma-mor-img img {
   background-color:transparent!important; background-position:center!important; background-repeat:no-repeat!important;
   background-size:contain!important; object-fit:contain!important; object-position:center!important;
 }
 .ec-store .ec-cart-item .ec-cart-item__picture-inner:not([class*="--no-image"]),.magma-mor-img img {
   transform:none!important; scale:none!important;
 }
}`;
 (d.head||d.documentElement).appendChild(sheet);
 const photos='img.grid-product__picture,.grid-product__picture-additional,.details-gallery__picture,.details-gallery__thumb-img,.details-gallery__thumb-bg,.details-gallery__image-bg,.ec-cart-item__picture-inner,.ec-cart-item img,.magma-mor-img img,.pswp__img';
 // Only audited CDN assets get a mask. Each token is the first file ID plus its verified responsive variants.
 const byFile=new Map();
 for(const [shape,files] of Object.entries({
  box_400_400_6:"5411899127+4 5411907591+4 5411830473+4 5411911068+4 5411845125+4 5411830646+4 5411845211+4 5411830467+4 5411830628+4 5411830381+4 5411907641+4 5411830622+4 5411805469+4 5411845241+4 5411911026+4 5411907535+4 5411907553+4 5411830491+4 5411907577+4 5411911074+4 5411899103+4 5411929765+4 5411911044+4",
  box_400_400_5:"5411830313+4 5411845009+4 5411830586+4 5411845023+4 5411805459+4 5411899093+4 5411845137+4 5411845131+4 5411845147+4 5411907597+4 5411830604+4 5411907565+4",
  art_400_400_0:"5401934695+4 5402007069+4 5357694687+4 5357699557+4 5357693246+3 5357738250 5357699677+4 5357738260+4 5357675714+4 5357699545+4 5357694681+4 5357694699+4 5357720258+4 5357699587+4 5357736283+4 5357720317+4 5357720384+4 5357694675+4 5357699563+4 5357699575+4 5357720360+4 5357720378+4 5357699707+4 5357693154+4 5357694663+4 5357675732+4 5357720252+4 5357694711+4 5357720303+4 5357736441+4 5418129266+4 5462197349+4 5462194707+4",
  art_267_400_0:"5402025243+4",
  ink:"5419734098+4 5357070761+4 5419687455+4 5419687473+4 5419777603+4 5357071030+4 5357070818+4 5419777507+4 5419777615+4 5357070781+4 5357070798+4 5357058983+4 5357071036+4 5419674699+4 5419734092+4 5418215503+4 5420206285+4 5412483113+4 5412511294+4 5412483143+4 5412511300+4 5420187121+4 5438920154+4 5437980257+4 5462194745+4 5855213151+4 5855165085+4 5855281018+4 5855293506+4 5855292506+4 5855281038+4 5855281030+4 5855281012+4 5855281024+4 5857510878+4 5857552130+4 5857552144+4 5857412209+4 5857562446+4 5857562360+4 5857552160+4 5857623360+4 5858065160+4 5858067091+4 5858066744+4 5858070756+4 5858067214+4 5858020756+4 5858062252+4 5857623439+4 5857930575+4 5858020768+4 5858058279+4 5858070774+4 5858067926+4 5858067202+4 5858068428+4 5858070799+4 5858068464+4 5875058435+4",
  art_400_300_0:"5402044756+4",
  papaya:"5357675708+4",
  art_400_282_0:"5357738340+4 5357720390+4 5357699745+4 5357720410+4 5357738379+4 5357736429+4 5357738316+4 5357736435+4",
  art_400_398_0:"5357720366+4",
  art_225_400_0:"5357720402+4",
  bottom:"5357738322+4",
  topline:"5357736345+4",
  round_400_394_16:"5515483195+4",
  round_400_400_12:"5515479627+4 5515503652+4 5515491589+4 5515483167+4 5515503703+4 5515503715+4 5517954826+4",
  round_400_400_19:"5515479587+4",
  round_400_400_15:"5515503721+4 5515597512+4",
  can:"5412621176+4 5412686883+4 5412576468+4 5412621170+4 5412680608+4 5412680614+4 5412686851+4 5412694597+4 5412680584+4 5412694543+4 5412704268+4 5412680662+4 5412680536+4 5412704274+4 5412694561+4",
  round_400_396_16:"5515479573+4",
  round_400_394_15:"5515483022+4 5555542796+4",
  label_400_400_12:"5467116784+4 5467116790+4 5467092362+4 5467092368+4 5467084857+4 5467116814+4 5467122072+4 5467122024+4 5467084875+4 5467122060+4 5467122066+4 5467092356+4 5467122042+4 5467092404+4 5467084869+4 5467092410+4 5467092386+4 5467122006+4 5467122048+4 5467122054+4 5467116802+4 5467116820+4 5467033732+4 5467033744+4 5467084863+4 5467116826+4 5467092422+4 5467122078+4 5467033726+4 5467084845+4 5467116796+4 5467122030+4",
  label_320_400_11:"5467122036+4",
  art_300_400_0:"5437874245+4",
  disc:"5437980263+4",
  sides:"5436891604+4",
  disc2:"5437968837+4",
  classic_400_400_11:"5465703913+4 5465698194+4 5465713065+4 5465698206+4 5465713071+4 5465703931+4 5465703937+4 5465733006+4 5465733012+4 5465713089+4 5465698234+4 5465698240+4 5465703973+4 5465713053+4 5465713059+4 5465698200+4 5465733000+4 5465698212+4 5465698218+4 5465713077+4 5465713083+4 5465703943+4 5465713125+4 5465747753+4 5465703919+4 5465698732+4 5465698738+4 5465703925+4 5465698744+4 5465713047+4 5465698224+4 5465746758+4",
  box_400_400_11:"5467002460+4 5466984184+4 5466984172+4 5467002472+4 5466984196+4 5467033610+4 5466982478+4 5466984178+4 5467002478+4 5466984190+4 5466982496+3 5467084750 5529524876+4",
  box_320_400_10:"5467033616+4",
  box_400_400_12:"5466984160+4 5466982484+4 5466982490+4 5466982472+4 5466984166+4 5467002466+4 5467002484+4",
  art_320_400_0:"5462226050+4 5462236813+4 5462245252+4 5462216746+3 5462245250 5462226106+4 5462236837+4",
  art_400_320_0:"5462220122+4",
  box_400_400_7:"5529441663+4 5529471367+4 5529463604+4 5529525366+4 5529526134+4",
  box_400_400_13:"5529441840+4 5529471375+4 5556303499 5556358750+3 5529526124+4 5529526112+4",
  box_400_400_14:"5529463568+4 5529471268+4",
  round_400_400_16:"5513551210+4 5515483058+4 5515583789+4 5515597555+4 5515574304+4 5517885008+4 5517816854+4 5517807897+4 5517820941+4 5517820989+4 5517900500+4 5517896278+4 5517896625+4 5517932874+4 5517900588+4 5517896036+4 5517896651+4 5517900701+4 5555540574+4 5517932832+4",
  round_400_400_18:"5555540436+4",
  round_400_400_14:"5517954780+4",
  box_238_400_14:"5526067682+4 5526245298+4 5526067694+4 5526214429+4 5526230820+4 5526230826+4",
  box_277_400_15:"5526214252+4 5526008466+4 5526214399+4",
  box_400_400_35:"5879504524+4 5879502012+4",
  box_332_400_30:"5879498796+4",
  round_400_400_17:"6073835375+4"
 }))for(const entry of files.split(' ')){
   const [id,n=0]=entry.split('+').map(Number);
   for(let i=0;i<=n;i++)byFile.set(id+i,shape==="ink"?id:shape);
 }
 function vector(w,h,path){
   const svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'">'+path+'</svg>';
   return 'url("data:image/svg+xml,'+encodeURIComponent(svg)+'")';
 }
 const shapes={
   bottom:vector(400,282,'<rect width="400" height="281"/>'),
   topline:vector(400,332,'<rect x="0" y="4" width="399" height="328"/>'),
   sides:vector(300,400,'<rect x="22" width="256" height="400"/>'),
   disc:vector(300,400,'<circle cx="150" cy="205" r="122"/>'),
   disc2:vector(300,400,'<circle cx="147" cy="205" r="122"/>'),
   can:vector(400,400,'<path d="M52 57 C52 14 347 14 347 57 L345 306 C345 397 56 397 56 306 Z"/>'),
   papaya:vector(400,400,'<path d="M59 162 C56 131 171 102 244 102 C299 102 326 114 328 131 L336 228 C337 259 230 287 162 287 C108 287 81 278 77 260 Z"/>')
 };
 // Use the true photo proportions so letterboxed art has rounded corners too.
 // Leave packaging silhouettes, product detail galleries and zoom unchanged.
 const posters=new Map();
 function poster(key,w,h,x=0,y=x,width=w-2*x,height=h-2*y,radius){
   const r=radius??Math.round(Math.min(width,height)*.087);
   const mask=vector(w,h,'<rect x="'+x+'" y="'+y+'" width="'+width+'" height="'+height+'" rx="'+r+'"/>');
   const fit=Math.min(w/width,h/height).toFixed(5);
   posters.set(key,{mask,fit});
 }
 poster('bottom',400,282,0,0,400,281);
 poster('topline',400,332,0,4,399,328);
 poster('sides',300,400,22,0,256,400);
 for(const shape of new Set(byFile.values())){
   if(shapes[shape]||typeof shape==="number")continue;
   const [type,width,height,pad]=shape.split('_'),w=+width,h=+height,p=+pad;
   const r=type==='round'?Math.round((w-2*p)/4):0;
   // Some Sebero editions put the product text very close to the lower corners.
   const label=type==='label' ? .05 : type==='classic' ? .065 : 0;
   poster(shape,w,h,p,p,w-2*p,h-2*p,r||(label?Math.round(label*(Math.min(w,h)-2*p)):undefined));
   if(type==='art')continue;
   shapes[shape]=vector(w,h,'<rect x="'+p+'" y="'+p+'" width="'+(w-2*p)+'" height="'+(h-2*p)+'" rx="'+r+'"/>');
 }
 const maskRule='@layer mhProductPhotos{[data-mh-cutout]{-webkit-mask:var(--mh-cutout,none) center/contain no-repeat content-box!important;mask:var(--mh-cutout,none) center/contain no-repeat content-box!important}}';
 sheet.textContent+=maskRule;
 // Only load the precomputed outlines when a matching photo is encountered.
 // No cross-origin pixel reads, per-card canvas work or changes to the Ecwid asset.
 const active=new WeakMap(),linked=new WeakSet();
 function outlines(el){
   const root=el.getRootNode(),target=root===d?(d.head||d.documentElement):root;
   if(linked.has(target)||!el.isConnected)return;
   const link=d.createElement('link');
   link.rel='stylesheet';
   link.href='https://sitemap.magmahookah.com/releases/media/d48066a60b2062.css';
   link.onerror=()=>{linked.delete(target);link.remove()};
   target.appendChild(link);linked.add(target);
 }
 function paint(el){
   const raw=el.tagName==='IMG'?(el.getAttribute('src')||el.currentSrc||''):'';
   const match=(raw+' '+el.style.backgroundImage).match(/https:\/\/d2j6dbq0eux0bg\.cloudfront\.net\/images\/126092259\/(?:products\/\d+\/)?(\d+)\.(?:jpe?g|webp|png)/i);
   const candidate=match&&byFile.get(+match[1]);
   const art=posters.get(candidate);
   const tile=art&&el.matches('.grid-product__picture,.grid-product__picture-additional,img.catalog-photo,.mh-product img,.mh-found img,.magma-mor-img img,.ec-cart-item__picture-inner,.ec-cart-item img');
   const key=tile?art:(art&&!shapes[candidate]?null:candidate);
   if(typeof key==='number')outlines(el);
   if(active.get(el)===key&&(!key||typeof key==='number'||el.style.getPropertyValue('--mh-cutout')))return;
   if(active.has(el)){
     active.delete(el);el.removeAttribute('data-mh-poster');el.style.removeProperty('--mh-poster-fit');
     el.removeAttribute('data-mh-cutout');el.removeAttribute('data-mh-photo');el.style.removeProperty('--mh-cutout');
   }
   if(!key)return;
   active.set(el,key);
   if(typeof key==='number')el.setAttribute('data-mh-photo',String(key));
   else if(tile){
     el.style.setProperty('--mh-cutout',art.mask);
     el.style.setProperty('--mh-poster-fit',art.fit);
     el.setAttribute('data-mh-poster','');
   }else el.style.setProperty('--mh-cutout',shapes[key]);
   el.setAttribute('data-mh-cutout','');
 }
 const changed=new MutationObserver(list=>{for(const m of list)paint(m.target)});
 function register(el){
   changed.observe(el,{attributes:true,attributeFilter:el.tagName==='IMG'&&!el.classList.contains('details-gallery__picture')?['src','srcset']:['style','src']});
   paint(el);
 }
 function scan(node){
   if(node.nodeType!==1)return;
   if(node.matches(photos))register(node);
   if(node.childElementCount)node.querySelectorAll(photos).forEach(register);
 }
 new MutationObserver(list=>{for(const m of list)for(const n of m.addedNodes)scan(n)}).observe(d.documentElement,{childList:true,subtree:true});
 scan(d.documentElement);

})();

// MAGMA • glass surfaces, Wix mobile storefront only
;(()=>{
 'use strict';
 const url=new URL(location.href),params=url.searchParams;
 if(parent!==top||parent===window||url.origin!=='https://wix.ecwid.com'||
    !/^\/wix\/app\/(?:mobile|store)(?:\/|$)/.test(url.pathname)||params.get('compId')!=='TPASection_mhdutxbi'||
    params.get('deviceType')!=='mobile'||params.get('viewMode')!=='site'||document.getElementById('mh-store-glass'))return;
 const css=document.createElement('style');css.id='mh-store-glass';
 const polish68="\n/* Loaded only by the existing mobile storefront frame. Leave Ecwid's image\n   carousel, zoom overlay, selection state and native controls intact. */\n@layer mhProduct68 {\n @media screen and (max-width:1100px) and (forced-colors:none) {\n  .ec-store.ec-store__product-page .product-details > .product-details__gallery {\n    background:radial-gradient(ellipse at 50% 39%,#34343d,#202027 55%,#15151b 95%)!important;\n    border-radius:18px!important;\n    box-shadow:inset 0 0 0 1px #ffffff16,inset 0 1px #ffffff0d!important;\n  }\n  .ec-store.ec-store__product-page .product-details > .product-details__sidebar {\n    border-radius:17px!important;\n    box-shadow:var(--mh-store-gleam, inset 0 1px #ffffff0e)!important;\n    padding:clamp(13px,3.8vw,18px)!important;\n  }\n  .ec-store.ec-store__product-page .product-details__sidebar .product-details__product-title {\n    overflow-wrap:anywhere!important;\n  }\n  .ec-store.ec-store__product-page .product-details__sidebar .details-product-purchase__add-to-bag > button.form-control__button {\n    min-height:46px!important;\n    border-radius:13px!important;\n  }\n }\n /* A Wix app iframe's height tracks its document. Use the available width\n    rather than orientation or viewport height to decide when both columns fit. */\n @media screen and (min-width:540px) and (max-width:1100px) {\n  .ec-store.ec-store__product-page .product-details:not([hidden],[aria-hidden=true],[inert],[style*=\"display:none\"],[style*=\"display: none\"]):has(> .product-details__gallery:not([hidden],[aria-hidden=true]) img):has(> .product-details__sidebar:not([hidden],[aria-hidden=true]) .product-details__product-title) {\n    display:grid!important;\n    grid-template-columns:minmax(0,39fr) minmax(0,61fr)!important;\n    grid-template-rows:auto!important;\n    grid-template-areas:none!important;\n    grid-auto-flow:row!important;\n    column-gap:clamp(12px,2.6vw,24px)!important;\n    row-gap:0!important;\n    align-items:start!important;\n    width:100%!important;\n    min-width:0!important;\n    max-width:100%!important;\n    box-sizing:border-box!important;\n    padding-inline:0!important;\n    margin-inline:0!important;\n  }\n  .ec-store.ec-store__product-page .product-details:not([hidden],[aria-hidden=true],[inert],[style*=\"display:none\"],[style*=\"display: none\"]):has(> .product-details__gallery:not([hidden],[aria-hidden=true]) img):has(> .product-details__sidebar:not([hidden],[aria-hidden=true]) .product-details__product-title) > * {\n    grid-column:1 / -1!important;\n    grid-row:auto!important;\n    min-width:0!important;\n  }\n  .ec-store.ec-store__product-page .product-details:not([hidden],[aria-hidden=true],[inert],[style*=\"display:none\"],[style*=\"display: none\"]):has(> .product-details__gallery:not([hidden],[aria-hidden=true]) img):has(> .product-details__sidebar:not([hidden],[aria-hidden=true]) .product-details__product-title) > :is(.product-details__gallery,.product-details__sidebar,.product-details__description) {\n    width:100%!important;\n    max-width:100%!important;\n    box-sizing:border-box!important;\n    margin-inline:0!important;\n    margin-top:0!important;\n    margin-bottom:14px!important;\n    align-self:start!important;\n  }\n  .ec-store.ec-store__product-page .product-details:not([hidden],[aria-hidden=true],[inert],[style*=\"display:none\"],[style*=\"display: none\"]):has(> .product-details__gallery:not([hidden],[aria-hidden=true]) img):has(> .product-details__sidebar:not([hidden],[aria-hidden=true]) .product-details__product-title) > .product-details__gallery {\n    grid-column:1!important;\n    grid-row:1!important;\n    padding-inline:0!important;\n  }\n  .ec-store.ec-store__product-page .product-details:not([hidden],[aria-hidden=true],[inert],[style*=\"display:none\"],[style*=\"display: none\"]):has(> .product-details__gallery:not([hidden],[aria-hidden=true]) img):has(> .product-details__sidebar:not([hidden],[aria-hidden=true]) .product-details__product-title) > .product-details__sidebar {\n    grid-column:2!important;\n    grid-row:1!important;\n    padding:clamp(12px,2vw,18px)!important;\n  }\n  .ec-store.ec-store__product-page .product-details__sidebar :is(.details-product-price__value,.details-product-price__value .ec-price-item) {\n    font-size:22px!important;line-height:1.25!important;font-variant-numeric:tabular-nums;\n  }\n  .ec-store.ec-store__product-page .product-details__sidebar .product-details__product-price-row {\n    padding-bottom:8px!important;margin-bottom:8px!important;\n  }\n  .ec-store.ec-store__product-page .product-details__sidebar .product-details__product-title:not([data-magma-stage36-brand],[data-magma-desktop-brand],[data-magma-title]) {\n    letter-spacing:-.03em!important;\n  }\n }\n}\n\n/* Append in the mobile Ecwid frame only. Share the glass layer so this wins\n   over the old unlayered theme without competing with shipping visibility. */\n@layer magmaMobileGlass {\n @media screen and (max-width:1100px) {\n  .ec-store .ec-cart {\n   --c68-glass:linear-gradient(128deg,#ffffff0c,#ffffff01 52%,#d5456407),#16161bf2;\n   --c68-edge:#ffffff20;\n   --c68-image:radial-gradient(ellipse at 43% 28%,#39393e,#18181d);\n   --c68-pad:clamp(10px,3.4vw,15px);\n  }\n  .ec-store .ec-cart :is(.ec-cart__sidebar-inner,.ec-cart__body-inner) > .ec-page-title > :is(h1,h2) {\n   font-size:clamp(22px,6.1vw,26px)!important;line-height:1.25!important;\n   font-weight:600!important;letter-spacing:-.035em!important;overflow-wrap:anywhere\n  }\n  .ec-store .ec-cart :is(.ec-cart-item__wrap,.ec-cart-item__wrap-primary,.ec-cart-item__wrap-secondary,.ec-cart-coupon__input,.ec-cart-coupon__wrap,.ec-cart__credits-and-coupons,.ec-cart__body-inner,.ec-cart__sidebar-inner) {\n   min-width:0!important;box-sizing:border-box!important\n  }\n  .ec-store .ec-cart :is(.ec-cart-item__title,.ec-cart-item__name,.ec-cart-item__option,.magma-mor-name,.ec-cart-email__text,.form-control__message,.form-control__error) {\n   overflow-wrap:anywhere!important;white-space:normal!important\n  }\n  .ec-store .ec-cart .ec-cart-item:not(.ec-cart-item--summary) .ec-cart-item__wrap-secondary {\n   flex-wrap:wrap!important;align-items:center!important;gap:5px 8px!important\n  }\n  .ec-store .ec-cart :is(.ec-cart-item__price,.ec-cart-summary,.magma-mor-meta) {\n   font-variant-numeric:tabular-nums!important\n  }\n  .ec-store .ec-cart .ec-cart-item__price {margin-inline-start:auto!important}\n  .ec-store .ec-cart :is(.ec-cart-item__count--select,.ec-cart-item__control-inner,.ec-cart-step__change,.magma-mor-edit,[data-magma-cs14-back]) {\n   min-height:44px!important;box-sizing:border-box!important\n  }\n  .ec-store .ec-cart .ec-cart-item__control-inner {min-width:44px!important}\n  .ec-store .ec-cart .ec-cart-item__count--select {border-radius:11px!important}\n  .ec-store .ec-cart table.ec-cart-summary {\n   width:100%!important;max-width:100%!important;box-sizing:border-box!important;\n   border-collapse:separate!important;border-spacing:0!important;\n   margin-block:12px!important;padding:6px var(--c68-pad)!important\n  }\n  .ec-store .ec-cart table.ec-cart-summary tr > :is(td,th) {\n   padding:5px 0!important;vertical-align:top!important;line-height:1.45!important\n  }\n  .ec-store .ec-cart table.ec-cart-summary tr > :is(td,th):first-child {\n   white-space:normal!important;overflow-wrap:anywhere!important;padding-inline-end:8px!important\n  }\n  .ec-store .ec-cart table.ec-cart-summary tr > :is(td,th):last-child:not(:first-child) {text-align:end!important}\n  .ec-store .ec-cart table.ec-cart-summary tr.ec-cart-summary__row--total > :is(td,th) {\n   font-size:17px!important;padding-block-start:10px!important;font-weight:600!important\n  }\n\n  /* Keep native promo reveal, cancellation, validation and loading states.\n     The two-column markers are set only while the normal Apply form is open. */\n  .ec-store .ec-cart .ec-cart-coupon__wrap[data-magma-cart24-group] {\n   grid-template-columns:minmax(0,1fr) auto!important;gap:8px!important\n  }\n  .ec-store .ec-cart .ec-cart-coupon__wrap[data-magma-cart24-group] > [data-magma-cart24-field-branch] {\n   min-width:0!important;width:100%!important\n  }\n  .ec-store .ec-cart .ec-cart-coupon__input :is(.form-control,input.form-control__text) {\n   box-sizing:border-box!important;width:100%!important;min-width:0!important;max-width:100%!important\n  }\n  .ec-store .ec-cart .ec-cart-coupon__input input.form-control__text,\n  .ec-store .ec-cart .ec-cart-coupon__button--apply button {\n   box-sizing:border-box!important;min-height:46px!important;max-height:none!important;height:auto!important;\n   line-height:22px!important;padding:11px 10px!important;border-radius:12px!important\n  }\n  .ec-store .ec-cart .ec-cart-coupon__input input.form-control__text {font-size:16px!important}\n  .ec-store .ec-cart .ec-cart-coupon__button--apply button {font-size:14px!important;white-space:normal!important}\n  .ec-store .ec-cart :is(.ec-cart__button--checkout,.ec-form__row--continue) button.form-control__button {\n   min-height:48px!important;border-radius:13px!important;white-space:normal!important\n  }\n  .ec-store .ec-cart :is(input,select,textarea,button,a,[tabindex]) {scroll-margin-block:80px 104px}\n  @media(max-width:767px) {\n   .ec-store .ec-cart .ec-cart__body:has(.ec-cart-step--email.ec-cart-step--current) {margin-block-start:12px!important}\n   .ec-store .ec-cart .ec-cart-step--email.ec-cart-step--current .ec-cart__credits-and-coupons {margin-block:0 12px!important}\n   .ec-store .ec-cart .ec-cart__products:not([data-magma-mobile-order-replaced]) {padding-inline:var(--c68-pad)!important}\n  }\n  @media(max-width:359px) {\n   .ec-store .ec-cart .ec-cart-coupon__wrap[data-magma-cart24-group] {gap:6px!important}\n   .ec-store .ec-cart .ec-cart-coupon__input input.form-control__text {padding-inline:7px!important}\n   .ec-store .ec-cart .ec-cart-item:not(.ec-cart-item--summary) {column-gap:8px!important}\n  }\n  @media(forced-colors:none) {\n   .ec-store .ec-cart.ec-cart--empty,\n   .ec-store .ec-cart :is(.ec-cart__products,[data-magma-mobile-order-v20],.ec-cart-step--current > .ec-cart-step__wrap,.ec-cart-step--done > .ec-cart-step__wrap > .ec-cart-step__block),\n   .ec-store .ec-cart table.ec-cart-summary {\n    background:var(--c68-glass)!important;border-color:var(--c68-edge)!important;border-radius:17px!important\n   }\n   .ec-store .ec-cart table.ec-cart-summary {\n    background:radial-gradient(ellipse at 100% 0,#ca24501e,transparent 63%),var(--c68-glass)!important;\n    border:1px solid var(--c68-edge)!important\n   }\n   .ec-store .ec-cart table.ec-cart-summary tr.ec-cart-summary__row--total > :is(td,th) {border-top:1px solid var(--c68-edge)!important}\n   .ec-store .ec-cart :is(.ec-cart-item:not(.ec-cart-item--summary) > .ec-cart-item__image,.magma-mor-img) {\n    background:var(--c68-image)!important;box-shadow:inset 0 0 0 1px #ffffff18!important;\n    border-radius:12px!important;padding:4px!important\n   }\n   .ec-store .ec-cart :is(.ec-cart__button--checkout,.ec-form__row--continue) button.form-control__button:enabled:not([aria-disabled=true],[aria-busy=true],.form-control--disabled *,.form-control--loading *):not(:active,:hover) {\n    background-image:linear-gradient(155deg,#ee1046,#c70736)!important;\n    box-shadow:inset 0 1px 0 #ffffff35,0 4px 16px #b7042a1f!important\n   }\n   .ec-store .ec-cart :is(button,a,select,textarea,input:not([type=radio],[type=checkbox])):focus-visible,\n   .ec-store .ec-cart .ec-cart-item__count--select:focus-within {\n    outline:2px solid #ff89a4!important;outline-offset:2px!important\n   }\n   @media(max-width:767px) {\n    .ec-store .ec-cart .ec-cart-step--email.ec-cart-step--current > .ec-cart-step__wrap:has(> .ec-cart__email + .ec-cart__checkout) {\n     background:transparent!important\n    }\n    .ec-store .ec-cart .ec-cart-step--email.ec-cart-step--current :is(.ec-cart__credits-and-coupons,.ec-cart__email,.ec-cart__email + .ec-cart__checkout) {\n     background:var(--c68-glass)!important;border-color:var(--c68-edge)!important\n    }\n    .ec-store .ec-cart .ec-cart-step--email.ec-cart-step--current .ec-cart__credits-and-coupons {border-radius:17px!important}\n    .ec-store .ec-cart .ec-cart-step--email.ec-cart-step--current .ec-cart__email {border-radius:17px 17px 0 0!important}\n    .ec-store .ec-cart .ec-cart-step--email.ec-cart-step--current .ec-cart__email + .ec-cart__checkout {border-radius:0 0 17px 17px!important}\n   }\n   @media(prefers-reduced-transparency:reduce) {\n    .ec-store .ec-cart {--c68-glass:#17161c;--c68-edge:#393740;--c68-image:#202026}\n   }\n  }\n }\n}\n";
 css.textContent="/* Only mount in the Wix mobile Ecwid storefront frame. */\n@layer magmaMobileGlass {\n  @media screen and (forced-colors:none) {\n    :root {\n      --mh-store-panel:\n        linear-gradient(148deg,rgba(255,255,255,.068),transparent 42%),\n        radial-gradient(ellipse at 95% 0,rgba(255,38,88,.057),transparent 58%),\n        linear-gradient(166deg,rgba(26,25,32,.92),rgba(15,15,20,.96));\n      --mh-store-edge:rgba(240,237,255,.155);\n      --mh-store-gleam:inset 0 1px 0 rgba(255,255,255,.065),0 4px 12px rgba(0,0,0,.13);\n    }\n    .ec-store .grid-category .grid-category__wrap-inner,\n    .ec-store .grid-product .grid-product__wrap-inner,\n    .ec-store .grid__description .magma-category-v81,\n    .ec-store.ec-store__product-page :is(.product-details__sidebar,.product-details__description .magma-layout-v81:not(:has(>section)),.magma-stage351-trail,.magma-stage35-reviews),\n    .ec-store[data-magma-account63] :is([data-magma-account63-left],[data-magma-account63-right],[data-magma-account63-order]),\n    .ec-store [data-magma-favorites61-empty],\n    .ec-store .ec-footer[data-magma-favorites61-nav],\n    .ec-store .ec-cart.ec-cart--empty,\n    .ec-store .ec-cart :is(.ec-cart__products,[data-magma-cart17-step-group],[data-magma-cart16-step-group],[data-magma-mobile-order-v20]),\n    .ec-store .ec-cart .ec-cart-step--current > .ec-cart-step__wrap,\n    .ec-store .ec-cart .ec-cart-step--done:not(.ec-cart-step--current) > .ec-cart-step__wrap > .ec-cart-step__block {\n      background:var(--mh-store-panel) !important;\n      border-color:var(--mh-store-edge) !important;\n    }\n    /* Each description section has its own rounded surface. Keep the gaps clear. */\n    .ec-store.ec-store__product-page .product-details__description .magma-layout-v81:has(>section) {\n      background:transparent!important;\n      border-color:transparent!important;\n      box-shadow:none!important;\n    }\n    /* Put the glass on the individual surfaces. Leave the spaces between\n       them and the distinct age/important notices alone. */\n    .ec-store.ec-store__product-page .product-details__description .magma-layout-v81 > section:not(.magma-notice-v81) {\n      background:\n        linear-gradient(147deg,rgba(255,255,255,.086),transparent 40%) 0 0/100% 210px no-repeat,\n        radial-gradient(ellipse 93% 166px at 104% 0,rgba(240,32,82,.105),transparent 82%),\n        linear-gradient(160deg,rgba(34,33,43,.86),rgba(18,18,25,.89)) !important;\n      background-clip:padding-box !important;\n      border-color:rgba(244,242,255,.21) !important;\n      border-radius:16px !important;\n      box-shadow:inset 0 1px 0 rgba(255,255,255,.115),inset 0 0 24px rgba(255,255,255,.018),0 4px 12px rgba(0,0,0,.18) !important;\n      -webkit-backdrop-filter:blur(12px) saturate(138%) !important;\n      backdrop-filter:blur(12px) saturate(138%) !important;\n    }\n    .ec-store.ec-store__product-page .product-details__description .magma-layout-v81 > section:not(.magma-notice-v81) .magma-spec-v81 tr:nth-child(odd) {\n      background:linear-gradient(118deg,#ffffff14,#ffffff08),#ffffff04 !important;\n      box-shadow:inset 0 0 0 1px #ffffff10,inset 0 1px #ffffff0a !important;\n    }\n    @media (prefers-reduced-transparency:reduce) {\n      .ec-store.ec-store__product-page .product-details__description .magma-layout-v81 > section:not(.magma-notice-v81) {\n        background:#19191e !important;\n        -webkit-backdrop-filter:none !important;\n        backdrop-filter:none !important;\n        box-shadow:none !important;\n      }\n    }\n    .ec-store :is(.grid-category__wrap-inner,.grid-product__wrap-inner):not(:focus-within,:active,:hover),\n    .ec-store :is(.magma-stage351-trail,.magma-stage35-reviews,[data-magma-account63-left],[data-magma-account63-right],.ec-cart--empty) {\n      box-shadow:var(--mh-store-gleam) !important;\n    }\n    .ec-store :is(.grid-category__wrap-inner,.grid-product__wrap-inner):is(:active,:focus-within) {\n      border-color:#e73860 !important;\n    }\n    .ec-store .grid-product .grid-product__image,\n    .ec-store .grid-category .grid-category__image,\n    .ec-store[data-magma-favorites61] .grid-product .grid-product__image {\n      background:radial-gradient(ellipse at 50% 38%,rgba(255,255,255,.085),rgba(255,255,255,.015) 75%) !important;\n      border-color:rgba(255,255,255,.095) !important;\n    }\n    .ec-store .ec-cart .ec-cart-summary {\n      background:linear-gradient(165deg,#19181f,#101015) !important;\n      border-color:var(--mh-store-edge) !important;\n    }\n    .ec-store .ec-cart .ec-cart-summary :is(td,th) {\n      background-color:transparent !important;\n    }\n    .ec-store .magma-mobile31b-filter:not(:active,:focus-visible,:disabled),\n    .ec-filters.ec-filters--popup.ec-filters--opened .ec-filters__top {\n      background:var(--mh-store-panel) !important;\n      border-color:var(--mh-store-edge) !important;\n    }\n    @media (prefers-reduced-transparency:reduce) {\n      :root { --mh-store-panel:#17161c; --mh-store-edge:#393740; --mh-store-gleam:none }\n    }\n    /* Mobile storefront only. Keep reflections near the top of tall panels\n       and paint grid cards without a backdrop filter or an overlay. */\n    @media (max-width:1100px) {\n      :root {\n        --mh-store-panel:\n          linear-gradient(147deg,rgba(255,255,255,.084),transparent 44%) 0 0/100% 188px no-repeat,\n          radial-gradient(ellipse 86% 145px at 104% 0,rgba(239,33,80,.095),transparent 82%),\n          linear-gradient(160deg,rgba(33,33,41,.89),rgba(17,17,23,.94));\n        --mh-store-edge:rgba(220,219,235,.16);\n        --mh-store-gleam:inset 0 1px 0 rgba(255,255,255,.12),inset 0 -1px 0 rgba(0,0,0,.16),0 4px 12px rgba(0,0,0,.16);\n      }\n      .ec-store :is(.grid-product .grid-product__wrap-inner,.grid-category .grid-category__wrap-inner),\n      .ec-store .grid__description .magma-category-v81,\n      .ec-store.ec-store__product-page :is(.product-details__sidebar,.magma-stage351-trail,.magma-stage35-reviews),\n      .ec-store[data-magma-account63] :is([data-magma-account63-left],[data-magma-account63-right],[data-magma-account63-order]),\n      .ec-store :is([data-magma-favorites61-empty],.ec-footer[data-magma-favorites61-nav]) {\n        border-radius:16px!important;\n        background-clip:padding-box!important;\n      }\n      .ec-store .grid__description .magma-category-v81,\n      .ec-store[data-magma-account63] [data-magma-account63-order],\n      .ec-store :is([data-magma-favorites61-empty],.ec-footer[data-magma-favorites61-nav]) {\n        box-shadow:var(--mh-store-gleam)!important;\n      }\n      .ec-store .grid-product .grid-product__image,\n      .ec-store .grid-category .grid-category__image,\n      .ec-store[data-magma-favorites61] .grid-product .grid-product__image {\n        background:radial-gradient(ellipse at 46% 34%,#ffffff18,#ffffff04 78%)!important;\n        border-color:#ffffff17!important;\n      }\n      /* The cart stylesheet follows this layer. Reuse its variables to keep\n         the shared email and checkout edges and the transparent wrapper. */\n      .ec-store .ec-cart {\n        --c68-glass:var(--mh-store-panel)!important;\n        --c68-edge:var(--mh-store-edge)!important;\n      }\n      .ec-store :is(.ec-cart.ec-cart--empty,\n        .ec-cart .ec-cart__products,.ec-cart [data-magma-mobile-order-v20],\n        .ec-cart [data-magma-cart17-step-group],.ec-cart [data-magma-cart16-step-group],\n        .ec-cart .ec-cart-step--current > .ec-cart-step__wrap,\n        .ec-cart .ec-cart-step--done:not(.ec-cart-step--current) > .ec-cart-step__wrap > .ec-cart-step__block,\n        .ec-cart table.ec-cart-summary) {\n        border-radius:16px!important;\n        box-shadow:var(--mh-store-gleam)!important;\n      }\n      .ec-store .ec-cart :is(table.ec-cart-summary,.ec-cart__sidebar-inner .ec-cart-summary) {\n        background:var(--mh-store-panel)!important;\n      }\n      @media (max-width:767px) {\n        .ec-store .ec-cart .ec-cart-step--email.ec-cart-step--current > .ec-cart-step__wrap:has(> .ec-cart__email + .ec-cart__checkout) {\n          box-shadow:none!important;\n        }\n      }\n      @media (prefers-reduced-transparency:reduce) {\n        :root { --mh-store-panel:#19191e; --mh-store-edge:#414149; --mh-store-gleam:none }\n        .ec-store .grid-product .grid-product__image,\n        .ec-store .grid-category .grid-category__image,\n        .ec-store[data-magma-favorites61] .grid-product .grid-product__image {\n          background:#23232a!important;\n          border-color:#393940!important;\n        }\n      }\n    }\n    /* Ecwid draws Apply over a red parent with a smaller corner radius. */\n    @media (max-width:1100px) {\n      .ec-store .ec-cart .ec-cart-coupon__buttons .ec-cart-coupon__button--apply:has(>button.form-control__button) {\n        background:transparent!important;\n        border-radius:12px!important;\n      }\n      .ec-store .ec-cart .ec-cart-coupon__buttons .ec-cart-coupon__button--apply > button.form-control__button {\n        border-radius:12px!important;\n      }\n    }\n    @media (max-width:767px) {\n      .ec-store .ec-cart .ec-cart-step--email.ec-cart-step--current .ec-cart__credits-and-coupons > .ec-cart__discount:last-child {\n        margin-bottom:0!important;\n      }\n      /* Only when these two native sections are flush. Stop both at the same tone. */\n      @media (prefers-reduced-transparency:no-preference) {\n        .ec-store .ec-cart .ec-cart-step.ec-cart-step--email.ec-cart-step--current .ec-cart__email:has(+ .ec-cart__checkout) {\n          background:\n            linear-gradient(145deg,#ffffff12,transparent 47%) 0 0/100% min(160px,95%) no-repeat,\n            radial-gradient(ellipse 92% 85% at 102% -5%,#ef21501b,transparent),\n            linear-gradient(#212129ed,#18181f 98%)!important;\n          box-shadow:inset 0 1px #ffffff1a!important;\n        }\n        .ec-store .ec-cart .ec-cart-step.ec-cart-step--email.ec-cart-step--current .ec-cart__email + .ec-cart__checkout {\n          background:linear-gradient(#18181f 2%,#121218f0)!important;\n          box-shadow:inset 0 -1px #0003!important;\n        }\n      }\n    }\n  }\n}\n";
 css.textContent+=polish68+`
/* Mobile cart only. Keep native row visibility, validation and checkout intact. */
@layer magmaMobileGlass {
 /* Keep the native items and summary together across rotation. The caption
    stays below the glass, and Ecwid continues to control which rows appear. */
 @media screen and (forced-colors:none) {
  .ec-store.ec-store__cart-page:not(.ec-store__checkout-page) .ec-cart:has(table.ec-cart-summary) .ec-cart__products {
   box-sizing:border-box!important;width:100%!important;
   border:1px solid var(--mh-store-edge)!important;border-bottom:0!important;
   border-radius:16px 16px 0 0!important;
   padding-inline:var(--c68-pad,14px)!important;margin-bottom:0!important;
   background:linear-gradient(to top,#15141b,transparent 44px),var(--mh-store-panel)!important;
   background-clip:padding-box!important;box-shadow:inset 0 1px #ffffff1f!important;
  }
  .ec-store.ec-store__cart-page:not(.ec-store__checkout-page) .ec-cart:has(.ec-cart__products) table.ec-cart-summary {
   box-sizing:border-box!important;width:100%!important;
   border-collapse:separate!important;border-spacing:0!important;
   border:1px solid var(--mh-store-edge)!important;border-top:0!important;
   border-radius:0 0 16px 16px!important;
   margin:0 0 12px!important;padding:9px var(--c68-pad,14px)!important;
   background:linear-gradient(var(--mh-store-edge),var(--mh-store-edge)) center top / calc(100% - 2 * var(--c68-pad,14px)) 1px no-repeat,
     linear-gradient(#15141b,#110f16)!important;
   background-clip:padding-box!important;box-shadow:inset 0 -1px #0003!important;
  }
  .ec-store.ec-store__cart-page:not(.ec-store__checkout-page) .ec-cart:has(.ec-cart__products) table.ec-cart-summary :is(tbody,tr,td,th,.ec-cart-summary__value) {
   background:transparent!important;border:0!important;box-shadow:none!important;
  }
  .ec-store.ec-store__cart-page:not(.ec-store__checkout-page) .ec-cart:has(.ec-cart__products) table.ec-cart-summary tr > :is(td,th) {
   padding:3px 0!important;vertical-align:middle!important;
  }
  .ec-store.ec-store__cart-page:not(.ec-store__checkout-page) .ec-cart:has(.ec-cart__products) table.ec-cart-summary tr > :first-child:not(:last-child) {
   padding-inline-end:8px!important;
  }
  .ec-store.ec-store__cart-page:not(.ec-store__checkout-page) .ec-cart .ec-cart-coupon__button--apply:has(>button.form-control__button) {
   background:transparent!important;border-radius:12px!important;
  }
  .ec-store.ec-store__cart-page:not(.ec-store__checkout-page) .ec-cart .ec-cart-coupon__button--apply > button.form-control__button {
   border-radius:12px!important;
  }
 }
 @media screen and (max-width:767.98px) {
  /* Retain the three touch targets, giving the counted label extra room. */
  .ec-store.ec-store__cart-page:not(.ec-store__checkout-page) .ec-footer:has(a.footer__link--my-account):has(a.footer__link--track-order):has(a.footer__link--favorites) {
   grid-template-columns:minmax(0,1fr) minmax(0,1fr) minmax(0,1.24fr)!important;
  }
  .ec-store.ec-store__cart-page:not(.ec-store__checkout-page) .ec-footer a:is(.footer__link--my-account,.footer__link--track-order,.footer__link--favorites) {
   display:flex!important;flex-direction:row!important;justify-content:center!important;align-items:center!important;
   gap:4px!important;min-width:0!important;padding-inline:2px!important;
  }
  .ec-store.ec-store__cart-page:not(.ec-store__checkout-page) .ec-footer a:is(.footer__link--my-account,.footer__link--track-order,.footer__link--favorites) > .svg-icon {
   flex:0 0 16px!important;min-width:16px!important;min-height:16px!important;
   width:16px!important;height:16px!important;margin:0!important;color:#ff1044!important;
  }
  .ec-store.ec-store__cart-page:not(.ec-store__checkout-page) .ec-footer a:is(.footer__link--my-account,.footer__link--track-order,.footer__link--favorites) > .svg-icon svg {
   width:16px!important;height:16px!important;
  }
  .ec-store.ec-store__cart-page:not(.ec-store__checkout-page) .ec-footer a.footer__link--favorites::after {
   min-width:0!important;white-space:normal!important;overflow-wrap:anywhere!important;
  }
 }
 @media screen and (max-width:767px) {
  .ec-store.ec-store__cart-page:not(.ec-store__checkout-page) .ec-cart {
   padding-bottom:calc(92px + env(safe-area-inset-bottom,0px))!important;
  }
  .ec-store.ec-store__cart-page:not(.ec-store__checkout-page) .ec-cart table.ec-cart-summary {
   padding:10px 13px!important;margin:12px 0 0!important;
  }
  .ec-store.ec-store__cart-page:not(.ec-store__checkout-page) .ec-cart .ec-cart__body:has(.ec-cart-step--email.ec-cart-step--current) {
   margin-top:0!important;padding-top:12px!important;
  }
  .ec-store.ec-store__cart-page:not(.ec-store__checkout-page) .ec-cart .ec-cart-step--email.ec-cart-step--current .ec-cart__credits-and-coupons{
   margin:0 0 12px!important;padding:12px!important;box-sizing:border-box!important;
  }
  .ec-store.ec-store__cart-page:not(.ec-store__checkout-page) .ec-cart .ec-cart-coupon__input input.form-control__text::placeholder {
   font-size:13px!important;letter-spacing:0!important;
  }
  .ec-store.ec-store__cart-page:not(.ec-store__checkout-page) .ec-cart .ec-cart-coupon__wrap[data-magma-cart24-group] {
   gap:6px!important;align-items:center!important;
  }
  .ec-store.ec-store__cart-page:not(.ec-store__checkout-page) .ec-cart :is(.ec-cart-coupon__input input.form-control__text,.ec-cart-coupon__button--apply button) {
   min-height:44px!important;padding:10px 8px!important;line-height:22px!important;
  }
  .ec-store.ec-store__cart-page:not(.ec-store__checkout-page) .ec-cart .ec-cart-item__count--select {
   min-height:44px!important;padding-block:0!important;
  }
  .ec-store.ec-store__cart-page:not(.ec-store__checkout-page) .ec-cart :is(input,button,a,select,textarea,[tabindex]){
   scroll-margin-block:90px 124px!important;
  }
 }
}`;
 css.textContent+=`\n/* Mobile storefront only. Keep one focus edge and clear square backing layers. */
@layer mhMobileField79 {
 @media (forced-colors:none) {
  .ec-store :is(input:not([type]),input:is([type=text],[type=email],[type=tel],[type=search],[type=password],[type=url],[type=number],[type=date],[type=time],[type=datetime-local],[type=month],[type=week]),textarea,select,[contenteditable=true]):focus,
  .ec-store .form-control--select:has(select:focus){
   outline:none!important;border-color:#ff1044!important;box-shadow:inset 0 0 0 1px #ff1044!important
  }
  .ec-store :is(.form-control:not(.form-control--select),.ec-text-field,.ec-filter__keyword-wrap,.ec-filters__search-block,.ec-cart-coupon__input):has(:is(input:not([type]),input:is([type=text],[type=email],[type=tel],[type=search],[type=password],[type=url],[type=number],[type=date],[type=time],[type=datetime-local],[type=month],[type=week]),textarea,select,[contenteditable=true]):focus),
  .ec-store .form-control--select select:focus{
   outline:none!important;box-shadow:none!important;border-color:transparent!important
  }
  .ec-store :is(.grid-product__wrap:has(.grid-product__wrap-inner),.grid-category__wrap:has(.grid-category__wrap-inner),.product-details__description:has(.magma-layout-v81),.grid__description:has(.magma-category-v81)){
   background:transparent!important;border-color:transparent!important;box-shadow:none!important;border-radius:16px!important
  }
  .ec-store :is(.grid-product__image,.grid-category__image){
   border-radius:14px!important;background-clip:padding-box!important
  }
  .ec-store :is(.grid-product__wrap-inner,.grid-category__wrap-inner,.magma-category-v81,.product-details__sidebar,.magma-stage351-trail,.magma-stage35-reviews,.magma-layout-v81:not(:has(>section)),[data-magma-account63-left],[data-magma-account63-right],[data-magma-account63-order],[data-magma-favorites61-empty],.ec-cart--empty,.ec-cart-step--current>.ec-cart-step__wrap){
   border-radius:16px!important;background-clip:padding-box!important
  }
 }
}`;
 (document.head||document.documentElement).append(css);
})();


// MAGMA mobile quick action cart total. Only the top-level Wix store reports units.
;(()=>{
 'use strict';
 const u=new URL(location.href),p=u.searchParams,shop='https://www.magmahookah.com';
 if(parent!==top||parent===window||u.origin!=='https://wix.ecwid.com'||
   !/^\/wix\/app\/(?:mobile|store)(?:\/|$)/.test(u.pathname)||p.get('compId')!=='TPASection_mhdutxbi'||
   p.get('deviceType')!=='mobile'||p.get('viewMode')!=='site'||window.__mhCartUnits63)return;
 window.__mhCartUnits63=true;
 let attached,version=0,retry,tries=0;
 const valid=n=>Number.isSafeInteger(n)&&n>=0;
 function publish(cart){
   let n=cart?.productsQuantity;
   if(!valid(n)){
     if(!Array.isArray(cart?.items))return false;
     n=0;
     for(const item of cart.items){
       const qty=Number(item?.quantity);
       if(!valid(qty)||item.quantity==null)return false;
       n+=qty;
     }
   }
   if(!valid(n))return false;
   parent.postMessage({type:'mh63:units',value:n},shop);return true;
 }
 function changed(cart){version++;if(!publish(cart))read()}
 function read(){
   const api=window.Ecwid;
   if(typeof api?.Cart?.get!=='function'||typeof api.OnCartChanged?.add!=='function'){
     if(!retry&&tries++<50)retry=setTimeout(()=>{retry=0;read()},Math.min(2000,100*tries));
     return;
   }
   if(attached!==api.OnCartChanged){
     attached=api.OnCartChanged;
     attached.add(changed);api.OnPageLoaded?.add?.(read);
   }
   const ticket=++version;
   try{api.Cart.get(cart=>{if(ticket===version)publish(cart)})}catch{}
 }
 addEventListener('message',e=>{
   if(e.source===parent&&e.origin===shop&&e.data?.type==='mh63:read')read()
 });
 addEventListener('pageshow',read);
 window.Ecwid?.OnAPILoaded?.add?.(read);
 read();
})();

// MAGMA • native filter styling, Wix mobile storefront only
;(()=>{
 'use strict';
 const url=new URL(location.href),params=url.searchParams;
 if(parent!==top||parent===window||url.origin!=='https://wix.ecwid.com'||
    !/^\/wix\/app\/(?:mobile|store)(?:\/|$)/.test(url.pathname)||params.get('compId')!=='TPASection_mhdutxbi'||
    params.get('deviceType')!=='mobile'||params.get('viewMode')!=='site'||document.getElementById('mh-filter-glass-68'))return;
 const css=document.createElement('style');css.id='mh-filter-glass-68';
 css.textContent="/* Wix phone storefront only. Ecwid controls navigation, scrolling and all range geometry. */\n@layer mhWidePhone {\n @media screen and (max-width:1100px) and (forced-colors:none) {\n  .ec-filters:is(.ec-filters--popup,.ec-filters--inline) {\n   --mf68-panel:radial-gradient(ellipse 90% 280px at 94% 0,#90133129,transparent 75%),linear-gradient(155deg,#242329f5,#111116fa 65%);\n   --mf68-edge:#ffffff25;\n   --mf68-hot:#ff2857;\n   --mf68-glint:inset 0 1px #ffffff12,inset 0 0 0 1px #ffffff16;\n  }\n  .ec-filters.ec-filters--opened:is(.ec-filters--popup,.ec-filters--inline) > .ec-filters__wrap,\n  .ec-filters.ec-filters--popup .ec-filter__body .ec-openable-block--opened .ec-openable-block__wrap {\n   background:var(--mf68-panel)!important;\n   border-color:var(--mf68-edge)!important;\n   border-radius:18px!important;\n   box-shadow:var(--mf68-glint)!important\n  }\n  .ec-filters.ec-filters--popup .ec-filters__wrap-inner,\n  .ec-filters.ec-filters--popup .ec-openable-block--opened .ec-openable-block__wrap-inner {\n   background:transparent!important\n  }\n  .ec-filters.ec-filters--popup.ec-filters--opened .ec-filters__top,\n  .ec-filters.ec-filters--popup :is(.filters-sticky-bar,.filter-section-sticky-bar) {\n   background:linear-gradient(170deg,#242329,#17161cf7)!important;\n   border-color:var(--mf68-edge)!important\n  }\n  .ec-filters:is(.ec-filters--popup,.ec-filters--inline) :is(.ec-filter__top,.ec-filter__head,.ec-filter) {\n   border-color:#ffffff19!important\n  }\n  .ec-filters:is(.ec-filters--popup,.ec-filters--inline) :is(.ec-filters__title,.ec-filter__title) {\n   color:#fcfafb!important;font-family:Sora,Arial,sans-serif!important;letter-spacing:-.022em!important\n  }\n  .ec-filters.ec-filters--popup .ec-filter__head .form-control__select-text {\n   font-size:14px!important;font-weight:600!important\n  }\n  .ec-filters:is(.ec-filters--popup,.ec-filters--inline) :is(.ec-filter__control-inner,.ec-filters__clear-link,.ec-filters__clear-all-link,.ec-filter__arrow,.form-control__ico-btn) {\n   color:#ff6385!important\n  }\n  .ec-filters:is(.ec-filters--popup,.ec-filters--inline) .ec-form-choice-group__item:has(input[type=checkbox]) {\n   box-sizing:border-box!important;min-height:44px!important;border-radius:10px!important\n  }\n  .ec-filters:is(.ec-filters--popup,.ec-filters--inline) .ec-form-choice-group__item:has(input[type=checkbox]:checked) {\n   background:linear-gradient(100deg,#ff285721,#ff28570c)!important\n  }\n  .ec-filters:is(.ec-filters--popup,.ec-filters--inline) .form-control__inline-label {\n   font:500 14px/1.4 Sora,Arial,sans-serif!important\n  }\n  .ec-filters:is(.ec-filters--popup,.ec-filters--inline) .ec-filter__items-count {\n   color:#c6c2ce!important;font-variant-numeric:tabular-nums\n  }\n  .ec-filters:is(.ec-filters--popup,.ec-filters--inline) .form-control__checkbox-view {\n   border-color:#9997a6!important;border-radius:6px!important\n  }\n  .ec-filters:is(.ec-filters--popup,.ec-filters--inline) input:checked + .form-control__checkbox-view {\n   background-color:var(--mf68-hot)!important;border-color:var(--mf68-hot)!important\n  }\n  .ec-filters.ec-filters--popup :is(.ec-filter__price-from,.ec-filter__price-to,.ec-filters__search-block) .form-control,\n  .ec-filters.ec-filters--inline .ec-filter__price-wrap > :is(.ec-filter__price-from,.ec-filter__price-to) {\n   background:linear-gradient(#111116cf,#09090eab)!important;border-color:#ffffff42!important;\n   border-radius:12px!important;box-shadow:inset 0 1px #ffffff07!important\n  }\n  .ec-filters.ec-filters--popup :is(.ec-filter__price-from,.ec-filter__price-to,.ec-filters__search-block) .form-control:focus-within,\n  .ec-filters.ec-filters--inline .ec-filter__price-wrap > :is(.ec-filter__price-from,.ec-filter__price-to):focus-within {\n   border-color:var(--mf68-hot)!important;box-shadow:0 0 0 2px #ff285725!important\n  }\n  .ec-filters:is(.ec-filters--popup,.ec-filters--inline) :is(.ec-filter__price-from,.ec-filter__price-to,.ec-filters__search-block) input {\n   font-size:16px!important;font-variant-numeric:tabular-nums;caret-color:#ff547b!important;\n   box-sizing:border-box!important;border-radius:12px!important\n  }\n  .ec-filters.ec-filters--popup :is(.ec-filter__price-from,.ec-filter__price-to,.ec-filters__search-block) input {\n   min-height:46px!important\n  }\n  /* Existing inline price fields carry a separate currency symbol and upper caption. */\n  .ec-store__category-page .ec-filters.ec-filters--inline.ec-filters--left .ec-filter--price .ec-filter__price-wrap input.form-control__text {\n   height:46px!important;padding-block:18px 0!important\n  }\n  .ec-filters:is(.ec-filters--popup,.ec-filters--inline) .ec-range__track-line {\n   background:#53515e!important\n  }\n  .ec-filters:is(.ec-filters--popup,.ec-filters--inline) .ec-range__slider {\n   background:var(--mf68-hot)!important\n  }\n  .ec-filters:is(.ec-filters--popup,.ec-filters--inline) .ec-range__runner {\n   border-radius:50%!important;background:#1b141d!important;border-color:var(--mf68-hot)!important;\n   box-shadow:inset 0 0 0 2px var(--mf68-hot),0 0 0 4px #ff28571c!important\n  }\n  .ec-filters.ec-filters--popup :is(.filters-sticky-bar,.filter-section-sticky-bar,.filters-button-container,.filter-section-button-container) .form-control__button:not(:disabled,[aria-disabled=true]),\n  .ec-filters.ec-filters--inline .ec-filter--price .form-control__button:not(:disabled,[aria-disabled=true]) {\n   background:linear-gradient(165deg,#ed1648,#bc0b36)!important;\n   color:#fff!important;-webkit-text-fill-color:#fff!important;border:1px solid #ff486c!important;\n   border-radius:13px!important;box-shadow:inset 0 1px #ffffff24,0 5px 14px #be0d331f!important\n  }\n  .ec-filters:is(.ec-filters--popup,.ec-filters--inline) :is(a,button,.ec-range__runner,[role=button]):focus-visible,\n  .ec-filters:is(.ec-filters--popup,.ec-filters--inline) input:focus-visible + .form-control__checkbox-view {\n   outline:2px solid #ff7292!important;outline-offset:2px!important\n  }\n  @media (prefers-reduced-transparency:reduce) {\n   .ec-filters:is(.ec-filters--popup,.ec-filters--inline) {--mf68-panel:#17161c;--mf68-glint:none}\n  }\n }\n}\n";
 (document.head||document.documentElement).append(css);
})();


// Keep all ordering and validation in the visible Ecwid app. Mobile parent only.
;(()=>{
 'use strict';
 const url=new URL(location.href),p=url.searchParams,shop='https://www.magmahookah.com';
 if(parent!==top||parent===window||url.origin!=='https://wix.ecwid.com'||!/^\/wix\/app\/(?:mobile|store)(?:\/|$)/.test(url.pathname)||
    p.get('deviceType')!=='mobile'||p.get('compId')!=='TPASection_mhdutxbi'||p.get('viewMode')!=='site'||window.__mhFrame68)return;
 window.__mhFrame68=true;
 const shown=e=>e&&e.isConnected&&e.getClientRects().length&&e.offsetHeight>0&&e.offsetWidth>0&&getComputedStyle(e).visibility!=='hidden'&&!e.closest('[inert],[hidden],[aria-hidden=true]');
 const send=m=>parent.postMessage({type:'mh68:offer',...m},shop);
 let prior,raf=0,stamp=-Infinity,observed=null,active=null;
 const resize=window.ResizeObserver?new ResizeObserver(schedule):null;
 function current(){
   const root=document.querySelector('.ec-store.ec-store__product-page');
   if(!root||document.hidden||!shown(root)||root.matches('.ec-store__checkout-page,.ec-store__cart-page')||
       document.querySelector('.pswp--open,.ecwid-pswp--open,dialog[open]')||
       [...document.querySelectorAll('[aria-modal=true],.ecwid-popup,.ecwid-overlay')].some(shown))return;
   const id=root.className.match(/(?:^|\s)ec-store__product-page--(\d+)(?:\s|$)/)?.[1];
   const panel=root.querySelector('.product-details__sidebar');
   if(!id||!shown(panel))return;
   const btns=[...panel.querySelectorAll('.details-product-purchase__add-to-bag > button.form-control__button')].filter(shown);
   if(btns.length!==1)return;
   const btn=btns[0];
   if(!/^add to (cart|bag)$/i.test(btn.innerText.trim().replace(/\s+/g,' '))||btn.matches(':disabled,[aria-disabled=true],[aria-busy=true]'))return;
   const choice=[...panel.querySelectorAll('.product-details__product-options,.details-product-option,.product-details-module.product-details__options,select:not(.details-product-purchase__qty select),input:not([type=hidden]),textarea')].filter(shown).find(el=>!el.closest('.details-product-purchase__qty,.details-product-purchase__quantity,.product-details__product-like,.qty-picker'));
   const r=btn.getBoundingClientRect(),y=el=>Math.round(el.getBoundingClientRect().top+scrollY);
   const price=panel.querySelector('.details-product-price__value,.product-details__product-price [itemprop=price],.product-details__product-price .ec-price-item');
   const total=shown(price)&&price.innerText.match(/^\s*\$[\d,]+\.\d\d\s*$/)?price.innerText.trim():'';
   return {btn,offer:{id,top:y(btn),height:Math.ceil(r.height),choice:!!choice,loc:y(choice||btn),price:total}};
 }
 function publish(force=false){
   raf=0;const found=current();
   if(observed!==found?.btn){
     resize?.disconnect();observed=found?.btn;
     if(observed){resize?.observe(observed);resize?.observe(document.body)}
   }
   active=found;
   const data=found?.offer||{id:''},sig=JSON.stringify(data);
   if(force||prior!==sig){prior=sig;send(data)}
 }
 function schedule(){if(!raf)raf=requestAnimationFrame(()=>publish())}
 addEventListener('message',e=>{
   if(e.source!==parent||e.origin!==shop)return;
   if(e.data?.type==='mh68:check')return publish(true);
   if(e.data?.type!=='mh68:add'||!active||performance.now()-stamp<900)return;
   const {id,seq}=e.data;
   if(!Number.isSafeInteger(seq)||id!==active.offer.id)return;
   const now=current();
   if(!now||now.btn!==active.btn||now.offer.id!==id||now.offer.choice||now.offer.price!==active.offer.price){publish(true);return}
   stamp=performance.now();
   parent.postMessage({type:'mh68:ack',id,seq},shop);
   now.btn.click();schedule();
 });
 function start(){
   if(!document.body)return;
   new MutationObserver(records=>{
    if(active||document.querySelector('.ec-store__product-page')||records.some(r=>r.target?.closest?.('.ec-store__product-page')||
       [...r.addedNodes].some(n=>n.nodeType===1&&(n.matches('.ec-store__product-page')||n.querySelector('.ec-store__product-page')))))schedule()
   }).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['aria-hidden','disabled','aria-disabled','aria-modal','class']});
   addEventListener('pageshow',schedule);addEventListener('resize',schedule);document.addEventListener('visibilitychange',schedule);
   document.addEventListener('change',schedule);document.addEventListener('load',schedule,true);
   window.Ecwid?.OnPageLoaded?.add?.(schedule);schedule();
 }
 if(document.body)start();else document.addEventListener('DOMContentLoaded',start,{once:true});
})();


// MAGMA desktop ice start
;(()=>{const u=new URL(location.href),q=u.searchParams;if(parent===window||parent!==top||u.origin!=='https://wix.ecwid.com'||!/^\/wix\/app\/store(?:\/|$)/.test(u.pathname)||q.get('compId')!=='TPASection_mhdutxbi'||q.get('deviceType')!=='desktop'||q.get('viewMode')!=='site'||document.getElementById('mh-desktop-ice'))return;const style=document.createElement('style');style.id='mh-desktop-ice';style.textContent="@layer desktopIce{@media screen and (forced-colors:none){:root{--mh-ice:linear-gradient(132deg,#fff1f331,#ffffff05 30%,transparent 55%,#ffffff08 80%,transparent),radial-gradient(ellipse 94% 72% at 102% 0,#f51b5466,transparent 87%),#1c111c78;--mh-ice-edge:inset 0 1px 0 #ffffff45,inset 1px 0 #ffffff0d,inset 0 -1px #ffffff0c,0 14px 34px #0005;}\n.ec-store .grid-product .grid-product__wrap-inner,.ec-store .grid-category .grid-category__wrap-inner,.ec-store .grid__description .magma-category-v81,.ec-store.ec-store__product-page :is(.product-details__sidebar,.magma-stage351-trail,.magma-stage35-reviews,.product-details__description .magma-layout-v81),.ec-store[data-magma-account63] :is([data-magma-account63-left],[data-magma-account63-right],[data-magma-account63-order]),.ec-store :is([data-magma-favorites61-empty],.ec-footer[data-magma-favorites61-nav]),.ec-store .ec-cart :is(.ec-cart__products,.ec-cart-step--current > .ec-cart-step__wrap,.ec-cart-step--done > .ec-cart-step__wrap > .ec-cart-step__block,table.ec-cart-summary){background:var(--mh-ice)!important;border:1px solid #ff82985c!important;border-radius:16px!important;box-shadow:var(--mh-ice-edge)!important;background-clip:padding-box!important;}\n.ec-store :is(.grid-product__wrap,.grid-category__wrap,.product-details__description:has(.magma-layout-v81)){background:transparent!important;border-radius:16px!important}\n.ec-store :is(.grid-product__image,.grid-category__image){border-radius:14px!important;background:linear-gradient(121deg,transparent 7%,#ffffff09 26%,transparent 26.4%),radial-gradient(ellipse at 48% 37%,#ffffff16,transparent 70%)!important}\n.ec-store :is(.grid-product__wrap-inner,.grid-category__wrap-inner):is(:hover,:focus-within){border-color:#ff6888aa!important}\n.ec-store .grid-product :is(.grid-product__price-value,.grid-product__price-value .ec-price-item),.ec-store.ec-store__product-page .product-details__sidebar :is(.details-product-price__value,.details-product-price__value .ec-price-item){color:#ff5777!important}\n.ec-store :is(.grid-product__wrap-inner,.grid-category__wrap-inner):is(:hover,:focus-within){box-shadow:var(--mh-ice-edge),0 4px 32px #95052f5c!important}\n.ec-store.ec-store__product-page .product-details > .product-details__gallery{background:var(--mh-ice)!important;border-radius:16px!important;box-shadow:var(--mh-ice-edge),inset 0 0 0 1px #ff82985c!important}\n.ec-filters.ec-filters--inline.ec-filters--left .ec-filters__wrap-inner{background:var(--mh-ice)!important;border:1px solid #ff82985c!important;border-radius:16px!important;box-shadow:var(--mh-ice-edge)!important;background-clip:padding-box!important; background-color:#1c111cf2!important}\n}}";
// Keep the hit target stationary and preserve Ecwid's existing product image crop.
style.textContent+=`
@layer desktopIce {
 @media screen and (forced-colors:none) {
  /* Cart only. Treat adjacent Ecwid products and totals as one glass card.
     The shipping notice is a table caption. Keep it outside the border. */
  .ec-store.ec-store__cart-page:not(.ec-store__checkout-page) .ec-cart .ec-cart__products:has(+ table.ec-cart-summary) {
    border-radius:16px 16px 0 0!important;
    border-bottom:0!important;
    margin-bottom:0!important;
    background:linear-gradient(to top,#15141b,transparent 44px),var(--mh-ice)!important;
    background-clip:padding-box!important;
    box-shadow:inset 0 1px #ffffff45,inset 1px 0 #ffffff0d!important;
  }
  .ec-store.ec-store__cart-page:not(.ec-store__checkout-page) .ec-cart .ec-cart__products + table.ec-cart-summary {
    box-sizing:border-box!important;width:100%!important;
    border-collapse:separate!important;border-spacing:0!important;
    border-radius:0 0 16px 16px!important;
    border-top:0!important;
    margin-top:0!important;padding:9px 14px!important;
    background:linear-gradient(#ffffff26,#ffffff26) center top / calc(100% - 28px) 1px no-repeat,
      linear-gradient(#15141b,#110f16)!important;
    background-clip:padding-box!important;
    box-shadow:inset 1px 0 #ffffff0d,inset 0 -1px #ffffff0c,0 12px 24px #0003!important;
  }
  .ec-store.ec-store__cart-page:not(.ec-store__checkout-page) .ec-cart .ec-cart__products + table.ec-cart-summary :is(tbody,tr,td,th) {
    background:transparent!important;
    border:0!important;box-shadow:none!important;
  }
  .ec-store.ec-store__cart-page:not(.ec-store__checkout-page) .ec-cart .ec-cart__products + table.ec-cart-summary tr > :is(td,th) {
    padding-block:3px!important;vertical-align:middle!important;
  }
  .ec-store.ec-store__cart-page:not(.ec-store__checkout-page) .ec-cart .ec-cart__products + table.ec-cart-summary tr > :first-child {padding-left:0!important}
  .ec-store.ec-store__cart-page:not(.ec-store__checkout-page) .ec-cart .ec-cart__products + table.ec-cart-summary tr > :last-child {padding-right:0!important}
  .ec-store.ec-store__cart-page:not(.ec-store__checkout-page) .ec-cart .ec-cart-coupon__button--apply:has(> button.form-control__button) {
    background:transparent!important;border-radius:10px!important;
  }
  .ec-store .grid-product:focus-within .grid-product__wrap-inner {border-color:#ff1044!important}
  @media (hover:hover) and (pointer:fine) {
   .ec-store .grid-product:hover .grid-product__wrap-inner {
    border-color:#ff1044!important;
    box-shadow:var(--mh-ice-edge),0 0 0 1px #ff10442e,0 6px 18px #ff104426,inset 0 1px 12px #ff10441a!important;
   }
   @media (prefers-reduced-motion:no-preference) {
    .ec-store .grid-product .grid-product__wrap-inner {
     transition:translate .23s,border-color .23s,box-shadow .23s!important;
    }
    .ec-store .grid-product:hover .grid-product__wrap-inner {translate:0 -4px!important}
    .ec-store .grid-product .grid-product__image-wrap {transition:scale .3s!important}
    .ec-store .grid-product:hover .grid-product__image-wrap {scale:1.04!important}
    .ec-store .grid-product .grid-product__image {
     background:radial-gradient(ellipse at 48% 37%,#ffffff16,transparent 70%)!important;
    }
    .ec-store .grid-product .grid-product__image::after {
     content:"";position:absolute;inset:0;pointer-events:none;z-index:1;
     background:linear-gradient(121deg,transparent 7%,#ffffff0c 26%,transparent 26.4%);
     transition:transform .55s;
    }
    .ec-store .grid-product:hover .grid-product__image::after {transform:translateX(65%)}
   }
  }
 }
}`;
(document.head||document.documentElement).append(style)})();

// Magma Fusion • desktop header search. The native Ecwid input and events stay intact.
;(()=>{
  const u=new URL(location.href),q=u.searchParams;
  const only=(key,val)=>q.getAll(key).length===1&&q.get(key)===val;
  if(parent===window||parent!==top||u.origin!=='https://wix.ecwid.com'||u.pathname!=='/wix/app/search'||
    !only('compId','comp-mi6mning')||!only('deviceType','desktop')||!only('viewMode','site')||
    document.getElementById('mh-desktop-fusion-field'))return;
  const style=document.createElement('style');
  style.id='mh-desktop-fusion-field';
  style.textContent=`@layer mhFusionField {
 @media screen and (forced-colors:none) {
  html#ecwid_html body#search_panel .ecwid-search-widget.ec-storefront-v3 {
    background:linear-gradient(132deg,#fff1f331,#ffffff05 30%,transparent 55%,#ffffff08 80%,transparent),radial-gradient(ellipse 94% 72% at 102% 0,#f51b5466,transparent 87%),#28121f!important;border-color:#ff82985c!important;box-shadow:inset 0 1px #ffffff45,inset 0 -1px #ffffff0c!important
  }
  html#ecwid_html body#search_panel .ecwid-search-widget.ec-storefront-v3:hover {border-color:#ff6888aa!important}
  html#ecwid_html body#search_panel .ecwid-search-widget.ec-storefront-v3:focus-within {border-color:#ff315e!important;box-shadow:inset 0 1px #ffffff30,0 0 0 2px #ff174d42!important}
 }
}`;
  (document.head||document.documentElement).append(style);
})();
// MAGMA desktop ice end

// MAGMA My Account · customer dashboard for the Ecwid store frame
;(() => {
  'use strict';
  if (location.origin !== 'https://wix.ecwid.com' || window === parent ||
      !/^\/wix\/app\/(?:store|mobile)(?:\/|$)/.test(location.pathname)) return;
  const accountTheme="*{box-sizing:border-box}\n:host,.magPage{--accent:#ff2753;--text:#f7f5f8;--secondary:#c3bdc7;--soft:#ada6b2;--line:#ffffff20;--in:#100f14;color:var(--text);font:400 14px/1.55 Sora,Arial,sans-serif;text-align:left;color-scheme:dark}\n:host{display:block;width:100%;max-width:100%;margin:6px 0 28px}\n.mast{background:#0e0b10db;border-bottom:1px solid #49202c}.mast>div,.row,.head,.buttons,button,.switch,.ident,.orderhead,.line,.align{display:flex;align-items:center;gap:12px}\nh1,h2,h3,p{margin:0}h1,h2,h3{letter-spacing:-.035em;line-height:1.3;font-weight:700}h1{font-size:clamp(26px,3vw,34px)}h2{font-size:20px}h3{font-size:16px}p{color:var(--secondary)}.desc{font-size:13px;color:var(--secondary);margin-top:4px}.small{font-size:12px}.quiet{color:var(--soft)}.row,.head,.orderhead,.line{justify-content:space-between}\nsvg{flex:none;width:19px;height:19px;vertical-align:middle;stroke:currentColor;fill:none;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}\nbutton,input,select{font:inherit;color:inherit}button{border:0;cursor:pointer;border-radius:10px;font-weight:600;background:none;justify-content:center;gap:8px;padding:0;min-height:38px;line-height:1.35;transition:background .16s,border-color .16s,color .16s}button:disabled{opacity:.6;cursor:default}button:focus-visible,input:focus-visible,select:focus-visible{outline:2px solid #ff5476;outline-offset:3px}\n.outline,.accent,.square,.ghost{font-size:13px;min-height:42px;padding:9px 16px;border:1px solid #ffffff2e;background:linear-gradient(#ffffff0a,#ffffff03)}\n.accent{background:linear-gradient(165deg,#af163e,#76112b 70%,#4d111e);border-color:#f63160;color:white;box-shadow:inset 0 1px 0 #ffffff1a}\n.square{padding:0;width:42px;flex-shrink:0;border-radius:12px}.ghost{border-color:transparent;background:none;color:var(--secondary)}.text{min-height:34px;font-size:13px;color:#ff6585;gap:3px}.text svg{width:16px}.mini{font-size:12px}.danger{color:#ff6b89}\n@media(hover:hover){.outline:hover,.square:hover,.ghost:hover{background:#ff234b13;border-color:#eb3b5c92;color:#fff}.accent:hover{background:linear-gradient(165deg,#c61e4b,#920e31 75%,#681729)}.text:hover{color:white}.switch button:hover{background-color:#ffffff09;color:white}}\n.pageTitle{margin:0 0 24px}.pageTitle h1:after{content:'';display:block;margin-top:10px;width:50px;height:3px;background:#ff184a;border-radius:3px}\n.stage{display:grid;grid-template-columns:248px minmax(0,1fr);gap:22px;align-items:start}\n.panel{background:radial-gradient(ellipse 370px 192px at 105% -25%,#6c12293d,transparent),linear-gradient(140deg,#1c191f,#141218 62%);border:1px solid #40323b;border-radius:19px;padding:22px;min-width:0;box-shadow:0 9px 24px #00000020,inset 0 1px #ffffff06}\n.sidebar{padding:10px;background:radial-gradient(ellipse 265px 235px at 15% -11%,#84273f66,transparent),linear-gradient(148deg,#211b22,#131117 70%)}.ident{gap:12px;padding:14px 9px 21px;min-width:0;border-bottom:1px solid var(--line)}.ident b{font-size:15px;letter-spacing:-.025em}.ellipsis{display:block;white-space:nowrap;text-overflow:ellipsis;overflow:hidden}.email{font-size:11px;color:var(--secondary);margin-top:3px}.avatar,.stamp{display:flex;align-items:center;justify-content:center;flex-shrink:0;background:linear-gradient(140deg,#66192e,#300e1d);border:1px solid #a73a55;color:#ffd9e4;border-radius:100%;width:46px;height:46px;font-weight:600;font-size:16px}\n.switch{flex-direction:column;gap:6px;padding:15px 0 4px}.switch button{width:100%;font-size:13px;letter-spacing:-.01em;min-height:48px;color:#d6d1d9;justify-content:flex-start;padding:0 14px;gap:13px;border:1px solid transparent;border-radius:11px;font-weight:500}.switch button[aria-current]{color:white;font-weight:600;border-color:#c33256;background:linear-gradient(100deg,#721a32,#39111f)}.switch button[aria-current] svg{color:#ff7090}.counter{margin-left:auto;padding:2px 7px;background:#ffffff0f;border-radius:8px;font-size:11px;color:#e8e2ea}.switch button[aria-current] .counter{color:#fff}.mobile{display:none}\n.well{min-width:0;display:grid;gap:18px}.banner{position:relative;overflow:hidden;background:radial-gradient(ellipse 325px 260px at 92% 80%,#a80e39a8,transparent),linear-gradient(108deg,#251d26,#260e18 64%,#470f21);border-color:#733043;min-height:128px;display:flex;align-items:center;padding:24px 28px}.banner h2{font-size:clamp(21px,2.1vw,28px);margin-bottom:6px}.banner p{font-size:13px;color:#e2ced7}.banner>div{position:relative;z-index:1;max-width:82%}.banner .motif{width:290px;position:absolute;right:-8px;top:0;bottom:0;height:100%;stroke-width:1;opacity:.74;pointer-events:none}\n.head{margin-bottom:17px;min-height:33px;gap:8px}.head h2,.sect{display:flex;align-items:center;gap:11px}.head h2:before{content:'';width:3px;height:20px;background:#ff2452;border-radius:10px}\n.twocol,.productGrid,.formgrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px}.productGrid{grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}.twocol .panel{display:flex;flex-direction:column}.tags,.status,.badge{display:inline-flex;align-items:center;gap:6px;font-size:11px;font-weight:500}.badge,.status{border:1px solid #ffffff2b;background:#ffffff08;border-radius:30px;line-height:20px;padding:2px 10px;color:#e4dce7}.status{background:#163d32a6;border-color:#36806580;color:#8be7c3}.status:before{content:'';background:currentColor;width:6px;height:6px;border-radius:50%}.status.shipped{color:#97c6ff;background:#18345696;border-color:#38639096}.badge.default{color:#ffacc1;background:#a7113a24;border-color:#94273f}\n.line{border-top:1px solid var(--line);padding:15px 0}.line:first-child{border:none}.orderhead{justify-content:flex-start;gap:13px;margin:0 0 14px;flex-wrap:wrap;font-size:13px}.orderhead time{color:var(--secondary);font-size:12px}.orderhead .status{margin-left:auto}.orderbody{display:flex;align-items:center;border-block:1px solid var(--line);gap:15px;padding:16px 0;margin-bottom:15px}.orderbody>div:nth-child(2){flex:1;min-width:0}.cost{font-size:17px;font-weight:650;white-space:nowrap}.cost .quiet{display:block;font-weight:400;text-align:right;font-size:12px}\n.photos{display:flex;gap:7px}.thumb{width:70px;height:70px;background:radial-gradient(ellipse 115% 125% at 94% -15%,#551329,transparent 85%),linear-gradient(130deg,#332d34,#0f0e13 79%);border:1px solid #ffffff20;border-radius:13px;display:grid;place-items:center;overflow:hidden;flex:none}.thumb img{display:block;object-fit:contain;width:100%;height:100%;max-height:inherit;min-height:0;min-width:0;padding:5px}.thumb{grid-template:minmax(0,1fr)/minmax(0,1fr)}.strip{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px;align-items:start}.strip .thumb{width:100%;height:auto;aspect-ratio:1}.strip b,.productGrid h3{display:block;font-size:12px;line-height:1.4;margin:9px 0 3px;letter-spacing:-.02em}.strip span{font-size:12px;color:var(--secondary)}.strip .thumb img{padding:7px}.strip>div{min-width:0}\n.address{margin-top:12px;overflow-wrap:anywhere;font-size:13px;line-height:1.75}.address strong{font-size:14px;color:white;display:block;margin-bottom:4px}.addr-icon{color:#ff728f}.bottom{margin-top:auto;padding-top:14px}.buttons{gap:9px;flex-wrap:wrap}.right{justify-content:flex-end}.buttons .accent svg{width:17px}\n.productGrid .panel{padding:12px}.productGrid .thumb{width:100%;height:auto;aspect-ratio:1.25}.productGrid .thumb img{padding:12px}.productGrid .cost{font-size:16px}.productGrid .outline{width:100%;margin-top:10px}.productGrid h3{font-size:15px;margin-top:3px}.productGrid .quiet{font-size:11px;margin-top:11px}.productGrid article{display:flex;flex-direction:column}.productGrid article div:last-child{margin-top:auto}.productGrid .square{border:none;width:37px;min-height:37px;background:none;color:#ff436b}.productGrid .square svg{fill:currentColor}\n@media(max-width:1000px){.stage{grid-template-columns:207px minmax(0,1fr);gap:15px}.panel{padding:17px}.sidebar{padding:8px}.ident{gap:9px;padding:11px 7px 16px}.avatar{width:39px;height:39px;font-size:14px}.head h2{font-size:17px}.head .text{font-size:12px}.twocol{gap:12px}.strip{gap:6px}.switch button{padding:0 11px;gap:8px}.strip b{font-size:11px}.orderbody .thumb{width:58px;height:58px}.orderbody{gap:10px}.banner{min-height:112px}}\n@media(max-width:835px){.stage{display:block}.sidebar{margin-bottom:18px;padding:6px 4px;border-radius:14px}.ident,.counter,.desktop{display:none}.mobile{display:inline}.switch{flex-direction:row;padding:0;gap:1px}.switch button{flex:1;flex-direction:column;padding:7px 0;gap:5px;font-size:11px;min-width:0}.switch svg{width:19px;height:19px}.mast>div{height:66px;gap:9px}.mast img{width:172px;height:31px}.mast .tag{font-size:10px}.magPage main{padding-top:23px}.pageTitle{margin-bottom:15px}.pageTitle h1:after{margin-top:7px}.banner h2{font-size:23px}.banner{padding:20px}.head{margin-bottom:12px}.well{gap:14px}}\n@media(max-width:620px){.magPage main,.mast>div,.foot{width:93%}.mast>div{gap:7px}.mast img{width:139px;height:26px}.mast .divider,.mast .marker{display:none}.mast .tag{letter-spacing:.4px;font-size:9px}.mast button,.pageTitle button{font-size:12px;padding:6px;min-height:38px}.mast button{min-width:45px}.mast button svg{width:17px}.pageTitle h1{font-size:25px}.pageTitle .buttons{gap:4px}.switch button{font-size:10.5px;min-height:57px;gap:5px}.twocol{grid-template-columns:1fr;gap:14px}.banner{min-height:105px;padding:17px}.banner h2{font-size:21px;max-width:100%;overflow-wrap:anywhere}.banner p{font-size:12px}.banner .motif{width:170px;right:-39px;opacity:.55}.banner>div{max-width:86%}.orderbody .thumb{width:52px;height:52px}.orderbody h3{font-size:14px}.orderbody .desc{font-size:12px}.orderbody .thumb:not(:first-child){display:none}.orderbody .cost{font-size:15px}.orderhead{gap:6px 11px}.orderhead time{font-size:11px;order:3;width:100%}.buttons{gap:7px}.buttons :is(.outline,.accent){padding:9px 12px;font-size:12px}.panel{border-radius:15px;padding:16px}.sidebar{padding:5px 3px}.strip b{font-size:12px}.productGrid{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.productGrid .panel{padding:9px}.productGrid .thumb{aspect-ratio:1}.productGrid h3{font-size:13px}.productGrid .outline{font-size:12px;padding:7px}.productGrid .cost{font-size:14px}.formgrid{gap:12px}.formgrid .widePhone{grid-column:1/-1}input,select{font-size:16px}.foot{font-size:11px;align-items:flex-start}.foot svg{width:15px}.square{min-height:40px;width:40px}.text{min-height:38px}.cost{font-size:15px}.line{gap:8px}.line h3{font-size:13px}.formend button{font-size:12px;padding:9px 10px}dialog .formgrid{gap:10px}dialog .panel{padding:15px}.orderbody .photos{gap:0}}\n@media(max-width:365px){.switch button{font-size:9.5px}.orderbody .thumb{width:44px;height:44px}.orderbody .cost{font-size:13px}.panel{padding:12px}.sidebar{padding:4px 2px}.mast .tag{font-size:8px}.mast img{width:125px}.mast .small,.head .text{font-size:11px}.productGrid{grid-template-columns:1fr 1fr}.formgrid{grid-template-columns:1fr}.buttons .accent svg{display:none}.head h2{font-size:16px}.orderbody h3{font-size:13px}}\n@media(prefers-reduced-motion:reduce){*{transition:none!important}}\n\n.notice{color:#ff9db1;margin-top:6px}.notice:empty{display:none}.formend{display:flex;flex-wrap:wrap;gap:10px;justify-content:flex-end;padding-top:16px}.sample{margin:12px 0;font-size:13px}.banner h2{overflow-wrap:anywhere}:host{min-width:0;grid-column:1/-1;flex:0 0 100%;align-self:stretch;}";
const symbols = {
  home:'M3 4h7v7H3z M14 4h7v7h-7z M3 15h7v6H3z M14 15h7v6h-7z',
  wishlist:'M20.84 5.61a5.5 5.5 0 0 0-7.78 0L12 6.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 22.2l8.84-8.81a5.5 5.5 0 0 0 0-7.78z',
  orders:'m12 2 9 5v10l-9 5-9-5V7z M3 7l9 5 9-5 M12 12v10 M7.5 4.5l9 5',
  addresses:'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  details:'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M4.5 21v-2a5 5 0 0 1 5-5h5a5 5 0 0 1 5 5v2',
  logout:'M10 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h5 M15 7l5 5-5 5 M20 12H9',
  cart:'M2 4h3l2.5 11h11.7L22 7H6 M10 19a1 1 0 1 0-2 0 1 1 0 1 0 2 0 M19 19a1 1 0 1 0-2 0 1 1 0 1 0 2 0',
  repeat:'M21 12a9 9 0 1 1-2.6-6.4L21 8 M21 3v5h-5',
  arrow:'m9 6 6 6-6 6',edit:'M4 15 16 3l5 5L9 20l-6 1z M13 6l5 5',close:'M6 6l12 12M18 6 6 18',
  add:'M12 4v16M4 12h16',minus:'M5 12h14',check:'M4 12l5 5 11-11',reset:'M3 12a9 9 0 1 0 3-6.5L3 8m0-5v5h5',
  lock:'M7 10V7a5 5 0 0 1 10 0v3 M5 10h14v11H5z M12 14v3',info:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0 M12 11v5 M12 7v.3'
};
const icon = k=>k?'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+symbols[k]+'"/></svg>':'';
const esc=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[x]);
const money=x=>'$'+Number(x).toFixed(2);
const btn=(a,label,cls='outline',ic='',idx='',aria='')=>'<button type="button" class="'+cls+'" data-act="'+a+'" data-idx="'+idx+'"'+(aria?' aria-label="'+esc(aria)+'"':'')+'>'+icon(ic)+label+'</button>';
const link=(a,label,idx='')=>btn(a,label+icon('arrow'),'text','',idx);
const title=(s,more='')=>'<div class="head"><h2>'+s+'</h2>'+more+'</div>';
const photo=p=>'<div class="thumb">'+(p.image?'<img alt="" src="'+esc(p.image)+'" loading="lazy" referrerpolicy="no-referrer">':icon('orders'))+'</div>';
const tabdefs=[['home','Dashboard','Home'],['wishlist','My Wishlist','Wishlist'],['orders','My Orders','Orders'],['addresses','Addresses','Addresses'],['details','Account Details','Details']];
function renderRail(model,tab){
 const p=model.profile, name=p.display||[p.first,p.last].filter(Boolean).join(' ')||'My Account';
 const letters=name.split(/\s+/u).filter(Boolean).slice(0,2).map(x=>Array.from(x)[0]).join('').toUpperCase();
 return '<aside class="sidebar panel"><div class="ident"><div class="avatar">'+esc(letters)+'</div><div class="grow"><b class="ellipsis">'+esc(name)+'</b><div class="email ellipsis">'+esc(p.email)+'</div></div></div><nav class="switch" aria-label="My Account">'+tabdefs.map(([key,label,short])=>{
  const n=key==='wishlist'&&model.wishlistCount!=null?model.wishlistCount:key==='addresses'?model.addresses.length:null;
  return '<button type="button" aria-label="'+label+'" data-act="'+key+'"'+(tab===key?' aria-current="page"':'')+'>'+icon(key)+'<span class="desktop">'+label+'</span><span class="mobile">'+short+'</span>'+(n!=null?'<span class="counter">'+Number(n)+'</span>':'')+'</button>';
 }).join('')+'</nav></aside>';
}
function banner(p){
 const name=p.display||p.first||'';
 return '<section class="banner panel"><div><h2>Welcome back'+(name?', '+esc(name):'')+'</h2><p>Track orders, revisit favorites and manage your details.</p></div><svg class="motif" viewBox="0 0 300 150" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">'+
 Array.from({length:16},(_,i)=>'<path d="M'+(4+i*6)+' 174 C'+(220-i*5)+' '+(138-i*5)+' '+(106+i*10)+' '+(75+i*4)+' '+(231+i*8)+' -16" stroke="rgba(255,105,139,'+(.14+.014*i)+')"/>').join('')+'</svg></section>';
}
function savedStrip(items){
 if(!items.length)return '<p class="desc">Open your wishlist to see saved products.</p>';
 return '<div class="strip">'+items.slice(0,3).map(p=>'<div>'+photo(p)+'<b class="ellipsis" title="'+esc(p.name)+'">'+esc(p.short||p.name)+'</b>'+(p.price!=null?'<span>'+money(p.price)+'</span>':'')+'</div>').join('')+'</div>';
}
function addressText(a,primary=false){
 return '<div class="align">'+icon('addresses')+'<h3>'+esc(a.label||'Shipping address')+'</h3>'+(primary?'<span class="badge default">Default</span>':'')+'</div><p class="address"><strong>'+esc(a.recipient)+'</strong>'+[a.line1,a.line2,[a.city,[a.state,a.zip].filter(Boolean).join(' ')].filter(Boolean).join(', '),a.country&&!['US','United States'].includes(a.country)?a.country:'',a.phone].filter(Boolean).map(esc).join('<br>')+'</p>';
}
function frame(model,tab,content){
 return '<div class="row pageTitle"><h1>My Account</h1><div class="buttons">'+btn('logout','Sign Out','ghost','logout')+'</div></div><div class="stage">'+renderRail(model,tab)+'<div class="well" tabindex="-1">'+content+'</div></div>';
}
function wishTile(model){
 return '<section class="panel">'+title('My Wishlist',link('wishlist','View All'))+savedStrip(model.wishlist)+'</section>';
}
// Mount inside the Ecwid store frame after authentication. Obtain customerId
// from the verified account binding. The server must authorize every account
// read and update independently. These checks only guard against stale UI.
const pages = new Map([
  ['wishlist', 'account/favorites'], ['orders', 'account'],
  ['addresses', 'account/address-book'], ['cart', 'cart']
]);
const fields = ['name', 'companyName', 'street', 'city', 'countryCode',
  'countryName', 'postalCode', 'stateOrProvinceCode', 'phone'];
const positive = n => Number.isSafeInteger(n) && n > 0;
const validString = s => typeof s === 'string' && s.trim().length > 0;
const sessionError = 'Sign in again to refresh your account.';
const review = 'Check your cart before trying again.';

// Ecwid can call back after its page has changed. Do not retry a write on timeout.
function request(run) {
  return new Promise((resolve, reject) => {
    const error = () => { clearTimeout(timer); reject(new Error(review)); };
    const timer = setTimeout(error, 12000);
    try { run(value => { clearTimeout(timer); resolve(value); }, error); }
    catch { error(); }
  });
}

function addressBook(customer) {
  const entries = customer.shippingAddresses ?? [];
  return entries.filter(a => Number.isSafeInteger(a?.id) && a.id >= 0 && a.person)
    .map(({ id, person }) => Object.freeze({
      id, person: Object.freeze(Object.fromEntries(fields
        .filter(key => typeof person[key] === 'string').map(key => [key, person[key]])))
    }));
}

function createAccountCart(api, { ownerId, customerId }) {
  if (!positive(ownerId) || !positive(customerId)) throw new Error(sessionError);
  let active = true, pending = false;
  const used = new WeakSet();
  async function current() {
    if (!active) throw new Error(sessionError);
    const c = await request(ok => api.Customer.get(ok));
    if (!active || c?.id !== customerId || c.ownerId !== ownerId || !validString(c.email))
      throw new Error(sessionError);
    return c;
  }
  async function action(event, task) {
    // Call directly from a real button handler, including keyboard activation.
    if ((typeof MouseEvent === 'function' && !(event instanceof MouseEvent)) ||
        event?.type !== 'click' || event.isTrusted !== true || !event.currentTarget ||
        used.has(event)) throw new Error('Choose an action on your account page.');
    used.add(event);
    if (pending) throw new Error('Wait for the previous action to finish.');
    pending = true;
    try { return await task(); }
    finally { pending = false; }
  }

  return Object.freeze({
    // Dispose on logout, customer change or unmount. Do not cache these results.
    dispose() { active = false; },
    async addresses() { return addressBook(await current()); },
    open(event, tab) {
      return action(event, async () => {
        if (!pages.has(tab)) throw new Error('Unknown account section.');
        await current();
        api.openPage(pages.get(tab));
      });
    },
    useAddress(event, address) {
      return action(event, async () => {
        // Ecwid numbers saved addresses from zero. Reordering or deletion can
        // silently change the recipient at that index, so verify every field.
        const fresh = addressBook(await current()).find(a => a.id === address?.id);
        if (!fresh || !fields.every(k => fresh.person[k] === address.person?.[k]) ||
            !['street', 'city', 'name'].every(k => validString(fresh.person[k])) ||
            !(validString(fresh.person.countryName) || validString(fresh.person.countryCode)))
          throw new Error('Refresh your saved addresses and choose one again.');
        await request((ok, fail) => api.Cart.setAddress({ ...fresh.person }, () => ok(), fail));
        await current();
      });
    },
  });
}
// This view contains no sample customers, password fields or checkout form.
// Ecwid owns order actions, wishlist changes, sign-in and identity edits.
function mountAccount(host, model, onAction) {
  const scope=host.attachShadow({mode:'open'});
  const style=document.createElement('style');
  style.textContent=accountTheme;
  const app=document.createElement('div');
  const note=document.createElement('div');
  note.className='notice';note.setAttribute('role','status');
  scope.append(style,app,note);
  let closed=false,busy=false;
  function addresses() {
    const cards=model.addresses.map((a,i)=>'<section class="panel">'+addressText(a)+
      '<div class="bottom">'+btn('pick','Use for Cart','outline','cart',i)+'</div></section>').join('');
    return '<section class="panel">'+title('Addresses',btn('manage','Address Book','outline','addresses'))+
      '<p class="desc">'+(cards?'Choose a saved delivery address for the current cart.':'No saved shipping addresses are available for this account.')+'</p></section>'+
      (cards?'<div class="twocol">'+cards+'</div>':'');
  }
  function home(){
    const order='<section class="panel">'+title('My Orders',link('orders','View Orders'))+
       '<p class="desc">View your order history below and select Buy Again to reorder available items.</p></section>';
    const addr=model.addresses[0];
    const summary='<section class="panel">'+title('Shipping Address',link('addresses','View All'))+
      (addr?addressText(addr):'<p class="desc">Use your address book to review saved shipping details.</p>')+'</section>';
    return banner({...model.profile,display:model.profile.first||model.profile.display})+order+
      '<div class="twocol">'+wishTile(model)+summary+'</div>';
  }
  function render(tab,prompt=null){
    const content=prompt??(tab==='addresses'?addresses():home());
    app.innerHTML=frame(model,tab,content);
    note.textContent='';
    const heading=app.querySelector('h1');
    heading.setAttribute('role','heading');heading.setAttribute('aria-level','2');
    heading.textContent='Dashboard';
  }
  function shipping(i){
    if(!model.addresses[i])return;
    render('addresses','<section class="panel">'+title('Use this shipping address?')+
      addressText(model.addresses[i])+'<p class="sample">This replaces the shipping address in your current cart. You can review it before payment.</p>'+
      '<div class="formend">'+btn('addresses','Cancel')+btn('use','Use This Address','accent','check',i)+'</div></section>');
    app.querySelector('[data-act="use"]').focus({preventScroll:true});
  }
  async function click(event){
    const button=event.target.closest('button[data-act]');
    if(closed||busy||!button||!event.isTrusted)return;
    const action=button.dataset.act, index=Number(button.dataset.idx);
    if(action==='home'||action==='addresses'){
      render(action);app.querySelector('.switch [aria-current]').focus({preventScroll:true});return;
    }
    if(action==='pick'){shipping(index);return;}
    busy=true;
    const was=button.disabled;
    button.disabled=true;
    try{
      await onAction(action,index,event);
      if(!closed && action==='use'){
        render('addresses','<section class="panel">'+title('Address Applied')+
          '<p>Your current cart now uses this shipping address.</p>'+addressText(model.addresses[index])+
          '<div class="formend">'+btn('addresses','Addresses')+btn('cart','View Cart','accent','cart')+'</div></section>');
        app.querySelector('[data-act="cart"]').focus({preventScroll:true});
      }
    }catch(err){
      if(!closed)note.textContent=action==='use'?'Review the shipping address in your cart before continuing.':'Use the original account controls below or reopen My Account.';
    }finally{busy=false;button.disabled=was;}
  }
  render('home');
  app.addEventListener('click',click);
  return ()=>{ closed=true;app.removeEventListener('click',click);scope.replaceChildren(); };
}
// Runs in the existing Wix Ecwid store frame, alongside createAccountCart and
// mountAccount. Only the dashboard host and its shadow tree belong to this code.
;(() => {
  'use strict';
  const url = new URL(location.href), q = url.searchParams;
  const single = key => q.getAll(key).length === 1 ? q.get(key) : '';
  const device = single('deviceType');
  if (window === parent || url.origin !== 'https://wix.ecwid.com' ||
      single('viewMode') !== 'site' || single('compId') !== 'TPASection_mhdutxbi' ||
      !['desktop', 'mobile'].includes(device) ||
      !(/^\/wix\/app\/store(?:\/|$)/.test(url.pathname) ||
        device === 'mobile' && /^\/wix\/app\/mobile(?:\/|$)/.test(url.pathname))) return;
  const key = Symbol.for('magma.account.dashboard.v1');
  if (window[key]) return;
  window[key] = true;

  const ownerId = 126092259;
  const account = '.ec-store.ec-store__account-page';
  const nativeCart = account + ' .ec-store__content-wrapper > .ec-cart';
  const blocked = '.ec-store__cart-page,.ec-store__checkout-page,[data-magma-account63="guest"]';
  const proxy = 'button[data-magma-account17-proxy]';
  const enabled = el => el?.isConnected && !el.matches(':disabled,[aria-disabled="true"]');
  const clean = s => typeof s === 'string' ? s.replace(/\s+/g, ' ').trim() : '';
  const unavailable = 'Use the account controls below or reopen My Account.';
  let api, session, frame, version = 0, expectedId, suspended = false, onAccount = true;
  const valid = c => Number.isSafeInteger(c?.id) && c.id > 0 && c.ownerId === ownerId &&
    (expectedId === undefined || c.id === expectedId) && typeof c.email === 'string' &&
    /^[^\s@]+@[^\s@]+$/.test(c.email);

  function controls() {
    if (!onAccount || suspended || expectedId === null) return;
    const cart = document.querySelector(nativeCart);
    if (!cart || cart.closest(blocked) || cart.matches('.ec-cart--anonymous') ||
        cart.querySelector('.ec-login-form,.ec-cart-step--signin')) return;
    const side = cart.querySelector('.ec-cart__sidebar');
    const identity = side?.querySelector('.ec-cart__account-info .ec-cart-step--email');
    const body = cart.querySelector('.ec-cart__body');
    const logout = side?.querySelector(proxy) || [...(side?.querySelectorAll('a,button') || [])]
      .find(el => /^sign out$/i.test(clean(el.textContent)));
    if (!identity || !body || !enabled(logout)) return;
    const edit = identity.querySelector('.ec-cart-step__change a,a.ec-cart-step__change');
    return { cart, identity, side, body, logout, edit };
  }

  function readCustomer() {
    return new Promise((resolve, reject) => {
      const failure = () => { clearTimeout(timer); reject(new Error(unavailable)); };
      const timer = setTimeout(failure, 8000);
      try {
        if (api.getOwnerId && Number(api.getOwnerId()) !== ownerId) return failure();
        api.Customer.get(c => {
          clearTimeout(timer);
          if (valid(c)) resolve(c);
          else failure();
        });
      } catch { failure(); }
    });
  }

  function profileFor(c, identity) {
    // During account switches the sidebar can still show the previous customer.
    const email = clean(c.email);
    const textNode = identity.querySelector('[data-magma-account63-profile-email],.ec-cart-step__text');
    const shown = clean([...(textNode?.childNodes || [])]
      .filter(n => !n.matches?.('.ec-cart-step__change,button')).map(n => n.textContent).join(' '));
    const visibleEmail = shown.match(/[^\s@]+@[^\s@]+/u)?.[0];
    if (visibleEmail && visibleEmail.toLowerCase() !== email.toLowerCase()) throw new Error(unavailable);
    const heading = clean(identity.querySelector('[data-magma-account19-name],.ec-cart-step__title')?.textContent);
    const name = clean(c.name) || (/@|^(?:e-?mail(?: address)?|guest|account|your name|name)$/i.test(heading) ? '' : heading);
    const [given, ...family] = name.split(' ');
    const first = clean(c.firstName) || given, last = clean(c.lastName) || family.join(' ');
    return { first, last, display: clean(c.displayName) || [first,last].filter(Boolean).join(' '), email };
  }

  function savedAddress({ person }, index) {
    const [line1, ...unit] = (person.street || '').split(/\r?\n/);
    return { label: 'Address ' + (index + 1), recipient: clean(person.name),
      line1: clean(line1), line2: clean(unit.join(' ')), city: clean(person.city),
      state: clean(person.stateOrProvinceCode), zip: clean(person.postalCode),
      country: clean(person.countryCode || person.countryName), phone: clean(person.phone) };
  }

  function favorites(side) {
    const saved = new Map();
    for (const img of side.querySelectorAll('.ec-cart-step--favorites a img')) {
      const src = img.currentSrc || img.getAttribute('src');
      if (!src) continue;
      let u;
      try { u = new URL(src, location.href); } catch { continue; }
      if (u.protocol !== 'https:' || u.username || u.password ||
          !/^(?:d2j6dbq0eux0bg\.cloudfront\.net|(?:[a-z0-9-]+\.)*ecwid\.com|static\.wixstatic\.com)$/.test(u.hostname)) continue;
      const link = img.closest('a');
      const name = clean(link.title || link.getAttribute('aria-label') || img.alt || img.title);
      // Native product links can all carry the same javascript:; placeholder.
      saved.set(u.href, { name: name || 'Saved item', image: u.href });
    }
    return [...saved.values()];
  }

  function release() {
    ++version;
    cancelAnimationFrame(frame);
    frame = 0;
    if (!session) return;
    const old = session;
    session = null;
    old.cart.dispose();
    old.host.remove();
    try { if (typeof old.cleanup === 'function') old.cleanup(); } catch {}
  }

  function show(target, focus = target) {
    target.scrollIntoView({ block: 'center', inline: 'nearest' });
    focus?.focus({ preventScroll: true });
  }

  async function openDetails(native) {
    const { edit, identity } = native;
    if (!enabled(edit) || !/^edit(?: (?:account|profile|details|email))?$/i.test(clean(edit.textContent)))
      throw new Error(unavailable);
    const popup = '.ec-popup,[role="dialog"],.ecwid-popup';
    const open = new Set([...document.querySelectorAll(popup)].filter(el => el.getClientRects().length));
    show(identity, edit);
    edit.click();
    // The native editor can appear asynchronously. Never fill, submit or save it.
    for (let i = 0; i < 20; i++) {
      const root = document.querySelector(nativeCart);
      if (!root || root.closest(blocked) || root.matches('.ec-cart--anonymous') ||
          !onAccount || suspended || expectedId === null) return;
      const scopes = [root.querySelector('.ec-cart__account-info'),
        ...[...document.querySelectorAll(popup)].filter(el => !open.has(el))].filter(Boolean);
      const field = scopes
        .flatMap(scope => [...scope.querySelectorAll('input:not([type]),input[type="text"],input[type="email"]')])
        .find(el => enabled(el) && !el.readOnly && el.getClientRects().length && !el.closest('[aria-hidden="true"]'));
      if (field) {
        if (!document.activeElement?.matches('input,textarea,select')) show(field);
        return;
      }
      await new Promise(ok => setTimeout(ok, 50));
    }
    throw new Error(unavailable);
  }

  function handler(binding, entries) {
    return async (action, index, event) => {
      const active = () => session === binding && binding.host.isConnected &&
        controls()?.cart === binding.native && event instanceof MouseEvent && event.isTrusted;
      if (!active() || !event.currentTarget || event.type !== 'click') throw new Error(unavailable);
      try {
        if (['wishlist', 'cart', 'manage'].includes(action))
          return await binding.cart.open(event, action === 'manage' ? 'addresses' : action);
        if (action === 'use' && Number.isSafeInteger(index) && entries[index])
          return await binding.cart.useAddress(event, entries[index]);
        const customer = await readCustomer(), now = controls();
        if (!active() || customer.id !== binding.id) throw new Error(unavailable);
        if (action === 'orders') {
          const focus = now.body.querySelector('[data-magma-account17-action="details"]') ||
            now.body.querySelector('[tabindex],a[href]');
          show(now.body, focus || now.body);
        } else if (action === 'details') {
          await openDetails(now);
        } else if (action === 'logout') {
          now.logout.click();
        } else throw new Error(unavailable);
      } catch {
        throw new Error(action === 'use' ? 'Check your shipping address at checkout before continuing.' : unavailable);
      }
    };
  }

  async function refresh() {
    frame = 0;
    const native = controls();
    if (!native) { release(); return; }
    const token = ++version;
    let cart;
    try {
      const customer = await readCustomer();
      if (token !== version || controls()?.cart !== native.cart) return;
      cart = createAccountCart(api, { ownerId, customerId: customer.id });
      const entries = await cart.addresses();
      const now = controls();
      if (token !== version || now?.cart !== native.cart) { cart.dispose(); return; }
      const orders = now.body.querySelectorAll('.ec-confirmation .ec-cart__order');
      const favoriteCount = clean(now.side.querySelector('.ec-cart-step--favorites [data-magma-account19-fav-count]')?.textContent)
        .match(/^(\d+)\s+items?$/i);
      const model = { profile: profileFor(customer, now.identity), addresses: entries.map(savedAddress),
        wishlist: favorites(now.side), wishlistCount: favoriteCount ? Number(favoriteCount[1]) : null,
        orderCount: orders.length || null };
      release();
      const host = document.createElement('div');
      host.setAttribute('data-mh-account-dashboard', '');
      const binding = { host, native: native.cart, cart, id: customer.id };
      session = binding;
      native.cart.before(host);
      try { binding.cleanup = mountAccount(host, model, handler(binding, entries)); }
      catch { release(); }
    } catch {
      cart?.dispose();
      if (token === version) release();
    }
  }

  function schedule() {
    if (!frame && !suspended && onAccount && expectedId !== null) frame = requestAnimationFrame(refresh);
  }
  const watched = account + ',.ec-cart,.ec-cart__sidebar,.ec-cart__account-info,.ec-cart-step--email,' +
    '.ec-cart-step--favorites,.ec-cart__body,.ec-confirmation,.ec-cart__order,' + proxy;
  const personal = '.ec-cart-step--email,.ec-cart-step--favorites';
  const observer = new MutationObserver(records => {
    if (session && (!session.host.isConnected || session.native !== controls()?.cart)) {
      release();
      schedule();
      return;
    }
    if (records.some(r => {
      const el = r.target.nodeType === 1 ? r.target : r.target.parentElement;
      if (r.type === 'attributes' && r.attributeName === 'class')
        return el?.matches(account + ',.ec-cart') && !!el.closest(account);
      if (el?.closest(account) && el.closest(personal)) return true;
      if (r.type !== 'childList') return r.attributeName === 'data-magma-account63' && el?.matches(account);
      const nodes = [...r.addedNodes, ...r.removedNodes];
      return nodes.some(n => !n.hasAttribute?.('data-mh-account-dashboard') &&
        (n.matches?.(watched) || n.querySelector?.(watched)));
    })) schedule();
  });
  function watch() {
    observer.disconnect();
    if (!suspended && onAccount && document.body) {
      observer.observe(document.body, { subtree: true, childList: true, characterData: true,
        attributes: true, attributeFilter: ['class','data-magma-account63','src','alt','title','aria-label'] });
      schedule();
    }
  }
  function logout() {
    expectedId = null;
    release();
    observer.disconnect();
  }
  function bind(tries = 0) {
    api = window.Ecwid;
    if (!api?.OnSetProfile?.add || !api.OnPageLoaded?.add || !api.Customer?.get || !document.body) {
      if (tries < 80) setTimeout(() => bind(tries + 1), 250);
      return;
    }
    api.OnSetProfile.add(c => {
      if (!c) { logout(); return; }
      release();
      expectedId = c.id;
      watch();
    });
    api.OnPageLoad?.add?.(() => { onAccount = false; release(); observer.disconnect(); });
    api.OnPageLoaded.add(page => {
      onAccount = ['ACCOUNT_SETTINGS','ACCOUNT_ROOT','ORDERS','ACCOUNT'].includes(page?.type);
      release();
      watch();
    });
    document.addEventListener('click', e => {
      if (!session) return;
      const el = e.target?.closest?.('button,a');
      if (el && session.native.contains(el) &&
          (el.matches(proxy) || /^sign out$/i.test(clean(el.textContent)))) logout();
    }, true);
    addEventListener('pagehide', () => { suspended = true; release(); observer.disconnect(); });
    addEventListener('pageshow', () => { suspended = false; watch(); });
    watch();
  }
  bind();
})();
// Optional prefill in the cart only. A normal checkout does not require it.
// Never update any address until the signed-in customer confirms their choice.
;(() => {
  const u=new URL(location.href), q=u.searchParams;
  if(parent===window||parent!==top||u.origin!=='https://wix.ecwid.com'||
     !/^\/wix\/app\/(?:store|mobile)(?:\/|$)/.test(u.pathname)||
     q.get('compId')!=='TPASection_mhdutxbi'||q.get('viewMode')!=='site'||
     !['desktop','mobile'].includes(q.get('deviceType'))||window.__mhCartAddressBookV1)return;
  window.__mhCartAddressBookV1=true;
  const selector='.ec-store__cart-page:not(.ec-store__checkout-page) .ec-cart-step--email.ec-cart-step--current .ec-cart__email #ec-cart-email-input';
  let age=0,binding=null,timer,settle,api,blocked=false;
  const normalized=s=>String(s||'').trim().toLowerCase();
  function reset(){
    ++age;
    clearTimeout(timer);clearTimeout(settle);
    if(binding){binding.cart.dispose();binding.el.remove();binding=null;}
  }
  function eligible(input,customer){
    return !blocked && input.isConnected && input.matches(selector) &&
      customer.ownerId===126092259 && Number.isSafeInteger(customer.id) && customer.id>0 &&
      typeof customer.email==='string' && customer.email.includes('@') &&
      normalized(input.value)===normalized(customer.email);
  }
  function start(){
    const input=document.querySelector(selector);
    if(!input||blocked||!api?.Cart?.setAddress){reset();return;}
    if(binding?.el.isConnected && binding.input===input && normalized(input.value)===binding.email)return;
    reset();
    const token=age;
    api.Customer.get(async c=>{
      if(!c||token!==age||!eligible(input,c))return;
      const cart=createAccountCart(api,{ownerId:126092259,customerId:c.id});
      let addresses;
      try {addresses=(await cart.addresses()).filter(a=>a.person.name&&a.person.street&&a.person.city&&(a.person.countryName||a.person.countryCode));}
      catch {cart.dispose();return;}
      if(!addresses.length||token!==age||!eligible(input,c)){cart.dispose();return;}
      const el=document.createElement('div');
      el.setAttribute('data-mh-delivery-picker','');
      const slot=el.attachShadow({mode:'open'});
      slot.innerHTML='<style>:host{display:block;max-width:100%;margin:8px 0;color:#f8f7fb;font:500 13px/1.55 Sora,Arial,sans-serif}*{box-sizing:border-box}summary{cursor:pointer;color:#ff7794;line-height:38px}section{display:grid;gap:10px;padding:12px;background:#19171e;border:1px solid #433039;border-radius:13px}select,button{background:#110f15;color:#fff;border:1px solid #51434a;font:500 16px Sora,Arial,sans-serif;border-radius:9px;min-width:0;max-width:100%;min-height:44px;padding:6px 9px}button{background:linear-gradient(#641529,#2e121d);border-color:#ed254f;font-size:13px;cursor:pointer}button:disabled{opacity:.55}p{margin:0;color:#cdc8cf;overflow-wrap:anywhere}:focus-visible{outline:2px solid #fa5577;outline-offset:2px}</style><details><summary>Use a saved shipping address</summary><section><select aria-label="Saved shipping address"><option value="">Choose an address</option></select><p class="chosen"></p><button type="button" disabled>Use This Address</button><p role="status">This will replace the shipping address in your current cart.</p></section></details>';
      const menu=slot.querySelector('select'),chosen=slot.querySelector('.chosen'),button=slot.querySelector('button'),notice=slot.querySelector('[role=status]');
      addresses.forEach(({person:p},i)=>menu.add(new Option([p.street.split('\n')[0],p.city].join(', '),String(i))));
      menu.onchange=()=>{
        const p=addresses[menu.selectedIndex-1]?.person;
        chosen.textContent=p?[p.name,p.street,p.city,p.stateOrProvinceCode,p.postalCode,p.countryCode].filter(Boolean).join(', '):'';
        notice.textContent='This will replace the shipping address in your current cart.';
        button.disabled=!p;
      };
      button.onclick=async event=>{
        if(!event.isTrusted || token!==age || !el.isConnected || !eligible(input,c)){reset();return;}
        const selected=addresses[menu.selectedIndex-1];if(!selected)return;
        button.disabled=true;menu.disabled=true;notice.textContent='Applying address…';
        try{
          await cart.useAddress(event,selected);
          if(token===age)notice.textContent='Address applied. Review your delivery details at checkout.';
        }catch{
          if(token===age)notice.textContent='Review your shipping address at checkout before continuing.';
        }finally{menu.disabled=false;}
      };
      binding={el,cart,input,email:normalized(c.email)};
      input.closest('.ec-cart__email').after(el);
    });
  }
  function revisit(){
    if(blocked)return;
    clearTimeout(timer);clearTimeout(settle);
    timer=setTimeout(start,330);settle=setTimeout(start,1900);
  }
  function bind(n=0){
    api=window.Ecwid;
    if(!api?.Customer?.get||!api.OnPageLoaded?.add||!api.OnSetProfile?.add){
      if(n<65)setTimeout(()=>bind(n+1),300);return;
    }
    api.OnPageLoad?.add?.(reset);
    api.OnPageLoaded.add(()=>{reset();if(document.querySelector(selector))revisit();});
    api.OnSetProfile.add(c=>{reset();blocked=!c;if(!blocked&&document.querySelector(selector))revisit();});
    api.OnCartChanged?.add?.(()=>{if(!binding?.el.isConnected&&document.querySelector(selector))revisit();});
    document.addEventListener('input',e=>{if(e.target?.matches?.(selector)){reset();revisit();}},true);
    addEventListener('pagehide',reset);
    addEventListener('pageshow',()=>{if(document.querySelector(selector))revisit();});
    if(document.querySelector(selector))revisit();
  }
  bind();
})();

})();

// Native store actions only. Never relay order details, session tokens or credentials.
;(()=>{
 const u=new URL(location.href), q=u.searchParams;
 const single=k=>q.getAll(k).length===1?q.get(k):null;
 if(window===parent||parent!==top||u.origin!=='https://wix.ecwid.com'||
    !/^\/wix\/app\/(?:store|mobile)(?:\/|$)/.test(u.pathname)||
    single('compId')!=='TPASection_mhdutxbi'||single('viewMode')!=='site'||
    !['mobile','desktop'].includes(single('deviceType'))||window.__mhAccountSession)return;
 window.__mhAccountSession=true;
 const actions=['orders','wishlist','logout'];
 let pending=false;
 const owner=126092259;
 addEventListener('message',event=>{
  if(event.source!==parent||event.origin!=='https://www.magmahookah.com'||
     event.data?.kind!=='mh-customer-action-1'||event.ports.length!==1)return;
  const {action,nonce,digest}=event.data, port=event.ports[0], api=window.Ecwid;
  const done=outcome=>{port.postMessage(outcome);port.close();};
  if(!actions.includes(action)||pending||!api?.Customer?.get||
     !/^[a-f0-9-]{36}$/.test(nonce)||!/^[a-f0-9]{64}$/.test(digest)||
     Number(api.getOwnerId?.())!==owner||
     document.querySelector('.ec-store__cart-page,.ec-store__checkout-page')||
     !document.querySelector('.ec-store__account-page'))return done('unavailable');
  pending=true;
  let timer,finished=false;
  function finish(v){if(finished)return;finished=true;clearTimeout(timer);pending=false;done(v);}
  timer=setTimeout(()=>finish('unavailable'),6000);
  try{
   api.Customer.get(async c=>{
    try{
     if(finished)return;
     if(!c)return finish('guest');
     if(c.ownerId!==owner||!Number.isSafeInteger(c.id)||c.id<=0||!c.email)return finish('unavailable');
     const data=new TextEncoder().encode(nonce+'|'+c.email.trim().toLowerCase());
     const hashed=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)),v=>v.toString(16).padStart(2,'0')).join('');
     if(finished)return;
     if(hashed!==digest)return finish('different');
     api.Customer.get(active=>{
      try{
       if(finished)return;
       if(!active||active.id!==c.id||active.ownerId!==owner||active.email!==c.email||
          document.querySelector('.ec-store__cart-page,.ec-store__checkout-page'))return finish('different');
       if(action==='logout')return api.Customer.signOut(ok=>finish(ok===true?'ok':'unavailable'));
       if(action==='wishlist')api.openPage('account/favorites');
       else (document.querySelector('.ec-cart__body')||document.querySelector('.ec-store__account-page'))?.scrollIntoView({block:'start'});
       finish('ok');
      }catch{finish('unavailable');}
     });
    }catch{finish('unavailable');}
   });
  }catch{finish('unavailable');}
 });
})();

// Optional handoff from the signed-in first-party dashboard. Never sign a guest
// in, set the cart email, submit checkout, or change the billing address.
;(() => {
  'use strict';
  const site = 'https://www.magmahookah.com', owner = 126092259;
  const protocol = 'mh:shipping-address:1';
  const selector = '.ec-store__cart-page:not(.ec-store__checkout-page) .ec-cart-step--email.ec-cart-step--current .ec-cart__email #ec-cart-email-input';
  const validFrame = () => {
    const u = new URL(location.href), p = u.searchParams;
    const exact = k => p.getAll(k).length === 1 && p.get(k);
    return parent !== window && parent === top && u.origin === 'https://wix.ecwid.com' &&
      exact('viewMode') === 'site' && exact('compId') === 'TPASection_mhdutxbi' &&
      ['desktop','mobile'].includes(exact('deviceType')) &&
      (/^\/wix\/app\/store(?:\/|$)/.test(u.pathname) ||
        (exact('deviceType') === 'mobile' && /^\/wix\/app\/mobile(?:\/|$)/.test(u.pathname)));
  };
  const guard = Symbol.for(protocol);
  if (!validFrame() || window[guard]) return;
  window[guard] = true;
  const normalize = s => typeof s === 'string' ? s.trim().toLowerCase() : '';
  const positive = n => Number.isSafeInteger(n) && n > 0;
  const ensure = condition => { if (!condition) throw new Error('Cart unavailable'); };
  function shippingPerson(a) {
    for (const [name, size] of Object.entries({ recipient:180, line1:180, line2:180, city:90,
      state:90, zip:20, country:2, phone:40 })) {
      const v = a?.[name];
      ensure(typeof v === 'string' && v.length <= size && !/[\u0000-\u001f\u007f]/.test(v) &&
        (v.trim() || name === 'line2' || name === 'phone'));
    }
    ensure(/^[A-Z]{2}$/.test(a.country));
    if (a.country === 'US' || a.country === 'CA') ensure(/^[A-Z]{2}$/.test(a.state));
    return { name: a.recipient, street: [a.line1, a.line2].filter(Boolean).join('\n'),
      city: a.city, stateOrProvinceCode: a.state, postalCode: a.zip, countryCode: a.country, phone: a.phone };
  }
  let active, boundApi;
  addEventListener('pagehide', () => active?.stop());
  addEventListener('message', event => {
    if (event.source !== parent || event.origin !== site || !validFrame() ||
        event.data?.type !== protocol || !/^[0-9a-f-]{36}$/.test(event.data.id)) return;
    const id = event.data.id, api = window.Ecwid;
    const {port1:port, port2} = new MessageChannel();
    parent.postMessage({ type: protocol + ':connected', id }, site, [port2]);
    if (active || !api?.Cart?.get || !api.Cart.setAddress || !api.Customer?.get || !api.OnSetProfile?.add) {
      port.postMessage({ type: 'declined' }); port.close(); return;
    }
    const deadline = Date.now() + 14000;
    let phase = 'new', signedId, cartId, proof;
    const stop = (ok = false) => {
      if (active?.stop !== stop) return;
      active = null;
      clearTimeout(timer);
      port.postMessage({ type: ok ? 'applied' : 'declined' });
      port.close();
    };
    active = { stop };
    const timer = setTimeout(() => stop(), 14000);
    if (boundApi !== api) {
      boundApi = api;
      api.OnSetProfile.add(() => { if (api === window.Ecwid) active?.stop(); });
    }
    function check() {
      ensure(active?.stop === stop && Date.now() < deadline && validFrame() && window.Ecwid === api &&
        (!api.getOwnerId || Number(api.getOwnerId()) === owner) &&
        !document.querySelector('.ec-store__checkout-page'));
    }
    async function inspect() {
      check();
      const [c, cart] = await Promise.all([
        new Promise(ok => api.Customer.get(ok)), new Promise(ok => api.Cart.get(ok))
      ]);
      const email = normalize(c?.email);
      ensure(c?.ownerId === owner && positive(c.id) && /^[^\s@]+@[^\s@]+$/.test(email));
      ensure(typeof cart?.cartId === 'string' && cart.cartId.trim() && Array.isArray(cart.items) &&
        cart.items.some(item => positive(item?.quantity) && positive(item.product?.id)));
      ensure([cart.email, cart.customerEmail].every(v => v == null || (typeof v === 'string' &&
        (!v.trim() || normalize(v) === email))));
      if (signedId !== undefined) ensure(c.id === signedId && cart.cartId === cartId);
      signedId = c.id; cartId = cart.cartId;
      const bytes = new TextEncoder().encode(id + '\n' + email);
      const expected = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
      ensure(expected.every((x,i) => x === proof[i]));
      check();
      return email;
    }
    // Cart.get() does not guarantee a checkout email. Only a matching current
    // native cart input confirms the shopper has not entered another email.
    function matchingInput(email) {
      check();
      const inputs = document.querySelectorAll(selector);
      ensure(inputs.length <= 1);
      const input = inputs[0];
      if (!input || !normalize(input.value)) return false;
      ensure(input instanceof HTMLInputElement && normalize(input.value) === email &&
        input.validity.valid && input.getAttribute('aria-invalid') !== 'true' && document.activeElement !== input);
      return true;
    }
    port.onmessageerror = () => stop();
    port.onmessage = async ({ data }) => {
      try {
        if (phase === 'new' && data?.type === 'verify') {
          phase = 'checking';
          proof = data.proof;
          ensure(proof instanceof Uint8Array && proof.length === 32);
          const email = await inspect();
          if (!document.querySelector('.ec-store__cart-page')) {
            ensure(document.querySelector('.ec-store__account-page') && api.openPage);
            api.openPage('cart');
          }
          while (!matchingInput(email)) await new Promise(ok => setTimeout(ok, 100));
          ensure(matchingInput(await inspect()));
          phase = 'ready';
          port.postMessage({ type: 'ready' });
        } else if (phase === 'ready' && data?.type === 'apply') {
          phase = 'applying';
          const person = shippingPerson(data.shipping);
          ensure(matchingInput(await inspect()));
          api.Cart.setAddress(person, () => stop(true), () => stop());
        } else stop();
      } catch { stop(); }
    };
  });
})();
