import {makeCheckout} from './checkout.js';
import {valid} from './site.js';

const account='/online-store/account?mhTab=addresses';
const cartFrame=()=>/^\/online-store\/cart\/?$/.test(location.pathname)
  && document.querySelector('#TPASection_mhdutxbi > iframe');
const markup=`<style>
:host{display:block;max-width:100%;padding:12px 0;color:#faf8fb;font:500 14px/1.5 Sora,Arial,sans-serif}
*{box-sizing:border-box}
section{margin:auto;max-width:1120px;background:radial-gradient(ellipse at top right,#491323,transparent 62%),linear-gradient(135deg,#231e24,#100f13);padding:20px;border:1px solid #48323b;border-radius:20px}
header,.controls{display:flex;gap:12px;align-items:center;justify-content:space-between}
strong{font-size:18px;line-height:1.25;border-left:3px solid #ff2859;padding-left:10px}
a{color:#ff89a4;font-size:13px;text-decoration:none;padding:12px 0}
p{margin:8px 0 0;color:#d3cad0;overflow-wrap:anywhere;font-size:13px}
select,button{font:inherit;min-width:0;min-height:46px;color:white;border:1px solid #5c4951;border-radius:11px;padding:10px 14px}
select{flex:1;background:#100f14;font-size:16px;text-overflow:ellipsis;color-scheme:dark}
button{cursor:pointer;font-weight:600;background:linear-gradient(160deg,#a11637,#400e1c);border-color:#ff416a}
button:disabled{opacity:.65;cursor:default}
:focus-visible{outline:2px solid #ff7591;outline-offset:3px}
@media(max-width:620px){section{padding:14px}strong{font-size:16px}.controls{display:grid;grid-template-columns:minmax(0,1fr);gap:9px}header{margin-bottom:6px}}
</style><section aria-label="Saved Shipping Address"><header><strong>Ship To</strong><a href="${account}">Manage Addresses</a></header>
<div class="controls"><select aria-label="Saved Shipping Address"></select><button type="button">Use This Address</button></div>
<p class="address"></p><p role="status"></p></section>`;

export function cartPreview(client){
 let active;
 function clear(){
  active?.host.remove();
  active=null;
 }
 async function mount(state){
  const {host,frame}=state;
  const current=()=>state===active&&cartFrame()===frame&&valid(frame);
  const {data:{user}}=await client.auth.getUser();
  if(!current()||!user?.email_confirmed_at||!user.email)return;
  const read=()=>client.from('addresses').select('*').eq('user_id',user.id)
   .order('is_default',{ascending:false}).order('created_at');
  const {data:rows,error}=await read();
  if(!current()||error||!rows)return;
  const root=host.attachShadow({mode:'closed'});
  root.innerHTML=markup;
  const el=s=>root.querySelector(s),menu=el('select'),apply=el('button'),note=el('[role=status]');
  if(!rows.length){
   el('a').textContent='Add Address';
   el('.controls').remove();
   note.textContent='Save an address in My Account or enter it at checkout.';
  }else{
   const line=a=>[a.recipient,a.line1,a.line2,a.city,a.state,a.zip,a.country].filter(Boolean).join(', ');
   rows.forEach((a,i)=>menu.add(new Option(a.label+' · '+a.city+(a.is_default?' · Default':''),String(i))));
   menu.selectedIndex=Math.max(0,rows.findIndex(a=>a.is_default));
   function display(){
    el('.address').textContent=line(rows[menu.selectedIndex]);
    note.textContent='Using this address replaces the delivery details in this cart only.';
    apply.disabled=false;
   }
   menu.onchange=display;
   display();
   apply.onclick=async event=>{
    if(!event.isTrusted||apply.disabled||!current())return;
    const chosen=rows[menu.selectedIndex];
    if(!chosen||!confirm('Use this shipping address for your current cart?\n\n'+line(chosen)))return;
    menu.disabled=apply.disabled=true;
    note.textContent='Checking your cart…';
    try{
     const {data:{user:now}}=await client.auth.getUser();
     if(!current()||now?.id!==user.id||now.email!==user.email||!now.email_confirmed_at)return clearIfCurrent();
     const fresh=(await read()).data?.find(a=>a.id===chosen.id);
     if(!current())return;
     if(!fresh||line(fresh)!==line(chosen)||fresh.phone!==chosen.phone){
      note.textContent='The address changed. Refresh your cart to review it.';
      return;
     }
     await makeCheckout(frame).useAddress(fresh,user.email,current,true);
     note.textContent='Address applied. Review your delivery details at checkout.';
    }catch(e){
     note.textContent=e.message==='empty'?'Add an item before choosing a shipping address.':
      e.message==='identity'?'Check that the cart uses the same email as My Account, or enter your address at checkout.':
      'Check your delivery details in Ecwid. You can still enter them at checkout.';
     apply.disabled=false;
    }finally{menu.disabled=false;}
    function clearIfCurrent(){if(active===state)clear();}
   };
  }
  if(current())frame.before(host);
 }
 function sync(signedIn){
  const frame=signedIn&&cartFrame();
  if(!frame||!valid(frame)){if(active)clear();return;}
  if(active?.frame===frame&&active.src===frame.src)return;
  clear();
  const host=document.createElement('div');
  host.id='mh-cart-preview';
  active={host,frame,src:frame.src};
  mount(active).catch(()=>{if(active?.host===host)host.remove();});
 }
 return {sync,clear};
}
