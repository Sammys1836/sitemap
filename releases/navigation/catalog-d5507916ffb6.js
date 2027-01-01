// Keep Wix Classic mobile, desktop and early navigation in sync with the catalog.
(() => {
  'use strict';
  const d=document, base='comp-kn7dbgzt', phone='MENU_AS_CONTAINER_EXPANDABLE_MENU';
  if (self!==top || location.origin!=='https://www.magmahookah.com' || d.getElementById('mh-menu-catalog')) return;
  const style=d.createElement('style');
  style.id='mh-menu-catalog';
  style.textContent=`
    #MENU_AS_CONTAINER_EXPANDABLE_MENU [data-mh-category-logo] {position:relative!important}
    #MENU_AS_CONTAINER_EXPANDABLE_MENU [data-mh-category-logo]::after {
      content:"";position:absolute;left:6px;top:50%;transform:translateY(-50%);
      width:27px;height:26px;background:var(--mh-category-logo) center/contain no-repeat;
      pointer-events:none;mix-blend-mode:screen
    }
    html[data-mh-landscape] #MENU_AS_CONTAINER_EXPANDABLE_MENU [data-mh-category-logo]::after {width:14px;left:2px}
  `;
  if(d.head)d.head.append(style);else d.addEventListener("DOMContentLoaded",()=>d.head.append(style),{once:true});
  const images={204798011:'6084847200',209706299:'6475742805',203726006:'6476862366'};
  const destinations={
    191486349:'Hookahs',191487105:'Adalya-250G',191485071:'Blackburn-100G',
    191485087:'Bonche-30G',202794501:'Deus-200G',191485088:'Serbetli-250G',
    192286381:'Severnyi-100G',192289080:'Vadra-250G',192745571:'Hookah-Pumps',
    192299514:'Foil-%26-Pokers-Punchers',203726006:'Conceptic-Design-Hookahs'
  };
  const href=(slug,id)=>location.origin+'/online-store/'+slug+'-c'+id;
  const category=a=>a.pathname.match(/-c(\d+)\/?$/)?.[1];
  function update(list, mobile=false, dynamic=false){
    const links=new Map();
    for (const a of list.querySelectorAll(':scope > li a[href]')) {
      let id=category(a);
      if (mobile && a.pathname.endsWith('-p849815777') && /Conceptic Design Hookahs/i.test(a.textContent)) id='203726006';
      if (!id) continue;
      if(mobile && destinations[id] && a.href!==href(destinations[id],id)) a.href=href(destinations[id],id);
      if(mobile && id==='192242651' && a.textContent.trim()==='Etnernal Smoke')a.textContent='Eternal Smoke';
      links.set(id,a);
    }
    function add(ref,id,slug,label,before=false){
      const anchor=links.get(ref);
      if (!anchor || links.has(id)) return;
      const sample=anchor.closest('li');
      if(sample.parentElement!==list)return;
      const row=sample.cloneNode(true);
      row.removeAttribute('id');row.removeAttribute('data-index');row.removeAttribute('data-testid');
      row.dataset.mhDestination=id;
      row.querySelectorAll('[id]').forEach(el=>el.removeAttribute('id'));
      row.querySelectorAll('[data-mh-mark]').forEach(el=>{el.removeAttribute('data-mh-mark');el.removeAttribute('style')});
      const a=row.querySelector('a');
      a.href=href(slug,id);
      a.removeAttribute('aria-current');
      (a.querySelector('p')||a).textContent=label;
      if(dynamic)row.dataset.listposition='dropCenter';
      sample[before?'before':'after'](row);
      links.set(id,a);
    }
    add('195771034','204798011','SATYR-Tobacco-100G','SATYR Tobacco');
    add('192212502','209706299','Starway-100G','Starway');
    add('192288970','192288965','Baskets','Baskets',true);
    add('192299514','192298605','Tongs','Tongs');
    if(mobile){
      add('191487105','191136590','Hookah-Shisha-Tobacco','All Shisha Tobacco',true);
      for(const [id,file] of Object.entries(images)){
        const wrap=links.get(id)?.closest('[data-testid=linkWrapper]');
        if(!wrap || wrap.dataset.mhCategoryLogo===id)continue;
        wrap.dataset.mhCategoryLogo=id;
        wrap.style.setProperty('--mh-category-logo','url("https://d2j6dbq0eux0bg.cloudfront.net/images/126092259/categories/'+id+'/'+file+'.png")');
      }
    }
  }
  function sync(){
    const m=d.getElementById(phone);
    if(m){
      for(const ul of m.querySelectorAll(':scope > ul > li > ul')) update(ul,true);
      const hookahs=m.querySelector(':scope > ul > li > [data-testid=itemWrapper] a[href$="-c191486349"]');
      if(hookahs && hookahs.href!==href('Hookahs','191486349'))hookahs.href=href('Hookahs','191486349');
    }
    const items=d.getElementById(base+'itemsContainer');
    if(items)for(const ul of items.querySelectorAll(':scope > li > ul'))update(ul);
    const panel=d.getElementById(base+'moreContainer');
    if(panel){
      for(const row of panel.querySelectorAll(':scope > [data-mh-destination]')){
        const ref=row.dataset.mhDestination==='209706299'?'192212502':row.dataset.mhDestination==='204798011'?'195771034':'192288970';
        if(!panel.querySelector('a[href$="-c'+ref+'"]'))row.remove();
      }
      update(panel,false,true);
    }
  }
  const roots='#'+phone+',#'+base;
  new MutationObserver(records=>{
    if(records.some(r=>r.target.closest?.(roots)||[...r.addedNodes].some(n=>n.nodeType===1&&(n.matches(roots)||n.querySelector(roots)))))sync();
  }).observe(d,{childList:true,subtree:true});
  sync();
  addEventListener('pageshow',sync);
})();
