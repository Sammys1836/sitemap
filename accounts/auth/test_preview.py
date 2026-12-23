import os, time, base64, json
from pathlib import Path
import test_client as t
from playwright.sync_api import sync_playwright,expect
t.BUNDLE=Path('preview/preview.js').read_text()
target='https://wix.ecwid.com/wix/app/store/account?deviceType=desktop&viewMode=site&compId=TPASection_mhdutxbi'
t.HTML=f'<!doctype html><style>body{{background:black;margin:0}}iframe{{width:100%;border:0}}</style><header id="SITE_HEADER" data-mh26="full"><nav class="mh29-tools"><a title="Account" href="/online-store/account"><svg width="18" height="18"></svg><span>Account</span></a></nav></header><div id="TPASection_mhdutxbi" style="height:480px;overflow:hidden"><iframe src="{target}"></iframe></div><footer id="SITE_FOOTER">Footer</footer><script src="/customer-account.js"></script>'
native="""<div class="ec-store__account-page">Native account</div><script>
window.actions=[];window.user={ownerId:126092259,id:88,email:"local@example.invalid"};
window.Ecwid={getOwnerId:()=>126092259,openPage:(p,opt)=>actions.push(opt?[p,opt.id]:p),Customer:{get:fn=>fn(window.user),signOut:fn=>{actions.push("logout");fn(true)}}};
</script>"""+''.join('<script>'+Path('preview/'+n+'-frame.js').read_text()+'</script>' for n in ['sso','session','checkout'])
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'),args=['--host-resolver-rules=MAP * ~NOTFOUND'])
 # Use an intercepted Google photo to exercise fallback and manual overrides.
 original=t.MockStore.mock
 pilot=False
 def mock_avatar(self,route):
  if route.request.url.endswith('/functions/v1/store-login'):
   assert route.request.post_data_json=={}
   if not pilot:return route.fulfill(json={"status":"native"})
   msg={"appClientId":"custom-app-126092259-4","userId":t.UID,"profile":{"email":t.EMAIL}}
   payload=base64.b64encode(json.dumps(msg).encode()).decode()+' '+'a'*64+' '+str(int(time.time()))
   return route.fulfill(json={"status":"ready","customerId":88,"payload":payload})
  if route.request.url==target:return route.fulfill(content_type="text/html",body=native)
  if route.request.url=="https://lh3.googleusercontent.com/sample":
   return route.fulfill(content_type="image/png",body=Path('preview/logo.png').read_bytes())
  return original(self,route)
 t.MockStore.mock=mock_avatar
 t.USER["identities"]=[dict(provider="google",identity_data={"picture":"https://lh3.googleusercontent.com/sample"})]
 t.exercise_google(b)
 t.exercise_signup(b)
 f=t.MockStore(b,320,google=True)
 f.profile=None
 f.addresses=[]
 p=f.page
 t.action(p,"google")
 expect(p.locator("p")).to_contain_text("Mock provider")
 p.goto(t.ACCOUNT+"?code=google-new")
 t.fill(p,username="tester",display_name="Test",first_name="Test",last_name="Shopper",phone="2125550100")
 t.submit(p,"profile")
 expect(p.locator("input[name=phone]")).to_have_value("2125550100")
 expect(p.locator("input[name=recipient]")).to_have_value("Test Shopper")
 assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
 t.fill(p,line1="1 Sample St",city="Miami",state="Florida",zip="33101")
 t.submit(p,"address")
 assert not f.addresses
 p.locator("[data-unit]").check()
 t.submit(p,"address")
 expect(p.locator("[role=alert]")).to_contain_text("two-letter")
 assert not f.addresses
 t.fill(p,state="fl",line1="1 sAMple st",line2="apt 3b")
 expect(p.locator("[data-unit]")).to_be_hidden()
 t.submit(p,"address")
 expect(p.locator(".banner")).to_be_visible()
 assert len(f.addresses)==1 and f.addresses[0]["is_default"]
 t.action(p,"logout")
 t.action(p,"google")
 expect(p.locator("p")).to_contain_text("Mock provider")
 p.goto(t.ACCOUNT+"?code=returning")
 expect(p.locator(".banner")).to_be_visible()
 expect(p.locator("section").first).to_contain_text("1 Sample St")
 f.close()
 print("PASS Google shipping, validation, default and return")

 for width in [320,390,1280]:
  f=t.MockStore(b,width,google=True)
  f.addresses=[]
  p=f.page
  expect(p.locator('[data-act=google]')).to_be_visible()
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
  p.screenshot(path=f'/tmp/mh{width}.png')
  t.fill(p,username='tester',password=t.PASSWORD)
  t.submit(p,'login')
  expect(p.locator('.banner')).to_be_visible()
  expect(p.locator('.mh-preview-avatar img')).to_have_attribute('src','https://lh3.googleusercontent.com/sample')
  expect(p.locator('.mh29-tools svg')).to_be_hidden()
  expect(p.locator(".ident img")).to_have_attribute("src","https://lh3.googleusercontent.com/sample")
  expect(p.locator(".receipt").first).to_contain_text("A123")
  p.screenshot(path=f"/tmp/v15-{width}.png",full_page=True)
  if width==1280:
   for size in (320,390,750,1000,1280):
    p.locator('#TPASection_mhdutxbi').evaluate('(el,w)=>el.style.width=w+"px"',size)
    stage=p.locator('.stage')
    assert stage.evaluate('el=>el.scrollWidth<=el.clientWidth+1'),size
    assert stage.evaluate('el=>getComputedStyle(el).display')==('flex' if size<=835 else 'grid'),size
    if size==390: p.locator('#mh-private-preview').screenshot(path='/tmp/narrow16.png')
  t.action(p,"details")
  expect(p.locator("input[name=instagram]")).to_be_visible()
  if width<=390:
   for key in ['email','password']:
    panel=p.locator('form[data-key='+key+']')
    expect(panel.locator('input').first).to_be_hidden()
    panel.locator('.fold').click()
    expect(panel.locator('input').first).to_be_visible()
    panel.locator('.fold').click()
  p.locator(".photoBox input").set_input_files("preview/logo.png")
  expect(p.locator("[data-photo-clear]")).to_be_visible()
  assert p.locator(".photoBox img").get_attribute("src").startswith("data:image/webp")
  expect(p.locator('.mh-preview-avatar img')).to_have_attribute('src',f.profile['photo_webp'])
  assert f.profile["photo_webp"].startswith("data:image/webp")
  t.action(p,"home")
  expect(p.locator(".banner")).to_be_visible()
  t.action(p,"details")
  expect(p.locator(".photoBox img")).to_have_attribute("src",f.profile["photo_webp"])
  p.locator("[data-photo-clear]").click()
  expect(p.locator(".photoBox img")).to_have_attribute("src","https://lh3.googleusercontent.com/sample")
  t.action(p,"home")
  p.add_style_tag(content="#mh-private-preview:focus-within{outline:3px solid blue!important;box-shadow:0 0 0 3px white!important}")
  expect(p.locator(".banner h2")).to_be_focused()
  for selector in ("#mh-private-preview",".banner h2"):
   expect(p.locator(selector)).to_have_css("outline-style","none")
   expect(p.locator(selector)).to_have_css("box-shadow","none")
  expect(p.locator('.mh-preview-avatar img')).to_have_attribute('src','https://lh3.googleusercontent.com/sample')
  t.action(p,"tryShipping")
  expect(p.locator("input[name=label]")).to_have_value("Home")
  p.screenshot(path=f"/tmp/ship{width}.png")
  t.action(p,"skipShipping")
  expect(p.locator(".banner")).to_be_visible()
  assert not f.addresses
  assert not p.evaluate('Object.keys(sessionStorage).length || Object.keys(localStorage).length')
  t.action(p,"orders")
  expect(p.locator(".well")).to_contain_text("A123")
  t.action(p,"saveItem")
  expect(p.locator(".pick button[data-act=wishlist]").first).to_contain_text("Saved")
  t.action(p,"wishlist")
  expect(p.locator(".pickInfo").first).to_contain_text("Example order")
  assert f.saved[0]["product_id"]==123
  t.action(p,"orders")
  expect(p.locator(".receipt").first).to_contain_text("A123")
  t.action(p,'rebuy')
  expect(p.locator('iframe')).to_be_visible()
  assert p.frames[1].evaluate("actions.at(-1)")==['product',123]
  p.get_by_role('button',name='Back To My Account',exact=True).click()
  expect(p.locator('[data-act=nativeOrders],[data-act=nativeWishlist]')).to_have_count(0)
  t.action(p,"wishlist")
  expect(p.locator('[data-act=nativeOrders],[data-act=nativeWishlist]')).to_have_count(0)
  expect(p.get_by_role('button',name='Open Ecwid')).to_have_count(0)
  f.addresses=[dict(id='a',label='Office',recipient='Test Shopper',line1='10 Main St',line2='Suite 2',city='Boston',state='MA',zip='02108',country='US',phone='2125550123',is_default=False)]
  f.addresses.append(dict(f.addresses[0],id='b',label='Home',line1='42 Park Ave',line2='',is_default=True))
  p.evaluate('''() => {const attach=Element.prototype.attachShadow;Element.prototype.attachShadow=function(o){return attach.call(this,{mode:'open'})};history.pushState(null,'','/online-store/cart')}''')
  frame=p.frames[1]
  frame.evaluate('''()=>{document.body.innerHTML='<div class="ec-store__cart-page"><div class="ec-cart-step--email ec-cart-step--current"><div class="ec-cart__email"><input id="ec-cart-email-input" value="local@example.invalid"></div></div></div>';
    window.applied=[];window.cart={cartId:'xyz',items:[{quantity:2,product:{id:22}}]};
    Ecwid.OnSetProfile={add:fn=>{}};Ecwid.Cart={get:ok=>ok(cart),setBillingAddress:(addr,ok)=>{cart.billingPerson=addr;ok()},setAddress:(addr,ok)=>{applied.push(addr);ok()}}}''')
  card=p.locator('#mh-cart-preview')
  expect(card.locator('select')).to_have_value('1')
  assert card.evaluate('e=>e.scrollWidth<=e.clientWidth+1')
  card.screenshot(path='/tmp/ship-cart-'+str(width)+'.png')
  assert frame.evaluate('applied.length')==0
  expect(card.locator('select')).to_be_hidden()
  card.get_by_role('button',name='Edit',exact=True).click()
  card.locator('select').select_option('0')
  card.evaluate('el=>el.remove()')
  expect(card.locator('select')).to_have_value('0')
  card.locator('.apply').click()
  expect(card.get_by_role('status')).to_contain_text('Address applied')
  assert frame.evaluate('applied[0].street')=='10 Main St\nSuite 2'
  assert frame.evaluate('cart.billingPerson')==frame.evaluate('applied[0]')
  assert frame.evaluate('cart.items[0].quantity')==2
  card.get_by_role('button',name='Edit',exact=True).click()
  card.locator('select').select_option('1')
  frame.evaluate("user.email='another@example.test'")
  card.locator('.apply').click()
  expect(card.get_by_role('status')).to_contain_text('doesn’t match')
  frame.evaluate("user.email='local@example.invalid';cart.items=[]")
  card.locator('.apply').click()
  expect(card.get_by_role('status')).to_contain_text('Add an item')
  assert frame.evaluate('applied.length')==1
  frame.evaluate("user=null;cart.items=[{quantity:1,product:{id:22}}];document.querySelector('input').value='other@example.test'")
  card.locator('.apply').click()
  expect(card.get_by_role('status')).to_contain_text('doesn’t match')
  assert frame.evaluate('applied.length')==1
  frame.evaluate("document.querySelector('input').value='local@example.invalid'")
  card.locator('.apply').click()
  expect(card.get_by_role('status')).to_contain_text('Address applied')
  assert frame.evaluate('applied.length')==2
  assert frame.evaluate('cart.billingPerson')==frame.evaluate('applied[1]')
  p.evaluate("history.pushState(null,'','/online-store/checkout')")
  expect(card).to_have_count(0)
  expect(p.locator('#mh-private-preview')).to_have_count(0)
  expect(p.locator("iframe")).to_be_visible()
  f.close()
  print('PASS',width)
 # Run the extension worker with a mock Chrome storage API backed by a simulated persistent profile.
 records={}
 def storage(op,key,value=None):
  if op=='get':return {key:records[key]} if key in records else {}
  if op=='set':records.update(key)
  if op=='remove':records.pop(key,None)
 worker=Path('preview/session-worker.js').read_text()
 shim="""(()=>{
 const listeners=[];
 const chrome=window.chrome??={};
 chrome.storage={local:{setAccessLevel:async o=>{if(o.accessLevel!=='TRUSTED_CONTEXTS')throw Error('access')},get:k=>db('get',k),set:o=>db('set',o),remove:k=>db('remove',k)}};
 chrome.storage.session=chrome.storage.local;
 const channel=new BroadcastChannel('test-tabs');
 channel.onmessage=e=>listeners.forEach(fn=>fn(e.data,{id:'test'},()=>{}));
 chrome.tabs={query:async()=>[{id:7},{id:8}],sendMessage:async(id,data)=>['mh-delivery-prepare','mh-checkout-validate'].includes(data.kind)?new Promise(ok=>listeners.forEach(fn=>fn(data,{id:'test'},ok))):channel.postMessage(data)};
 chrome.runtime={id:'test',onMessage:{addListener(fn){listeners.push(fn)}},
 sendMessage:msg=>new Promise(resolve=>listeners[0](msg,{origin:location.origin,frameId:0,id:'test',tab:{id:7}},resolve))};
 window.fromCart=(msg={kind:'mh-delivery-click'})=>new Promise(resolve=>listeners[1](msg,{id:'test',origin:'https://wix.ecwid.com',url:'https://wix.ecwid.com/wix/app/store/?viewMode=site&compId=TPASection_mhdutxbi',tab:{id:7},frameId:1},resolve));
 """+worker+"})();"
 f=t.MockStore(b,1280)
 p=f.page
 p.expose_function('db',storage)
 p.add_init_script(shim)
 p.route(t.ORIGIN+'/',lambda r:r.fulfill(content_type='text/html',body=t.HTML.replace('<div id="TPASection_mhdutxbi"', '<div id="other"')))
 p.route(t.ORIGIN+'/about-us',lambda r:r.fulfill(content_type='text/html',body='<div id="QUICK_ACTION_BAR"><a href="/online-store/account"><span data-quick-action="text">Account</span></a></div><script src="/customer-account.js"></script>'))
 p.reload()
 t.fill(p,username='tester',password=t.PASSWORD)
 t.submit(p,'login')
 expect(p.locator('.banner')).to_be_visible()
 for url in [t.ACCOUNT,t.ORIGIN+'/',t.ORIGIN+'/about-us']:
  if url==t.ACCOUNT:p.reload()
  else:p.goto(url)
  expect(p.locator('.mh-preview-hello')).to_have_text('Hi, Test')
  assert not p.evaluate('localStorage.length || sessionStorage.length')
  if url!=t.ACCOUNT:expect(p.locator('#mh-private-preview')).to_have_count(0)
 p.set_viewport_size({'width':320,'height':720})
 p.evaluate('''document.body.style.margin="0";document.body.insertAdjacentHTML("afterbegin",'<div id="SITE_HEADER" data-mh-phone style="position:relative;height:60px"><div data-mh-word style="width:224px;margin:auto"><img width="224" height="51"></div><button data-mh-toggle style="position:absolute;top:8px;right:3px;width:44px;height:44px"></button></div>')''')
 phone=p.locator('.mh-phone-account')
 expect(phone).to_have_text('Hi, Test')
 expect(phone.locator('.mh-preview-avatar img')).to_be_visible()
 assert phone.bounding_box()['height']<=60
 for width in [320,330,360,375,390,412,430,480,844,320]:
  p.set_viewport_size({'width':width,'height':720})
  p.evaluate('()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r())))')
  logo=p.locator('[data-mh-word] img').bounding_box()
  assert abs(logo['x']+logo['width']/2-width/2)<.5,(width,logo)
  assert logo['width']==224,(width,logo)
  box=phone.bounding_box()
  toggle=p.locator('[data-mh-toggle]').bounding_box()
  assert box['width']==44 and box['x']+box['width']<=logo['x'],(width,logo,box)
  assert logo['x']+logo['width']<=toggle['x'],(width,logo,toggle)
 p.set_viewport_size({'width':320,'height':720})
 phone.click()
 expect(p.locator('.banner')).to_be_visible()
 menu=p.locator('#mh-account-menu')
 expect(menu).to_have_count(0)
 t.action(p,'details')
 p.locator('.mh-preview-avatar').click(force=True)
 expect(p.locator('.banner')).to_be_visible()
 expect(menu).to_have_count(0)
 for tab in ['orders','addresses','details','home']:
  p.locator('.mh-preview-hello').click()
  menu.locator('[data-tab='+tab+']').click()
  expect(p.locator('[data-act='+tab+'][aria-current=page]')).to_have_count(1)
 expect(p.locator('.banner')).to_be_visible()
 p.evaluate("history.pushState(null,'','/online-store/cart')")
 expect(p.locator('#mh-private-preview')).to_have_count(0)
 expect(p.locator('.mh-preview-hello')).to_have_text('Hi, Test')
 p.evaluate("history.back()")
 expect(p.locator('.banner')).to_be_visible()
 assert t.PASSWORD not in json.dumps(records)
 f.close()
 b.close()
 # Restart Chromium with only the simulated persistent extension records.
 key='mh-preview-v1'
 saved=json.loads(records[key])
 saved['expires_at']=int(time.time())-120
 records[key]=json.dumps(saved)
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'),args=['--host-resolver-rules=MAP * ~NOTFOUND'])
 f=t.MockStore(b,1280)
 p=f.page
 f.context.expose_function('db',storage)
 f.context.add_init_script(shim)
 p.reload()
 expect(p.locator('.banner')).to_be_visible()
 assert any(row[1]=='/auth/v1/token' for row in f.history)
 cart_tab=f.context.new_page()
 cart_url=t.ORIGIN+'/online-store/cart'
 cart_tab.route(cart_url,lambda r:r.fulfill(content_type='text/html',body=t.HTML))
 # Both header and cart independently verify the user on a fresh navigation.
 # Neither should get stuck showing a guest prompt after a transient outage.
 interruptions=[]
 def offline(route):
  if route.request.method!='GET':return route.fallback()
  interruptions.append(1)
  if len(interruptions)<=2:
   return route.fulfill(status=503,json={'message':'temporary failure'},headers=t.CORS)
  return route.fallback()
 cart_tab.route('**/auth/v1/user',offline)
 cart_tab.add_init_script('''const nativeAttach=Element.prototype.attachShadow;
 Element.prototype.attachShadow=function(init){return nativeAttach.call(this,this.id==='mh-cart-preview'?{mode:'open'}:init)}''')
 f.addresses[0]['phone']='2125550100'
 cart_tab.goto(cart_url)
 expect(cart_tab.locator('#mh-cart-preview')).to_be_visible()
 expect(cart_tab.locator('.mh-preview-hello')).to_have_text('Hi, Test')
 assert len(interruptions)>=4
 cart_tab.unroute('**/auth/v1/user',offline)
 print('PASS transient account lookup on a fresh cart visit')
 cart_tab.reload()
 expect(cart_tab.locator('#mh-cart-preview')).to_be_visible()
 # Exercise the same-tab extension request, private handoff and actual Fusion button.
 cf=cart_tab.frames[1]
 cf.evaluate("""()=>{
 document.body.innerHTML='<div class="ec-store__cart-page"><div class="ec-cart"><div class="ec-cart__products">Example Item</div><div class="ec-cart__summary">$25</div><div class="ec-cart-step--email ec-cart-step--current"><div class="ec-cart__email"><input type="email" id="ec-cart-email-input"></div><div class="ec-cart__button--checkout"><button class="form-control__button">Checkout</button></div></div></div></div>';
 window.out=[];window.user=null;window.cart={cartId:'example',items:[{quantity:1,product:{id:12}}]};
 window.Ecwid.OnCartChanged={add:fn=>{}};Ecwid.OnSetProfile={add:fn=>{}};
 Ecwid.Cart={get:ok=>ok(cart),setCustomerEmail:(email,ok)=>{out.push(email);ok()},setBillingAddress:(a,ok)=>{cart.billingPerson=a;ok()},setAddress:(a,ok)=>{out.push(a.street);ok()}};
 document.querySelector('button').onclick=()=>{out.push('delivery');document.querySelector('.ec-store__cart-page').className='ec-store__checkout-page'};
 }""")
 cart_tab.evaluate("""()=>addEventListener('message', async e=>{if(e.data?.fixture)e.ports[0].postMessage(await fromCart(e.data.fixture))})""")
 cf.evaluate("chrome.runtime.sendMessage=msg=>new Promise(ok=>{const c=new MessageChannel();c.port1.onmessage=e=>ok(e.data);parent.postMessage({fixture:msg},'https://www.magmahookah.com',[c.port2])});true")
 for name in ['cart-guard','delivery-fields','delivery-review','checkout-intent','fusion-cart','fusion-checkout']:
  cf.add_script_tag(content=Path('preview/'+name+'.js').read_text())
 expect(cf.locator('.ec-cart__email')).to_be_hidden()
 cf.evaluate("""()=>{const email=document.querySelector('.ec-cart__email');
 email.insertAdjacentHTML('afterbegin','<h3>Email Address</h3><p>Order updates</p>');
 email.insertAdjacentHTML('beforeend','<label><input type=checkbox checked>Loyalty</label>')}""")
 expect(cf.get_by_text('Loyalty')).to_be_hidden()
 expect(cf.locator('#ec-cart-email-input')).to_be_hidden()
 expect(cf.get_by_text('Email Address')).to_be_hidden()
 expect(cf.locator('input[type=checkbox]')).not_to_be_checked()
 print('PASS remembered marketing default cleared and hidden')
 cf.locator('.go').click()
 expect(cf.locator('[role=status]')).to_contain_text('unit details')
 assert cf.evaluate('out')==[]
 cart_tab.locator('#mh-cart-preview input[type=checkbox]').check()
 print('PASS explicit unit confirmation required before handoff')
 # Ecwid can accept the email and then reject the shipping address.
 # The address failure must not ask for the same order email or opt anyone in.
 cf.evaluate('''()=>{window.write=Ecwid.Cart.setAddress; Ecwid.Cart.setAddress=(a,ok,fail)=>fail()}''')
 cf.locator('.go').click()
 expect(cf.locator('[role=status]')).to_contain_text('saved address')
 expect(cf.locator('#ec-cart-email-input')).to_be_hidden()
 expect(cf.get_by_text('Email Address')).to_be_hidden()
 expect(cf.locator('input[type=checkbox]')).not_to_be_checked()
 assert cf.evaluate('out')==[t.EMAIL]
 print('PASS address failure keeps valid email private and loyalty optional')
 cf.evaluate('Ecwid.Cart.setAddress=write;true')
 # A Wix redraw can drop the shipping panel without replacing the iframe.
 cart_tab.locator('#mh-cart-preview').evaluate('el=>el.remove()')
 expect(cart_tab.locator('#mh-cart-preview')).to_be_visible()
 # A temporary account lookup issue on Continue can be retried before any writes.
 interruptions.clear()
 cart_tab.route('**/auth/v1/user',offline)
 cf.locator('.go').click()
 cf.wait_for_function("out.includes('delivery')",timeout=4000)
 cart_tab.unroute('**/auth/v1/user',offline)
 assert len(interruptions)==3
 assert cf.evaluate('out')==[t.EMAIL,'1 First St','delivery']
 print('PASS recovered shipping panel and temporary account lookup, no duplicate contact or checkout writes')
 cart_tab.evaluate("history.pushState(null,'','/online-store/checkout/delivery')")
 cf.evaluate('''address=>{document.body.innerHTML='<div class="ec-store__checkout-page"><div class="ec-cart-step--email ec-cart-step--done"><div class="ec-cart-step__text"></div><button>Change Email</button></div></div>';document.querySelector('.ec-cart-step__text').textContent=address}''',t.EMAIL)
 expect(cart_tab.locator('#mh-cart-preview')).to_have_count(0)
 cart_tab.wait_for_timeout(600)
 expect(cf.get_by_text('Change Email')).to_be_hidden()
 expect(cf.locator('[data-mh-updates]')).to_have_count(0)
 cf.evaluate("document.querySelector('.ec-cart-step__text').textContent='different@example.test'")
 expect(cf.locator('[data-mh-checkout-gate]')).to_be_visible()
 expect(cf.get_by_text('different@example.test')).to_be_hidden()
 expect(cf.get_by_text('Change Email')).to_be_hidden()
 cart_tab.evaluate("history.replaceState(null,'','/online-store/cart')")
 print('PASS verified email hidden and changed receipt blocked')
 # A delivery fetch outage must not silently turn into an empty address book.
 def address_error(r):
  if r.request.method!='GET': return r.fallback()
  return r.fulfill(status=403,json={'message':'address read unavailable'},headers=t.CORS)
 cart_tab.route('**/rest/v1/addresses*',address_error)
 cart_tab.reload()
 expect(cart_tab.locator('#mh-cart-preview [role=status]')).to_contain_text('Saved addresses couldn’t load')
 expect(cart_tab.locator('#mh-cart-preview select')).to_have_count(0)
 cart_tab.unroute('**/rest/v1/addresses*',address_error)
 print('PASS unavailable addresses explained without showing stale information')
 saved_rows=f.addresses
 f.addresses=[]
 cart_tab.reload()
 expect(cart_tab.locator('#mh-cart-preview')).to_be_visible()
 cf=cart_tab.frames[1]
 cf.evaluate('''()=>{window.out=[];window.user=null;
 document.body.innerHTML='<div class="ec-store__cart-page"><div class="ec-cart-step--email ec-cart-step--current"><div class="ec-cart__email"><input id="ec-cart-email-input" type="email"></div></div></div>';
 Ecwid.OnSetProfile={add:fn=>{}};
 Ecwid.Cart={get:ok=>ok({cartId:"xyz",items:[{quantity:1,product:{id:9}}]}),setCustomerEmail:(email,ok)=>{out.push(email);ok()},setAddress:()=>out.push("unexpected")};}''')
 assert cart_tab.evaluate('fromCart()')=='address'
 assert cf.evaluate('out')==[]
 cf.evaluate("document.querySelector('input').value='different@example.test'")
 assert cart_tab.evaluate('fromCart()')=='address'
 assert cf.evaluate('out')==[]
 cf.evaluate("""()=>{window.actions=[];document.body.innerHTML='<div class="ec-store__account-page"><input type="password"></div>';
 Ecwid.openPage=page=>{actions.push(page);document.body.innerHTML='<div class="ec-store__cart-page">Restored</div>'}}""")
 cf.add_script_tag(content=Path('preview/fusion-cart.js').read_text())
 expect(cf.get_by_text('Restored')).to_be_visible()
 assert cf.evaluate('actions')==['cart']
 print('PASS stale account frame recovery')
 f.addresses=saved_rows
 print('PASS no saved address, no native personal information transmitted')
 other=f.context.new_page()
 other.goto(t.ACCOUNT)
 expect(other.locator('.mh-preview-hello')).to_have_text('Hi, Test')
 expect(other.locator('.banner')).to_be_visible()
 p.route(t.ORIGIN+'/',lambda r:r.fulfill(content_type='text/html',body=t.HTML.replace('<div id="TPASection_mhdutxbi"', '<div id="other"')))
 p.goto(t.ORIGIN+'/')
 trigger=p.locator('.mh-preview-hello')
 trigger.hover()
 expect(p.locator('#mh-account-menu')).to_be_visible()
 p.locator('[data-tab=details]').hover()
 p.locator('#mh-account-menu').screenshot(path='/tmp/dropdown.png')
 p.wait_for_timeout(350)
 expect(p.locator('#mh-account-menu')).to_be_visible()
 p.keyboard.press('Escape')
 expect(p.locator('#mh-account-menu')).to_have_count(0)
 p.keyboard.press('ArrowDown')
 expect(p.locator('[data-tab=home]')).to_be_focused()
 p.locator('[data-tab=logout]').click()
 expect(p.locator('[name=username]')).to_be_visible()
 expect(other.locator('[name=username]')).to_be_visible()
 expect(other.locator('.mh-preview-hello')).to_have_count(0)
 expect(other.locator('.mh-preview-avatar')).to_have_count(0)
 expect(other.locator('.mh29-tools svg')).to_be_visible()
 expect(cart_tab.locator('#mh-cart-preview')).to_have_count(0)
 cart_tab.reload()
 cart_tab.wait_for_timeout(900)
 expect(cart_tab.locator('#mh-cart-preview')).to_have_count(0)
 expect(cart_tab.locator('iframe')).to_be_visible()
 assert not records
 # The parent is on Cart even if a stale Wix store frame shows Account.
 # Recover without transmitting identity or looping when routing fails.
 cf=cart_tab.frames[1]
 cf.evaluate("""()=>{window.user=null;window.actions=[];
 document.body.innerHTML='<div class="ec-store__account-page"><input type="password"></div>';
 Ecwid.openPage=page=>{actions.push(page);throw Error('store unavailable')}}""")
 cf.add_script_tag(content=Path('preview/fusion-cart.js').read_text())
 expect(cf.get_by_role('link',name='Reload Cart')).to_have_attribute('href',cart_url)
 expect(cf.locator('input[type=password]')).to_be_hidden()
 cart_tab.wait_for_timeout(600)
 assert cf.evaluate('actions')==['cart']
 cart_tab.evaluate("history.pushState(null,'','/online-store/')")
 expect(cf.locator('[data-mh-cart-recovery]')).to_have_count(0)
 expect(cf.locator('input[type=password]')).to_be_visible()
 print('PASS guest cart recovery, no navigation loop or changes beyond the cart')
 p.goto(t.ORIGIN+'/')
 p.evaluate('document.querySelector("#SITE_HEADER").setAttribute("data-mh-phone","")')
 guest=p.locator('.mh-phone-account')
 expect(guest.locator('.mh-guest-icon')).to_be_visible()
 guest.click()
 expect(p.locator('[name=username]')).to_be_visible()
 p.evaluate("""()=>{document.querySelector('#SITE_HEADER').setAttribute('data-mh-phone','');
  const nav=document.createElement('nav');nav.id='QUICK_ACTION_BAR';nav.textContent='Bottom shortcuts';document.body.append(nav)}""")
 expect(p.locator('#QUICK_ACTION_BAR')).to_be_hidden()
 expect(p.get_by_role('button',name='Open Ecwid')).to_have_count(0)
 expect(p.locator('[data-act=register]')).to_be_visible()
 t.action(p,'register')
 expect(p.locator('form[data-key=register]')).to_be_visible()
 expect(p.locator('#QUICK_ACTION_BAR')).to_be_hidden()
 p.evaluate("history.pushState(null,'','/online-store/cart')")
 expect(p.locator('#mh-private-preview')).to_have_count(0)
 expect(p.locator('#QUICK_ACTION_BAR')).to_be_hidden()
 p.evaluate("history.pushState(null,'','/online-store/checkout/shipping')")
 p.wait_for_timeout(475)
 expect(p.locator('#QUICK_ACTION_BAR')).to_be_hidden()
 p.evaluate("history.pushState(null,'','/online-store/')")
 expect(p.locator('#QUICK_ACTION_BAR')).to_be_visible()
 p.goto(t.ORIGIN+'/online-store/account')
 p.reload()
 expect(p.locator('[name=username]')).to_be_visible()
 expect(p.locator('.mh-preview-hello')).to_have_count(0)
 f.close()
 print('PASS browser restart, token refresh, cross-tab logout, reload, desktop and mobile navigation, Wix route changes and sign out')
 pilot=True
 for guest in [True,False]:
  f=t.MockStore(b,1050)
  p=f.page
  iframe=p.frames[1]
  iframe.evaluate('''window.Ecwid.setSsoProfile=v=>{actions.push(v?'in':'out');window.user=v?{id:88,email:'local@example.invalid',ownerId:126092259}:null};void 0''')
  iframe.evaluate('window.user=null' if guest else "user.email='another@example.invalid'")
  t.fill(p,username='tester',password=t.PASSWORD)
  t.submit(p,'login')
  hello=p.locator(".mh-preview-hello")
  expect(hello).to_have_text("Hi, Test")
  p.evaluate('document.querySelector(".mh29-tools a").replaceWith(document.querySelector(".mh29-tools a").cloneNode(false))')
  expect(hello).to_be_visible()
  hello.click()
  p.locator('[data-tab=home]').click()
  expect(p.locator(".banner")).to_be_visible()
  if guest:
   iframe.wait_for_function("actions.length===1",polling=100)
   expect(p.get_by_text('Signed in to the store.')).to_have_count(0)
   t.action(p,'logout')
   expect(hello).to_have_count(0)
   iframe.wait_for_function("actions.length===2",polling=100)
   assert iframe.evaluate("actions")==['in','out']
  else:
   expect(p.get_by_text('The store session is separate',exact=False)).to_have_count(0)
   assert iframe.evaluate('actions')==[]
  f.close()
 print('PASS pilot login, logout, independent native account preserved')
 b.close()
