"""Offline checkout layout and behavior fixtures. No checkout or network requests."""
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
import base64,os
font=base64.b64encode(Path('preview/Sora.woff2').read_bytes()).decode()
theme=Path('preview/fusion-checkout.js').read_text()
site='https://www.magmahookah.com/'
src='https://wix.ecwid.com/wix/app/store/?compId=TPASection_mhdutxbi&viewMode=site&deviceType=desktop'
css="""<meta charset=utf-8><style>@font-face{font-family:Sora;font-weight:100 900;src:url(data:font/woff2;base64,FONT)}
*{box-sizing:border-box}body{margin:0;padding:22px;background:#080709;color:#eeeaf0;font:400 14px/1.55 Sora}
.ec-cart{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,3fr);align-items:start;gap:20px}
.ec-cart__products,.ec-cart-step__block{padding:16px 18px}
.ec-cart-step__block{margin-bottom:14px;display:flex;align-items:center;justify-content:space-between;gap:8px}
.ec-cart-step__change{color:#ff8197}
h2,h3,h4,p{margin:0}h2{margin-bottom:18px}h3{font-size:18px;letter-spacing:-.45px;margin-bottom:14px}h4{font-size:14px}
p,small{color:#cfc6d0;font-size:13px}
article{display:flex;justify-content:space-between;gap:8px;padding:14px 0 4px;border-top:1px solid #ffffff18}
td{padding:5px 0}td+td{text-align:right}table{width:100%;padding:12px 16px}
.ec-cart-summary__row--total td{padding-top:13px;font-size:16px}
label{display:block;font-size:13px}input.form-control__text{width:100%;padding:10px 12px;border:1px solid;font:inherit;margin-top:6px}
button{width:100%;margin-top:18px;cursor:pointer}
.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
.grid label:nth-child(-n+2){grid-column:1/-1}
.ec-radiogroup__item{display:flex;align-items:center;gap:9px;cursor:pointer}
.ec-radiogroup__item span{flex:1}input[type=radio]{margin:0;width:17px;height:17px}
.ec-cart__order{padding:18px;background:#110f14;border:1px solid;margin:18px 0;display:grid;grid-template-columns:1fr 1fr;gap:18px}
a{color:#ff89a1}section.ec-confirmation{max-width:780px;margin:auto}
@media(max-width:760px){body{padding:12px}.ec-cart{grid-template-columns:minmax(0,1fr);gap:14px}.ec-cart__body{grid-row:1}.ec-cart__order,.grid{grid-template-columns:minmax(0,1fr)}.ec-radiogroup__item{flex-wrap:wrap}p,small{font-size:12px}}
</style>""".replace('FONT',font)
summary="""<div class="ec-cart__products"><h3>Order Summary</h3><article><div><h4>Cosmo Shot Bowl</h4><p>Black · Qty 2</p></div><b>$39.98</b></article></div><table class="ec-cart-summary"><tr><td>Subtotal</td><td>$39.98</td></tr><tr><td>Promo Discount</td><td>−$5.00</td></tr><tr class="ec-cart-summary__row--total"><td>Total</td><td>$34.98</td></tr></table>"""
def option(title,sub,price):
 return f'<label class="ec-radiogroup__item"><input type=radio name=method><span><b>{title}</b><p>{sub}</p></span><b>{price}</b></label>'
address='<div class="grid">'+''.join(f'<label>{k}<input class="form-control__text" value="{v}"></label>' for k,v in [('Full Name','Alex Rivera'),('Street Address','123 Example Street'),('Apt, Suite Or Unit','Suite 12'),('City','Boston'),('State','MA'),('ZIP Code','02108')])+'</div>'
methods='<p>Choose a shipping method.</p>'+option('Standard','3–5 business days','Free')+option('Priority','2–3 business days','$12.95')+option('Express','1–2 business days','$24.95')
pay=option('Credit Or Debit Card','Continue to Bankful to enter payment details.','')+'<div style="padding:15px;margin-top:16px" data-magma-pay-theme-billing><h4>Billing Address</h4><p>Same as delivery address</p></div>'
def stage(i):
 if i==4:return '<div class="ec-store ec-store__order-confirmation-page"><section class="ec-confirmation"><h2 class="ec-confirmation__title">Order Confirmation</h2><p>Thank you, Alex. Your order number is #DEMO.</p><div class="ec-cart__order"><div><h4>Delivery Details</h4><p>Alex Rivera<br>123 Example Street, Suite 12<br>Boston, MA 02108</p></div><div><h4>Shipping Method</h4><p>Standard</p></div></div>'+summary+'<br><a href="/">Continue Shopping</a></section></div>'
 title=['Delivery Details','Shipping Method','Payment'][i-1]
 kind=['address','delivery','payment'][i-1]
 action=['Continue To Shipping','Continue To Payment','Go To Payment'][i-1]
 content=[address,methods,pay][i-1]
 done='<div class="ec-cart-step--done"><div class="ec-cart-step__block"><div><h4>Delivery Details</h4><small>Alex Rivera · Boston, MA 02108</small></div><span class="ec-cart-step__change">Edit</span></div></div>' if i>1 else ''
 return f'<div class="ec-store ec-store__checkout-page"><div class="ec-cart"><div class="ec-cart__sidebar">{summary}</div><div class="ec-cart__body">{done}<div class="ec-cart-step ec-cart-step--current ec-cart-step--{kind}"><div class="ec-cart-step__wrap"><h2 data-magma-v15-stage-heading>{title}</h2>{content}<div class="ec-form__row--continue"><button class="form-control__button">{action}</button></div></div></div></div></div></div>'
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'),args=['--host-resolver-rules=MAP * ~NOTFOUND'])
 p=b.new_page();errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
 p.route('**/*',lambda r:r.abort())
 p.route(site,lambda r:r.fulfill(content_type='text/html',body=f'<body style="margin:0;background:#080709"><iframe style="width:100%;border:0;height:1450px;display:block" src="{src}"></iframe>'))
 p.route(src,lambda r:r.fulfill(content_type='text/html',body=css+'<body></body>'))
 p.goto(site)
 f=p.frames[1];f.add_script_tag(content=theme)
 for w in [320,390,768,844,1140]:
  p.set_viewport_size(dict(width=w,height=1500))
  for i in range(1,5):
   f.evaluate('h=>document.body.innerHTML=h',stage(i))
   expect(f.locator(f'[data-mh-stage="{i}"]')).to_be_visible()
   expect(f.locator('[aria-current=step]')).to_have_count(1)
   f.evaluate('document.fonts.ready');p.wait_for_timeout(50)
   assert f.evaluate('document.documentElement.scrollWidth<=innerWidth'),(w,i)
   if i==1:assert f.locator('input').first.input_value()=='Alex Rivera'
   if i in (2,3):
    assert not f.locator(':checked').count()
    f.locator('input').first.check()
    assert f.locator(':checked').count()==1
   if w in (390,1140):
    h=f.evaluate('Math.ceil(document.body.lastElementChild.getBoundingClientRect().bottom)+18')
    p.screenshot(path=f'/tmp/checkout-{w}-{i}.png',clip=dict(x=0,y=0,width=w,height=h))
  f.evaluate("document.body.innerHTML='<div class=ec-store__account-page><div class=ec-confirmation>History</div></div>'")
  expect(f.locator('ol')).to_have_count(0)
  print('PASS',w)
 assert not errors,errors
 b.close()
