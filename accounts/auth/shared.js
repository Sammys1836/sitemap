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
const tabdefs=[['home','Dashboard','Home'],['wishlist','My Wishlist','Saved'],['orders','My Orders','Orders'],['addresses','Addresses','Address'],['details','Account Details','Profile']];
function renderRail(model,tab){
 const p=model.profile, name=p.display||[p.first,p.last].filter(Boolean).join(' ')||'My Account';
 const letters=name.split(/\s+/u).filter(Boolean).slice(0,2).map(x=>Array.from(x)[0]).join('').toUpperCase();
 return '<aside class="sidebar panel"><div class="ident"><div class="avatar">'+esc(letters)+'</div><div class="grow"><b class="ellipsis">'+esc(name)+'</b><div class="email ellipsis">'+esc(p.email)+'</div></div></div><nav class="switch" aria-label="My Account">'+tabdefs.map(([key,label,short])=>{
  const n=key==='wishlist'&&model.wishlistCount!=null?model.wishlistCount:key==='addresses'?model.addresses.length:key==='orders'?model.orderCount:null;
  return '<button type="button" aria-label="'+label+'" data-act="'+key+'"'+(tab===key?' aria-current="page"':'')+'>'+icon(key)+'<span class="desktop">'+label+'</span><span class="mobile">'+short+'</span>'+(n!=null?'<span class="counter">'+Number(n)+'</span>':'')+'</button>';
 }).join('')+'</nav>'+btn('logout','Sign Out','exit','logout')+'</aside>';
}
function banner(p){
 let a='',s=43,r=()=>((s=s*16807%2147483647)/2147483647);
 for(let i=0;i<90;i++){
  let t=i/90;
  a+='<path d="M0 '+(163-70*t)+' C170 '+(170-115*t)+' 198 '+(-40+200*t)+' 350 '+(93+31*t)+' S545 '+(-90+222*t)+' 700 '+(36-50*t)+'" stroke="rgba(255,'+Math.round(20+75*Math.pow(t,6))+',75,'+(.09+.31*t)+')" stroke-width=".8"/>';
 }
 for(let i=0;i<150;i++)a+='<circle cx="'+(125+575*r())+'" cy="'+(r()*166)+'" r="'+(.25+r()**4*1.35)+'" fill="#ff7281" opacity="'+r()*.85+'"/>';
 return '<section class="panel lava banner"><div><h1>My Account</h1><h2><span class="desktop">Welcome Back, '+esc(p.display||p.first)+'</span><span class="mobile">Hi, '+esc(p.first||p.display)+'</span></h2><p>Manage your orders, wishlist and shipping addresses.</p></div><svg viewBox="0 0 700 166" preserveAspectRatio="none" aria-hidden="true">'+a+'</svg></section>';
}
function savedStrip(items){
 if(!items.length)return '<p class="desc">Open your wishlist to see saved products.</p>';
 return '<div class="strip">'+items.slice(0,3).map(p=>'<div>'+photo(p)+'<b class="ellipsis" title="'+esc(p.name)+'">'+esc(p.short||p.name)+'</b>'+(p.price!=null?'<span>'+money(p.price)+'</span>':'')+'</div>').join('')+'</div>';
}
function addressText(a,primary=false){
 return '<div class="align">'+icon('addresses')+'<h3>'+esc(a.label||'Shipping Address')+'</h3>'+(primary?'<span class="badge default">Default</span>':'')+'</div><p class="address"><strong>'+esc(a.recipient)+'</strong>'+[a.line1,a.line2,[a.city,[a.state,a.zip].filter(Boolean).join(' ')].filter(Boolean).join(', '),a.country&&!['US','United States'].includes(a.country)?a.country:'',a.phone].filter(Boolean).map(esc).join('<br>')+'</p>';
}
function frame(model,tab,content){
 return (tab==='home'?banner(model.profile):'<div class="row pageTitle"><h1>My Account</h1></div>')+'<div class="stage">'+renderRail(model,tab)+'<div class="well" tabindex="-1">'+content+'</div>'+btn('logout','Sign Out','ghost mobileExit','logout')+'</div>';
}
function wishTile(model){
 return '<section class="panel">'+title('My Wishlist',link('wishlist','View All'))+savedStrip(model.wishlist)+'</section>';
}
export {esc,icon,btn,title,banner,frame,addressText};
