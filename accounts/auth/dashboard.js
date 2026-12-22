import {esc,btn,title,addressText,icon} from './shared.js';
const status=s=>esc((s||'').toLowerCase().replaceAll('_',' ').replace(/\b\w/g,c=>c.toUpperCase()));
const date=s=>new Date(s).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'America/New_York'});
const price=o=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(o.total);
const product=(id,label)=>'<a class="productLink" href="/online-store/#!/~/product/id='+id+'" target="_blank" rel="noopener">'+esc(label)+'</a>';
const picture=url=>{
 if(typeof url!=='string'||!/^https:\/\/d2j6dbq0eux0bg\.cloudfront\.net\/images\/126092259\/[a-zA-Z0-9_./-]+$/.test(url)||url.includes('..'))return '<span class="pickImage">'+icon('orders')+'</span>';
 return '<img class="pickImage" alt="" loading="lazy" referrerpolicy="no-referrer" src="'+esc(url)+'">';
};
function orderLine(o,full,saved,preview){
 const quantity=o.items.reduce((n,i)=>n+i.quantity,0);
 const summary='<div class="receipt"><div><h3>Order #'+esc(o.number)+'</h3><small>'+esc(date(o.createdAt))+' · '+quantity+(quantity===1?' item':' items')+'</small></div><span class="badge">'+status(/^(CANCELLED|CANCELED)$/i.test(o.paymentStatus)?o.paymentStatus:o.fulfillmentStatus)+'</span><div class="amount"><b>'+price(o)+'</b><small>'+(/^(CANCELLED|CANCELED)$/i.test(o.paymentStatus)?'':status(o.paymentStatus))+'</small></div></div>';
 if(!full)return '<div class="orderRow">'+summary+'</div>';
 const items=o.items.map(p=>{
  const id=Number.isSafeInteger(p.productId)&&p.productId>0?p.productId:null;
  const favorite=id&&saved.some(x=>x.product_id===id);
  return '<div class="pick">'+picture(p.imageUrl)+'<div class="pickInfo">'+(id?product(id,p.name):esc(p.name))+'<small>Qty '+p.quantity+'</small>'+
    (preview&&id?btn('rebuy','Buy Again','text mini','',id,'Buy Again · '+p.name):'')+'</div>'+
   (id?btn(favorite?'wishlist':'saveItem',favorite?'Saved':'Save','text mini'+(favorite?' marked':''),'wishlist',id,(favorite?'View Wishlist':'Save '+p.name+' To Wishlist')):'')+'</div>';
 }).join('');
 return '<article class="orderRow">'+summary+items+'</article>';
}
function orderList(page,full,saved,preview){
 if(!page)return '<p aria-live="polite">Loading your orders…</p>';
 if(page.status==='pending')return '<p>Order history is available after your store account is linked.</p>';
 if(page.status!=='ready')return '<p>We couldn’t load your orders.</p>'+btn('retryOrders','Try Again','text','reset');
 if(!page.orders.length)return '<p>No orders yet.</p>';
 return page.orders.slice(0,full?10:2).map(o=>orderLine(o,full,saved,preview)).join('');
}
function picks(saved,products,full){
 if(!saved.length)return '<p>Save a product from My Orders to find it here.</p>';
 return saved.slice(0,full?saved.length:2).map(({product_id:id,product_name,image_url},i)=>{
  const item=products?.[id],name=item?.name||product_name||'Product #'+id;
  return '<div class="pick">'+picture(item?.image||image_url)+'<div class="pickInfo">'+product(id,name)+'</div>'+(full?btn('unwish','Remove','text mini','',i,'Remove '+name):'')+'</div>';
 }).join('');
}
export function dashboard({addresses,saved,products,recent,preview}){
 const primary=addresses.find(a=>a.is_default)||addresses[0];
 const quick=(key,label,info,ic=key)=>'<button type="button" class="quick" data-act="'+key+'">'+icon(ic)+'<span><b>'+label+'</b><small>'+esc(info)+'</small></span>'+icon('arrow')+'</button>';
 const shortcuts='<div class="panel shortcuts">'+
  quick('wishlist','My Wishlist',saved.length?saved.length+(saved.length===1?' Saved Item':' Saved Items'):'No Saved Items')+
  (primary?quick('addresses','Shipping Address',[primary.label,primary.city,primary.state].filter(Boolean).join(' · ')):
    quick(preview?'tryShipping':'addaddr','Add Address','Save A Shipping Address','addresses'))+
  quick('details','Account Details','Profile & Security')+'</div>';
 return '<section class="panel">'+title('My Orders',btn('orders','View All','text','arrow'))+orderList(recent,false,saved)+'</section>'+
 shortcuts+'<div class="twocol homeCards"><section class="panel">'+title('My Wishlist')+picks(saved,products,false)+'<div class="bottom">'+btn('wishlist','View Wishlist','outline','wishlist')+'</div></section>'+
 '<section class="panel">'+title('Shipping Address',btn('addresses','Manage','text','arrow'))+
 (primary?addressText(primary,primary.is_default):btn('addaddr','Add Address','outline','add')+(preview?btn('tryShipping','Preview Shipping Step','text signin-link'):''))+'</section></div>';
}
export function wishlist(saved,products,preview){
 return '<section class="panel">'+title('My Wishlist',preview?'':btn('nativeWishlist','Store Favorites','text','arrow'))+picks(saved,products,true)+'<div class="bottom">'+btn('orders','View My Orders','outline','orders')+'</div></section>';
}
export function historyPanel(page,saved,offset,preview){
 const actions=(offset?btn('first','Newest'):'')+(page?.nextOffset?btn('next','Older Orders'):'')+
  (preview?'':btn('nativeOrders','Order History & Buy Again','outline','arrow'));
 return '<section class="panel">'+title('My Orders',btn('refreshOrders','Refresh','text','reset'))+(preview&&page?.orders?.length?'<p>Choose Buy Again to review current options and pricing before adding an item.</p>':'')+orderList(page,true,saved,preview)+
 (actions?'<div class="buttons bottom">'+actions+'</div>':'')+'</section>';
}
