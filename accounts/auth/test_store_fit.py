"""Regression for a short Wix slot, CSS resets, guest and verified shopping sessions."""
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
import os
def fixture(name):
 data={}
 exec(Path(name).read_text().split('with sync_playwright()')[0],data)
 return data
cart=fixture('test_fusion_cart.py')
checkout=fixture('test_checkout_theme.py')
fit=Path('preview/store-fit.js').read_text()
origin=cart['origin']
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'),args=['--host-resolver-rules=MAP * ~NOTFOUND'])
 for w in [320,390,760,844,1277,2048]:
  p=b.new_page(viewport=dict(width=w,height=740))
  p.set_default_timeout(3000)
  errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)))
  url=cart['mobile' if w<=844 else 'desktop']
  p.route('**/*',lambda r:r.abort())
  p.route(origin+'/',lambda r:r.fulfill(content_type='text/html',body=f"""<!doctype html><style>
  body{{margin:0;background:black;color:white}}#TPASection_mhdutxbi{{height:180px;overflow:hidden;margin:auto;max-width:1180px;position:relative}}
  iframe{{position:absolute;height:100%;border:none;width:100%}}footer{{height:300px;border-top:2px solid red}}
  </style><div id="TPASection_mhdutxbi"><iframe src="{url}"></iframe></div><footer>Footer</footer>"""))
  p.route(url,lambda r:r.fulfill(content_type='text/html',body=cart['mock']+'<style>.ec-store div[data-mh-box]{background:none!important;padding:0!important}</style>'))
  p.goto(origin)
  f=p.frames[1]
  f.evaluate('window.advanced=0')
  f.add_script_tag(content=Path('preview/cart-guard.js').read_text())
  f.add_script_tag(content=fit)
  f.add_script_tag(content=cart['script'])
  f.add_script_tag(content=checkout['theme'])
  f.locator('button').click();f.evaluate('add()')
  p.add_script_tag(content=fit)
  def verify(selector):
   p.wait_for_timeout(190)
   expect(p.locator('iframe[data-mh-fit]')).to_have_count(1)
   frame=p.locator('iframe').bounding_box()
   footer=p.locator('footer').bounding_box()
   el=f.locator(selector).last
   expect(el).to_be_visible()
   rect=el.bounding_box()
   assert rect['y']+rect['height']<=frame['y']+frame['height']+1,(w,selector,rect,frame)
   assert frame['y']+frame['height']+24<=footer['y']
   for host in [p,f]:assert host.evaluate('document.documentElement.scrollWidth<=innerWidth'),(w,selector)
   el.click(trial=True)
  for signed in [False,True]:
   f.evaluate("show()")
   p.evaluate("""signed=>{
    if(signed)document.querySelector('iframe').insertAdjacentHTML('beforebegin','<div id="mh-cart-preview" style="height:210px">Ship To</div>');
    document.querySelector('iframe').contentWindow.postMessage({type:'mh:order-contact',verified:signed,cart:true},'https://wix.ecwid.com');
   }""",signed)
   expect(f.locator('[data-mh-review]')).to_be_visible()
   control='.go' if signed else '.create'
   verify(control)
   cart['private_contact'](f)
   if not signed:cart['signed_out'](f)
   if signed:
    a=p.locator('#mh-cart-preview').bounding_box()
    assert a['y']+a['height']+10<=p.locator('iframe').bounding_box()['y']
   f.evaluate("document.querySelector('[role=alert]').textContent='Invalid promo code. '.repeat(40)")
   verify(control)
   f.evaluate("document.querySelector('[role=alert]').textContent=''")
   verify(control)
   p.evaluate("document.querySelector('#mh-cart-preview')?.remove()")
   f.evaluate("html=>document.body.innerHTML=html",checkout['css'])
   p.evaluate("""()=>{
    window.heights=[];
    if(!window.watchHeight){
     window.watchHeight=true;
     addEventListener('message',e=>{if(e.data?.type==='mh:checkout-fit')heights.push(e.data.height)});
    }
   }""")
   for i in (range(1,5) if signed else range(1,4)):
    if i==2:p.evaluate("heights.length=0")
    f.evaluate("h=>{document.querySelector('.ec-store')?.remove();document.body.insertAdjacentHTML('beforeend',h)}",checkout['stage'](i).replace('class="ec-store ec-store__checkout-page"','class="ec-store ec-store__checkout-page" data-mh-access="approved"') if signed else checkout['stage'](i))
    if not signed:
     verify('[data-mh-checkout-gate] .create')
     expect(f.locator('.ec-store__checkout-page .ec-cart')).to_be_hidden()
     continue
    verify('.ec-form__row--continue button' if i<4 else '.ec-confirmation a')
   assert 0 not in p.evaluate("heights"),(w,signed,p.evaluate("heights"))
   f.evaluate("document.body.innerHTML='<div class=ec-store></div>';show()")
  f.evaluate("document.body.innerHTML='<div>Catalog</div>'")
  expect(p.locator('[data-mh-fit]')).to_have_count(0)
  assert not errors,errors
  print('PASS guest and verified, cart, errors, all four stages, return to catalog',w)
  p.close()
 b.close()
