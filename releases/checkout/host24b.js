(()=>{
 if(self!==top||location.origin!=='https://www.magmahookah.com')return;
 const type='mh:checkout-ux-24',origin='https://wix.ecwid.com',slot='#TPASection_mhdutxbi',find=()=>document.querySelector(slot+'>iframe');
 for(const dest of [origin,'https://sitemap.magmahookah.com','https://app.ecwid.com']){if(document.head){const l=document.createElement('link');l.rel='preconnect';l.href=dest;document.head.append(l)}}
 const style=document.createElement('style');
 style.textContent=`
 html:is([data-mh-settle],[data-mh-waiting]) #TPASection_mhdutxbi#TPASection_mhdutxbi::before{content:var(--mh-wait,"Preparing checkout…")!important;display:flex!important;align-items:center;justify-content:center;box-sizing:border-box;min-height:84px!important;background:linear-gradient(135deg,#251b22,#151319)!important;color:#fff!important;border:1px solid #47313a!important;border-radius:16px!important;font:500 15px/1.55 Sora,Arial,sans-serif!important}
 @media(min-width:981px){
 html[data-mh-flow-route] #comp-mi6mning:not(:has(.mh-direct-search))>iframe{border-radius:24px;opacity:0;animation:mhSearchShow 0s 4s forwards}
 html[data-mh-flow-route] #comp-mi6mning:not(:has(.mh-direct-search))::before{content:"Search products and brands…";position:absolute;inset:0;display:flex;align-items:center;pointer-events:none;box-sizing:border-box;padding:0 18px;background:linear-gradient(105deg,#33232a,#23161c);color:#e2d7dc;border:1px solid #664453;border-radius:24px;font:400 12px Sora,Arial,sans-serif;animation:mhSearchHide 0s 4s forwards}
 @keyframes mhSearchShow{to{opacity:1}}@keyframes mhSearchHide{to{opacity:0}}
 }
 html[data-mh-flow-route] #SITE_HEADER .mh-direct-search{background-color:#21161c!important;border-radius:24px!important;min-height:32px}
 html[data-mh-flow-route] #SITE_HEADER .mh29-tools{min-height:24px}
 html[data-mh-flow-route] #TPASection_mhdutxbi{min-height:calc(100svh - 165px)!important}
 html[data-mh-flow-route] #TPASection_mhdutxbi:empty::before{content:"Loading…" ;display:block;color:white;background:#20181f;border-radius:14px;padding:24px;text-align:center;font:500 15px Sora,Arial,sans-serif}
 `;
 if(document.documentElement)(document.head||document.documentElement).append(style);else addEventListener("DOMContentLoaded",()=>document.head.append(style),{once:true});
 let pending=false;
 function send(){
  pending=false;
  const f=find();
  if(!document.documentElement)return;document.documentElement.toggleAttribute('data-mh-flow-route',/^\/online-store\/(cart|checkout)(\/|$)/.test(location.pathname));
  if(!f?.contentWindow||!location.pathname.startsWith('/online-store'))return;
  const bar=document.querySelector('#SITE_HEADER')?.getBoundingClientRect();
  const pad=bar&&bar.top<=1?Math.min(innerHeight*.4,Math.max(0,bar.bottom)):0;
  f.contentWindow.postMessage({type,y:Math.round(pad+8-f.getBoundingClientRect().top),h:innerHeight-pad},origin)
 }
 function schedule(){if(!pending){pending=true;requestAnimationFrame(send)}}
 addEventListener('message',e=>{if(e.origin===origin&&e.source===find()?.contentWindow&&[type,'mh:checkout-fit'].includes(e.data?.type))schedule()});
 addEventListener('scroll',()=>{if(location.pathname.includes('/checkout'))schedule()},{passive:true});
 for(const event of ['resize','load','pageshow','popstate'])addEventListener(event,schedule,{passive:true});
 window.navigation?.addEventListener('currententrychange',schedule);schedule()
})();
