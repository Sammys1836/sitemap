"""Carry the same offline signup session and saved record to the shipping step.
No network, customer, order or payment API is connected.
"""
import os,json
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
import test_client as t
from test_return_cart import Store,SIGNUP,CART

fixtures={}
exec(Path('test_direct_delivery.py').read_text().split('with sync_playwright()')[0],fixtures)
t.BUNDLE=fixtures['js']('preview')
fixtures['cart']=fixtures['cart'].replace('Test Shopper','Michael Smith')
def run(b,width,google,failure=''):
 m=Store(b,width,google=True)
 m.link_failure=width==390
 m.profile=None
 m.addresses=[]
 p=m.page
 p.set_default_timeout(7000)
 p.add_init_script(path='preview/first-paint.js')
 p.add_init_script(path='preview/cart-guard.js')
 expect(p.locator('form[data-key=login]')).to_be_visible()
 p.goto(SIGNUP)
 if google:
  t.action(p,'google')
  expect(p.locator('p')).to_contain_text('Mock provider')
  p.goto(t.ACCOUNT+'?code=local-google')
 else:
  t.fill(p,username='tester',email=t.EMAIL,next=t.PASSWORD,repeat=t.PASSWORD)
  t.submit(p,'register')
  t.action(p,'finish')
  t.fill(p,email=t.EMAIL,password=t.PASSWORD)
  t.submit(p,'finish')
 expect(p.locator('form[data-key=profile]')).to_be_visible()
 t.fill(p,username='tester',first_name='test',last_name='shopper',display_name='test',phone='2125550100')
 t.fill(p,phone='1954555014')
 t.submit(p,'profile')
 expect(p.get_by_text('Enter a 10-digit phone number',exact=False)).to_be_visible()
 t.fill(p,phone='+1 (212) 555-0100')
 expect(p.locator('form[data-key=profile] [role=alert]')).to_be_empty()
 assert not m.calls('/functions/v1/preview-link')
 with p.expect_response('**/functions/v1/preview-link') as result:
  t.submit(p,'profile')
 assert result.value.status==(503 if m.link_failure else 200)
 assert len(m.calls('/functions/v1/preview-link'))==1
 m.link_failure=False
 expect(p.locator('form[data-key=address]')).to_be_visible()
 session=p.evaluate("storage['mh-preview-v1']")
 assert json.loads(session)['user']['id']==t.UID
 m.reset_checkout(auth=json.loads(session))
 t.fill(p,line1='1 first st',city='new york',state='ny',zip='10001')
 if google:t.fill(p,line2='3201')
 else:p.locator('[data-unit]').check()
 frame=fixtures['frameurl'].replace('DEVICE','mobile' if width<760 else 'desktop')
 p.route(CART,lambda r:r.fulfill(content_type='text/html',body=fixtures['wrapper'].replace('FRAME',frame)))
 p.route(frame,lambda r:r.fulfill(content_type='text/html',body=fixtures['cart']))
 t.fill(p,phone='212555010')
 t.submit(p,'address')
 expect(p.get_by_text('Enter a 10-digit phone number',exact=False)).to_be_visible()
 t.fill(p,phone='2125550100')
 t.submit(p,'address')
 expect(p).to_have_url(CART)
 assert m.profile['first_name']=='Test' and m.addresses[0]['recipient']=='Test Shopper'
 # Start checkout with the result of a profile rename from the pilot trigger.
 m.profile.update(first_name='Michael',last_name='Smith')
 m.addresses[0]['recipient']='Michael Smith'
 # Reuse the browser fixture session, including after refreshing the cart.
 for i in range(2):
  if i:p.reload()
  p.wait_for_load_state()
  p.add_script_tag(content=fixtures['bridge'].replace('SESSION',json.dumps(session)))
  p.add_script_tag(content=t.BUNDLE)
  cf=p.frames[1]
  cf.add_script_tag(content=fixtures['setup'])
  for source in ['delivery-fields','delivery-review','checkout-intent','checkout-frame','fusion-cart','fusion-checkout']:
   cf.add_script_tag(content=fixtures['js'](source))
  expect(p.locator('iframe')).to_be_visible()
  expect(p.locator('#mh-cart-preview .address')).to_contain_text('Michael Smith')
  expect(cf.locator('.go')).to_be_enabled()
  expect(cf.locator('#ec-cart-email-input')).to_be_hidden()
  expect(cf.locator('#promo')).to_be_hidden()
  expect(cf.locator('.signin')).to_be_hidden()
 assert len(m.calls('/functions/v1/preview-link'))>=3
 cf.evaluate("""mode=>{
  cart.billingPerson={name:'Test Shopper',street:'Other St',phone:'000'};
  if(mode==='error')Ecwid.Cart.setBillingAddress=(a,ok,fail)=>fail();
  if(mode==='missing')delete Ecwid.Cart.setBillingAddress;
 }""",failure)
 cf.locator('.go').click()
 if failure:
  expect(cf.locator('[role=status]')).to_contain_text('billing address')
  assert not cf.evaluate("out.includes('delivery')")
  m.close()
  print('PASS blocked billing',failure,width)
  return
 cf.wait_for_function("out.includes('shipping')")
 assert cf.evaluate('out')==['email','address','delivery']+([] if google else ['confirmed'])+['shipping']
 expect(cf.locator("input[name=method]")).to_be_visible()
 assert cf.evaluate('cart.billingPerson')==cf.evaluate('cart.shippingPerson')
 assert cf.evaluate('cart.billingPerson.name')=='Michael Smith'
 assert m.ticket and m.checks>=3
 expect(cf.locator('input[name=method]')).not_to_be_checked()
 expect(cf.locator('.ec-cart-step__change button')).to_have_text('Edit')
 cf.locator('input[name=method]').check()
 cf.locator('.ec-cart-step--delivery button').click()
 cf.evaluate("""()=>{window.copies=0; window.showPay=()=>{document.body.innerHTML=`<div class="ec-store ec-store__checkout-page">
   <section class="ec-cart-step ec-cart-step--payment ec-cart-step--current">
    <label>First And Last Name<input autocomplete="billing name" value="Old Shopper"></label>
    <label>Phone<input type="tel" value="2125550123"></label>
    <input placeholder="Street Address, P.O. Box" value="99 Other St 1234">
    <input placeholder="Apartment, building, suite, floor, etc">
    <input placeholder="City" value="New York"><input placeholder="ZIP Or ZIP+4" value="10001">
    <button type="button" id="copy"><span>Use shipping address</span></button>
    <div class="ec-form__row--continue"><button onclick="out.push('payment')">Go To Payment</button></div>
   </section></div>`;
   document.querySelector('#copy').onclick=()=>{
    copies++;
    if(window.ignoreCopy)return;
    cart.billingPerson={...cart.shippingPerson};
    const a=cart.billingPerson;
    document.querySelector('[autocomplete="billing name"]').value=a.name;
    document.querySelector('[type=tel]').value=a.phone;
    document.querySelector('[placeholder^=Street]').value=a.street.replace(/\\s+/g,' ');
   }
  };showPay()}""")
 street=cf.locator('[placeholder^=Street]')
 unit=cf.locator('[placeholder^=Apartment]')
 name=cf.locator('[autocomplete="billing name"]')
 step=cf.locator('.ec-cart-step--payment')
 expect(step).to_have_attribute('data-mh-billing-check','')
 expect(name).to_have_value('Michael Smith')
 expect(step).not_to_have_attribute('data-mh-billing-check','')
 expect(unit).to_have_value('3201' if google else '')
 expect(street).to_have_value('1 First St')
 assert cf.evaluate('copies')==1
 cf.evaluate("cart.billingPerson.name='Test Other'")
 expect(cf.get_by_text('The billing name does not match',exact=False)).to_be_visible()
 cf.get_by_text('Go To Payment').click()
 cf.evaluate("cart.billingPerson.name='Michael Smith';showPay()")
 expect(name).to_have_value('Michael Smith')
 expect(step).not_to_have_attribute('data-mh-billing-check','')
 expect(unit).to_have_value('3201' if google else '')
 unit.fill('901')
 cf.wait_for_timeout(450)
 expect(unit).to_have_value('901')
 assert cf.evaluate('copies')==2
 cf.evaluate("""()=>{window.compact=()=>{showPay();document.querySelector('section').innerHTML=
  `<div><h4>Billing Address Is The Same As Shipping</h4>
  <strong>Michael Smith</strong><div>${cart.shippingPerson.street}, New York, New York 10001, United States</div>
  <button type="button">Use Other Address</button></div><textarea></textarea>`};compact()}""")
 expect(cf.get_by_text('Use Other Address')).to_be_visible()
 expect(step).not_to_have_attribute('data-mh-billing-check','')
 assert cf.evaluate('copies')==2
 print('PASS compact billing after Back',width)
 if not google:
  cf.evaluate("window.ignoreCopy=true;showPay()")
  expect(cf.get_by_text('We couldn’t confirm your billing',exact=False)).to_be_visible(timeout=8500)
  cf.evaluate("document.querySelector('.ec-form__row--continue button').click()")
  assert cf.evaluate('copies')==3
  cf.evaluate("window.ignoreCopy=false")
  cf.get_by_text('Retry Billing Check').click()
  expect(step).not_to_have_attribute('data-mh-billing-check','')
  expect(name).to_have_value('Michael Smith')
  assert cf.evaluate('copies')==4
  print('PASS billing retry without submitting',width)
 else:
  cf.evaluate('''()=>{showPay();document.querySelector('[placeholder=City]').removeAttribute('placeholder');
   document.querySelector('#copy').onclick=()=>{copies++;compact()}}''')
  expect(cf.get_by_text('Use Other Address')).to_be_visible()
  expect(step).not_to_have_attribute('data-mh-billing-check','')
  assert cf.evaluate('copies')==3
  print('PASS incomplete form to verified summary',width)
 print('PASS payment, stale billing name, return and edits',width)
 assert cf.evaluate("out.filter(x=>x==='payment').length")==1
 m.close()
 print('PASS simulated registration, address, cart reload, shipping, payment handoff',width,'Google' if google else 'email')
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'),args=['--host-resolver-rules=MAP * ~NOTFOUND'])
 for width in (390,1280):
  for provider in (False,True):run(b,width,provider)
 run(b,390,True,'missing')
 run(b,1280,False,'error')
 b.close()
