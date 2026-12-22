import os, time, base64, json
from pathlib import Path
import test_client as t
from playwright.sync_api import sync_playwright,expect
t.BUNDLE=Path('preview/preview.js').read_text()
target='https://wix.ecwid.com/wix/app/store/account?deviceType=desktop&viewMode=site&compId=TPASection_mhdutxbi'
t.HTML=f'<!doctype html><style>body{{background:black;margin:0}}iframe{{width:100%;border:0}}</style><header id="SITE_HEADER" data-mh26="full"><nav class="mh29-tools"><a title="Account" href="/online-store/account"><span>Account</span></a></nav></header><div id="TPASection_mhdutxbi" style="height:480px;overflow:hidden"><iframe src="{target}"></iframe></div><footer id="SITE_FOOTER">Footer</footer><script src="/customer-account.js"></script>'
native="""<div class="ec-store__account-page">Native account</div><script>
window.actions=[];window.user={ownerId:126092259,id:88,email:"local@example.invalid"};
window.Ecwid={getOwnerId:()=>126092259,openPage:p=>actions.push(p),Customer:{get:fn=>fn(window.user),signOut:fn=>{actions.push("logout");fn(true)}}};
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
 t.fill(p,username="tester",display_name="Test",first_name="Test",last_name="Shopper",phone="5550100")
 t.submit(p,"profile")
 expect(p.locator("input[name=phone]")).to_have_value("5550100")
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
  p.locator(".photoBox input").set_input_files("preview/logo.png")
  expect(p.locator("[data-photo-clear]")).to_be_visible()
  assert p.locator(".photoBox img").get_attribute("src").startswith("data:image/webp")
  assert f.profile["photo_webp"].startswith("data:image/webp")
  t.action(p,"home")
  t.action(p,"details")
  expect(p.locator(".photoBox img")).to_have_attribute("src",f.profile["photo_webp"])
  p.locator("[data-photo-clear]").click()
  expect(p.locator(".photoBox img")).to_have_attribute("src","https://lh3.googleusercontent.com/sample")
  t.action(p,"home")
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
  expect(p.locator(".pick button").first).to_contain_text("Saved")
  t.action(p,"wishlist")
  expect(p.locator(".pickInfo").first).to_contain_text("Example order")
  assert f.saved[0]["product_id"]==123
  t.action(p,"orders")
  expect(p.locator(".receipt").first).to_contain_text("A123")
  t.action(p,"nativeOrders")
  expect(p.locator("iframe")).to_be_visible()
  p.get_by_role('button',name='Back To My Account',exact=True).click()
  t.action(p,"wishlist")
  t.action(p,"nativeWishlist")
  p.frames[1].wait_for_function("actions.includes('account/favorites')")
  p.get_by_role('button',name='Back To My Account',exact=True).click()
  p.evaluate("history.pushState(null,'','/online-store/cart')")
  expect(p.locator('#mh-private-preview')).to_have_count(0)
  expect(p.locator("iframe")).to_be_visible()
  f.close()
  print('PASS',width)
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
  expect(p.locator(".banner")).to_be_visible()
  if guest:
   expect(p.locator('[role=status]')).to_contain_text('Signed in to the store')
   t.action(p,'logout')
   expect(hello).to_have_count(0)
   iframe.wait_for_function("actions.length===2",polling=100)
   assert iframe.evaluate("actions")==['in','out']
  else:
   expect(p.locator('[role=status]')).to_contain_text('separate')
   assert iframe.evaluate('actions')==[]
  f.close()
 print('PASS pilot login, logout, independent native account preserved')
 b.close()
