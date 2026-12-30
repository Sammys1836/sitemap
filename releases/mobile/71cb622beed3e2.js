(()=>{
'use strict';
const by=id=>document.getElementById(id),phone=()=>!!by('mh-mobile-v1')&&top===window&&location.origin==='https://www.magmahookah.com'&&(document.body.classList.contains('device-mobile-optimized')||document.documentElement.classList.contains('device-mobile-optimized'));
if(!phone()||by('mh-phone-home'))return;
const theme=document.createElement('style');theme.id='mh-phone-home';
theme.textContent="#comp-mw3uy104[data-mh-hero] :is(#comp-mwkr0buw,#comp-mwkr35sc,#comp-mwkr4p02),#bgLayers_comp-mw3uy104:has(.mh-volcano)>:not(.mh-volcano){visibility:hidden!important;pointer-events:none!important}\n#comp-mw3uy104 :is(#comp-mw3ve30e,#comp-mw3vjcqx) a{display:flex!important;align-items:center!important;justify-content:center!important;box-sizing:border-box!important;min-height:44px!important;border-radius:8px!important;touch-action:manipulation;box-shadow:0 4px 15px #0004}\n#comp-mw3uy104 #comp-mw3ve30e a{background:#ff1044!important;border:1px solid #ff1044!important}\n#comp-mw3uy104 #comp-mw3vjcqx a{background:#100c10d9!important;border:1px solid #ff315a!important}\n#comp-mw3uy104 :is(#comp-mw3ve30e,#comp-mw3vjcqx) a:active{background:#bc0b34!important}\n#comp-mw3uy104 .mh-volcano{position:absolute;inset:0;z-index:1;overflow:hidden;background:#030102;pointer-events:none;isolation:isolate}\n#comp-mw3uy104 .mh-volcano::before{content:\"\";position:absolute;inset:0;background:linear-gradient(#000 1%,#060103 31%,#0d010400 68%,transparent 88%,#060607 100%),url(https://static.wixstatic.com/media/0415ee_7f96b0d8b7e84125a969392a91cb485c~mv2.webp) 84% bottom/auto 65% no-repeat}\n#comp-mw3uy104 .mh-art{position:absolute;inset:auto 0 0;height:49%;display:flex;justify-content:center;align-items:end;container-type:size}\n#comp-mw3uy104 .composition{position:relative;width:min(100%,138cqh);aspect-ratio:1.38}\n#comp-mw3uy104 .piece{position:absolute;filter:drop-shadow(0 5px 3px #0009)}\n#comp-mw3uy104 .piece img{display:block;width:100%;height:auto;object-fit:contain}\n#comp-mw3uy104 .piece.pipe{width:51%;left:9%;bottom:10%}\n#comp-mw3uy104 .piece.xkah{width:41%;left:40%;bottom:6%}\n#comp-mw3uy104 .piece.cup{width:30%;left:2%;bottom:1%}\n#comp-mw3uy104 .piece.cosmo{width:25%;left:72%;bottom:6%}\n#comp-mw3uy104 .piece.onmo{width:17.5%;left:72.175%;bottom:6%;transform:translateY(-60.82417377407762%)}\n#comp-lsvsgiwx{background:linear-gradient(#060607,#111114 24%,#0d0d10 68%,#050506)!important}\n@supports not (width:1cqh){#comp-mw3uy104 .composition{width:100%;max-width:320px}}";document.head.append(theme);
theme.textContent+="\n/* Mobile navigation and quick actions. Keep the Wix controls and focus order. */\n#SITE_HEADER[data-mh-phone] #MENU_AS_CONTAINER_TOGGLE::before{\n width:44px;height:44px;border-radius:50%;\n background:radial-gradient(circle,#ffffff0c 0 52%,#ffffff20 53% 55%,transparent 56%);\n}\n#SITE_HEADER[data-mh-phone] #MENU_AS_CONTAINER_TOGGLE[aria-label^=\"Close\"]::before{\n background:radial-gradient(circle,#ff214922 0 52%,#ff436962 53% 55%,transparent 56%);\n}\n#SITE_HEADER[data-mh-phone] #MENU_AS_CONTAINER_TOGGLE>div>div>div{background-color:#ff345f!important}\n#SITE_HEADER[data-mh-phone] #bgLayers_MENU_AS_CONTAINER{background:transparent!important;backdrop-filter:none;-webkit-backdrop-filter:none}\n#MENU_AS_CONTAINER::before{\n content:'';position:absolute;inset:60px 0 0;pointer-events:none;\n background:radial-gradient(ellipse 95% 290px at 0 0,#b80c393d,transparent),linear-gradient(152deg,#0d0c12a8,#060609cf);\n -webkit-backdrop-filter:blur(15px) saturate(135%);backdrop-filter:blur(15px) saturate(135%)\n}\n#inlineContentParent-MENU_AS_CONTAINER{\n clip-path:inset(60px 0 0);scroll-padding-block:72px 16px;scrollbar-width:none;overscroll-behavior-y:contain\n}\n#inlineContentParent-MENU_AS_CONTAINER::-webkit-scrollbar{display:none}\n#MENU_AS_CONTAINER_EXPANDABLE_MENU{\n left:12px!important;width:calc(100% - 24px)!important;margin:74px 0 calc(24px + env(safe-area-inset-bottom))!important;\n box-sizing:border-box;border-radius:19px;\n background:linear-gradient(135deg,#ffffff13,transparent 32%,#ffffff04 78%,#ffffff09),linear-gradient(155deg,#202028b8,#100f14df);\n border:1px solid #ffffff26;border-top-color:#ffffff40;box-shadow:inset 0 1px #ffffff0a,0 14px 38px #0006;\n}\n#MENU_AS_CONTAINER_EXPANDABLE_MENU>ul{padding:5px!important;box-sizing:border-box}\n#MENU_AS_CONTAINER_EXPANDABLE_MENU li{background:transparent!important;border:0!important}\n#MENU_AS_CONTAINER_EXPANDABLE_MENU [data-testid=itemWrapper]{border-radius:13px;transition:background-color .14s}\n#MENU_AS_CONTAINER_EXPANDABLE_MENU>ul>li>[data-testid=itemWrapper]{min-height:50px!important;align-items:center}\n#MENU_AS_CONTAINER_EXPANDABLE_MENU>ul>li+li{border-top:1px solid #ffffff12!important}\n#MENU_AS_CONTAINER_EXPANDABLE_MENU>ul>li>[data-testid=itemWrapper] [data-testid=linkWrapper]{\n height:50px!important;color:#e3dfe7;min-width:0\n}\n#MENU_AS_CONTAINER_EXPANDABLE_MENU>ul>li>[data-testid=itemWrapper] .wixui-vertical-menu__item-label{\n padding-inline:46px 3px!important;line-height:50px!important;height:50px!important;\n font-size:16px!important;letter-spacing:-.02em;color:#fbfaff!important;box-sizing:border-box!important;width:100%!important\n}\n#MENU_AS_CONTAINER_EXPANDABLE_MENU>ul>li>[data-testid=itemWrapper] [data-testid=linkWrapper]::before{\n content:'';position:absolute;top:50%;transform:translateY(-50%);left:13px;width:20px;height:20px;\n background:currentColor;-webkit-mask:var(--mh-icon) center/contain no-repeat;mask:var(--mh-icon) center/contain no-repeat;pointer-events:none\n}\n#MENU_AS_CONTAINER_EXPANDABLE_MENU>ul>li:is([aria-current=page],:has(>[data-testid=itemWrapper] button[aria-expanded=true]))>[data-testid=itemWrapper]{\n background:transparent;box-shadow:none\n}\n#MENU_AS_CONTAINER_EXPANDABLE_MENU li[aria-current=page]>[data-testid=itemWrapper] :is([data-testid=linkWrapper],.wixui-vertical-menu__item-label){color:#ff5579!important}\n#MENU_AS_CONTAINER_EXPANDABLE_MENU [data-testid=itemWrapper]:active{background-color:#ffffff12!important}\n#MENU_AS_CONTAINER_EXPANDABLE_MENU [data-testid=expandablemenu-toggle]{min-height:44px;min-width:44px;justify-content:center!important;align-items:center!important;touch-action:manipulation;background:radial-gradient(circle,#ffffff0c 0 39%,#ffffff18 40% 42%,transparent 43%)!important}\n#MENU_AS_CONTAINER_EXPANDABLE_MENU [data-testid=expandablemenu-toggle][aria-expanded=true]{background:radial-gradient(circle,#ff104425 0 39%,#ff315955 40% 42%,transparent 43%)!important}\n#MENU_AS_CONTAINER_EXPANDABLE_MENU .wixui-vertical-menu__arrow{margin:0!important}\n#MENU_AS_CONTAINER_EXPANDABLE_MENU .wixui-vertical-menu__arrow svg{fill:#ff5174!important}\n#MENU_AS_CONTAINER_EXPANDABLE_MENU .wixui-vertical-menu__submenu{background:transparent;border-radius:12px}\n#MENU_AS_CONTAINER_EXPANDABLE_MENU .wixui-vertical-menu__submenu .wixui-vertical-menu__item-label{padding-left:37px!important;color:#e6e3eb!important;font-size:14px!important}\n#MENU_AS_CONTAINER_EXPANDABLE_MENU :is(a,button,[tabindex]):focus-visible{outline:2px solid #ff6684!important;outline-offset:-3px!important;border-radius:12px}\n#QUICK_ACTION_BARactionsContainer{\n background:linear-gradient(167deg,#ffffff0e,transparent 77%),#09090ec4!important;\n border-radius:16px 16px 0 0;box-shadow:inset 0 1px #ffffff30,0 -6px 17px #0003;\n -webkit-backdrop-filter:blur(13px) saturate(145%);backdrop-filter:blur(13px) saturate(145%)\n}\n#QUICK_ACTION_BARactionsContainer>[data-quick-action=action]{background:transparent!important;border-radius:14px;touch-action:manipulation}\n#QUICK_ACTION_BARactionsContainer>[data-quick-action=action]:active{background:#ff265322!important}\n#QUICK_ACTION_BARactionsContainer [data-quick-action=text]{font:400 11px/19px wfont_770f4e_885724ebd1e1481a8ae3c059a13d3454,Sora,Arial,sans-serif!important;color:#f2f1f5!important}\n#comp-mw3uy104 .mh-mcopy a{background:linear-gradient(152deg,#ffffff16,transparent 65%),#19151e99;border-color:#ff55798a;border-radius:13px;box-shadow:inset 0 1px #ffffff18,0 4px 14px #0004}\n#comp-mw3uy104 .mh-mcopy a:first-child{background:linear-gradient(150deg,#e10c40,#c40834);border-color:#ff4761}\n#comp-mw3uy104 .mh-mcopy a:active{background:#a10731}\n#comp-mx66o8ry>.wixui-box{background:radial-gradient(ellipse at 100% 0,#ff24551c,transparent 65%),linear-gradient(145deg,#25242cd6,#101015e0)!important;box-shadow:inset 0 0 0 1px #ffffff17,inset 0 1px #fff2;border-radius:16px}\n@media(prefers-reduced-transparency:reduce){\n #MENU_AS_CONTAINER::before,#MENU_AS_CONTAINER_EXPANDABLE_MENU,#QUICK_ACTION_BARactionsContainer{background:#101015!important;backdrop-filter:none;-webkit-backdrop-filter:none}\n}\n#MENU_AS_CONTAINER_EXPANDABLE_MENU>ul>li[data-testid=\"MENU_AS_CONTAINER_EXPANDABLE_MENU-0\"]{--mh-icon:url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22black%22%20stroke-width%3D%221.65%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M3%2010%2012%203l9%207v10a1%201%200%200%201-1%201h-5v-7H9v7H4a1%201%200%200%201-1-1Z%22%2F%3E%3C%2Fsvg%3E\")}\n#MENU_AS_CONTAINER_EXPANDABLE_MENU>ul>li[data-testid=\"MENU_AS_CONTAINER_EXPANDABLE_MENU-1\"]{--mh-icon:url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22black%22%20stroke-width%3D%221.65%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M9%203h6l-1%204h-4ZM6%207h12m-6%200v6m-2%200h4l1%203q5%206-3%206t-3-6Zm4%200q6%201%206-6V4%22%2F%3E%3C%2Fsvg%3E\")}\n#MENU_AS_CONTAINER_EXPANDABLE_MENU>ul>li[data-testid=\"MENU_AS_CONTAINER_EXPANDABLE_MENU-2\"]{--mh-icon:url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22black%22%20stroke-width%3D%221.65%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M20%203C19%207%2023%2017%2014%2020S1%2014%206%209C9%206%2015%207%2020%203ZM3%2022%2015%2011%22%2F%3E%3C%2Fsvg%3E\")}\n#MENU_AS_CONTAINER_EXPANDABLE_MENU>ul>li[data-testid=\"MENU_AS_CONTAINER_EXPANDABLE_MENU-3\"]{--mh-icon:url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22black%22%20stroke-width%3D%221.65%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M3%205h18l-1%204c-1%203-4%203-5%205l1%206H8l1-6c-1-2-4-2-5-5ZM5%209h14%22%2F%3E%3C%2Fsvg%3E\")}\n#MENU_AS_CONTAINER_EXPANDABLE_MENU>ul>li[data-testid=\"MENU_AS_CONTAINER_EXPANDABLE_MENU-4\"]{--mh-icon:url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22black%22%20stroke-width%3D%221.65%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M12%202%203%207v10l9%205%209-5V7ZM3%207l9%205%209-5m-9%205v10M7.5%204.5l9%205%22%2F%3E%3C%2Fsvg%3E\")}\n#MENU_AS_CONTAINER_EXPANDABLE_MENU>ul>li[data-testid=\"MENU_AS_CONTAINER_EXPANDABLE_MENU-5\"]{--mh-icon:url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22black%22%20stroke-width%3D%221.65%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M5%204h14l2%205H3Zm-1%205v11h16V9m-11%204h6%22%2F%3E%3C%2Fsvg%3E\")}\n#MENU_AS_CONTAINER_EXPANDABLE_MENU>ul>li[data-testid=\"MENU_AS_CONTAINER_EXPANDABLE_MENU-6\"]{--mh-icon:url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22black%22%20stroke-width%3D%221.65%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M3%2017a9%209%200%200%201%2018%200ZM2%2020h20M12%208V4m-2%200h4%22%2F%3E%3C%2Fsvg%3E\")}\n#MENU_AS_CONTAINER_EXPANDABLE_MENU>ul>li[data-testid=\"MENU_AS_CONTAINER_EXPANDABLE_MENU-7\"]{--mh-icon:url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22black%22%20stroke-width%3D%221.65%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M21.5%2012a9.5%209.5%200%201%201-19%200%209.5%209.5%200%201%201%2019%200ZM12%2011v6m0-10v.3%22%2F%3E%3C%2Fsvg%3E\")}";
theme.textContent+="#QUICK_ACTION_BAR #QUICK_ACTION_BARactionsContainer :is(#comp-mjh8eq80,#comp-mjhazy4l),#QUICK_ACTION_BAR #QUICK_ACTION_BARactionsContainer :is(#comp-mjh8eq80,#comp-mjhazy4l) [data-quick-action]{background:none!important;box-shadow:none!important}\n#QUICK_ACTION_BAR :is(#comp-mjh8eq80,#comp-mjhazy4l) [data-quick-action=icon] svg{visibility:hidden!important}\n#QUICK_ACTION_BAR :is(#comp-mjh8eq80,#comp-mjhazy4l) [data-quick-action=icon]::before{content:\"\";position:absolute;inset:0;pointer-events:none;background:var(--mh63-art) center/20px 20px no-repeat!important}\n#comp-mjh8eq80{--mh63-art:url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%23ff2453%22%20stroke-width%3D%221.85%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M2%203h3l3.1%2012h11l2.5-9H6m2%205h12%22%2F%3E%3Ccircle%20cx%3D%229%22%20cy%3D%2220%22%20r%3D%221.35%22%2F%3E%3Ccircle%20cx%3D%2218%22%20cy%3D%2220%22%20r%3D%221.35%22%2F%3E%3C%2Fsvg%3E\")}\n#comp-mjhazy4l{--mh63-art:url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%23ff2453%22%20stroke-width%3D%221.85%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M6%202.8H4.5c-1.4%200-2.2%201-2%202.5%201.1%208.3%207.5%2015%2016%2016.2%201.5.2%202.6-.7%202.6-2.1v-2.8c0-.8-.5-1.5-1.3-1.7l-3.3-.9a2%202%200%200%200-1.9.5L13%2016a16%2016%200%200%201-5-5l1.5-1.6a2%202%200%200%200%20.5-1.9l-1-3.3a2%202%200%200%200-2-1.4Z%22%2F%3E%3C%2Fsvg%3E\")}\n#QUICK_ACTION_BAR #comp-mjh8eq80[data-mh-units]::after{content:attr(data-mh-units);position:absolute;top:3px;left:calc(50% + 4px);display:grid;place-items:center;height:16px;min-width:16px;max-width:27px;padding:0 3px;box-sizing:border-box;border-radius:12px;pointer-events:none;background:#db083c;color:white;box-shadow:0 0 0 1.5px #18141cc7;letter-spacing:-.02em;font:700 10px/16px Sora,Arial,sans-serif;z-index:2}\n#QUICK_ACTION_BAR #comp-mjh8eq80[data-mh-units=\"99+\"]::after{font-size:9px}";
// Wix mobile starts with a 320px viewport and may replace it on hydration.
// Keep the latest Wix viewport for portrait. Never lock pinch zoom.
function enableLandscape(){
 const root=document.documentElement,sideways=matchMedia('(orientation: landscape)');
 const flexible='width=device-width, initial-scale=1, user-scalable=yes, viewport-fit=cover';
 const fixed=/(?:^|[,;\s])width\s*=\s*(?:320(?:\.0+)?|device-width)(?:[;,\s]|$)/i;
 const originals=new WeakMap();
 let pending=0,settle=0,previous=false,previousFixed='';
 function rotated(){
   const short=Math.min(screen.width,screen.height),long=Math.max(screen.width,screen.height);
   if(!(short<=540&&long>=480&&long<=1100))return false;
   // Safari often keeps screen.width in portrait coordinates.
   if(typeof window.orientation==='number'&&Math.abs(window.orientation)===90)return true;
   if(screen.orientation?.type?.startsWith('landscape'))return true;
   if(screen.width>screen.height&&sideways.matches)return true;
   if(!sideways.matches)return false;
   const focus=document.activeElement;
   if(focus?.matches('input,textarea,select,[contenteditable=true],iframe')||window.visualViewport?.height<innerHeight*.72)return previous;
   if(screen.orientation?.type?.startsWith('portrait')||window.orientation===0||Math.abs(window.orientation)===180)return false;
   return true;
 }
 function apply(){
   pending=0;
   const active=rotated(),changed=active!==previous;
   previous=active;
   if(root.hasAttribute('data-mh-landscape')!==active)root.toggleAttribute('data-mh-landscape',active);
   const metas=document.head.querySelectorAll('meta[name="viewport" i]');
   for(const meta of metas){
     const value=meta.content;
     if(active&&value!==flexible&&fixed.test(value)){
       previousFixed=value;
       originals.set(meta,value);
       meta.content=flexible;
     }else if(!active&&value===flexible&&(originals.has(meta)||changed&&previousFixed)){
       meta.content=originals.get(meta)||previousFixed;
       originals.delete(meta);
     }
   }
   if(active){
     // Keep the two Wix widgets inside both safe edges after rotating.
     const header=document.querySelector('#SITE_HEADER[data-mh-phone]');
     const padding=header?parseFloat(getComputedStyle(header).paddingRight)||0:0;
     const room=root.clientWidth-2*padding;
     root.toggleAttribute('data-mh-stack',room<654);
   }else root.removeAttribute('data-mh-stack');
   if(changed)queue();
 }
 function schedule(){if(!pending)pending=requestAnimationFrame(apply)}
 function rotate(){schedule();clearTimeout(settle);settle=setTimeout(schedule,320)}
 addEventListener('resize',schedule,{passive:true});
 addEventListener('orientationchange',rotate);
 addEventListener('pageshow',rotate);
 window.visualViewport?.addEventListener('resize',schedule,{passive:true});
 sideways.addEventListener?.('change',rotate);
 screen.orientation?.addEventListener?.('change',rotate);
 new MutationObserver(records=>{
   if(records.some(r=>r.target.name==='viewport'||[...r.addedNodes].some(n=>n.nodeType===1&&n.matches('meta[name="viewport" i]'))))schedule();
 }).observe(document.head,{childList:true,subtree:true,attributes:true,attributeFilter:['name','content']});
 apply();
}

theme.textContent+="\n/* Sideways phones only. Keep Wix's other fixed-layout sections centered. */\nhtml[data-mh-landscape]{\n --mh-head:48px;\n --mh-inset:max(env(safe-area-inset-left,0px),env(safe-area-inset-right,0px));\n --mh-foot:calc(46px + env(safe-area-inset-bottom,0px));\n scroll-padding-block:calc(var(--mh-head) + 8px) calc(var(--mh-foot) + 8px);\n}\nhtml[data-mh-landscape] :is(#SITE_CONTAINER,#main_MF,#site-root,#masterPage){\n width:100%!important;max-width:100%!important;min-width:0!important;left:0!important;box-sizing:border-box!important\n}\nhtml[data-mh-landscape] #masterPage{grid-template-columns:minmax(0,1fr)!important}\nhtml[data-mh-landscape] :is(#SITE_FOOTER,#PAGES_CONTAINER){\n width:min(100%,320px)!important;justify-self:center!important;left:0!important;margin-inline:auto!important\n}\nhtml[data-mh-landscape] #SITE_HEADER[data-mh-phone]{\n width:100%!important;min-height:var(--mh-head)!important;height:var(--mh-head)!important;\n padding-right:var(--mh-inset)!important;padding-left:var(--mh-inset)!important\n}\nhtml[data-mh-landscape] #SITE_HEADER[data-mh-phone] :is(#comp-kmwas38r,#comp-kmwas3aw,#comp-mx4iow5j){\n min-width:0!important;width:100%!important;max-width:none!important;left:0!important;\n min-height:0!important;height:var(--mh-head)!important;margin:0!important\n}\nhtml[data-mh-landscape] #SITE_HEADER[data-mh-phone] :is([data-mesh-id$=inlineContent],[data-mesh-id$=inlineContent-gridContainer]){\n width:100%!important;min-width:0!important;left:0!important;grid-template-columns:minmax(0,1fr)!important\n}\nhtml[data-mh-landscape] #SITE_HEADER[data-mh-phone] [data-mh-word]{left:calc(50% - 112px)!important;margin-block:0!important}\nhtml[data-mh-landscape] #SITE_HEADER[data-mh-phone] [data-mh-toggle]{left:calc(100% - 48px)!important;margin-block:8px!important}\nhtml[data-mh-landscape] #SITE_HEADER[data-mh-phone] [data-mh-word] a.mh-home{inset:3px 0!important}\nhtml[data-mh-landscape] #SITE_HEADER[data-mh-phone] #MENU_AS_CONTAINER{\n width:100%!important;left:0!important;right:0!important;top:0!important;height:100vh!important;height:100dvh!important\n}\nhtml[data-mh-landscape] #MENU_AS_CONTAINER::before{top:var(--mh-head)}\nhtml[data-mh-landscape] #container-MENU_AS_CONTAINER{width:100%!important;height:100%!important}\nhtml[data-mh-landscape] #inlineContentParent-MENU_AS_CONTAINER{\n width:100%!important;height:100%!important;min-height:0!important;overflow-y:auto!important;\n clip-path:inset(var(--mh-head) 0 0);scroll-padding-block:calc(var(--mh-head) + 8px) 16px\n}\nhtml[data-mh-landscape] #MENU_AS_CONTAINER_EXPANDABLE_MENU{\n left:0!important;justify-self:center!important;margin:calc(var(--mh-head) + 8px) auto calc(16px + env(safe-area-inset-bottom,0px))!important;\n width:calc(100% - 24px - 2 * var(--mh-inset))!important\n}\n@media (min-width:510px) {\n html[data-mh-landscape] #MENU_AS_CONTAINER_EXPANDABLE_MENU>ul{\n  display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr));align-items:start;column-gap:10px\n }\n html[data-mh-landscape] #MENU_AS_CONTAINER_EXPANDABLE_MENU>ul>li{width:100%!important;min-width:0!important;box-sizing:border-box}\n html[data-mh-landscape] #MENU_AS_CONTAINER_EXPANDABLE_MENU>ul>li:nth-child(2){border-top:none!important}\n}\nhtml[data-mh-landscape] #MENU_AS_CONTAINER_EXPANDABLE_MENU>ul>li>[data-testid=itemWrapper]{min-height:45px!important}\nhtml[data-mh-landscape] #MENU_AS_CONTAINER_EXPANDABLE_MENU>ul>li>[data-testid=itemWrapper] :is([data-testid=linkWrapper],.wixui-vertical-menu__item-label){\n height:45px!important;line-height:45px!important;font-size:15px!important\n}\nhtml[data-mh-landscape] #QUICK_ACTION_BAR{\n width:100%!important;left:0!important;right:0!important;height:var(--mh-foot)!important;box-sizing:border-box\n}\nhtml[data-mh-landscape] #QUICK_ACTION_BARactionsContainer{\n width:100%!important;box-sizing:border-box!important;height:var(--mh-foot)!important;padding:0 var(--mh-inset) env(safe-area-inset-bottom,0px)!important;\n display:grid!important;grid-template-columns:repeat(5,minmax(0,1fr));border-radius:13px 13px 0 0\n}\nhtml[data-mh-landscape] #QUICK_ACTION_BARactionsContainer>[data-quick-action=action]{\n height:46px!important;min-width:0!important;width:100%!important;display:flex!important;align-items:center!important;\n justify-content:center!important;padding:0!important;margin:0!important;box-sizing:border-box!important;gap:5px;flex-direction:row!important\n}\nhtml[data-mh-landscape] #QUICK_ACTION_BARactionsContainer [data-quick-action=icon]{\n width:24px!important;height:24px!important;margin:0!important;padding:0!important;flex:none;display:grid!important;place-items:center;position:relative\n}\nhtml[data-mh-landscape] #QUICK_ACTION_BARactionsContainer [data-quick-action=icon] svg{width:21px!important;height:21px!important;margin:0!important}\nhtml[data-mh-landscape] #QUICK_ACTION_BARactionsContainer [data-quick-action=text]{\n width:auto!important;height:auto!important;padding:0!important;flex:none;margin:0!important;font-size:12px!important;line-height:18px!important\n}\nhtml[data-mh-landscape] #QUICK_ACTION_BAR #comp-mjh8eq80[data-mh-units]::after{left:auto;right:calc(50% + 4px);top:2px}\n@media(max-width:535px){\n html[data-mh-landscape] #QUICK_ACTION_BARactionsContainer>[data-quick-action=action]{gap:2px}\n html[data-mh-landscape] #QUICK_ACTION_BARactionsContainer [data-quick-action=text]{font-size:11px!important}\n}\nhtml[data-mh-landscape] #PAGES_CONTAINER:has(:is(#comp-mw3uy104,#TPASection_mhdutxbi)),\nhtml[data-mh-landscape] #PAGES_CONTAINER:has(:is(#comp-mw3uy104,#TPASection_mhdutxbi)) :is(#SITE_PAGES,#c1dmp,#qxacq,#Containerc1dmp,#Containerqxacq,#comp-mw3uy104,#comp-lsvsgiwx,#comp-mhdutyt6),\nhtml[data-mh-landscape] #PAGES_CONTAINER :is(#c1dmp,#qxacq)>div:has(:is(#Containerc1dmp,#Containerqxacq)),\nhtml[data-mh-landscape] #PAGES_CONTAINER :is(#Containerc1dmp,#Containerqxacq,#comp-mhdutyt6,#comp-lsvsgiwx)>[data-mesh-id],\nhtml[data-mh-landscape] #PAGES_CONTAINER :is(#Containerc1dmp,#Containerqxacq,#comp-mhdutyt6,#comp-lsvsgiwx)>[data-mesh-id]>[data-mesh-id$=gridContainer]{\n width:100%!important;min-width:0!important;max-width:none!important;left:0!important;grid-template-columns:minmax(0,1fr)!important;box-sizing:border-box\n}\nhtml[data-mh-landscape] :is(#comp-mi6gc3yp,#comp-lsvsgix01,#comp-mjinbo8b){justify-self:center!important;left:0!important;width:320px!important}\nhtml[data-mh-landscape] #comp-mw3wtea6,html[data-mh-landscape] #TPASection_mhdutxbi{\n width:calc(100% - 2 * var(--mh-inset))!important;left:0!important;justify-self:center!important;min-width:0!important;margin-inline:auto!important\n}\nhtml[data-mh-landscape] #TPASection_mhdutxbi{\n width:calc(100% - 2 * var(--mh-inset))!important;\n margin-top:12px!important;margin-bottom:calc(38px + env(safe-area-inset-bottom,0px))!important\n}\nhtml[data-mh-landscape] #TPASection_mhdutxbi iframe{width:100%!important}\nhtml[data-mh-landscape] #comp-mw3wtea6 magma-shopping{width:100%!important;min-width:0!important;min-height:0!important}\nhtml[data-mh-landscape] #comp-mw3uy104[data-mh-hero]:has(>.mh-mcopy){\n height:clamp(210px,calc(100vh - var(--mh-head) - var(--mh-foot)),320px)!important;\n height:clamp(210px,calc(100svh - var(--mh-head) - var(--mh-foot)),320px)!important;\n min-height:0!important;overflow:clip\n}\nhtml[data-mh-landscape] #comp-mw3uy104[data-mh-hero]>.mh-mcopy{\n inset:0 auto 0 var(--mh-inset);width:calc(52% - var(--mh-inset));max-width:490px;\n padding:8px 4px 8px clamp(14px,4vw,42px);display:flex;flex-direction:column;justify-content:center;\n font-size:clamp(21px,3.9vw,34px);line-height:1.21;text-shadow:0 2px 12px #000;\n}\nhtml[data-mh-landscape] .mh-mcopy .mh-sub{margin:clamp(7px,2.5vh,13px) 0 clamp(10px,4vh,18px);font-size:clamp(12px,1.8vw,15px);line-height:1.4}\nhtml[data-mh-landscape] .mh-mcopy .mh-buttons{max-width:345px}\nhtml[data-mh-landscape] #comp-mw3uy104 .mh-mcopy a{font-size:clamp(11px,1.65vw,14px);text-shadow:none}\nhtml[data-mh-landscape] #comp-mw3uy104 .mh-volcano::before{\n background:linear-gradient(90deg,#060406ef,#050306a1 40%,transparent 69%),linear-gradient(0deg,#060607,transparent 19%),\n url(https://static.wixstatic.com/media/0415ee_7f96b0d8b7e84125a969392a91cb485c~mv2.webp) center 68%/cover no-repeat\n}\nhtml[data-mh-landscape] #comp-mw3uy104 .mh-art{inset:auto var(--mh-inset) 3% auto;width:calc(48% - var(--mh-inset));height:91%}\n@media(max-height:300px){\n html[data-mh-landscape] #comp-mw3uy104[data-mh-hero]>.mh-mcopy{font-size:clamp(20px,3.65vw,28px)}\n html[data-mh-landscape] .mh-mcopy .mh-sub{font-size:12px;margin:6px 0 10px}\n}\n@media(max-height:310px){\n html[data-mh-landscape] #comp-mw3uy104[data-mh-hero]:has(>.mh-mcopy){\n  height:clamp(138px,calc(100vh - var(--mh-head) - var(--mh-foot)),210px)!important;\n  height:clamp(138px,calc(100svh - var(--mh-head) - var(--mh-foot)),210px)!important\n }\n}\n@media(max-height:290px){\n html[data-mh-landscape] .mh-mcopy .mh-sub{display:none}\n html[data-mh-landscape] .mh-mcopy .mh-buttons{margin-top:12px}\n html[data-mh-landscape] #comp-mw3uy104[data-mh-hero]>.mh-mcopy{font-size:clamp(20px,min(3.75vw,9vh),27px)}\n}\nhtml[data-mh-landscape] #SITE_HEADER[data-mh-phone] :is(div:has(>[data-mesh-id=SITE_HEADERinlineContent]),#comp-kmwas38r>div:has(>#comp-kmwas3aw)){\n width:100%!important;max-width:100%!important;min-width:0!important;left:0!important\n}\nhtml[data-mh-landscape] #SITE_HEADER[data-mh-phone] [data-mesh-id=comp-mx4iow5jinlineContent-gridContainer]{grid-template-rows:var(--mh-head)!important}\nhtml[data-mh-landscape] #MENU_AS_CONTAINER_EXPANDABLE_MENU .wixui-vertical-menu__submenu [data-testid=linkWrapper]{\n min-height:44px!important;align-items:center\n}\nhtml[data-mh-landscape] #MENU_AS_CONTAINER_EXPANDABLE_MENU .wixui-vertical-menu__submenu .wixui-vertical-menu__item-label{\n white-space:normal!important;overflow-wrap:anywhere;line-height:1.35!important;height:auto!important\n}\n@media(max-width:595px){\n html[data-mh-landscape] #MENU_AS_CONTAINER_EXPANDABLE_MENU>ul>li>[data-testid=itemWrapper] .wixui-vertical-menu__item-label{\n  font-size:14px!important;padding-left:39px!important\n }\n}\n\nhtml[data-mh-landscape] #QUICK_ACTION_BAR #QUICK_ACTION_BARactionsContainer>[data-quick-action=separator]{display:none!important}\nhtml[data-mh-landscape] #QUICK_ACTION_BAR #QUICK_ACTION_BARactionsContainer{grid-template-rows:46px!important;grid-auto-flow:column!important;align-items:center!important}\nhtml[data-mh-landscape] #QUICK_ACTION_BAR #QUICK_ACTION_BARactionsContainer>[data-quick-action=action]{grid-row:1!important;min-height:46px!important}\n\nhtml[data-mh-landscape],html[data-mh-landscape] body.device-mobile-optimized,\nhtml.device-mobile-optimized[data-mh-landscape] body{\n width:100%!important;max-width:none!important;min-width:0!important;margin-inline:0!important;\n -webkit-text-size-adjust:100%;text-size-adjust:100%\n}\nhtml[data-mh-landscape] #SITE_HEADER[data-mh-phone] :is([data-mesh-id$=inlineContent],[data-mesh-id$=inlineContent-gridContainer]),\nhtml[data-mh-landscape] #comp-mw3wtea6,html[data-mh-landscape] #comp-mw3wtea6 magma-shopping{max-width:none!important}\nhtml[data-mh-landscape] #SITE_HEADER[data-mh-phone]::before,\nhtml[data-mh-landscape] #SITE_HEADER[data-mh-phone]::after{width:100%}\nhtml[data-mh-landscape] #SITE_HEADER[data-mh-phone] [data-mesh-id=MENU_AS_CONTAINERinlineContent]{\n height:auto!important;min-height:0!important\n}\nhtml[data-mh-landscape] #MENU_AS_CONTAINER_EXPANDABLE_MENU .wixui-vertical-menu__submenu [data-testid=linkWrapper]{\n display:flex!important;align-items:center!important\n}\nhtml[data-mh-landscape] #MENU_AS_CONTAINER_EXPANDABLE_MENU .wixui-vertical-menu__submenu .wixui-vertical-menu__item-label{\n padding-inline:18px 6px!important;font-size:14px!important;box-sizing:border-box\n}\n@media(min-width:510px){\n html[data-mh-landscape] #MENU_AS_CONTAINER_EXPANDABLE_MENU>ul>li:has(>[data-testid=itemWrapper] [aria-expanded=true]){\n   overflow:visible!important\n }\n html[data-mh-landscape] #MENU_AS_CONTAINER_EXPANDABLE_MENU>ul>li:has(>[data-testid=itemWrapper] [aria-expanded=true])>.wixui-vertical-menu__submenu:not([hidden]){\n   display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr));width:calc(200% + 10px)!important;max-width:none!important;\n   box-sizing:border-box!important;column-gap:10px;background:linear-gradient(110deg,#08070b5c,#1a161e80)!important;\n   margin-block:4px 7px!important;border:1px solid #ffffff12\n }\n html[data-mh-landscape] #MENU_AS_CONTAINER_EXPANDABLE_MENU>ul>li:nth-child(even):has(>[data-testid=itemWrapper] [aria-expanded=true])>.wixui-vertical-menu__submenu{\n   margin-left:calc(-100% - 10px)!important\n }\n html[data-mh-landscape] #MENU_AS_CONTAINER_EXPANDABLE_MENU>ul .wixui-vertical-menu__submenu>li{min-width:0}\n html[data-mh-landscape] #MENU_AS_CONTAINER_EXPANDABLE_MENU>ul:has(>li:nth-child(odd) [aria-expanded=true]):has(>li:nth-child(even) [aria-expanded=true])>li:has(>[data-testid=itemWrapper] [aria-expanded=true])>.wixui-vertical-menu__submenu{\n   width:100%!important;margin-left:0!important;grid-template-columns:1fr\n }\n}\nhtml[data-mh-landscape] #SITE_FOOTER,\nhtml[data-mh-landscape] #SITE_FOOTER :is([data-mesh-id=SITE_FOOTERinlineContent],[data-mesh-id=SITE_FOOTERinlineContent-gridContainer],#comp-mx3cssc3,magma-footer){\n width:100%!important;min-width:0!important;left:0!important;max-width:none!important;grid-template-columns:minmax(0,1fr)!important;box-sizing:border-box!important\n}\nhtml[data-mh-landscape] #SITE_FOOTER #comp-mx3cssc3{margin-bottom:calc(var(--mh-foot) + 6px)!important}\nhtml[data-mh-landscape] #SITE_FOOTER magma-footer{min-height:0!important}\n@media(min-width:660px){\n html[data-mh-landscape]:not([data-mh-stack]) #PAGES_CONTAINER #Containerc1dmp [data-mesh-id=Containerc1dmpinlineContent-gridContainer]:has(>#comp-mi6gc3yp):has(>#comp-mjinbo8b){\n   grid-template-columns:repeat(2,minmax(0,1fr))!important;grid-template-rows:auto auto auto auto!important;\n   column-gap:14px;align-items:start;background:linear-gradient(#050506,#120f14 80%,#070609)\n }\n html[data-mh-landscape]:not([data-mh-stack]) #Containerc1dmp :is(#comp-mw3uy104,#comp-lsvsgiwx){grid-column:1/-1!important}\n html[data-mh-landscape]:not([data-mh-stack]) #Containerc1dmp #comp-mi6gc3yp{grid-area:3/1!important;justify-self:end!important;align-self:end!important}\n html[data-mh-landscape]:not([data-mh-stack]) #Containerc1dmp #comp-lsvsgix01{grid-area:4/1!important;justify-self:end!important;margin-bottom:14px!important}\n html[data-mh-landscape]:not([data-mh-stack]) #Containerc1dmp #comp-mjinbo8b{grid-area:3/2/5/3!important;justify-self:start!important;align-self:center!important}\n}\n\n/* Paint to the physical edges. Keep taps clear of sensors and system gestures. */\nhtml[data-mh-landscape] #SITE_FOOTER{\n  padding-inline:var(--mh-inset)!important;background:#111!important;box-shadow:inset 0 2px #fc1545;\n}\nhtml[data-mh-landscape] #PAGES_CONTAINER #comp-mw3wtea6{width:100%!important}\nhtml[data-mh-landscape] #comp-lsvsgiwx{\n background:linear-gradient(#060607,#111114 24%,#0d0d10 68%,#060607)\n}\nhtml[data-mh-landscape] #comp-mhdutyt6{\n background:linear-gradient(90deg,#0d0c11,transparent 16%,transparent 84%,#0d0c11)\n}\nhtml[data-mh-landscape] #masterPage #MENU_AS_CONTAINER_EXPANDABLE_MENU{\n max-width:none!important\n}\nhtml[data-mh-landscape] #PAGES_CONTAINER:has(#TPASection_mhdutxbi){\n width:100%!important\n}\n";
theme.textContent+="\n/* Mobile Wix drawer. Native open, focus, link, submenu and scroll behavior stay with Wix. */\n#MENU_AS_CONTAINER::before {\n background:radial-gradient(ellipse 90% 250px at 94% 0,#90133112,transparent 75%),linear-gradient(155deg,#12121988,#08080ba6)\n}\n#MENU_AS_CONTAINER_EXPANDABLE_MENU {\n --mh-row:52px; --mh-stick:46px; --mh-icon-x:12px;\n --mh-hot:#ff4a72; --mh-edge:#ffffff14;\n background:linear-gradient(140deg,#ffffff10,transparent 40%),radial-gradient(ellipse 80% 255px at 105% -4%,#ca123527,transparent 80%),linear-gradient(155deg,#24232caf,#101015d4 70%);\n -webkit-backdrop-filter:blur(18px) saturate(145%);backdrop-filter:blur(18px) saturate(145%);\n border:1px solid #ffffff32; border-radius:23px;\n box-shadow:inset 0 1px #ffffff12,0 12px 32px #0004;\n}\nhtml[data-mh-landscape] #MENU_AS_CONTAINER_EXPANDABLE_MENU {--mh-row:48px}\n#MENU_AS_CONTAINER_EXPANDABLE_MENU>ul {padding:5px 9px!important}\n#MENU_AS_CONTAINER_EXPANDABLE_MENU>ul>li+li {border-top:1px solid var(--mh-edge)!important}\n#MENU_AS_CONTAINER_EXPANDABLE_MENU [data-testid=itemWrapper] {min-width:0; border-radius:12px}\n#MENU_AS_CONTAINER_EXPANDABLE_MENU :is([data-testid=linkWrapper],[data-testid=expandablemenu-toggle]){\n touch-action:manipulation; -webkit-tap-highlight-color:transparent;\n}\n#MENU_AS_CONTAINER_EXPANDABLE_MENU [data-testid=linkWrapper] {\n position:relative; min-width:0; min-height:44px!important; display:flex!important; align-items:center!important; box-sizing:border-box\n}\n#MENU_AS_CONTAINER_EXPANDABLE_MENU [data-testid=expandablemenu-toggle] {\n color:#c2bfc8; background:transparent!important;\n min-height:44px!important; min-width:44px!important; flex-shrink:0\n}\n#MENU_AS_CONTAINER_EXPANDABLE_MENU [data-testid=expandablemenu-toggle][aria-expanded=true]{\n background:transparent!important; color:#ff597d\n}\n#MENU_AS_CONTAINER_EXPANDABLE_MENU [data-testid=expandablemenu-toggle] .wixui-vertical-menu__arrow svg {\n fill:#c2bfc8!important\n}\n#MENU_AS_CONTAINER_EXPANDABLE_MENU [data-testid=expandablemenu-toggle][aria-expanded=true] .wixui-vertical-menu__arrow svg {\n fill:#ff597d!important\n}\n#MENU_AS_CONTAINER_EXPANDABLE_MENU [data-testid=expandablemenu-toggle]:active {background:#ff24511a!important;border-radius:12px}\n#MENU_AS_CONTAINER_EXPANDABLE_MENU .wixui-vertical-menu__item-label {\n font-family:wfont_770f4e_885724ebd1e1481a8ae3c059a13d3454,Sora,Arial,sans-serif!important;\n height:auto!important;line-height:1.35!important;white-space:normal!important;overflow-wrap:anywhere;text-align:left!important\n}\n#MENU_AS_CONTAINER #MENU_AS_CONTAINER_EXPANDABLE_MENU>ul>li>[data-testid=itemWrapper],\n#MENU_AS_CONTAINER #MENU_AS_CONTAINER_EXPANDABLE_MENU>ul>li>[data-testid=itemWrapper] [data-testid=linkWrapper] {\n min-height:var(--mh-row)!important;height:auto!important\n}\n#MENU_AS_CONTAINER #MENU_AS_CONTAINER_EXPANDABLE_MENU>ul>li>[data-testid=itemWrapper] .wixui-vertical-menu__item-label {\n padding-inline:var(--mh-stick) 3px!important; height:auto!important; line-height:1.35!important;\n font-weight:500!important;letter-spacing:-.025em!important;color:#faf9fb!important\n}\n#MENU_AS_CONTAINER_EXPANDABLE_MENU>ul>li>[data-testid=itemWrapper] [data-testid=linkWrapper]::before{\n background:var(--mh-hot);left:var(--mh-icon-x);width:21px;height:21px\n}\n/* Wix normally pins each anchor to the row's top. Let the link fill the\n   row in flow and center even a wrapped label inside the touch target. */\n#MENU_AS_CONTAINER #MENU_AS_CONTAINER_EXPANDABLE_MENU [data-testid=linkWrapper] > .wixui-vertical-menu__item-label {\n position:static!important;display:flex!important;align-self:stretch!important;\n flex:1 1 auto!important;min-width:0!important;box-sizing:border-box!important;\n align-items:center!important;justify-content:flex-start!important;\n height:auto!important;line-height:1.35!important\n}\n#MENU_AS_CONTAINER #MENU_AS_CONTAINER_EXPANDABLE_MENU>ul>li:not(:has([aria-expanded],button,.wixui-vertical-menu__arrow,ul))>[data-testid=itemWrapper] .wixui-vertical-menu__item-label {\n padding-inline-end:41px!important\n}\n/* A plain destination gets a small right chevron. Wix controls its own expand buttons. */\n#MENU_AS_CONTAINER_EXPANDABLE_MENU>ul>li:not(:has([aria-expanded],button,.wixui-vertical-menu__arrow,ul))>[data-testid=itemWrapper] [data-testid=linkWrapper]::after {\n content:'';pointer-events:none;width:7px;height:7px;position:absolute;right:21px;top:50%;margin:0;\n border:solid #c2bfc8;border-width:1.6px 1.6px 0 0;transform:translateY(-50%) rotate(45deg)\n}\n#MENU_AS_CONTAINER_EXPANDABLE_MENU>ul>li:is([aria-current=page],:has(>[data-testid=itemWrapper] :is([aria-expanded=true],[aria-current=page])))>[data-testid=itemWrapper] {\n background:transparent!important;box-shadow:none!important\n}\n#MENU_AS_CONTAINER #MENU_AS_CONTAINER_EXPANDABLE_MENU li:is([aria-current=page],:has(>[data-testid=itemWrapper] [aria-current=page]))>[data-testid=itemWrapper] .wixui-vertical-menu__item-label {\n color:#ff668a!important\n}\n/* Indicate hierarchy using size and contrast. Keep a single text column. */\n#MENU_AS_CONTAINER #MENU_AS_CONTAINER_EXPANDABLE_MENU .wixui-vertical-menu__submenu{\n background:rgba(0,0,0,.16)!important;box-shadow:none!important;border:none!important;border-radius:13px;\n padding:0!important;margin-block:0 7px!important;box-sizing:border-box!important\n}\n#MENU_AS_CONTAINER #MENU_AS_CONTAINER_EXPANDABLE_MENU .wixui-vertical-menu__submenu [data-testid=linkWrapper]>.wixui-vertical-menu__item-label{\n padding:6px 9px 6px var(--mh-stick)!important;\n min-height:44px!important;line-height:1.35!important;font-size:14px!important\n}\n#MENU_AS_CONTAINER #MENU_AS_CONTAINER_EXPANDABLE_MENU .wixui-vertical-menu__submenu [data-testid=itemWrapper]{\n min-height:44px!important;align-items:stretch!important\n}\n#MENU_AS_CONTAINER #MENU_AS_CONTAINER_EXPANDABLE_MENU .wixui-vertical-menu__submenu>li+li [data-testid=linkWrapper]{\n background:linear-gradient(#ffffff0b,#ffffff0b) var(--mh-stick) 0/calc(100% - var(--mh-stick) - 12px) 1px no-repeat!important\n}\n#MENU_AS_CONTAINER #MENU_AS_CONTAINER_EXPANDABLE_MENU>ul>li>[data-testid=itemWrapper]:active{\n background-color:#ffffff09!important\n}\n#MENU_AS_CONTAINER_EXPANDABLE_MENU .wixui-vertical-menu__submenu .wixui-vertical-menu__item-label {\n color:#d1cdd6!important; font-weight:400!important;letter-spacing:-.01em\n}\n#MENU_AS_CONTAINER_EXPANDABLE_MENU .wixui-vertical-menu__submenu [data-testid=linkWrapper] {height:auto!important}\n#MENU_AS_CONTAINER_EXPANDABLE_MENU .wixui-vertical-menu__submenu [data-testid=itemWrapper]:active {background-color:#ffffff0d}\n@media(max-width:595px){\n html[data-mh-landscape] #MENU_AS_CONTAINER_EXPANDABLE_MENU {--mh-icon-x:6px;--mh-stick:33px}\n html[data-mh-landscape] #MENU_AS_CONTAINER_EXPANDABLE_MENU>ul {padding-inline:5px!important}\n}\n@media(prefers-reduced-motion:no-preference) {\n @keyframes mh-menu-68 {from{opacity:.65;translate:0 -4px}to{opacity:1;translate:0 0}}\n #MENU_AS_CONTAINER_EXPANDABLE_MENU>ul>li:has(>[data-testid=itemWrapper] [aria-expanded=true])>.wixui-vertical-menu__submenu:not([hidden])>li>[data-testid=itemWrapper] {\n  animation:mh-menu-68 .2s cubic-bezier(.2,.74,.36,1)\n }\n #MENU_AS_CONTAINER_EXPANDABLE_MENU .wixui-vertical-menu__arrow svg{transition:fill .2s ease}\n}\n@media(prefers-reduced-transparency:reduce){\n #MENU_AS_CONTAINER::before,#MENU_AS_CONTAINER_EXPANDABLE_MENU{background:#141419!important;-webkit-backdrop-filter:none;backdrop-filter:none}\n}\n/* Use the approved artwork with the native Wix item IDs. */\n#MENU_AS_CONTAINER_EXPANDABLE_MENU>ul>li[data-testid=\"MENU_AS_CONTAINER_EXPANDABLE_MENU-0\"]{--mh-icon:url(\"data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22black%22 stroke-width=%221.65%22 stroke-linecap=%22round%22 stroke-linejoin=%22round%22%3E%3Cpath d=%22M3 10 12 2l9 8v11h-6v-7H9v7H3Z%22/%3E%3C/svg%3E\")}\n#MENU_AS_CONTAINER_EXPANDABLE_MENU>ul>li[data-testid=\"MENU_AS_CONTAINER_EXPANDABLE_MENU-1\"]{--mh-icon:url(\"data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22black%22 stroke-width=%221.65%22 stroke-linecap=%22round%22 stroke-linejoin=%22round%22%3E%3Cpath d=%22M8 2h8l-2 4h-4ZM5 7h14m-7 0v7m-3 0h6l4 6q.3 1-1 1H6q-1.3 0-1-1ZM9 11h6m-2 0c6-5 11 3 7 6M7 18h6%22/%3E%3C/svg%3E\")}\n#MENU_AS_CONTAINER_EXPANDABLE_MENU>ul>li[data-testid=\"MENU_AS_CONTAINER_EXPANDABLE_MENU-2\"]{--mh-icon:url(\"data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22black%22 stroke-width=%221.65%22 stroke-linecap=%22round%22 stroke-linejoin=%22round%22%3E%3Cpath d=%22M5 19C0 5 14 6 21 2c0 13-5 19-16 17ZM3 22 16 9m-6 6h5m-5 0v-4%22/%3E%3C/svg%3E\")}\n#MENU_AS_CONTAINER_EXPANDABLE_MENU>ul>li[data-testid=\"MENU_AS_CONTAINER_EXPANDABLE_MENU-3\"]{--mh-icon:url(\"data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22black%22 stroke-width=%221.65%22 stroke-linecap=%22round%22 stroke-linejoin=%22round%22%3E%3Cpath d=%22M2 5h20c-1 6-4 8-8 9l2 6H8l2-6C6 13 3 11 2 5ZM4 9h16%22/%3E%3C/svg%3E\")}\n#MENU_AS_CONTAINER_EXPANDABLE_MENU>ul>li[data-testid=\"MENU_AS_CONTAINER_EXPANDABLE_MENU-4\"]{--mh-icon:url(\"data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22black%22 stroke-width=%221.65%22 stroke-linecap=%22round%22 stroke-linejoin=%22round%22%3E%3Cpath d=%22M12 22C4 22 1 14 8 8q0 4 2 4 4-4 1-10c7 4 10 11 8 15q-2 5-7 5ZM9 21q-1-4 4-7 4 6-1 8%22/%3E%3C/svg%3E\")}\n#MENU_AS_CONTAINER_EXPANDABLE_MENU>ul>li[data-testid=\"MENU_AS_CONTAINER_EXPANDABLE_MENU-5\"]{--mh-icon:url(\"data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22black%22 stroke-width=%221.65%22 stroke-linecap=%22round%22 stroke-linejoin=%22round%22%3E%3Cpath d=%22M4 7H20l1 14H3ZM8 9V6a4 4 0 1 1 8 0v3%22/%3E%3C/svg%3E\")}\n\n/* The live links, cart badge, link listeners and native menu visibility belong to Wix. */\nhtml{\n --mh-dock-h:68px;--mh-dock-gap:10px;--mh-dock-side:12px;\n --mh-dock-inset:max(env(safe-area-inset-left,0px),env(safe-area-inset-right,0px));\n --mh-foot:calc(var(--mh-dock-h) + var(--mh-dock-gap) + env(safe-area-inset-bottom,0px));\n scroll-padding-bottom:calc(var(--mh-foot) + 8px)\n}\nhtml[data-mh-landscape]{\n --mh-dock-h:54px;--mh-dock-gap:7px;--mh-dock-side:clamp(12px,3.1vw,36px);\n --mh-dock-inset:var(--mh-inset);--mh-foot:calc(var(--mh-dock-h) + var(--mh-dock-gap) + env(safe-area-inset-bottom,0px))\n}\nhtml:not([data-mh-landscape]) #SITE_FOOTER #comp-mx3cssc3{margin-bottom:calc(var(--mh-foot) + 6px)!important}\nhtml #QUICK_ACTION_BAR{\n width:100%!important;left:0!important;right:0!important;bottom:0!important;margin:0 auto!important;\n box-sizing:border-box!important;height:var(--mh-foot)!important;pointer-events:none!important;\n padding:0 calc(var(--mh-dock-side) + var(--mh-dock-inset))!important;overflow:visible!important;\n background:transparent!important;box-shadow:none!important;border:0!important\n}\nhtml #QUICK_ACTION_BAR::before{content:\"\";position:absolute;pointer-events:none;inset:-28px 0 0;background:linear-gradient(transparent,#07070991 85%,#070709d9)}\nhtml #QUICK_ACTION_BAR #QUICK_ACTION_BARactionsContainer{\n display:grid!important;position:relative!important;grid-template-columns:repeat(5,minmax(0,1fr))!important;\n grid-template-rows:1fr!important;grid-auto-flow:column;align-items:center;box-sizing:border-box!important;\n width:100%!important;max-width:850px!important;margin:0 auto!important;gap:0!important;padding:4px!important;\n height:var(--mh-dock-h)!important;min-height:0!important;overflow:visible!important;\n border:1px solid #ffffff26!important;border-radius:25px;pointer-events:auto;\n box-shadow:inset 0 1px #ffffff10,0 12px 30px #0008,0 3px 8px #0005;\n background:linear-gradient(135deg,#ffffff0d,#ffffff03 54%,#f622480a),#131318b8!important;\n -webkit-backdrop-filter:blur(22px) saturate(170%);backdrop-filter:blur(22px) saturate(170%)\n}\n#QUICK_ACTION_BAR #QUICK_ACTION_BARactionsContainer>[data-quick-action=separator]{display:none!important}\nhtml #QUICK_ACTION_BAR #QUICK_ACTION_BARactionsContainer>[data-quick-action=action]{\n display:flex!important;position:relative!important;align-items:center!important;justify-content:center!important;\n box-sizing:border-box!important;min-width:0!important;min-height:44px!important;height:100%!important;width:100%!important;\n padding:0!important;margin:0!important;gap:4px;flex-direction:column!important;overflow:visible!important;\n border-radius:20px;touch-action:manipulation;-webkit-tap-highlight-color:transparent\n}\n#QUICK_ACTION_BAR #QUICK_ACTION_BARactionsContainer [data-quick-action=icon]{\n display:grid!important;place-items:center;width:24px!important;height:24px!important;position:relative;flex:none;margin:0!important;padding:0!important\n}\n#QUICK_ACTION_BAR #QUICK_ACTION_BARactionsContainer [data-quick-action=icon] svg{width:22px!important;height:22px!important;margin:0!important}\n#QUICK_ACTION_BAR #QUICK_ACTION_BARactionsContainer [data-quick-action=text]{\n width:auto!important;height:auto!important;flex:none;padding:0!important;margin:0!important;\n font-size:11px!important;font-weight:500!important;line-height:14px!important;letter-spacing:-.02em;white-space:nowrap\n}\n#QUICK_ACTION_BAR #comp-mjh8eq80[data-mh-units]::after{top:2px;left:calc(50% + 5px)}\n#QUICK_ACTION_BAR #QUICK_ACTION_BARactionsContainer>[data-quick-action=action]:focus-visible{outline:2px solid #ff7496;outline-offset:-2px}\n#QUICK_ACTION_BAR #QUICK_ACTION_BARactionsContainer>[data-quick-action=action]:is([data-mh-current],:active,[aria-current=page])::before{\n content:\"\";position:absolute;inset:0;pointer-events:none;border-radius:inherit;background:radial-gradient(ellipse at top,#ff1a5145,transparent 96%)\n}\n#QUICK_ACTION_BAR #QUICK_ACTION_BARactionsContainer>[data-quick-action=action]:is([data-mh-current],:active,[aria-current=page]) [data-quick-action=text]::before{\n content:\"\";position:absolute;top:-4px;left:calc(50% - 14px);pointer-events:none;width:28px;height:2px;\n border-radius:5px;background:#ff164c;box-shadow:0 0 9px 2px #ff164c9c\n}\n#QUICK_ACTION_BAR #QUICK_ACTION_BARactionsContainer [data-quick-action=text]{position:static!important}\nhtml[data-mh-landscape] #QUICK_ACTION_BAR #QUICK_ACTION_BARactionsContainer{border-radius:19px}\nhtml[data-mh-landscape] #QUICK_ACTION_BAR #QUICK_ACTION_BARactionsContainer>[data-quick-action=action]{flex-direction:row!important;gap:6px;border-radius:15px}\nhtml[data-mh-landscape] #QUICK_ACTION_BAR #QUICK_ACTION_BARactionsContainer [data-quick-action=text]{font-size:clamp(11px,1.8vw,13px)!important;line-height:18px!important}\nhtml[data-mh-landscape] #QUICK_ACTION_BAR #comp-mjh8eq80[data-mh-units]::after{left:auto;right:calc(50% + 5px);top:0}\n@media(max-width:600px){\n html[data-mh-landscape] #QUICK_ACTION_BAR #QUICK_ACTION_BARactionsContainer>[data-quick-action=action]{gap:2px}\n html[data-mh-landscape] #QUICK_ACTION_BAR #QUICK_ACTION_BARactionsContainer [data-quick-action=icon]{width:20px!important}\n}\n@media(prefers-reduced-transparency:reduce){\n html #QUICK_ACTION_BAR #QUICK_ACTION_BARactionsContainer{background:#151519!important;-webkit-backdrop-filter:none;backdrop-filter:none}\n}\nhtml[data-mh-buy68] #QUICK_ACTION_BAR,html[data-mh-dock-off] #QUICK_ACTION_BAR{display:none!important}\n\n\n#mh-offer68[hidden]{display:none!important}\n#mh-offer68{\n position:fixed;z-index:48;box-sizing:border-box;display:flex;align-items:center;justify-content:center;gap:7px;\n \n background:linear-gradient(145deg,#ffffff19,transparent 43%,#ff315211),#11111ab0;\n -webkit-backdrop-filter:blur(18px) saturate(165%);backdrop-filter:blur(18px) saturate(165%);\n box-shadow:inset 0 1px #ffffff1c,0 8px 30px #0008,0 1px 6px #0005;\n border:1px solid #ffffff38;border-radius:23px;\n inset:auto calc(8px + var(--mh-dock-inset,0px)) calc(8px + env(safe-area-inset-bottom,0px));\n padding:7px\n}\n#mh-offer68>*{\n display:flex;align-items:center;justify-content:center;color:white;text-decoration:none;box-sizing:border-box;\n min-height:46px;background:transparent;border:0;border-radius:13px;padding:0 8px;cursor:pointer;\n font:500 13px/1.3 wfont_770f4e_885724ebd1e1481a8ae3c059a13d3454,Sora,Arial,sans-serif;touch-action:manipulation\n}\n#mh-offer68 .mh-discard68{\n position:relative;z-index:1;pointer-events:auto!important;touch-action:manipulation;\n appearance:none;-webkit-appearance:none;user-select:none;-webkit-user-select:none;\n flex:0 0 46px;width:46px;min-height:46px;padding:0;border-radius:0;\n font:24px/1 Arial,sans-serif;color:#f7f6fa;-webkit-tap-highlight-color:transparent\n}\n#mh-offer68 .mh-discard68::before{\n content:'';position:absolute;inset:5px;border-radius:50%;border:1px solid #ffffff30;\n background:#ffffff0b;pointer-events:none\n}\n#mh-offer68 .mh-discard68:active::before{background:#ffffff23}\n#mh-offer68 .mh-cart68{background:#ffffff08;border:1px solid #ffffff30;min-width:58px}\n#mh-offer68 .mh-add68{flex:1;max-width:385px;background:linear-gradient(155deg,#ff194d,#d40739);box-shadow:inset 0 1px #ffffff40;font-weight:600}\n#mh-offer68>*:focus-visible{outline:2px solid #fff}\nhtml[data-mh-landscape] #mh-offer68{padding-block:5px;gap:12px;bottom:calc(5px + env(safe-area-inset-bottom,0px))}\nhtml[data-mh-landscape] #mh-offer68 .mh-add68{font-size:15px}\n@media(max-width:365px){#mh-offer68 .mh-add68{font-size:12px}#mh-offer68{gap:4px}}\n\n\n#mh-offer68 .mh-cart68{background:linear-gradient(145deg,#ffffff12,#ffffff06);box-shadow:inset 0 1px #ffffff10}\n#mh-offer68 .mh-add68{box-shadow:inset 0 1px #ffffff55,inset 0 0 0 1px #ffffff1a}\n@media(prefers-reduced-transparency:reduce){\n #mh-offer68{background:#18181e;-webkit-backdrop-filter:none;backdrop-filter:none}\n}\n\n\n#mh-find68:not([open]){display:none!important}\n#mh-find68[open]{\n --sx:max(16px,calc(12px + var(--mh-dock-inset,0px)));--t:rgba(255,255,255,.13);\n display:flex;flex-direction:column;position:fixed;box-sizing:border-box;top:var(--mh-vtop,0px);left:0;right:0;bottom:auto;\n padding:0 var(--sx) env(safe-area-inset-bottom,0px);margin:0 auto;\n width:100%;max-width:100%;height:100vh;height:var(--mh-vh,100dvh);max-height:none;\n background:radial-gradient(ellipse 98% 310px at 98% -15%,#90133144,transparent 75%),linear-gradient(155deg,#242329fa,#111116f9 60%);\n color:#fff;border:0;overflow:hidden;font:400 14px/1.4 wfont_770f4e_885724ebd1e1481a8ae3c059a13d3454,Sora,Arial,sans-serif;\n overscroll-behavior:contain\n}\n#mh-find68::backdrop{background:#08080ab8;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}\n#mh-find68 *{box-sizing:border-box;color:inherit;font:inherit}\n#mh-find68 button,#mh-find68 a{cursor:pointer;background:transparent;padding:0;border:none;text-decoration:none;touch-action:manipulation}\n#mh-find68 :is(button,a):focus-visible{outline:2px solid #ff6687;outline-offset:-2px}\n#mh-find68 [hidden]{display:none!important}\n#mh-find68>div:first-child{display:flex;align-items:center;justify-content:space-between;min-height:58px;padding-top:env(safe-area-inset-top,0px)}\n#mh-find68 h2{font-size:22px;font-weight:600;letter-spacing:-.03em;margin:0}\n#mh-find68 .mh-x68{font:26px/1 Arial;background:#ffffff0b;width:44px;height:44px;border:1px solid var(--t);border-radius:50%}\n#mh-find68 form{display:flex;align-items:center;border:1px solid var(--t);background:#0e0e12e8;padding:0 5px 0 12px;height:48px;flex:none;gap:7px;border-radius:15px}\n#mh-find68 form:focus-within{border-color:#ff416a;box-shadow:0 0 12px #fd10321a}\n#mh-find68 form svg{width:18px;flex:none;color:#ff5c7c}\n#mh-find68 input{outline:none;font-size:16px;min-width:0;flex:1;background:none;border:0;padding:0}\n#mh-find68 input::placeholder{font-size:13px;color:#aba9b4}\n#mh-find68 form button{color:#ff6888;min-height:44px;min-width:46px;font-weight:600}\n#mh-find68 .mh-results68{overflow:auto;overscroll-behavior:contain;min-height:0;flex:1;padding:10px 0 24px}\n#mh-find68 .mh-findhead{display:flex;justify-content:space-between;align-items:center;font-size:15px;font-weight:600;margin-top:7px;min-height:36px}\n#mh-find68 .mh-findhead button{min-height:40px;font-size:13px;color:#ff6889}\n#mh-find68 .mh-recent{background:#ffffff0d;border-radius:12px;margin:2px 6px 4px 0;min-height:42px;padding:8px 12px;border:1px solid var(--t);overflow-wrap:anywhere;max-width:100%}\n#mh-find68 .mh-match-list{display:grid;grid-template-columns:minmax(0,1fr);column-gap:24px}\n#mh-find68 .mh-found{display:flex;align-items:center;gap:10px;padding:10px 0;min-height:48px;border-bottom:1px solid var(--t);overflow-wrap:anywhere}\n#mh-find68 .mh-found img{width:54px;height:54px;padding:4px;background:#ffffff0a;border:1px solid var(--t);border-radius:12px;object-fit:contain;flex:none}\n#mh-find68 .mh-found strong{margin-left:auto;font-weight:600;flex:none;font-size:13px}\n#mh-find68 .mh-full68{display:block;min-height:44px;padding:12px 0;color:#ff6889;overflow-wrap:anywhere}\nhtml[data-mh-landscape] #mh-find68 .mh-match-list{grid-template-columns:repeat(2,minmax(0,1fr))}\nhtml[data-mh-landscape] #mh-find68>div:first-child{min-height:48px}\n@media(max-height:290px){#mh-find68[open]{padding-top:4px}#mh-find68>div:first-child{position:absolute;right:var(--sx)}#mh-find68 form{margin-right:55px}#mh-find68 h2{display:none}}\n\n";
theme.textContent+="\n/* Floating controls stay clear of the home indicator and the page shortcut. */\nhtml #masterPage #BACK_TO_TOP_BUTTON {bottom:calc(var(--mh-foot,78px) + 10px)!important}\n#comp-mw3uy104 .mh-mcopy [role=heading]{font-weight:600;letter-spacing:-.033em}\n#comp-mw3uy104 .mh-mcopy a {font-weight:600;min-height:44px}\n@media (forced-colors:none) {\n html{\n  --mh-reflect73:linear-gradient(143deg,#ffffff1e,#ffffff02 49%,#fd356916),#111118bd;\n  --mh-light73:inset 0 1px #fff2,inset 0 -1px #0002,0 7px 20px #0006,0 2px 4px #0003;\n  --mh-red73:linear-gradient(152deg,#ec1246,#ba052f);\n }\n #SITE_HEADER[data-mh-phone] #MENU_AS_CONTAINER_TOGGLE>div>div>div {border-radius:4px}\n #SITE_HEADER[data-mh-phone] #MENU_AS_CONTAINER_TOGGLE[aria-label^=\"Open\"]::before{\n  background:radial-gradient(circle,#ffffff11 0 53%,#ffffff2c 54% 56%,transparent 57%)\n }\n #comp-mw3uy104 .mh-volcano::after{\n  content:\"\";position:absolute;pointer-events:none;inset:0;\n  background:radial-gradient(ellipse 72% 44% at 98% 18%,#b20a302b,transparent 95%)\n }\n #comp-mw3uy104 .mh-mcopy .mh-sub {color:#e2e0e6}\n #comp-mw3uy104 .mh-mcopy a {background:var(--mh-reflect73);border-color:#ffffff48;box-shadow:var(--mh-light73)}\n #comp-mw3uy104 .mh-mcopy a:first-child,\n #comp-mi6gc3yp #comp-mi6gc3zx2 button:not(:disabled) {\n  background:var(--mh-red73)!important;color:white!important;\n  border-color:#ff6683!important;box-shadow:inset 0 1px #ffffff45,0 4px 14px #8f001932!important\n }\n #comp-mi6gc3yp #comp-mi6gc3zx2 button:not(:disabled) span {color:#fff!important}\n #comp-mw3uy104 .mh-mcopy a:active,#mh-offer68 button:active {filter:brightness(.86)}\n #comp-mx66o8ry>.wixui-box {\n  background:radial-gradient(ellipse at 100% 0,#ff24551d,transparent 64%),var(--mh-reflect73)!important;\n  box-shadow:inset 0 0 0 1px #ffffff21,var(--mh-light73)!important\n }\n #comp-mi6gc3yp #comp-mi6gc3zw1 input:not(:focus):not([aria-invalid=true]) {\n  background:#07070b85!important;border-color:#ffffff3b!important;box-shadow:inset 0 1px 4px #0005!important\n }\n html #QUICK_ACTION_BAR::before {background:linear-gradient(transparent,#05050866 88%,#050508b5)}\n html #QUICK_ACTION_BAR #QUICK_ACTION_BARactionsContainer,#mh-offer68{\n  background:var(--mh-reflect73)!important;box-shadow:var(--mh-light73)!important;\n  border-color:#ffffff32!important;border-top-color:#ffffff47!important\n }\n #mh-find68[open] {\n  background:radial-gradient(ellipse 96% 295px at 101% -10%,#df224a31,transparent 82%),linear-gradient(155deg,#212129bb,#0b0b11d9 76%)\n }\n #mh-find68::backdrop{background:#09090d8c;-webkit-backdrop-filter:blur(22px) saturate(152%);backdrop-filter:blur(22px) saturate(152%)}\n #mh-find68 .mh-match-list:not(:empty){\n  margin-top:4px;background:linear-gradient(135deg,#ffffff0d,#ffffff04);\n  border:1px solid #ffffff21;border-radius:17px;padding:0 10px;box-shadow:inset 0 1px #ffffff0b\n }\n #mh-find68 .mh-found:last-child{border-bottom-color:transparent}\n #mh-find68 .mh-found:active{background:#ff255615;border-radius:10px}\n #mh-find68 form {box-shadow:inset 0 1px 3px #0006}\n #mh-find68 .mh-x68 {background:linear-gradient(135deg,#ffffff1c,#ffffff05)}\n @supports ((-webkit-backdrop-filter:blur(3px)) or (backdrop-filter:blur(3px))) {\n  html {--mh-reflect73:linear-gradient(143deg,#ffffff1e,#ffffff02 49%,#fd356916),#1111189e}\n  #comp-mw3uy104 .mh-mcopy a:not(:first-child){-webkit-backdrop-filter:blur(12px) saturate(140%);backdrop-filter:blur(12px) saturate(140%)}\n }\n @media(prefers-reduced-transparency:reduce){\n  html {--mh-reflect73:#19191f;--mh-light73:none}\n  #mh-find68[open],#mh-find68::backdrop,#comp-mx66o8ry>.wixui-box {background:#141419!important}\n  #mh-find68::backdrop,#comp-mw3uy104 .mh-mcopy a:not(:first-child){-webkit-backdrop-filter:none;backdrop-filter:none}\n }\n}\n";
const ecwid='https://wix.ecwid.com', counts={}, assets=["https://static.wixstatic.com/media/0415ee_7f96b0d8b7e84125a969392a91cb485c~mv2.webp","https://static.wixstatic.com/media/0415ee_a412a0e6105c461ca79d46d3ace49701~mv2.png","https://static.wixstatic.com/media/0415ee_a8d8279370234c338f242019af5fb07f~mv2.webp","https://static.wixstatic.com/media/0415ee_dc1fbbb10f21459faba40712e6ba2f91~mv2.webp","https://static.wixstatic.com/media/0415ee_f6611fee33ac434d80cf13adf6438c89~mv2.png","https://static.wixstatic.com/media/0415ee_0fe9547339824c1f97a8fdc855a6958f~mv2.png"];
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
 // Detached Wix hosts keep their shadow contents. Re-appending the style
 // on every mutation would prevent the browser from processing more input.
 if(style.parentNode!==root)root.append(style);
 if(!root.host.isConnected)return;
 for(const card of root.querySelectorAll('.product-card,.hookah-card')){
 const label=card.querySelector('.product-brand'),dest=card.querySelector('.product-name a')||card.querySelector('.product-name');
 if(dest&&label){
 const brand=label.textContent.trim(),name=dest.textContent.trim();
 const shisha=/\b\d+\s*g\b/i.test(name)&&/shisha|tobacco|sarma|tangiers|darkside|al fakher|adalya|starway|musthave|element|fumari/i.test(brand);
 card.toggleAttribute('data-mh-model-first',mhModelFirst(brand,name,shisha,card));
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


// Quick-action cart and handset use transparent artwork. Leave Wix anchors intact.
;(()=>{
 const doc=document,key='mh-mobile-units-63',id='comp-mjh8eq80';
 const valid=n=>Number.isSafeInteger(n)&&n>=0;
 const read=()=>{try{const data=JSON.parse(localStorage.getItem(key));if(valid(data?.n)&&Date.now()-data.time<86400000)return data.n}catch{}return null};
 let n=read(),anchor;
 function paint(){
   anchor=by(id);
   if(!anchor)return;
   const label=n?'Cart, '+n+(n===1?' item':' items'):'Cart';
   if(anchor.getAttribute('aria-label')!==label)anchor.setAttribute('aria-label',label);
   if(n)anchor.setAttribute('data-mh-units',n>99?'99+':String(n));
   else anchor.removeAttribute('data-mh-units');
 }
 const frame=()=>doc.querySelector('#TPASection_mhdutxbi iframe');
 function sync(){const f=frame();if(f?.contentWindow)f.contentWindow.postMessage({type:'mh63:read'},ecwid)}
 addEventListener('message',event=>{
   if(event.origin!==ecwid||event.data?.type!=='mh63:units'||!valid(event.data.value)||!event.source||event.source!==frame()?.contentWindow)return;
   n=event.data.value;paint();
   try{if(n)localStorage.setItem(key,JSON.stringify({n,time:Date.now()}));else localStorage.removeItem(key)}catch{}
 });
 addEventListener('storage',ev=>{if(ev.key===key||ev.key===null){n=read();paint()}});
 function restore(){n=read();paint();sync()}
 addEventListener('pageshow',restore);
 doc.addEventListener('visibilitychange',()=>{if(!doc.hidden)restore()});
 doc.addEventListener('load',ev=>{if(ev.target?.tagName==='IFRAME'&&ev.target===frame())sync()},true);
 new MutationObserver(()=>{if(anchor!==by(id)||anchor&&n&&!anchor.hasAttribute('data-mh-units'))paint()}).observe(doc.body,{childList:true,subtree:true});
 paint();sync();
})();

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
  if(host.closest('#comp-mw3uy104')?.clientHeight<300){heroTarget=null;return}
  if(!artPromise)artPromise=Promise.all(assets.map(imageFor));
  artPromise.then(([,xkah,pipe,cup,cosmo,onmo])=>{
    if(!host.isConnected||heroTarget!==host||!phone())return;
    const hero=host.closest('#comp-mw3uy104');if(!hero)return;
    const stage=document.createElement('div');
    stage.className='mh-volcano';stage.setAttribute('aria-hidden','true');
    const rail=document.createElement('div'),art=document.createElement('div');
    rail.className='mh-art';art.className='composition';rail.append(art);stage.append(rail);
    for(const [name,img] of Object.entries({xkah,pipe,cup,cosmo,onmo})){
      const piece=document.createElement('div');piece.className='piece '+name;
      piece.append(img.cloneNode());art.append(piece);
    }
    host.append(stage);hero.setAttribute('data-mh-hero','volcano');hero.removeAttribute('data-art-failed');
  }).catch(()=>{
    // Keep the native Wix image on a failed download.
    setTimeout(()=>{artPromise=null},30000);
  }).finally(()=>{if(heroTarget===host)heroTarget=null});
}
// Use the Wix page router for the shopping component's ordinary internal links.
// Outside the shadow tree a click targets <magma-shopping>, so Wix otherwise
// never sees the link and the browser follows target="_top" with a page load.
function openHomeCard(ev){
  const shadow=ev.currentTarget;
  if(ev.defaultPrevented || ev.button!==0 || ev.metaKey || ev.ctrlKey || ev.altKey || ev.shiftKey ||
     shadow!==storeRoot || !shadow.host.isConnected || !phone())return;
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
["El-Bomber-Igla-Hookah-Mihendi-p800826189","6411616188","El Bomber Igla Hookah - Mihendi","260.00","El Bomber Hookah"],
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
  const id=slug.split('-p').pop(),dir=['797060722','800916850','849815777'].includes(id)?'products/'+id+'/':'';
  return publicModel({url:'/online-store/'+slug,image:catalogPhotos+dir+photo+'.png',brand,name,priceText:'$'+price});
}).filter(Boolean);
const observedPool=new Map();
let activeCatalog;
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
  if(!selection||selection.some(p=>!p?.inStock)||new Set(selection.map(p=>p.key)).size!==4){
    const feedItems=feed.hookahs.map(publicModel).filter(p=>p?.inStock&&(!activeCatalog||products.has(p.id)));
    selection=randomFour(feedItems,featured);
    if(selection.length<4)selection=randomFour(products.values(),featured);
  }
  if(selection.length!==4)return;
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
    box.style.cssText='position:fixed;left:50%;bottom:calc(80px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:2147483000;pointer-events:none;max-width:90vw;box-sizing:border-box;background:#18181deF;color:#fff;font:500 14px/1.5 Sora,Arial,sans-serif;border-radius:12px;padding:13px 21px;box-shadow:0 6px 26px #0009;border:1px solid #ffffff29';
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
let helper,cleanup;
const findWidget=doc=>[...doc?.querySelectorAll('iframe[src^="https://wix.ecwid.com/wix/app/"]')||[]].find(f=>{
 const u=new URL(f.src),q=u.searchParams;
 return q.get('viewMode')==='site'&&q.get('deviceType')==='mobile'&&['comp-mi6mning','comp-mjackm91','TPASection_mhdutxbi'].includes(q.get('compId'));
});
function startSession(){
 clearTimeout(cleanup);
 if(channel49()||helper?.isConnected)return;
 // If Wix has omitted the mobile widget, mount the shop's own category
 // on first explicit tap only. No account or checkout values are copied.
 helper=document.createElement('iframe');
 helper.title='Store favorites';helper.inert=true;helper.tabIndex=-1;helper.setAttribute('aria-hidden','true');
 helper.style.cssText='position:fixed;top:0;left:0;width:320px;height:560px;opacity:0;z-index:-1;pointer-events:none;border:0';
 helper.src='/online-store/Hookahs-c191486349';
 document.body.append(helper);
}
function release(){
 if(inFlight)return;
 ask49('away');helper?.remove();helper=null;readyFrame=null;
}
function channel49(){
  let fr=findWidget(document);
  if(!fr&&helper?.isConnected){
    try{fr=findWidget(helper.contentDocument)}catch{}
  }
  if(!fr?.contentWindow)return;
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
  cleanup=setTimeout(release,45000);clearTimeout(job.feedback);clearTimeout(job.end);clearInterval(job.poll);inFlight=null;
  if(typeof saved==='boolean'){
    if(saved)savedIds.add(job.id);else savedIds.delete(job.id);
    if(Number.isSafeInteger(count)&&count>=0)counts.favorites=count;
    else if(counts.favorites!=null)counts.favorites=Math.max(0,counts.favorites+(saved?1:-1));
    else if(saved)counts.favorites=savedIds.size;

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
  startSession();paint49();sendFavorite49();
  inFlight.feedback=setTimeout(()=>{if(inFlight?.id===id)announce49('Updating Favorites…')},900);
  inFlight.poll=setInterval(sendFavorite49,700);
  inFlight.end=setTimeout(()=>settle49(),38000);
}
addEventListener('message',event=>{
  if(event.origin!==ecwid||!event.data||typeof event.data.type!=='string'||!event.data.type.startsWith('mh49:'))return;
  const fr=channel49(),d=event.data;
  if(!fr||event.source!==fr.contentWindow)return;
  if(d.type==='mh49:ready'){readyFrame=fr;sendFavorite49();if(!inFlight&&previousScope?.host.isConnected&&previousScope.querySelector('#arrivals')?.getBoundingClientRect().top<innerHeight+170)ask49('prepare');return}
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

const skin=".site-shell{width:100%!important;box-sizing:border-box!important;background:linear-gradient(#060607,#111114 24%,#0d0d10 68%,#050506)!important;box-shadow:none!important;font-family:Sora,Arial,sans-serif}\n.site-shell .site-main{background:transparent!important;padding-inline:12px!important}\n.site-shell :is(.category,.brand-tile){background:linear-gradient(145deg,#1b1b1e,#101013)!important;border:1px solid #303036!important;border-radius:11px!important;box-sizing:border-box;color:#fff}\n.site-shell .category .category-photo{background:radial-gradient(ellipse at 50% 35%,#29292e,#141416 80%)!important}\n.site-shell .category img{object-fit:contain;filter:drop-shadow(0 4px 5px #0005)}\n.site-shell :is(.section-link,.category-label svg){color:#ff4565!important}\n.site-shell :is(#arrivals,#hookahs) :is(.product-card,.hookah-card){background:linear-gradient(125deg,#1a1a1e,#111114)!important;border:1px solid #343439!important;border-radius:13px!important;isolation:isolate;min-width:0;position:relative!important;overflow:hidden!important;box-shadow:0 6px 12px #0003!important;transform:none!important;box-sizing:border-box!important}\n.site-shell :is(#arrivals,#hookahs) :is(.product-photo,.hookah-photo){background:radial-gradient(ellipse at 45% 32%,#36363b,#252529 39%,#19191d 77%,#161619)!important;border-bottom:1px solid #ffffff0e;position:relative;min-height:132px!important;box-sizing:border-box!important;overflow:hidden!important;padding:15px 8px 8px!important}\n.site-shell :is(.hookah-photo,.product-photo):before{content:\"\";position:absolute;inset:81% 15% 3%;background:radial-gradient(ellipse,#000b,transparent 70%);pointer-events:none}\n.site-shell :is(.hookah-photo,.product-photo) img.catalog-photo{position:relative;filter:drop-shadow(0 5px 4px #0006);object-fit:contain!important;max-width:100%!important;max-height:100%!important;transform:none!important}\n.site-shell :is(#arrivals,#hookahs) :is(.hookah-info,.product-info){background:none!important;min-width:0}\n.site-shell :is(#arrivals,#hookahs) :is(.hookah-info,.product-info) .product-brand{font-size:10px!important;letter-spacing:.07em!important;line-height:1.4!important;text-transform:uppercase;color:#bcbac2!important;font-weight:600!important;white-space:normal!important;overflow-wrap:anywhere!important;height:auto!important}\n.site-shell :is(#arrivals,#hookahs) :is(.hookah-info,.product-info) .product-name,.site-shell :is(#arrivals,#hookahs) :is(.hookah-info,.product-info) .product-name a{font-size:13px!important;line-height:1.4!important;letter-spacing:-.02em!important;color:#faf9fb!important;font-weight:500!important;white-space:normal!important;height:auto!important;max-height:none!important;overflow-wrap:anywhere!important;-webkit-line-clamp:unset!important}\n.site-shell :is(#arrivals,#hookahs) :is(.price,.ecwid-price){font-size:14px!important;font-weight:600!important;letter-spacing:-.03em;color:white!important}\n.site-shell :is(#arrivals,#hookahs) .mini-cart{min-width:44px!important;min-height:44px!important;display:grid!important;place-items:center;color:white;background:radial-gradient(circle,#ffffff0a 48%,#ffffff4a 49%,#ffffff4a 51%,transparent 53%)!important;border:0!important}\n.site-shell button.mh-save{appearance:none;display:grid!important;place-items:center;position:absolute!important;box-sizing:border-box;z-index:5!important;top:0;right:0;padding:0!important;margin:0!important;width:44px!important;height:44px!important;touch-action:manipulation;cursor:pointer;background:radial-gradient(circle,#111115ee 47%,#ffffff28 49%,transparent 52%);color:white;border:0!important;border-radius:50%}\n.site-shell button.mh-save svg{width:17px;height:17px;pointer-events:none}\n.site-shell button.mh-save[aria-pressed=true] svg{fill:#ff1044;stroke:#ff1044}\n.site-shell button.mh-save[aria-busy=true] svg{opacity:.45}\n.site-shell button.mh-save[aria-busy=true]::after{content:\"\";position:absolute;inset:6px;border:2px solid #ff104454;border-top-color:#ff1044;border-radius:50%;animation:mh-spin .85s linear infinite}\n@keyframes mh-spin{to{transform:rotate(360deg)}}\n.site-shell :is(.product-card,.hookah-card,.category,.brand-tile):active{border-color:#ff1044!important}\n.site-shell :is(a,button):focus-visible{outline:2px solid #ff4565!important;outline-offset:-2px}\n@media(prefers-reduced-motion:reduce){.site-shell button.mh-save::after{animation:none!important}}";
// Enhance the original links in place so Wix routing, Ecwid prices and favorites survive renders.
function polishHome68(shadow) {
 const rail=shadow.querySelector('#categories.category-grid');
 const browse=shadow.querySelector('#arrivals .section-link[href]');
 if(!rail||!browse)return;
 if(!rail.hasAttribute('data-mh-rail')){
  const heading=document.createElement('div'),title=document.createElement('h2');
  heading.className='section-heading mh-category-heading';
  title.id='mh-category-title';title.textContent='Shop by Category';
  heading.append(title,browse.cloneNode(true));
  rail.before(heading);
  rail.setAttribute('aria-labelledby',title.id);
  rail.setAttribute('data-mh-rail','');
  for(const link of shadow.querySelectorAll('.section-heading .section-link')){
   const text=link.firstChild;
   if(text?.nodeType===3 && /^view all .+/i.test(text.data.trim())){
    if(!link.hasAttribute('aria-label'))link.setAttribute('aria-label',text.data.trim());
    text.data='View all ';
   }
  }
  const button=document.createElement('button'),track=document.createElement('span');
  button.className='mh-rail-next';button.type='button';
  button.setAttribute('aria-controls',rail.id);button.setAttribute('aria-label','Show more categories');
  track.setAttribute('aria-hidden','true');track.append(document.createElement('i'));button.append(track);
  rail.after(button);
  let atEnd=false;
  function sync(){
   const max=rail.scrollWidth-rail.clientWidth;
   const fraction=max>0?Math.max(0,Math.min(1,rail.scrollLeft/max)):0;
   track.firstChild.style.transform='translateX('+(100*fraction)+'%)';
   if(atEnd!==(fraction>.98)){
    atEnd=!atEnd;
    button.setAttribute('aria-label',atEnd?'Show first categories':'Show more categories');
   }
  }
  rail.addEventListener('scroll',sync,{passive:true});
  button.addEventListener('click',()=>{
   rail.scrollTo({left:atEnd?0:rail.scrollWidth,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});
  });
  if(window.ResizeObserver)new ResizeObserver(sync).observe(rail);
  sync();
 }
}

let tick=0;
function queue(){if(!tick)tick=requestAnimationFrame(draw)}
function draw(){
 tick=0;if(!phone())return;
 const host=by('bgLayers_comp-mw3uy104');
 if(host)applyHero(host);
 const shadow=document.querySelector("magma-shopping")?.shadowRoot;
 if(storeRoot!==shadow){
  cardObserver?.disconnect();
  storeRoot?.removeEventListener('click',openHomeCard);
  storeRoot=shadow;
  if(!shadow){watchHome49(null);release();return}
  cardObserver=new MutationObserver(queue);
  cardObserver.observe(shadow,{subtree:true,childList:true});
  shadow.addEventListener('click',openHomeCard);
 }
 if(!shadow?.querySelector('.site-shell'))return;
 if(!shadow.querySelector('#mh-premium')){
  const style=document.createElement('style');style.id='mh-premium';style.textContent=skin+"\n/* Only the Wix mobile landscape host gets this attribute. */\n:host([data-mh-wide]) .site-shell .site-main{padding:15px clamp(12px,2.7vw,26px) 22px!important}\n:host([data-mh-wide]) .site-shell #categories.category-grid{\n display:grid!important;grid-template-columns:repeat(5,minmax(0,1fr))!important;gap:clamp(6px,1.25vw,12px)!important;align-items:stretch;margin-bottom:22px!important\n}\n:host([data-mh-wide]) .site-shell #categories.category-grid>.category:nth-child(n){\n grid-column:auto!important;display:flex!important;flex-direction:column!important;min-width:0!important;width:100%!important;align-items:stretch!important\n}\n:host([data-mh-wide]) .site-shell #categories .category-photo{height:clamp(69px,14.5vw,120px)!important;width:100%!important;box-sizing:border-box!important;padding:7px!important}\n:host([data-mh-wide]) .site-shell #categories .category-label{flex:1;display:flex!important;justify-content:center;text-align:center;min-height:41px;font-size:clamp(11px,1.75vw,13px)!important;line-height:1.3!important;padding:5px 3px!important}\n:host([data-mh-wide]) .site-shell #categories .category-label svg{display:none!important}\n:host([data-mh-wide]) .site-shell :is(#arrivals .product-grid,#hookahs .hookah-grid){\n display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:clamp(8px,1.3vw,14px)!important;align-items:stretch!important\n}\n:host([data-mh-wide]) .site-shell :is(#arrivals .product-grid,#hookahs .hookah-grid)>:is(.product-card,.hookah-card):nth-child(n){\n display:flex!important;flex-direction:column!important;grid-column:auto!important;min-width:0!important;width:100%!important;height:auto!important\n}\n:host([data-mh-wide]) .site-shell #arrivals .product-grid>.product-card:nth-child(n+5){display:none!important}\n:host([data-mh-wide]) .site-shell :is(#arrivals .product-card .product-photo,#hookahs .hookah-card .hookah-photo){\n height:clamp(112px,17vw,172px)!important;width:100%!important;min-height:0!important;aspect-ratio:auto!important;padding:13px 6px 7px!important;flex:none!important\n}\n:host([data-mh-wide]) .site-shell :is(#arrivals,#hookahs) :is(.product-info,.hookah-info){\n flex:1!important;display:flex!important;flex-direction:column!important;min-width:0!important;width:100%!important;box-sizing:border-box!important;\n height:auto!important;padding:clamp(6px,1.3vw,12px)!important;gap:4px!important\n}\n:host([data-mh-wide]) .site-shell :is(#arrivals,#hookahs) :is(.product-bottom,.hookah-bottom){margin-top:auto!important;display:flex!important;align-items:center!important;justify-content:space-between!important;gap:0!important;min-height:44px!important}\n:host([data-mh-wide]) .site-shell :is(#arrivals,#hookahs) .mini-cart{flex:0 0 44px!important;margin:0!important}\n:host([data-mh-wide]) .site-shell :is(#arrivals,#hookahs) :is(.price,.ecwid-price){white-space:nowrap!important;font-size:clamp(12px,1.95vw,15px)!important}\n:host([data-mh-wide]) .site-shell #brands .brand-grid{grid-template-columns:repeat(4,minmax(0,1fr))!important}\n:host([data-mh-wide]) .site-shell #brands .brand-grid .brand-tile:nth-child(n){display:grid!important;grid-column:auto!important;min-height:44px!important}\n:host([data-mh-wide]) .site-shell :is(#arrivals,#hookahs) :is(.product-info,.hookah-info) :is(.product-brand,.product-name,.catalog-stock){\n margin:0!important;min-height:0!important;align-self:start!important\n}\n:host([data-mh-wide]) .site-shell #hookahs .hookah-card .hookah-info{\n display:grid!important;grid-template-columns:minmax(0,1fr) 44px!important;grid-template-rows:auto auto minmax(0,1fr) 44px!important;\n column-gap:0!important;row-gap:4px!important\n}\n:host([data-mh-wide]) .site-shell #hookahs .hookah-card .hookah-info :is(.product-brand,.product-name,.catalog-stock){grid-column:1/-1!important}\n:host([data-mh-wide]) .site-shell #hookahs .hookah-card .hookah-info .catalog-stock{grid-row:3!important}\n:host([data-mh-wide]) .site-shell #hookahs .hookah-card .hookah-info .ecwid-price{grid-area:4/1!important;align-self:center!important;justify-self:start!important;margin:0!important}\n:host([data-mh-wide]) .site-shell #hookahs .hookah-card .hookah-info .mini-cart{grid-area:4/2!important;justify-self:end!important}\n:host([data-mh-wide]) .site-shell :is(#arrivals,#hookahs) .mini-cart{\n width:44px!important;height:44px!important;box-sizing:border-box!important;padding:0!important;position:relative!important;\n}\n:host([data-mh-wide]) .site-shell :is(#arrivals,#hookahs) .mini-cart>span{display:none!important}\n:host([data-mh-wide]) .site-shell :is(#arrivals,#hookahs) .mini-cart::after{\n content:\"\"!important;display:block!important;width:18px!important;height:18px!important;\n background:center/contain no-repeat url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20' fill='none' stroke='%23ff5377' stroke-width='1.65' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M4 16 16 4M5 4h11v11'/%3E%3C/svg%3E\")!important;\n -webkit-mask:none!important;mask:none!important\n}\n@media(max-height:345px){\n :host([data-mh-wide]) .site-shell :is(#arrivals .product-card .product-photo,#hookahs .hookah-card .hookah-photo){height:96px!important;padding:8px!important}\n}\n@container site (max-width:615px){\n :host([data-mh-wide]) .site-shell :is(#arrivals .product-grid,#hookahs .hookah-grid){grid-template-columns:repeat(2,minmax(0,1fr))!important}\n}\n:host([data-mh-wide]) .site-shell{padding-inline:var(--mh-inset,0px)!important;margin-inline:auto!important;max-width:100%!important}\n@container site (max-width:540px){\n :host([data-mh-wide]) .site-shell #categories.category-grid{grid-template-columns:repeat(6,minmax(0,1fr))!important}\n :host([data-mh-wide]) .site-shell #categories.category-grid>.category:nth-child(n){grid-column:span 2!important}\n :host([data-mh-wide]) .site-shell #categories.category-grid>.category:nth-child(4){grid-column:2/span 2!important}\n :host([data-mh-wide]) .site-shell #categories.category-grid>.category:nth-child(5){grid-column:4/span 2!important}\n}\n\n"+"/* Mobile magma-shopping shadow, after #mh-premium */\n.site-shell{\n --mh-glint:linear-gradient(143deg,#ffffff13,#ffffff03 31%,transparent 62%,#ff809107);\n --mh-rim:inset 0 1px #ffffff13,inset 0 -1px #0003,0 5px 12px #0003;\n background:radial-gradient(ellipse 95% 310px at 105% 190px,#ad103126,transparent),radial-gradient(ellipse 95% 480px at -9% 58%,#b7003020,transparent),linear-gradient(#060607,#101015 28%,#0e0e12 72%,#050506)!important\n}\n.site-shell :is(#categories .category,#brands .brand-tile,#arrivals .product-card,#hookahs .hookah-card,.benefit,.deal,.magma-catering-teaser){\n background:var(--mh-glint),linear-gradient(155deg,#26262cc4,#131318c7)!important;\n border-color:#ffffff21!important;border-top-color:#ffffff34!important;\n box-shadow:var(--mh-rim)!important\n}\n.site-shell :is(#categories .category-photo,#arrivals .product-photo,#hookahs .hookah-photo){\n background:radial-gradient(ellipse 74% 76% at 49% 38%,#e9edff11,transparent),linear-gradient(128deg,#ffffff06 0%,transparent 47%,#04040929)!important;\n box-shadow:inset 0 -1px #ffffff0d!important\n}\n.site-shell :is(.benefit,.deal,.magma-catering-teaser){border-radius:13px!important}\n.site-shell :is(.deal,.magma-catering-teaser){\n background:var(--mh-glint),radial-gradient(ellipse 90% 115% at 92% 100%,#dd133a40,transparent),#161318da!important;\n border-color:#ff739436!important\n}\n.site-shell :is(.benefit p,.deal-copy p,.magma-catering-teaser p){color:#d4d2da!important}\n.site-shell :is(#arrivals,#hookahs) :is(.hookah-info,.product-info) .product-brand{color:#cfccd6!important}\n.site-shell :is(.section-link,.category-label svg){color:#ff738d!important}\n.site-shell button.mh-save{background:radial-gradient(circle,#101016d1 47%,#ffffff4a 49%,transparent 52%)!important}\n.site-shell button.mh-save[aria-pressed=true]{background:radial-gradient(circle,#300815eb 47%,#ff537979 49%,transparent 52%)!important}\n.site-shell :is(#categories .category,#brands .brand-tile,#arrivals .product-card,#hookahs .hookah-card):active{border-color:#ff4268!important}\n@media(prefers-reduced-transparency:reduce){\n .site-shell :is(#categories .category,#brands .brand-tile,#arrivals .product-card,#hookahs .hookah-card,.benefit,.deal,.magma-catering-teaser){background:#19191f!important}\n}\n";style.textContent+="\n/* Keep the original category links, including separate Bowls and HMDs targets. */\n.site-shell .mh-category-heading,.site-shell .mh-rail-next{display:none!important}\n.site-shell #categories.category-grid>.category:nth-child(n){\n background:radial-gradient(ellipse at 50% 17%,#2b2a32,#17171c 71%)!important;\n border-color:#ffffff1e!important;box-shadow:inset 0 1px #ffffff08;\n}\n.site-shell #categories .category .category-photo{background:none!important}\n.site-shell #categories .category-label{color:#faf9fb}\n.site-shell #categories .category-label a{position:relative}\n.site-shell #categories .category-label a::before{content:'';position:absolute;inset:-12px -4px}\n.site-shell #categories.category-grid>.category:is(:active,:focus-within){border-color:#ff2656!important}\n@container site (max-width:660px) {\n :host(:not([data-mh-wide])) .site-shell .site-main{\n  --pad68:clamp(12px,4.58cqw,18px);--gap68:10px;\n  padding:16px var(--pad68) 22px!important;\n  background:radial-gradient(ellipse 95% 460px at 100% 245px,#a40c241a,transparent),linear-gradient(#0b090d,#09090c 600px,#08080b)!important\n }\n :host(:not([data-mh-wide])) .site-shell .section-heading{\n  display:flex!important;gap:5px!important;align-items:center!important;justify-content:space-between;margin:0 0 9px!important\n }\n :host(:not([data-mh-wide])) .site-shell .section-heading h2{\n  margin:0;font-size:clamp(17px,5.25cqw,23px)!important;font-weight:600;letter-spacing:-.035em!important;color:#faf9fb\n }\n :host(:not([data-mh-wide])) .site-shell .section-heading .section-link{\n  font-size:clamp(12px,3.3cqw,13px)!important;color:#ff6889!important;font-weight:500;\n  min-height:44px;white-space:nowrap;gap:7px;display:inline-flex;align-items:center\n }\n :host(:not([data-mh-wide])) .site-shell #categories.category-grid[data-mh-rail]{\n  display:flex!important;align-items:stretch;gap:var(--gap68)!important;overflow:auto hidden!important;scrollbar-width:none;\n  scroll-snap-type:x mandatory!important;overscroll-behavior-x:contain;scroll-padding-inline:var(--pad68);\n  padding:0 var(--pad68) 4px!important;margin:0 calc(-1 * var(--pad68))!important;\n  width:auto!important;max-width:none!important;box-sizing:border-box\n }\n .site-shell #categories[data-mh-rail]::-webkit-scrollbar{display:none}\n :host(:not([data-mh-wide])) .site-shell #categories[data-mh-rail]>.category:nth-child(n){\n  scroll-snap-align:start;flex:0 0 calc((100% - 2 * var(--gap68)) / 3)!important;height:auto!important;\n  border-radius:clamp(13px,4.3cqw,17px)!important;align-items:stretch!important;user-select:none\n }\n :host(:not([data-mh-wide])) .site-shell #categories[data-mh-rail] .category-photo{\n  display:block;height:calc(clamp(78px,21cqw,112px) + 10px)!important;padding:10px 5px 0!important;box-sizing:border-box\n }\n :host(:not([data-mh-wide])) .site-shell #categories[data-mh-rail] .category-label{\n  display:flex;justify-content:center;align-items:center;line-height:1.35!important;min-height:35px;\n  font-size:clamp(10px,3.08cqw,14px)!important;letter-spacing:-.025em;padding:7px 2px 11px!important;white-space:nowrap\n }\n :host(:not([data-mh-wide])) .site-shell .mh-rail-next{\n  display:grid!important;place-items:center;width:94px;height:44px;margin:-8px auto 1px;padding:0;\n  border:0;border-radius:12px;appearance:none;background:none;cursor:pointer;touch-action:manipulation\n }\n .mh-rail-next span{display:block;height:3px;width:54px;border-radius:5px;background:#ffffff1a;overflow:hidden}\n .mh-rail-next i{display:block;width:50%;height:100%;background:#ff2656;border-radius:inherit}\n}\n@container site (max-width:355px){\n :host(:not([data-mh-wide])) .site-shell .site-main{--pad68:11px;--gap68:7px}\n}\n/* Maintain landscape grid sizing while sharing the same surfaces and action colors. */\n.site-shell :is(#arrivals,#hookahs) :is(.product-card,.hookah-card){\n background:linear-gradient(128deg,#ffffff0c,#ffffff01 52%,#d5456407),#16161bd9!important;\n border-color:#ffffff1d!important;border-radius:18px!important;box-shadow:0 5px 20px #0002,inset 0 1px #ffffff08!important\n}\n.site-shell :is(#arrivals,#hookahs) :is(.product-card,.hookah-card):is(:focus-within,:active){border-color:#ff4269!important}\n.site-shell :is(#arrivals,#hookahs) :is(.product-photo,.hookah-photo){\n background:radial-gradient(ellipse at 50% 39%,#37373e,#212127 55%,#17171c 91%)!important;border-bottom:1px solid #ffffff0b\n}\n.site-shell :is(.product-photo,.hookah-photo)::before{display:none}\n.site-shell :is(.product-photo,.hookah-photo) img.catalog-photo{filter:drop-shadow(0 8px 5px #0009)}\n.site-shell button.mh-save{\n top:3px;right:3px;background:radial-gradient(circle,#0b0b0f93 49%,#ffffff25 51%,transparent 55%)\n}\n.site-shell button.mh-save svg{width:18px;height:18px}\n.site-shell :is(#arrivals,#hookahs) :is(.product-card,.hookah-card) .mini-cart{\n position:relative!important;background:none!important;box-shadow:none!important;color:#ff597c!important;flex:none!important\n}\n.site-shell :is(#arrivals,#hookahs) .mini-cart::before{\n content:'';position:absolute;inset:5px;background:#ff245120;border:1px solid #ff42694d;border-radius:12px;pointer-events:none\n}\n.site-shell :is(#arrivals,#hookahs) .mini-cart::after{position:relative}\n@container site (max-width:660px){\n :host(:not([data-mh-wide])) .site-shell :is(#arrivals .product-grid,#hookahs .hookah-grid){\n  grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:13px 11px!important\n }\n :host(:not([data-mh-wide])) .site-shell :is(#arrivals .product-grid,#hookahs .hookah-grid)>article:nth-child(n){\n  grid-column:auto!important\n }\n :host(:not([data-mh-wide])) .site-shell :is(#arrivals .product-card .product-photo,#hookahs .hookah-card .hookah-photo){\n  padding:19px 9px 10px!important;height:clamp(138px,42cqw,204px)!important;aspect-ratio:auto!important\n }\n :host(:not([data-mh-wide])) .site-shell :is(#arrivals,#hookahs) :is(.hookah-info,.product-info){\n  padding:13px clamp(8px,3cqw,12px) 8px!important;column-gap:0!important;row-gap:4px!important;grid-template-rows:auto 1fr auto minmax(44px,auto)!important\n }\n :host(:not([data-mh-wide])) .site-shell #arrivals .product-bottom{gap:0!important}\n :host(:not([data-mh-wide])) .site-shell :is(#arrivals,#hookahs) :is(.hookah-info,.product-info) .product-brand{\n  font-size:11px!important;font-weight:600!important;letter-spacing:.085em!important;color:#b1aeb9!important;grid-row:1!important\n }\n :host(:not([data-mh-wide])) .site-shell :is(#arrivals,#hookahs) :is(.hookah-info,.product-info) :is(.product-name,.product-name a){\n  font-size:14px!important;letter-spacing:-.02em!important;line-height:1.38!important;grid-row:2!important\n }\n :host(:not([data-mh-wide])) .site-shell :is(#arrivals,#hookahs) :is(.product-bottom .price,.hookah-info .ecwid-price){\n  font-size:clamp(13px,4.15cqw,16px)!important;letter-spacing:-.025em!important;white-space:nowrap!important;font-variant-numeric:tabular-nums\n }\n :host(:not([data-mh-wide])) .site-shell :is(#arrivals,#hookahs) .mini-cart{\n  margin-right:-5px!important;justify-self:end\n }\n :host(:not([data-mh-wide])) .site-shell :is(#arrivals,#hookahs) .mini-cart::after{background-color:#ff597c!important}\n}\n"+"\n/* Keep the two destinations in the split category independently reachable. */\n.site-shell #categories .category-label a::before {inset:-10px 0}\n:host([data-mh-wide]) .site-shell #categories .category-label {\n align-items:center;white-space:nowrap;letter-spacing:-.025em\n}\n:host([data-mh-wide]) .site-shell :is(#arrivals,#hookahs) :is(.product-info,.hookah-info) .product-brand{order:-2!important;grid-row:1!important}\n:host([data-mh-wide]) .site-shell :is(#arrivals,#hookahs) :is(.product-info,.hookah-info) .product-name{order:-1!important;grid-row:2!important}\n.site-shell :is(.category,.product-card,.hookah-card,.brand-grid,.benefit) :is(a,button):focus-visible {outline:2px solid #ff718f;outline-offset:-2px}\n@media (forced-colors:none) {\n .site-shell {\n  --ice73:linear-gradient(146deg,#ffffff12,transparent 40%),radial-gradient(ellipse 92% 152px at 110% -3%,#ef21501d,transparent 83%),linear-gradient(160deg,#22222be8,#111117de);\n  --edge73:inset 0 1px #ffffff19,inset 0 -1px #0003,0 4px 11px #0003\n }\n :host(:not([data-mh-wide])) .site-shell .site-main{\n  background:radial-gradient(ellipse 99% 440px at 106% 205px,#ce174424,transparent),radial-gradient(ellipse 94% 480px at -12% 51%,#aa19351b,transparent),linear-gradient(#060607,#0d0d12 24%,#09090c 80%,#060607)!important\n }\n .site-shell #categories.category-grid>.category:nth-child(n),\n .site-shell :is(#arrivals,#hookahs) :is(.product-card,.hookah-card),\n .site-shell :is(#brands .brand-tile,.benefit){\n  background:var(--ice73)!important;box-shadow:var(--edge73)!important;\n  border-color:#e8e4ff26!important;background-clip:padding-box!important\n }\n .site-shell :is(#arrivals,#hookahs) :is(.product-photo,.hookah-photo){\n  background:radial-gradient(ellipse 70% 65% at 49% 39%,#e2e8ff1c,transparent),linear-gradient(135deg,#ffffff07,transparent 53%,#06060a30)!important;\n  border-radius:inherit;border-bottom-right-radius:0;border-bottom-left-radius:0;\n  border-bottom-color:#ffffff0a!important\n }\n .site-shell :is(#arrivals,#hookahs) .mini-cart::before {\n  background:linear-gradient(145deg,#ffb4ca1c,#ff194712);border-color:#ff6a893d;box-shadow:inset 0 1px #ffffff09\n }\n .site-shell #brands .brand-tile {border-radius:13px!important}\n .site-shell :is(.deal,.magma-catering-teaser){\n  border-radius:16px!important;box-shadow:var(--edge73)!important;\n  background:radial-gradient(ellipse 78% 140% at 88% 95%,#c913363b,transparent),var(--ice73)!important\n }\n .site-shell #categories.category-grid>.category:nth-child(n):is(:active,:focus-within),\n .site-shell :is(#brands .brand-tile,#arrivals .product-card,#hookahs .hookah-card):is(:active,:focus-within){border-color:#ff5178!important}\n @media(prefers-reduced-transparency:reduce){\n  .site-shell {--ice73:#19191e;--edge73:none}\n  .site-shell :is(.deal,.magma-catering-teaser){background:#19191e!important}\n  .site-shell :is(#arrivals,#hookahs) :is(.product-photo,.hookah-photo){background:#23232a!important}\n }\n}\n";shadow.append(style);
 }
 shadow.host.toggleAttribute('data-mh-wide',document.documentElement.hasAttribute('data-mh-landscape'));
 applyCrown(shadow);wireCards(shadow);polishHome68(shadow);
 shadow.host._syncHeight?.();
}
new MutationObserver(records=>{
 if(records.some(r=>[...r.addedNodes,...r.removedNodes].some(n=>n.nodeType===1&&(n.matches('magma-shopping,#comp-mw3uy104,#bgLayers_comp-mw3uy104')||n.querySelector?.('magma-shopping,#bgLayers_comp-mw3uy104')))))queue()
}).observe(document.body,{subtree:true,childList:true});
customElements.whenDefined('magma-shopping').then(queue);
addEventListener('resize',queue);addEventListener('pageshow',queue);
addEventListener('pagehide',release);
enableLandscape();queue();[600,2200,5500].forEach(t=>setTimeout(queue,t));
;(()=>{
 const root=document.documentElement,widget='#QUICK_ACTION_BARactionsContainer';
 let last='',bar,raf=0;
 function refresh(){
  raf=0;
  const path=location.pathname.toLowerCase().replace(/\/$/,'');
  const store=path.startsWith('/online-store/');
  const route=store?path.slice(14):'';
  const off=/^checkout(?:\/|$)/.test(route);
  root.toggleAttribute('data-mh-dock-off',off);
  bar=document.querySelector(widget);last=location.href;
  if(!bar)return;
  const key=/-c191486349$/.test(route)?'c191486349':/-c191136590$/.test(route)?'c191136590':
    /^search(?:\/|$)/.test(route)?'/search':/^cart(?:\/|$)/.test(route)?'/cart':'';
  for(const item of bar.querySelectorAll('[data-quick-action=action]')){
   const link=item.matches('a')?item:item.querySelector('a[href]');
   item.toggleAttribute('data-mh-current',!!key&&!!link?.pathname?.toLowerCase().replace(/\/$/,'').endsWith(key));
  }
 }
 function update(){if(!raf)raf=requestAnimationFrame(refresh)}
 for(const event of ['popstate','hashchange','pageshow'])addEventListener(event,update);
 window.navigation?.addEventListener('currententrychange',update);
 new MutationObserver(rs=>{
   if(last!==location.href||!bar?.isConnected||rs.some(r=>bar.contains(r.target)))update();
 }).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['href']});
 refresh();
})();


;(()=>{
 const root=document.documentElement,find=()=>document.querySelector('#TPASection_mhdutxbi iframe');
 const product=()=>location.pathname.match(/^\/online-store\/[^/]+-p(\d+)\/?$/i)?.[1];
 let offer,source,box,btn,queued=0,busy=0,seq=0,suppressed='',dismissed='',prevUrl='',reset;
 function hide(){
  root.removeAttribute('data-mh-buy68');if(box)box.hidden=true;
 }
 function invalidate(){
  hide();offer=source=null;busy=0;clearTimeout(reset);suppressed='';
 }
 function check(){find()?.contentWindow?.postMessage({type:'mh68:check'},ecwid)}
 function reveal(offset){
   const frame=find();if(!frame)return;
   const top=frame.getBoundingClientRect().top+scrollY+offset;
   scrollTo({top:Math.max(0,top-(by('SITE_HEADER')?.getBoundingClientRect().height||60)-18),behavior:'auto'});
 }
 function tap(){
  if(!valid()||busy||box?.hidden||dismissed===offer.id)return;
  const {id,choice,loc}=offer;
  if(choice){reveal(loc);return}
  const stamp=++seq;
  busy=stamp;btn.disabled=true;btn.textContent='Adding…';
  source.postMessage({type:'mh68:add',seq:stamp,id},ecwid);
  reset=setTimeout(()=>{
    if(busy!==stamp)return;
    busy=0;suppressed=id;hide();
    if(product()===id)reveal(loc);
  },2000)
 }
 function init(){
   box=document.createElement('div');box.id='mh-offer68';box.hidden=true;
   box.innerHTML='<button type="button" aria-label="Close purchase bar and show navigation" class="mh-discard68">×</button><button type="button" class="mh-add68"></button><a href="/online-store/cart" target="_self" class="mh-cart68">Cart</a>';
   btn=box.querySelector('.mh-add68');btn.addEventListener('click',tap);
   const close=box.firstElementChild;
   let touch=null;
   function dismiss(e){
     if(e.cancelable)e.preventDefault();
     e.stopPropagation();
     // Keep this decision through temporary store redraws, like a new price or options.
     dismissed=product()||'';
     hide();
   }
   close.addEventListener('click',dismiss,true);
   close.addEventListener('touchstart',e=>{
     const t=e.touches[0];
     touch=e.touches.length===1?{key:t.identifier,x:t.clientX,y:t.clientY,id:product()}:null;
   },{passive:true});
   close.addEventListener('touchcancel',()=>{touch=null},{passive:true});
   close.addEventListener('touchend',e=>{
     const start=touch;touch=null;
     if(!start||e.touches.length||e.changedTouches.length!==1||start.id!==product())return;
     const t=e.changedTouches[0];
     // Don't turn a drag into a tap. Cancel the compatibility click before exposing the dock.
     if(t.identifier===start.key&&Math.hypot(t.clientX-start.x,t.clientY-start.y)<=12&&e.cancelable)dismiss(e);
   },{capture:true,passive:false});
   document.body.append(box);
 }
 function valid(){
   return offer&&product()===offer.id&&source&&source===find()?.contentWindow&&!document.hidden&&phone()&&
   // Wix keeps aria-modal on its drawer even when it is display:none.
   !document.querySelector('dialog[open],[aria-modal=true]:not([aria-hidden=true],#MENU_AS_CONTAINER),#MENU_AS_CONTAINER_TOGGLE:is([aria-expanded=true],[aria-label^="Close" i])')&&
   !by('MENU_AS_CONTAINER')?.getClientRects().length&&
   !/^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement?.tagName||'');
 }
 function renderBar(){
   queued=0;
   if(prevUrl!==location.href){prevUrl=location.href;if(product()!==dismissed)dismissed='';if(!product()||product()!==offer?.id){invalidate();if(product())check()}}
   if(!offer||dismissed===offer.id||suppressed===offer.id||!valid()){hide();return}
   const f=find(),r=f.getBoundingClientRect(),v=window.visualViewport,h=v?.height||innerHeight;
   if(!r.width||!r.height||h<200||r.top>h-120||r.bottom<100||(v&&v.width<root.clientWidth*.87)||!f.getClientRects().length)return hide();
   const top=r.top+offer.top,head=(by('SITE_HEADER')?.getBoundingClientRect().height||60)+6;
   // Keep the native button available whenever it is already in view.
   if(!busy&&top+offer.height>head&&top<h-76)return hide();
   if(!box?.isConnected)init();
   if(!busy){
     btn.disabled=false;
     const label=offer.choice?'Choose options':'Add to Cart'+(offer.price?'  ·  '+offer.price:'');
     if(btn.textContent!==label)btn.textContent=label;
   }
   const cart=by('comp-mjh8eq80'),n=cart?.getAttribute('data-mh-units'),label='Cart'+(n?' ('+n+')':'');
   if(box.lastElementChild.textContent!==label)box.lastElementChild.textContent=label;
   box.hidden=false;
   root.toggleAttribute('data-mh-buy68',box.offsetHeight>0);
 }
 function queueBar(){if(!queued)queued=requestAnimationFrame(renderBar)}
 addEventListener('message',e=>{
   const m=e.data;
   if(e.origin!==ecwid||!m||!e.source||e.source!==find()?.contentWindow)return;
   if(m.type==='mh63:units'){queueBar();return}
   if(m.type==='mh68:ack'&&busy&&m.seq===busy&&m.id===product()){
    clearTimeout(reset);btn.textContent='Adding…';const id=m.id;
    reset=setTimeout(()=>{if(product()===id){busy=0;suppressed=id;hide()}},820);
    return;
   }
   if(m.type!=='mh68:offer')return;
   if(!m.id||m.id!==product()||![m.top,m.height,m.loc].every(Number.isFinite)||m.height<=0)return invalidate();
   if(offer?.id!==m.id){suppressed='';busy=0}
   source=e.source;offer=m;queueBar()
 });
 for(const name of ['scroll','resize','pageshow','popstate','focusin','focusout'])addEventListener(name,queueBar,{passive:true});
 window.visualViewport?.addEventListener('resize',queueBar);
 addEventListener('pagehide',invalidate);addEventListener('pageshow',check);
 window.navigation?.addEventListener('currententrychange',queueBar);
 document.addEventListener('load',e=>{if(e.target?.tagName==='IFRAME'&&e.target===find()){invalidate();check()}},true);
 let watchedMenu;
 const monitor=new MutationObserver(queueBar);
 function bindMenu(){
  const menu=by('MENU_AS_CONTAINER');
  if(watchedMenu===menu)return;
  monitor.disconnect();watchedMenu=menu;
  if(menu)monitor.observe(menu,{attributes:true,attributeFilter:['style','class','hidden','aria-hidden']});
 }
 bindMenu();
 new MutationObserver(()=>{if(!watchedMenu?.isConnected)bindMenu();if(prevUrl!==location.href||offer)queueBar()}).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['aria-expanded','aria-modal','aria-label','data-mh-units']});
 queueBar();
})();


;(()=>{
 if(!window.HTMLDialogElement||!HTMLDialogElement.prototype.showModal)return;
 // Only the existing Wix quick search opens this sheet. No global scroll lock.
 let dialog,entry,results,opener,lastURL,job=0,delay,wait,live=[],last='',requested='';
 let composing=false,resizeFrame=0;
 const route=()=>location.pathname+location.search;
 const recentKey='mh68.recent',MAX=5;
 const clean=s=>String(s||'').replace(/[\x00-\x1F\x7F]/g,' ').trim().slice(0,95);
 function node(tag,text,cls){
   const n=document.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n
 }
 function read(){
   try{const a=JSON.parse(sessionStorage.getItem(recentKey));if(Array.isArray(a))return a.filter(x=>typeof x==='string').map(clean).slice(0,4)}catch{}
   return []
 }
 function remember(q){if(q)try{sessionStorage.setItem(recentKey,JSON.stringify([q,...read().filter(x=>x.toLowerCase()!==q.toLowerCase())].slice(0,4)))}catch{}}
 function close(){
   composing=false;
   disposeLookup();clearTimeout(delay);job++;live=[];previous=[];expanding=false;requested='';last='';
   if(dialog?.open)dialog.close();
   if(opener?.isConnected)opener.focus({preventScroll:true});
   opener=null;
 }
 function resize(){
   if(!dialog?.open)return;
   const viewport=window.visualViewport;
   const top=Math.round(viewport?.offsetTop||0)+'px',height=Math.round(viewport?.height||innerHeight)+'px';
   if(dialog.style.getPropertyValue('--mh-vtop')!==top)dialog.style.setProperty('--mh-vtop',top);
   if(dialog.style.getPropertyValue('--mh-vh')!==height)dialog.style.setProperty('--mh-vh',height);
 }
 function scheduleResize(){
   if(dialog?.open&&!resizeFrame)resizeFrame=requestAnimationFrame(()=>{resizeFrame=0;resize()});
 }
 function homeItems(){
   const pool=new Map();
   try{
    const feed=JSON.parse(document.querySelector('magma-shopping')?.getAttribute('ecwid-products')||'{}');
    for(const group of ['featured','hookahs'])for(const item of (Array.isArray(feed?.[group])?feed[group]:[])){
     const model=publicModel(item);if(model?.inStock)pool.set(model.id,model)
    }
   }catch{}
   for(const item of observedPool.values()){
     if(item?.inStock)pool.set(item.id,item);
     else if(item)pool.delete(item.id);
   }
   return pool;
 }
 function searchHref(term){return term?'/online-store/search?'+new URLSearchParams({keyword:term}).toString():'/online-store/search'}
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
  function matches(term){
    // Never truncate before merging and scoring. Fresh Ecwid results take
    // precedence over a matching product from an earlier keystroke or feed.
    const q=normalize(term),pool=new Map();
    for(const p of [...live,...previous,...homeItems().values()]){
      if(p.inStock&&!pool.has(p.id))pool.set(p.id,p);
    }
    const scored=[...pool.values()].map(p=>({p,score:rank(p,q)}))
      .filter(x=>Number.isFinite(x.score)).sort((a,b)=>a.score-b.score);
    // If the match exists in descriptions only, retain Ecwid's own order.
    return scored.length?scored.slice(0,MAX).map(x=>x.p):[...new Map(live.map(p=>[p.id,p])).values()].slice(0,MAX);
  }
 function show(){
   const q=clean(entry.value),history=read();
   results.replaceChildren();
   if(!q&&history.length){
     const h=node('div','Recent searches','mh-findhead');
     const clear=node('button','Clear');clear.type='button';clear.onclick=()=>{try{sessionStorage.removeItem(recentKey)}catch{}show()};h.append(clear);results.append(h);
     for(const phrase of history){const b=node('button',phrase,'mh-recent');b.type='button';b.onclick=()=>{entry.value=phrase;changed();entry.focus()};results.append(b)}
   }
   const list=node('div','','mh-match-list');
   for(const item of matches(q)){
     const a=node('a','','mh-found');a.href=item.url;a.target='_self';
     const photo=node('img');photo.alt='';photo.decoding='async';photo.src=item.image;photo.onerror=()=>photo.hidden=true;
     a.append(photo,node('span',item.name),node('strong',item.priceText));list.append(a)
   }
   if(list.children.length)results.append(node('div',q?'Suggested products':'Explore products','mh-findhead'),list);
   const all=node('a',q?'See all results for “'+q+'” →':'Browse the full catalog →','mh-full68');
   all.href=searchHref(q);all.target='_self';results.append(all);
 }
 // One noninteractive Ecwid lookup per open sheet. Never mount another
 // copy of Wix, navigate the visible store, or touch the favorites session.
 const lookupOrigin='https://sitemap.magmahookah.com';
 let lookup,connected=false,pending=null;
 function disposeLookup(){
   clearTimeout(wait);pending=null;connected=false;
   lookup?.remove();lookup=null;
 }
 function send(){
   if(!connected||!pending||pending.serial!==job||!dialog.open||composing)return;
   lookup.contentWindow.postMessage({type:'mh68:lookup',...pending},lookupOrigin);
   pending=null;
 }
 function request(term,serial){
   if(!dialog.open||serial!==job||composing||navigator.connection?.saveData)return;
   pending={term,serial};
   if(!lookup?.isConnected){
     connected=false;
     lookup=node('iframe');lookup.inert=true;lookup.tabIndex=-1;
     lookup.setAttribute('aria-hidden','true');
     lookup.setAttribute('sandbox','allow-scripts allow-same-origin');
     lookup.title='Product suggestions';
     lookup.style.cssText='position:fixed;inset:0 auto auto 0;width:1050px;height:760px;opacity:0;pointer-events:none;z-index:-1;border:0;contain:strict';
     lookup.src=lookupOrigin+'/releases/mobile/d94f8380a5ac19.html';
     document.body.append(lookup);
   }
   clearTimeout(wait);wait=setTimeout(disposeLookup,90000);
   send();
 }
 function changed(){
   const q=clean(entry.value);if(q===last)return;
   const key=normalize(q);
   previous=last&&key&&key.startsWith(normalize(last))?
     [...new Map([...previous,...live].map(p=>[p.id,p])).values()].filter(p=>rank(p,key)<=3).slice(0,MAX):[];
   clearTimeout(delay);const serial=++job;
   last=q;requested=q;pending=null;live=[];expanding=false;
   show();results.scrollTop=0;
   if(q.length>=2)delay=setTimeout(()=>request(q,serial),330);
 }
 addEventListener('message',e=>{
   const m=e.data;
   if(!dialog?.open||!lookup||e.origin!==lookupOrigin||e.source!==lookup.contentWindow)return;
   if(m?.type==='mh68:ready'){connected=true;send();return}
   if(m?.type==='mh68:unavailable'){disposeLookup();return}
   if(m?.type!=='mh68:items'||composing||!requested||m.serial!==job||
      requested!==clean(entry.value)||!Array.isArray(m.items))return;
   clearTimeout(wait);
   const incoming=m.items.slice(0,60).map(publicModel).filter(p=>p?.inStock);
   const q=normalize(requested);
   if(expanding)live.push(...incoming.filter(p=>rank(p,q)<=2));
   else live=incoming;
   if(results.scrollTop<1&&dialog.contains(document.activeElement)&&!results.contains(document.activeElement))show();
   // If later-word matches fill the page, recover leading matches with a
   // single shorter query. Keep the user's text and the full-results link.
   if(!expanding&&/^[a-z0-9]{4,}$/.test(q)&&live.length>=5&&
      !live.some(p=>rank(p,q)<=2)&&live.some(p=>rank(p,q)===4)){
     expanding=true;request(q.slice(0,-1),++job);
   }
 });
 function setup(){
   const d=node('dialog');d.id='mh-find68';d.setAttribute('aria-label','Search the store');
   d.innerHTML='<div><h2>Search</h2><button type="button" class="mh-x68" aria-label="Close search">×</button></div><form role="search"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10" cy="10" r="7.5"/><path d="m16 16 6 6"/></svg><input type="search" name="keyword" maxlength="95" placeholder="Search products and brands…" aria-label="Search products and brands" enterkeyhint="search" autocomplete="off" autocapitalize="none" spellcheck="false"><button type="submit">Go →</button></form><div class="mh-results68"></div>';
   d.querySelector('.mh-x68').onclick=close;
   d.oncancel=close;entry=d.querySelector('input');results=d.lastElementChild;
   entry.autofocus=true;
   entry.addEventListener('compositionstart',()=>{
     composing=true;clearTimeout(delay);pending=null;job++;
   });
   entry.addEventListener('compositionend',()=>{composing=false;if(d.open)changed()});
   entry.addEventListener('input',e=>{if(!composing&&!e.isComposing&&d.open)changed()});
   d.querySelector('form').onsubmit=e=>{
     e.preventDefault();e.stopPropagation();
     if(composing)return;
     changed();results.querySelector('.mh-full68')?.click()
   };
   results.addEventListener('click',e=>{if(e.target.closest('a')){remember(clean(entry.value));close()}});
   document.body.append(d);dialog=d;
 }
 document.addEventListener('click',e=>{
  if(!phone()||e.button!==0||e.metaKey||e.altKey||e.ctrlKey||e.shiftKey||e.defaultPrevented||dialog?.open||
     /\/online-store\/checkout/i.test(location.pathname)||document.querySelector('dialog[open]'))return;
  const link=e.target?.closest?.('#QUICK_ACTION_BAR [data-quick-action=action]');if(!link)return;
  const a=link.matches('a')?link:link.querySelector('a');
  if(!(/\/online-store\/search\/?$/i.test(a?.pathname||'')||/^search(?: products)?$/i.test(link.textContent.trim())))return;
  try{
    if(!dialog?.isConnected)setup();
    opener=link;lastURL=route();entry.value='';show();
    dialog.showModal();resize();
    if(dialog.getBoundingClientRect().height<90){close();return}
    if(document.activeElement!==entry)entry.focus({preventScroll:true});
    results.scrollTop=0;
    e.preventDefault();e.stopImmediatePropagation()
  }catch{close()}
 },true);
 // Same-page history and anchor updates are not a dismissal by the shopper.
 function navigate(){if(dialog?.open&&lastURL!==route())close()}
 addEventListener('pagehide',()=>{if(dialog?.open)close()});
 addEventListener('popstate',navigate);
 window.navigation?.addEventListener('currententrychange',navigate);
 window.visualViewport?.addEventListener('resize',scheduleResize);
 window.visualViewport?.addEventListener('scroll',scheduleResize);
 addEventListener('resize',scheduleResize);
})();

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
