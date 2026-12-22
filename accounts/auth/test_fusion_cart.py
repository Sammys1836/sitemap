from playwright.sync_api import sync_playwright,expect
from pathlib import Path
import os
origin='https://www.magmahookah.com'
url='https://wix.ecwid.com/wix/app/store/?deviceType=desktop&viewMode=site&compId=TPASection_mhdutxbi'
script=Path('preview/fusion-cart.js').read_text()
mock="""<style>body{margin:0;background:black;color:white}</style><div class="ec-store"><button class="grid-product__button">Add To Cart</button></div>
<script>
let cart={items:[],subtotal:0},changed,calls=0;
function show(){document.querySelector('.ec-store').className='ec-store ec-store__cart-page';document.querySelector('.ec-store').innerHTML='<div class="ec-cart"><div class="ec-cart__sidebar">Quantity and Promo Code</div><div class="ec-cart__body">Order Email</div></div>'}
window.Ecwid={getOwnerId:()=>126092259,Cart:{get:cb=>cb(cart)},OnCartChanged:{add:cb=>changed=cb},openPage:p=>{if(p==='cart'){calls++;show()}}};
function add(){cart={items:[{product:{name:"Cosmo Shot Bowl",id:800709690,price:19.99,mediaItem:{image160pxUrl:"https://d2j6dbq0eux0bg.cloudfront.net/images/126092259/sample.png"}},quantity:1,options:{Color:"Black"}}],subtotal:19.99};changed(cart)}
</script>"""
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'),args=['--host-resolver-rules=MAP * ~NOTFOUND'])
 for w in [390,1120]:
  p=b.new_page(viewport=dict(width=w,height=750))
  errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.route('**/*',lambda r:r.abort())
  p.route(origin+'/',lambda r:r.fulfill(content_type='text/html',body=f'<body style="margin:0;background:black"><iframe style="border:0;width:100%;height:740px" src="{url}"></iframe>'))
  p.route(url,lambda r:r.fulfill(content_type='text/html',body=mock))
  p.route('**/sample.png',lambda r:r.fulfill(content_type='image/png',body=Path('../asset-800709690.png').read_bytes() if Path('../asset-800709690.png').exists() else Path('preview/logo.png').read_bytes()))
  p.goto(origin)
  f=p.frames[1]
  f.add_script_tag(content=script)
  f.locator('button').click()
  assert f.evaluate('calls')==0
  f.evaluate('add()')
  el=f.locator('#mh-fusion-cart')
  expect(el).to_be_visible()
  expect(el.locator('footer')).to_contain_text('$19.99')
  expect(f.locator('.ec-cart')).to_be_hidden()
  assert f.evaluate('calls===1 && document.documentElement.scrollWidth<=innerWidth')
  el.screenshot(path=f'/tmp/new-cart-{w}.png')
  f.evaluate("cart.items[0].quantity=2;cart.subtotal=39.98;changed({...cart})")
  expect(el.locator('small')).to_have_text('2 Items')
  el.locator('.go').click()
  expect(f.locator('.ec-cart')).to_be_visible()
  f.evaluate("document.querySelector('.ec-store').className='ec-store';")
  p.wait_for_timeout(480)
  f.evaluate('show()')
  expect(el).to_be_visible()
  el.get_by_text('Edit Items').click()
  expect(f.locator('.ec-cart__sidebar')).to_be_visible()
  assert not errors, errors
  print('PASS cart add, refresh, checkout handoff, direct cart and edit',w)
  p.close()
 b.close()
