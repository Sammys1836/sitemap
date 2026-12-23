"""Offline first-frame and soft navigation checks, including a slow Wix mount."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright,expect
root=Path('preview')
origin='https://www.magmahookah.com/online-store/'
frame='https://wix.ecwid.com/wix/app/store/?deviceType=DEVICE&viewMode=site&compId=TPASection_mhdutxbi'
slot='TPASection_mhdutxbi'
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'),args=['--host-resolver-rules=MAP * ~NOTFOUND'])
 for width in [390,1280]:
  page=browser.new_page(viewport=dict(width=width,height=800))
  page.set_default_timeout(4200)
  child=frame.replace('DEVICE','mobile' if width<760 else 'desktop')
  html=f'<div id="{slot}"><iframe src="{child}"></iframe></div>'
  native="""<div class="ec-store"><div class="ec-store__account-page">Old Sign In</div>
   <div class="ec-store__cart-page"><div class="ec-cart">Old Cart</div></div>
   <div class="ec-store__checkout-page"><div class="ec-cart-step--email">Old Checkout</div></div></div>"""
  page.route('**/*',lambda r:r.fulfill(content_type='text/html',body=html if r.request.url.startswith(origin) else native))
  errors=[]
  page.on('pageerror',lambda e:errors.append(str(e)))
  page.add_init_script(path=root/'first-paint.js')
  page.add_init_script(path=root/'cart-guard.js')
  page.add_init_script("""(()=>{
    if(self!==top)return;
    window.flashes=0;
    function sample(){
     const f=document.querySelector('iframe');
     if(f&&!f.hasAttribute('data-mh-themed')&&getComputedStyle(f).visibility==='visible'&&getComputedStyle(f).opacity!=='0')flashes++;
     requestAnimationFrame(sample);
    }
    requestAnimationFrame(sample)
  })()""")
  for path in ['account','cart','checkout/delivery','checkout/payment','!/~/checkoutPD']:
   page.goto(origin+path)
   for i in range(2):
    if i:page.reload()
    page.wait_for_timeout(140)
    f=page.frames[1]
    expect(page.locator('iframe')).to_be_hidden()
    assert page.evaluate('flashes')==0
    f.add_script_tag(path=root/'fusion-checkout.js')
    expect(page.locator('iframe[data-mh-themed]')).to_have_count(1)
    if path=='account':expect(page.locator('iframe')).to_be_hidden()
    else:expect(page.locator('iframe')).to_be_visible()
    page.evaluate("document.documentElement.setAttribute('data-mh-start-error','')")
    if path!='account':
     assert page.evaluate("getComputedStyle(document.getElementById('TPASection_mhdutxbi'),'::before').content")=='none'
    for text in ('Old Sign In','Old Cart','Old Checkout'):expect(f.get_by_text(text)).to_be_hidden()
    page.evaluate("history.pushState({},'', '/online-store/account')")
    expect(page.locator('iframe')).to_be_hidden()
    page.evaluate("history.pushState({},'', '/online-store/products')")
    expect(page.locator('iframe')).to_be_visible()
    page.evaluate("path=>history.replaceState({},'',path)",origin+path)
   print('PASS cold load, refresh, soft navigation',path,width)
  assert not errors,errors
  page.close()
 browser.close()
