"""Offline store fixtures. Only Magma members may leave the cart for checkout."""
from playwright.sync_api import sync_playwright,expect
from pathlib import Path
import os
origin='https://www.magmahookah.com'
account=origin+'/online-store/account?mhReturn=cart'
desktop='https://wix.ecwid.com/wix/app/store/?deviceType=desktop&viewMode=site&compId=TPASection_mhdutxbi'
mobile=desktop.replace('/store/','/mobile/').replace('deviceType=desktop','deviceType=mobile')
script=Path('preview/fusion-cart.js').read_text()
mock="""<meta charset="utf-8"><style>
@font-face{font-family:Sora;font-weight:100 900;src:url(/mock-Sora.woff2) format('woff2')}
body{margin:0;background:black;color:white;font:14px Sora,Arial,sans-serif}
.ec-cart-item{display:flex;align-items:center;gap:10px;border-top:1px solid #ffffff22;padding:16px 0}
.ec-cart-item__wrap{flex:1;min-width:0}.ec-cart-item img{width:60px;height:60px;object-fit:contain}
.ec-cart-item__name{font-weight:bold} .ec-cart-item__options{color:#c8bec4;margin:6px 0}
button,select,input{min-height:40px;border-radius:9px;font:inherit;color:white;background:#15141a;border:1px solid #574049;padding:6px 9px}
button{cursor:pointer;color:#ff8ba0} .ec-cart-coupon__wrap{display:flex;gap:7px;margin-top:8px}
input{width:100%;box-sizing:border-box}td:last-child{text-align:right}td{padding:5px 0}
.ec-cart-coupon__button--apply button{background:#5a1628;color:white}
[role=alert]{color:#ff99ae;margin-top:6px}
</style><div class="ec-store"><button class="grid-product__button">Add To Cart</button></div>
<script>
let cart={items:[],subtotal:0},changed,calls=0,valid=false;
function total(){
 const t=document.querySelector('.ec-cart__summary');
 t.innerHTML='<tr><td>Subtotal</td><td>$'+cart.subtotal.toFixed(2)+'</td></tr>'+(valid?'<tr><td>Discount</td><td>−$5.00</td></tr>':'')+'<tr><td><b>Total</b></td><td><b>$'+(cart.subtotal-(valid?5:0)).toFixed(2)+'</b></td></tr>';
}
function show(){
 const store=document.querySelector('.ec-store');
 store.className='ec-store ec-store__cart-page';
 const coupon='<div class="ec-cart__credits-and-coupons"><div class="ec-cart-coupon">Promo Code<div class="ec-cart-coupon__wrap"><form class="ec-cart-coupon__input"><input aria-label="Promo Code" placeholder="Enter Promo Code"></form><div class="ec-cart-coupon__button--apply"><button>Apply</button></div></div><div role="alert"></div></div></div>';
 store.innerHTML='<div class="ec-cart"><div class="ec-cart__sidebar"><div class="ec-cart__sidebar-inner"><div class="ec-page-title">Old Cart</div><div class="ec-cart__products"></div><table class="ec-cart__summary"></table>'+(innerWidth>760?coupon:'')+'</div></div><div class="ec-cart__body"><div class="ec-cart-step--email ec-cart-step--current"><div class="ec-cart__email"><label>Order Email<input type="email" id="ec-cart-email-input" value="test@example.invalid"></label></div><div class="ec-cart__agreement"><label><input type="checkbox" required>Required Confirmation</label></div><div class="ec-cart__button--checkout"><button class="form-control__button" onclick="window.advanced++">Original Checkout</button></div>'+(innerWidth<=760?coupon:'')+'</div></div></div>';
 document.querySelector('.ec-cart__email').insertAdjacentHTML('beforeend','<a class="ec-sign-in" href="/signin">Store Login</a><label><input type=checkbox id=loyalty checked>Receive Promotions</label>');
 document.querySelector('.ec-cart-coupon button').onclick=()=>{valid=document.querySelector('.ec-cart-coupon input').value==='TEST5';document.querySelector('[role=alert]').textContent=valid?'Promo applied':'Invalid promo code';total()};
 rows();
}
function rows(){
 const list=document.querySelector('.ec-cart__products');list.replaceChildren();
 cart.items.forEach((item,index)=>{
 const row=document.createElement('div');row.className='ec-cart-item';
 row.innerHTML='<img src="https://d2j6dbq0eux0bg.cloudfront.net/images/126092259/sample.png"><div class="ec-cart-item__wrap"><div class="ec-cart-item__name">Cosmo Shot Bowl</div><div class="ec-cart-item__options">Color · '+item.options.Color+'</div><label class="ec-cart-item__count">Qty <select><option>1</option><option>2</option><option>3</option></select></label></div><button class="ec-cart-item__control-inner">Remove</button>';
 row.querySelector('select').value=item.quantity;
 row.querySelector('select').onchange=e=>{item.quantity=+e.target.value;update()};
 row.querySelector('button').onclick=()=>{cart.items.splice(index,1);update()};
 list.append(row);
 });total();
}
function update(){cart.subtotal=cart.items.reduce((s,i)=>s+i.quantity*i.product.price,0);rows();changed(cart)}
window.Ecwid={getOwnerId:()=>126092259,Cart:{get:cb=>cb(cart)},OnCartChanged:{add:cb=>changed=cb},openPage:p=>{if(p==='cart'){calls++;show()}}};
function add(){cart={items:[{product:{name:"Cosmo Shot Bowl",id:800709690,price:19.99},quantity:1,options:{Color:"Black"}}],subtotal:19.99};changed(cart)}
</script>"""

def status(p,member=False,pending=False,promotions=None):
 p.evaluate("""args=>document.querySelector('iframe').contentWindow.postMessage(
   {type:'mh:order-contact',verified:args.member,pending:args.pending,promotions:args.promotions,cart:true},'https://wix.ecwid.com')""",
   dict(member=member,pending=pending,promotions=promotions))

def private_contact(f):
 # Check the rendered UI, including the extension's open shadow roots.
 for selector in ['#ec-cart-email-input','.ec-sign-in','.ec-cart__button--checkout button']:
  expect(f.locator(selector)).to_be_hidden()
 for label in ['Guest Checkout','Order Email','Store Login','Edit Email','test@example.invalid','long-shipping-contact']:
  expect(f.get_by_text(label)).to_be_hidden()

def signed_out(f):
 action=f.locator('[data-mh-box=action]')
 for css,caption,href in [('.signin','Sign In To Checkout',account),('.create','Create Account',account+'&mhAuth=signup')]:
  link=action.locator('a'+css)
  expect(link).to_be_visible()
  expect(link).to_contain_text(caption)
  expect(link).to_have_attribute('href',href)
  expect(link).to_have_attribute('target','_top')
  link.click(trial=True)
  assert link.bounding_box()['height']>=44
 expect(action.locator('.go')).to_be_hidden()
 expect(f.locator('#loyalty')).to_be_hidden()
 expect(f.locator('#loyalty')).not_to_be_checked()
 expect(f.locator('.ec-cart__agreement')).to_be_hidden()
 private_contact(f)
 assert f.evaluate('advanced===0 && document.documentElement.scrollWidth<=innerWidth')

with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'),args=['--host-resolver-rules=MAP * ~NOTFOUND'])
 for w in [280,320,390,760,768,844,980,1120,1277,2048]:
  url=mobile if w<=844 else desktop
  p=b.new_page(viewport=dict(width=w,height=750),has_touch=w<=844)
  p.set_default_timeout(2600)
  errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.route('**/*',lambda r:r.abort())
  p.route(origin+'/',lambda r:r.fulfill(content_type='text/html',body=f'<body style="margin:0;background:black"><iframe style="border:0;width:100%;height:740px" src="{url}"></iframe>'))
  p.route(url,lambda r:r.fulfill(content_type='text/html',body=mock))
  p.route('**/mock-Sora.woff2',lambda r:r.fulfill(content_type='font/woff2',body=Path('preview/Sora.woff2').read_bytes()))
  p.route('**/sample.png',lambda r:r.fulfill(content_type='image/png',body=Path('../asset-800709690.png').read_bytes() if Path('../asset-800709690.png').exists() else Path('preview/logo.png').read_bytes()))
  p.goto(origin)
  f=p.frames[1]
  assert f.evaluate('document.fonts.load("500 14px Sora").then(fonts=>fonts.length===1)')
  f.evaluate("window.advanced=0;window.chrome??={};window.chrome.runtime={sendMessage:async()=> 'guest'}")
  for name in ['cart-guard','checkout-intent']:f.add_script_tag(content=Path('preview/'+name+'.js').read_text())
  f.add_script_tag(content=script)
  status(p,pending=True)
  f.locator('button').click()
  assert f.evaluate('calls')==0
  f.evaluate('add()')
  el=f.locator('#mh-fusion-cart')
  expect(el).to_be_visible()
  expect(f.get_by_text('Old Cart')).to_be_hidden()
  private_contact(f)
  expect(f.locator('button.go:enabled')).to_be_hidden()
  status(p)
  signed_out(f)
  # Changing a remembered email or redrawing the list must not reveal it.
  f.evaluate("""() => {
   const address=document.querySelector('#ec-cart-email-input');
   address.value='long-shipping-contact-address@international-delivery.example.test';
   cart.items=Array.from({length:6},(_,i)=>({...cart.items[0],options:{Color:i?'Midnight Purple '+i:'Black'}}));
   update();
  }""")
  expect(el.locator('small')).to_have_text('6 Items')
  signed_out(f)
  status(p,member=True)
  expect(f.locator('.go')).to_be_visible()
  expect(f.locator('.ec-cart__agreement')).to_be_visible()
  private_contact(f)
  positions=f.evaluate("""() => {
   const rect=selector=>document.querySelector(selector).getBoundingClientRect();
   return [
    rect('.ec-cart__products').top-rect('#mh-fusion-cart').bottom,
    rect('.ec-cart__agreement').top-rect('.ec-cart__credits-and-coupons').bottom,
    rect('[data-mh-box=action]').top-rect('.ec-cart__agreement').bottom,
    rect('[data-mh-box=shop]').top-rect('.ec-cart__products').bottom,
    document.documentElement.scrollWidth-innerWidth
   ];
  }""")
  assert -1<=positions[0]<8 and all(-1<=gap<24 for gap in positions[1:3]) and positions[3]>=-1 and positions[4]<=0,(w,positions)
  if w==1120:
   # Desktop markup may include an inactive mobile coupon form.
   f.evaluate("""() => {
    const mobile=document.querySelector('.ec-cart__credits-and-coupons').cloneNode(true);
    mobile.hidden=true;
    mobile.querySelector('input').setAttribute('aria-label','Mobile Promo');
    document.querySelector('.ec-cart-step--email').append(mobile);
   }""")
   p.wait_for_timeout(450)
   expect(f.get_by_label('Promo Code')).to_be_visible()
   f.evaluate("document.querySelector('.ec-cart__credits-and-coupons[hidden]').remove()")
  f.evaluate("cart.items=cart.items.slice(0,1);document.querySelector('#ec-cart-email-input').value='test@example.invalid';update()")
  expect(el.locator('small')).to_have_text('1 Item')
  # A stored email or a site default never supplies consent.
  expect(f.locator('.signin')).to_be_hidden()
  expect(f.locator('.create')).to_be_hidden()
  private_contact(f)
  expect(f.locator('#loyalty')).to_be_hidden()
  expect(f.locator('#loyalty')).not_to_be_checked()
  expect(f.locator('.ec-cart__email')).to_be_hidden()
  expect(f.locator('input[required]')).not_to_be_checked()
  status(p,member=True,promotions=True)
  f.evaluate("chrome.runtime.sendMessage=async()=> 'unavailable';true")
  f.locator('.go').click()
  expect(f.locator('[data-mh-box=action] [role=status]')).not_to_be_empty()
  expect(f.locator('.go')).to_be_enabled()
  private_contact(f)
  expect(f.locator('#loyalty')).to_be_hidden()
  expect(f.locator('#loyalty')).not_to_be_checked()
  expect(f.locator('input[required]')).not_to_be_checked()
  assert f.evaluate('advanced===0')
  # Simulate a session expiring between the last header update and the click.
  f.evaluate("chrome.runtime.sendMessage=async()=> 'guest';true")
  f.locator('.go').click()
  signed_out(f)
  status(p)
  expect(f.locator('#loyalty')).not_to_be_checked()
  assert f.evaluate('calls===1 && document.documentElement.scrollWidth<=innerWidth')
  f.locator('select').select_option('2')
  expect(el.locator('small')).to_have_text('2 Items')
  expect(f.locator('table')).to_contain_text('$39.98')
  f.get_by_label('Promo Code').fill('NO')
  f.get_by_text('Apply',exact=True).click()
  expect(f.get_by_role('alert')).to_have_text('Invalid promo code')
  # Ecwid can redraw its form and totals after rejecting a code.
  f.evaluate('''()=>{const box=document.querySelector('.ec-cart__credits-and-coupons');
    const next=box.cloneNode(true);next.querySelector('button').onclick=box.querySelector('button').onclick;box.replaceWith(next);
    const email=document.querySelector('.ec-cart__email');const copy=email.cloneNode(true);
    copy.removeAttribute('style');email.replaceWith(copy);
    const table=document.querySelector('table');table.replaceWith(table.cloneNode(true))}''')
  p.wait_for_timeout(500)
  f.get_by_label('Promo Code').fill('TEST5')
  f.get_by_text('Apply',exact=True).click()
  expect(f.locator('table')).to_contain_text('$34.98')
  signed_out(f)
  assert f.evaluate("document.documentElement.scrollWidth<=innerWidth")
  f.locator('.ec-cart').screenshot(path=f'/tmp/edit-cart-{w}.png')
  f.evaluate("cart.items.push({...cart.items[0],quantity:1,options:{Color:'White'}});update()")
  p.set_viewport_size({'width':390 if w>760 else 1120,'height':750})
  p.wait_for_timeout(480)
  expect(f.get_by_label('Promo Code')).to_have_value('TEST5')
  f.get_by_text('Remove',exact=True).first.click()
  expect(el.locator('small')).to_have_text('1 Item')
  assert f.evaluate('cart.items[0].options.Color')=='White'
  signed_out(f)
  explicit=w in (390,1120)
  status(p,member=True,promotions=True if explicit else 'true')
  f.evaluate("chrome.runtime.sendMessage=async()=>({status:'ready',nonce:'mock-approval'});true")
  expect(f.locator('#loyalty')).to_be_hidden()
  expect(f.locator('#loyalty')).not_to_be_checked()
  expect(f.locator('.go')).to_be_visible()
  private_contact(f)
  if w in (390,1120):
   f.locator('.ec-cart').screenshot(path=f'/tmp/edit-cart-member-{p.viewport_size["width"]}.png')
  f.locator('.go').click()
  expect(f.locator('[data-mh-box=action] [role=status]')).to_contain_text('required')
  private_contact(f)
  assert f.evaluate('advanced===0')
  expect(f.locator('#loyalty')).not_to_be_checked()
  f.evaluate("""() => {
   const box=document.querySelector('#loyalty');
   box.checked=true;
   const wrapper=document.querySelector('.ec-cart__agreement');
   wrapper.insertAdjacentHTML('beforeend',`
    <div class="form-control"><input type="checkbox" id="form-control__checkbox-accept-marketing" checked>
     <label class="form-control__inline-label" for="form-control__checkbox-accept-marketing">Sign Up For Our Loyalty Program & Receive Promotions</label></div>
    <p role="alert">Check your age</p><label><input type="checkbox" id="age">I am 21 or older</label>
    <label><input type="checkbox" aria-required="true" checked id="required-marketing">Loyalty</label>`);
   window.choices=[];
   wrapper.addEventListener('change',e=>{if(e.target.id==='form-control__checkbox-accept-marketing')choices.push(e.target.checked)});
  }""")
  native=f.locator('#form-control__checkbox-accept-marketing')
  expect(native).to_be_hidden()
  expect(native).not_to_be_checked()
  expect(f.locator('#loyalty')).not_to_be_checked()
  expect(f.get_by_text('Sign Up For Our Loyalty Program')).to_be_hidden()
  expect(f.get_by_text('Check your age')).to_be_visible()
  expect(f.locator('#age')).to_be_visible()
  expect(f.locator('#age')).not_to_be_checked()
  expect(f.locator('#required-marketing')).to_be_visible()
  expect(f.locator('#required-marketing')).to_be_checked()
  f.evaluate("""() => {
   const label=document.querySelector('.form-control__inline-label');
   label.outerHTML='<span class="form-control__inline-label">Receive Promotions</span><div class="form-control__error">Please review your agreement</div>';
  }""")
  expect(f.locator('.form-control__inline-label')).to_be_hidden()
  expect(f.locator('.form-control__error')).to_be_visible()
  f.locator('.ec-cart__agreement input[required]').check()
  f.locator('.go').click()
  f.wait_for_function('advanced===1',timeout=2000)
  assert native.is_checked()==explicit
  assert f.locator('#loyalty').is_checked()==explicit
  assert f.evaluate('choices')==([False,True] if explicit else [False])
  expect(f.locator('#age')).not_to_be_checked()
  status(p,member=True,promotions=False)
  expect(native).not_to_be_checked()
  expect(f.get_by_text('Old Cart')).to_be_hidden()
  expect(f.get_by_text('Original Checkout')).to_be_hidden()
  expect(el).to_be_visible()
  expect(f.locator('table')).to_contain_text('$14.99')
  f.get_by_text('Remove',exact=True).click()
  expect(f.get_by_text('Your cart is empty.')).to_be_visible()
  expect(f.locator('.go')).to_have_count(0)
  if w in (320,390,1120,1277):
   # Exercise both links as actual top-level navigations on each form factor.
   # Only mock Magma URLs ever resolve in these offline tests.
   create=w in (320,1120)
   destination=account+('&mhAuth=signup' if create else '')
   p.route(destination,lambda r:r.fulfill(content_type='text/html',body='<h1>My Account</h1>'))
   status(p)
   f.evaluate('add();rows();changed(cart)')
   link=f.locator('[data-mh-box=action] a'+('.create' if create else '.signin'))
   if w<=844:link.tap()
   else:link.click()
   expect(p).to_have_url(destination)
   expect(p.get_by_role('heading',name='My Account')).to_be_visible()
  assert not errors,errors
  print('PASS signed-out cart privacy, quantity, variant removal, valid/invalid promo, member checkout, empty',w)
  p.close()
 b.close()
