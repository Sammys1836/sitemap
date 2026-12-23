"""Offline checkout journey with the packaged preview, mock store and extension runtime."""
import json, os, re, time, uuid
from pathlib import Path
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright,expect
import test_client as t

def js(name): return Path('preview/'+name+'.js').read_text()
origin=t.ORIGIN
url=origin+'/online-store/cart'
wrapper="""<!doctype html><meta name="viewport" content="width=device-width"><style>
body{background:black;color:white;margin:0}iframe{width:100%;height:680px;border:0}</style>
<header id="SITE_HEADER" data-mh26="full"><nav class="mh29-tools"><a title="Account" href="/online-store/account"><span>Account</span></a></nav></header>
<div id="TPASection_mhdutxbi"><iframe src="FRAME"></iframe></div><footer id="SITE_FOOTER"></footer>"""
frameurl='https://wix.ecwid.com/wix/app/store/cart?deviceType=DEVICE&viewMode=site&compId=TPASection_mhdutxbi'
bridge="""(()=>{
 const listeners=[],db={'mh-preview-v1':SESSION},chrome=window.chrome??={};
 chrome.storage={local:{setAccessLevel:async()=>{},get:async k=>({[k]:db[k]}),set:async v=>Object.assign(db,v),remove:async k=>delete db[k]}};
 chrome.tabs={query:async()=>[],sendMessage:async(id,msg)=>new Promise(ok=>listeners.forEach(fn=>fn(msg,{id:'test'},ok)))};
 chrome.runtime={id:'test',onMessage:{addListener(fn){listeners.push(fn)}},
 sendMessage:msg=>new Promise(ok=>listeners[0](msg,{origin:location.origin,frameId:0,id:'test',tab:{id:7}},ok))};
 window.frameReplies=[];
 addEventListener('message',e=>{
  if(!e.data?.fixture)return;
  if(e.data.fixture.kind===window.logoutAt)delete db['mh-preview-v1'];
  if(e.data.fixture.kind==='mh-delivery-final'&&window.refreshOnFinal){
   // Wix can recheck the account on the same frame during navigation.
   const frame=e.source,origin=e.origin;
   frame.postMessage({type:'mh:order-contact',pending:true,verified:false},origin);
   setTimeout(()=>frame.postMessage({type:'mh:order-contact',pending:false,verified:true},origin),350);
  }
  listeners[1](e.data.fixture,{id:'test',origin:e.origin,url:document.querySelector('iframe').src,tab:{id:7},frameId:window.storeFrame||1},
    v=>{frameReplies.push(v);e.ports[0].postMessage(v)});
 });
 const attach=Element.prototype.attachShadow;
 Element.prototype.attachShadow=function(init){return attach.call(this,this.id==='mh-cart-preview'?{mode:'open'}:init)};
 """+js('session-worker')+"})();"
cart=r"""<!doctype html><style>body{color:white;background:black;margin:0}input{max-width:90%}label{display:block}button{min-height:44px}</style>
<div class="ec-store ec-store__cart-page"><div class="ec-cart">
<div class="ec-cart__products">Fixture Item</div><div class="ec-cart__summary">$25</div>
<div class="ec-cart-step--email ec-cart-step--current"><div class="ec-cart__email">
<input type="email" id="ec-cart-email-input"><label><input type=checkbox id="promo">Promotions</label></div>
<div class="ec-cart__button--checkout"><button class="form-control__button">Checkout</button></div></div></div></div>
<script>
window.out=[];window.user=null;window.cart={cartId:'123',items:[{quantity:1,product:{id:22}}]};
window.Ecwid={getOwnerId:()=>126092259,Customer:{get:f=>f(user)},OnSetProfile:{add:fn=>{}},OnCartChanged:{add:fn=>{}},
 Cart:{get:fn=>fn(cart),setCustomerEmail:(email,ok)=>{out.push('email');cart.email=email;ok()},
 setBillingAddress:(a,ok)=>{cart.billingPerson=a;ok()},
 setAddress:(a,ok)=>{out.push('address');cart.shippingPerson=a;ok()}}};
window.renderDelivery=()=>{
 document.body.innerHTML=`<main class="ec-store ec-store__checkout-page">
 <div class="ec-cart-step--email ec-cart-step--done"><div class="ec-cart-step__text">local@example.invalid</div></div>
 <section class="ec-cart-step ec-cart-step--address ec-cart-step--current"><div class="ec-cart-step__wrap"><h2>Shipping &amp; Delivery</h2>
 <label>Country<select autocomplete="shipping country"><option value="US">United States</option></select></label>
 <label>First And Last Name<input required autocomplete="shipping name" value="Test Shopper"></label>
 <label>Phone<input required type="tel" value="(212) 555-0100"></label>
 <input autocomplete="shipping address-line1" required value="1 First St">
 <input autocomplete="shipping address-line2" id="apt" aria-label="Apartment, Suite, Unit #">
 <section data-magma-v15-unit><label><input type="checkbox" id="none">I confirm this address does not have an Apt/Suite/Unit number.</label></section>
 <input required placeholder="City" value="New York">
 <input required placeholder="ZIP Or ZIP+4" value="10001">
 <select autocomplete="shipping address-level1"><option value="NY">New York</option></select>
 <div class="ec-form__row--continue"><button class="form-control__button">Continue</button></div>
 </div></section></main>`;
 const line=cart.shippingPerson?.street.split('\n')[1];
 if(line){document.querySelector('#apt').value=line;document.querySelector('[data-magma-v15-unit]').hidden=true}
 document.querySelector('#none').onchange=()=>out.push('confirmed');
 document.querySelector('button').onclick=()=>{
  out.push('shipping');
  document.body.innerHTML=`<div class="ec-store ec-store__checkout-page">
   <div class="ec-cart-step--address ec-cart-step--done"><div class="ec-cart-step__block"><div class="ec-cart-step__text">Test Shopper, 1 First St, New York</div><div class="ec-cart-step__change"><button>Change Address</button></div></div></div>
   <div class="ec-cart-step--delivery ec-cart-step--current"><div class="ec-cart-step__wrap"><h2>Shipping Method</h2>
    <input type=radio name="method">Standard<button onclick="out.push('payment')">Continue</button></div></div></div>`;
  document.querySelector('.ec-cart-step__change button').onclick=renderDelivery;
 };
};
document.querySelector('button').onclick=()=>{
 out.push('delivery');
 if(document.querySelector('#promo').checked)out.push('promo');
 renderDelivery();
 if(window.afterDelivery)afterDelivery();
};
</script>"""
setup="""window.chrome??={};chrome.runtime={sendMessage:msg=>new Promise(ok=>{const c=new MessageChannel();
 c.port1.onmessage=e=>ok(e.data);parent.postMessage({fixture:msg},'https://www.magmahookah.com',[c.port2])})};"""
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'),args=['--host-resolver-rules=MAP * ~NOTFOUND'])
 store=t.MockStore(b,1280)
 p=store.page
 p.set_default_timeout(6000)
 p.on("pageerror",lambda e:print("Page error",e))
 store.addresses[0]['phone']='2125550100'
 session={**t.session(),'user':t.USER,'expires_at':int(time.time())+3600}
 for width,line,negative in [(1280,'1212','short-phone'),(390,'Unit 2','conflict'),(390,'Unit 2','settling'),(1280,'Unit 2','settling'),(390,'',''),(1280,'','repeat'),(390,'','replace'),(1280,'','redraw'),(390,'','unit-reset'),(390,'','persistent-reset'),(390,'','paired'),(1280,'','missing-email'),(1280,'Unit 2',''),(390,'','stale'),(1280,'','pair-conflict'),(320,'','cart'),(844,'Unit 3','changed'),(390,'','edit'),(1280,'','previous-email'),(390,'','competing-profile'),(1280,'','no-address'),(390,'','profile-phone'),(390,'','guest'),(390,'','receipt'),(390,'','signout'),(320,'','interrupt'),(844,'','validation'),(1280,'','terms'),(390,'','late-logout'),(1280,'','no-phone'),
  (1280,'','ecwid-only'),(390,'','start-null'),(1280,'Unit 9','start-error'),
  (390,'','check-denied'),(1280,'Unit 7','check-error'),(1280,'','final-denied'),(390,'','revoked'),
  (1280,'','refresh'),(390,'','changed-during-final'),
  (390,'Unit 2','opt-in'),(1280,'Unit 2','opt-out'),(390,'Unit 2','loyalty-error'),
  (1280,'3201','joined'),(390,'3201','joined'),(320,'Suite 2','joined'),(390,'3201','joined-refresh'),
  (1280,'3201','joined-wrong'),(390,'3201','joined-edit'),(390,'3201','joined-denied')]:
  # The second visit retains the exact record confirmed on the first visit.
  store.reset_checkout('check-denied' if negative=='joined-denied' else negative,session)
  store.promotions=negative in ('opt-out','loyalty-error')
  signed_out=negative in ('guest','ecwid-only')
  saved=negative in ('repeat','paired','replace','redraw','unit-reset','persistent-reset','missing-email','pair-conflict','stale','profile-phone','previous-email','competing-profile','refresh','changed-during-final')
  if negative=='repeat':assert store.addresses[0]['no_unit_confirmed_at']
  elif not saved:store.addresses[0]['no_unit_confirmed_at']=None
  else:store.addresses[0]['no_unit_confirmed_at']='2026-12-21T10:00:00Z'
  writes=lambda:len([r for r in store.calls('/rest/v1/addresses') if r[0]=='PATCH'])
  before=writes()
  store.addresses[0]['line2']=line
  if negative.startswith('joined'):
   store.addresses[0].update(recipient='test shopper',city='north example beach',state='FL',zip='33101')
  store.addresses[0]['phone']='' if negative in ('profile-phone','no-phone') else '2125550100'
  store.profile['phone']='' if negative=='no-phone' else '2125550100'
  if negative=='short-phone':store.addresses[0]['phone']='212555010'
  if negative=='no-address':addresses=store.addresses;store.addresses=[]
  device='mobile' if width<=844 else 'desktop'
  frame=frameurl.replace('DEVICE',device)
  p.set_viewport_size(dict(width=width,height=900))
  p.route(url,lambda r:r.fulfill(content_type='text/html',body=wrapper.replace('FRAME',frame)))
  p.route(frame,lambda r:r.fulfill(content_type='text/html',body=cart))
  p.goto(url)
  p.add_script_tag(content=bridge.replace('SESSION',json.dumps(None if signed_out else json.dumps(session))))
  p.add_script_tag(content=js('preview'))
  cf=p.frames[1]
  cf.add_script_tag(content=setup)
  for source in ['cart-guard','delivery-fields','delivery-review','checkout-intent','checkout-frame','fusion-cart','fusion-checkout']:
   cf.add_script_tag(content=js(source))
  card=p.locator('#mh-cart-preview')
  if signed_out:
   cf.evaluate("document.querySelector('#ec-cart-email-input').value='previous@example.invalid'")
   if negative=='ecwid-only':
    cf.evaluate("user={id:99, ownerId:126092259, email:'local@example.invalid'};cart.email=user.email")
   expect(card).to_have_count(0)
   expect(cf.locator('.signin')).to_be_visible()
   expect(cf.locator('#ec-cart-email-input')).to_be_hidden()
   expect(cf.locator('.go')).to_be_hidden()
   cf.evaluate("renderDelivery()")
   expect(cf.locator('[data-mh-checkout-gate] .signin')).to_be_visible()
   expect(cf.locator('#apt')).to_be_hidden()
   assert cf.evaluate('out')==[] and store.start is None and store.checks==0
   print('PASS',negative,'signed-out contact and direct checkout blocked')
   p.unroute(url);p.unroute(frame);continue
  elif negative=='no-address':
   expect(card.get_by_text('Add Address')).to_be_visible()
   cf.locator('.go').click()
   expect(cf.locator('[role=status]')).to_contain_text('saved address')
   assert cf.evaluate('out')==[]
   store.addresses=addresses
   print('PASS missing address never reuses stored delivery')
   p.unroute(url);p.unroute(frame);continue
  else:
   expect(card.locator('.address')).to_contain_text('1 First St')
   assert card.evaluate('el=>el.scrollWidth<=el.clientWidth+1')
   if not line and not saved:card.locator('input').check()
   else:expect(card.locator('input')).to_be_hidden()
   if negative=='profile-phone':expect(card.locator('.address')).to_contain_text('2125550100')
  if negative=='short-phone':
   cf.locator('.go').click()
   expect(card.get_by_text('Manage Addresses',exact=True)).to_be_visible()
   expect(card.locator('[role=status]')).to_contain_text('10-digit')
   assert cf.evaluate('out')==[]
   p.unroute(url);p.unroute(frame)
   print('PASS incomplete phone stopped before checkout')
   continue
  if negative in ('previous-email','competing-profile'):
   cf.evaluate("document.querySelector('#ec-cart-email-input').value=cart.email='previous@example.invalid'")
   expect(cf.locator('#ec-cart-email-input')).to_be_hidden()
   if negative=='competing-profile':cf.evaluate("user={id:99,ownerId:126092259,email:cart.email}")
  if negative in ('no-phone','competing-profile'):
   cf.locator('.go').click()
   expect(cf.locator('[role=status]')).to_contain_text('different account' if negative=='competing-profile' else 'saved address')
   expect(cf.locator('#ec-cart-email-input')).to_be_hidden()
   assert cf.evaluate('out')==[]
   p.unroute(url);p.unroute(frame)
   print('PASS',negative,'stopped in cart')
   continue
  if negative=='stale':
   store.addresses[0].update(address_revision=1,no_unit_confirmed_at=None)
   cf.locator('.go').click()
   expect(cf.locator('[role=status]')).to_contain_text('address changed')
   assert cf.evaluate('out')==[] and writes()==before
   p.unroute(url);p.unroute(frame)
   store.addresses[0].update(address_revision=0,no_unit_confirmed_at='2026-12-01T16:09:00Z')
   print('PASS concurrent move blocks stale cart')
   continue
  if negative=='replace':
   cf.evaluate("window.afterDelivery=()=>document.body.replaceChildren();true")
  if negative=='redraw':
   cf.evaluate("window.afterDelivery=()=>setTimeout(renderDelivery,130);true")
  if negative in ('unit-reset','persistent-reset'):
   cf.evaluate("""always=>{window.afterDelivery=()=>{
    const box=document.querySelector('#none');
    let reset=false;
    box.onchange=()=>{
     if(!box.checked){out.push('reset');return}
     out.push('confirmed');
     if(!reset||always){reset=true;setTimeout(()=>{if(box.checked)box.click()},35)}
    };
   }}""",negative=='persistent-reset')
  if negative=='missing-email':
   cf.evaluate("window.afterDelivery=()=>{delete cart.email;document.querySelector('.ec-cart-step--email').remove()};true")
  if negative in ('paired','pair-conflict'):
   cf.evaluate("""conflict=>{window.afterDelivery=()=>{
    document.querySelectorAll('select').forEach((el,i)=>{
     const node=el.closest('label')||el;
     const face=i?(conflict?'Florida':'New York'):'United States';
     node.outerHTML='<div class="ec-form__cell"><div class="form-control form-control--select"><div class="form-control__label">'+(i?'State':'Country')+'</div><input class="form-control__text" readonly value="'+face+'"><select class="form-control__select"><option value="'+(i?'25':'229')+'">'+(i?'New York':'United States')+'</option></select></div></div>';
    });
    const unit=document.querySelector('#none'),group=unit.closest('section');
    group.removeAttribute('data-magma-v15-unit');
    group.innerHTML='<div class="ec-header-h6">Apt / Suite / Unit Confirmation</div><div class="ec-form__cell"><div class="form-control form-control--checkbox"><span class="form-control__inline-label">I confirm this address does not have an Apt/Suite/Unit number.</span></div></div>';
    group.querySelector('.form-control').prepend(unit);
    delete cart.email;
   }}""",negative=='pair-conflict')
  if negative=='terms':
   cf.evaluate('''document.querySelector('.ec-cart__email').insertAdjacentHTML('afterend','<label><input type="checkbox" id="terms" required>Required</label>')''')
   cf.locator('.go').click()
   expect(cf.locator('input#terms')).not_to_be_checked()
   expect(cf.locator('[role=status]')).to_contain_text('required fields')
   cf.evaluate('renderDelivery()')
  if negative=='validation':cf.evaluate("window.afterDelivery=()=>document.querySelector('.ec-form__row--continue button').onclick=()=>document.querySelector('#apt').setAttribute('aria-invalid','true');true")
  if negative=='cart':cf.evaluate("window.afterDelivery=()=>cart.cartId='different';true")
  if negative=='changed':cf.evaluate("window.afterDelivery=()=>document.querySelector('#apt').value='Unit 4';true")
  if negative.startswith('joined'):
   cf.evaluate("""([unit,wrong])=>{window.afterDelivery=()=>{
    const street=document.querySelector('[autocomplete="shipping address-line1"]');
    const apt=document.querySelector('#apt'),box=document.querySelector('#none');
    const group=box.closest('section');
    street.value+=' '+(wrong?'3202':unit);
    apt.value='';group.hidden=false;
    document.querySelector('[placeholder=City]').value='North Example Beach';
    document.querySelector('[placeholder^=ZIP]').value='33101';
    document.querySelector('[autocomplete="shipping address-level1"]').innerHTML='<option value="FL">Florida</option>';
    window.bound=[];
    for(const input of [street,apt])for(const type of ['input','change']){
     input.addEventListener(type,()=>{
      bound.push([type,street.value,apt.value,box.checked]);
      if(input===apt&&type==='input')requestAnimationFrame(()=>group.hidden=!!apt.value.trim());
     });
    }
   }}""",[line,negative=='joined-wrong'])
  if negative=='conflict':
   cf.evaluate("window.afterDelivery=()=>{cart.email='previous@example.invalid'};true")
  if negative=='settling':
   cf.evaluate("""()=>{window.afterDelivery=()=>{
    const email=cart.email;
    cart.email='previous@example.invalid';
    setTimeout(()=>{cart.email=email},650);
   }}""")
  if negative=='receipt':cf.evaluate("window.afterDelivery=()=>document.querySelector('.ec-cart-step__text').textContent='other@example.invalid';true")
  if negative=='late-logout':
   p.evaluate("window.logoutAt='mh-delivery-final'")
  if negative in ('refresh','joined-refresh'):
   p.evaluate("window.refreshOnFinal=true")
  if negative=='changed-during-final':
   cf.evaluate("""()=>{
    const send=chrome.runtime.sendMessage;
    chrome.runtime.sendMessage=msg=>{
     if(msg.kind==='mh-delivery-final')cart.items[0].quantity=2;
     return send(msg);
    };
   }""")
  if negative in ('opt-in','opt-out','loyalty-error'):
   # A change on another tab must take precedence over the cart's old snapshot.
   expect(cf.locator('#promo')).to_be_hidden()
   expect(cf.locator('#promo')).not_to_be_checked()
   if negative!='loyalty-error':store.promotions=negative=='opt-in'
  if negative=='signout':
   p.evaluate("window.logoutAt='mh-delivery-arm'")
  if negative!='terms':
   cf.locator('.go').click()
   if negative in ('start-null','start-error'):
    expect(cf.locator('.go')).to_be_enabled()
    assert store.start and store.ticket is None and store.checks==0
    expect(cf.locator('#ec-cart-email-input')).to_be_hidden()
    expect(cf.locator('.ec-cart__button--checkout button')).to_be_hidden()
    expect(cf.locator('[role=status]')).to_have_text(re.compile('.+'))
    assert not cf.evaluate("out.some(x=>['delivery','shipping','promo','payment'].includes(x))")
    print('PASS',width,negative,'blocked in cart')
    p.unroute(url);p.unroute(frame);continue
   cf.wait_for_function("out.includes('delivery')")
  if negative in ('check-denied','check-error','final-denied','revoked','joined-denied'):
   if negative=='revoked':
    expect(cf.locator('input[name=method]')).to_be_visible()
    assert store.checks>=3
    at_shipping=store.checks
    # Simulate loss of membership between shipping and payment.
    store.scenario='check-denied'
    cf.evaluate("""document.body.innerHTML='<div class="ec-store ec-store__checkout-page"><div class="ec-cart-step--payment ec-cart-step--current"><button id="pay">Place Order</button></div></div>'""")
   expect(cf.locator('.ec-store__checkout-page')).to_have_attribute('data-mh-access','blocked')
   expect(cf.locator('[data-mh-checkout-gate]')).to_be_visible()
   for selector in ['#apt','.ec-cart-step--email','#pay','input[name=method]']:
    expect(cf.locator(selector)).to_be_hidden()
   assert store.checks>0
   if negative=='joined-denied':assert cf.evaluate('bound')==[]
   if negative=='revoked':
    assert store.checks>at_shipping
   else:
    assert not cf.evaluate("out.some(x=>['shipping','payment'].includes(x))")
    if negative=='final-denied':assert store.checks>=2
    else:assert 'confirmed' not in cf.evaluate('out')
   print('PASS',width,negative,'blocked in checkout')
   p.unroute(url);p.unroute(frame);continue
  if negative=='replace':
   # Wix creates a new element, URL and frame ID. The extension worker persists.
   same=cf.evaluate('cart')
   new_url=frame.replace('/store/cart','/store/checkout')
   p.route(new_url,lambda r:r.fulfill(content_type='text/html',body=cart))
   p.evaluate("""next=>{window.storeFrame=2;history.pushState(null,'','/online-store/checkout/delivery');
     const fresh=document.createElement('iframe');fresh.src=next;
     document.querySelector('iframe').replaceWith(fresh)}""",new_url)
   p.frame_locator('iframe').locator('.ec-cart').wait_for()
   cf=p.frames[1]
   cf.evaluate("a=>{window.cart=a;out=['email','address','delivery'];renderDelivery()}", same)
   cf.add_script_tag(content=setup)
   for source in ['cart-guard','delivery-fields','delivery-review','checkout-intent']:
    cf.add_script_tag(content=js(source))
   cf.wait_for_timeout(140)
   for source in ['checkout-frame','fusion-cart','fusion-checkout']:
    cf.add_script_tag(content=js(source))
   p.unroute(new_url)
  if negative=='interrupt':
   cf.wait_for_selector('[data-mh-reviewing]',state='attached')
   cf.locator('.ec-cart-step--address > div:first-child').click(position=dict(x=12,y=18))
  if negative=='validation':
   expect(cf.locator('#apt')).to_have_attribute('aria-invalid','true')
   expect(cf.locator('[data-mh-reviewing]')).to_have_count(0)
  if negative in ('edit','joined-edit'):cf.locator('#apt').fill('Unit 9')
  if not negative or negative in ('settling','opt-in','opt-out','loyalty-error','paired','repeat','replace','redraw','unit-reset','missing-email','previous-email','profile-phone','joined','joined-refresh','refresh'):
   cf.wait_for_function("out.includes('shipping')",timeout=4800)
   if negative in ('joined','joined-refresh'):
    assert cf.evaluate('bound')==[[kind,'1 First St',line,False] for kind in ['input','input','change','change']]
   if saved or line:assert writes()==before
   else:assert writes()==before+1 and store.addresses[0]['no_unit_confirmed_at']
   confirmations=[] if line else (['confirmed','reset','confirmed'] if negative=='unit-reset' else ['confirmed'])
   marketing=['promo'] if negative=='opt-in' else []
   assert cf.evaluate('out')==['email','address','delivery']+marketing+confirmations+['shipping'],cf.evaluate('out')
   expect(cf.locator('input[name=method]')).to_be_visible()
   assert store.ticket and store.checks>=3
   if negative in ('refresh','joined-refresh'):assert store.checks>=4
   replies=p.evaluate("JSON.stringify(frameReplies)")
   assert store.ticket not in replies and session['access_token'] not in replies
   expect(cf.locator('input[name=method]')).not_to_be_checked()
   if negative=='previous-email':assert cf.evaluate('cart.email')==t.EMAIL
   expect(cf.locator('.ec-cart-step__change button')).to_have_text('Edit')
   cf.locator('.ec-cart-step__change button').click()
   cf.wait_for_timeout(700)
   assert cf.evaluate("out.filter(x=>x==='shipping').length") == 1
  else:
   cf.wait_for_timeout(1650 if negative=='persistent-reset' else 800)
   assert not cf.evaluate("out.some(x=>['shipping','promo','payment'].includes(x))"),cf.evaluate('out')
   if negative=='persistent-reset':
    assert cf.evaluate('out')==['email','address','delivery','confirmed','reset','confirmed','reset']
    expect(cf.locator('#none')).not_to_be_checked()
   elif negative in ('joined-wrong','joined-edit'):
    assert 'confirmed' not in cf.evaluate('out')
    expect(cf.locator('#apt')).to_have_value('Unit 9' if negative=='joined-edit' else '')
    expect(cf.locator('[autocomplete="shipping address-line1"]')).to_have_value('1 First St '+('3201' if negative=='joined-edit' else '3202'))
   elif negative=='changed-during-final':
    assert cf.evaluate('out')==['email','address','delivery','confirmed']
    assert cf.evaluate('cart.items[0].quantity')==2
   elif negative not in ['validation','late-logout']:assert 'confirmed' not in cf.evaluate('out')
  if negative=='conflict':
   expect(cf.locator('.ec-store__checkout-page')).to_have_attribute('data-mh-access','blocked')
   assert cf.evaluate('out')==['email','address','delivery']
  if negative in ('conflict','cart','receipt','signout','terms','late-logout','changed-during-final'):
   expect(cf.locator('#apt')).to_be_hidden()
   expect(cf.locator('[data-mh-checkout-gate]')).to_be_visible()
  else:expect(cf.locator('#apt')).to_be_visible()
  expect(cf.locator('[data-mh-reviewing]')).to_have_count(0)
  assert not p.evaluate("localStorage.length||sessionStorage.length")
  print('PASS',width,negative or 'direct + edit', 'with unit' if line else 'without unit')
  p.unroute(url)
  p.unroute(frame)
 b.close()
