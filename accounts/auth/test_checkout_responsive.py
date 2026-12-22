"""Offline Wix + Ecwid presentation checks for the desktop and phone preview."""
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
import os

# Reuse the original fixtures without launching a second copy of the suite.
fixture={}
exec(Path('test_checkout_theme.py').read_text().split('with sync_playwright()')[0], fixture)
site=fixture['site']
fit=Path('preview/store-fit.js').read_text()
theme=fixture['theme']
# Representative rules from the storefront. The parent theme resets shadow
# host spacing and previously applied one-line styles to payment and rates.
reset="""<style id="mh56-estimate">
table.ec-cart__summary::after{content:"Shipping and tax calculated after you enter your address";display:table-caption;caption-side:bottom;font-size:13px}
</style><style>
.ec-store div{margin:0}
.ec-store .ec-page-title h1{font-size:26px;line-height:1.1;letter-spacing:-1px;margin:0 0 14px}
.ec-cart-step__wrap{width:100%}
[data-magma-v15-rate-name]{white-space:nowrap!important;overflow-wrap:normal!important;word-break:keep-all!important}
[data-magma-ship-theme-row],[data-magma-pay-theme-option]{padding:12px 14px!important;border:1px solid #403943!important;border-radius:9px}
[data-magma-pay-theme-option]{height:44px!important;max-height:44px!important;display:flex!important;align-items:center!important}
[data-magma-pay-theme-option] label{height:auto!important;padding:0!important;margin:0!important}
[data-magma-v15-payment-single]{border:0!important;position:absolute!important;width:1px!important;height:1px!important;min-height:0!important;max-height:1px!important;padding:0!important;clip-path:inset(50%)!important}
.form-control__error{margin-top:8px}
@media(max-width:767px){.ec-cart__body,.ec-cart__sidebar{width:100%}.ec-radiogroup__item{flex-wrap:nowrap}}
</style>"""

def realistic(i):
    html=fixture['stage'](i)
    if i==4:
        # Some confirmation screens have a sibling action after .ec-cart__order.
        return html.replace('class="ec-confirmation"','class="receipt"')
    html=html.replace('<div class="ec-cart__sidebar">','<div class="ec-cart__sidebar"><div class="ec-page-title"><h1>Shopping Cart</h1></div>')
    html=html.replace('<div class="ec-cart__body">','<div class="ec-cart__body"><div class="ec-page-title"><h1>Checkout</h1></div>')
    if i==1:
        html=html.replace('<table class="ec-cart-summary"><tr>','<table class="ec-cart-summary ec-cart__summary"><tr class="ec-cart-summary__row--items">').replace('<tr><td>Promo Discount','<tr class="ec-cart-summary__row--shipping" hidden></tr><tr><td>Promo Discount')
        return html.replace('value="Suite 12"></label>','''value=""></label><div data-magma-v15-unit style="padding:12px;grid-column:1/-1"><b>Apt / Suite / Unit Confirmation</b><label><input type="checkbox">I confirm this address does not have an Apt/Suite/Unit number.</label></div>''')
    if i==2:
        return html.replace('<label class="ec-radiogroup__item">','<div data-magma-ship-theme-row><label class="ec-radiogroup__item">').replace('</label>','</label></div>').replace('<b>Priority</b>','<b data-magma-v15-rate-name>USPS Priority Mail Express International</b>')
    return html.replace('<label class="ec-radiogroup__item">','<div data-magma-pay-theme-option><label class="ec-radiogroup__item">').replace('</label>','</label></div>').replace('Credit Or Debit Card','Credit Or Debit Card Via Bankful')

def render(w,h):
    p=b.new_page(viewport={'width':w,'height':h},has_touch=w<1024)
    p.set_default_timeout(3200)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    src=fixture['src'] if w>=980 else fixture['src'].replace('/store/','/mobile/').replace('deviceType=desktop','deviceType=mobile')
    p.route('**/*',lambda r:r.abort())
    p.route(site,lambda r:r.fulfill(content_type='text/html',body=f'''<!doctype html><style>
    body{{margin:0;background:#080709;color:white}}#TPASection_mhdutxbi{{height:180px;overflow:hidden;margin:auto;max-width:1180px;position:relative}}
    iframe{{position:absolute;height:100%;border:none;width:100%}}footer{{height:60px;border-top:1px solid #ff1044}}
    </style><div id="TPASection_mhdutxbi"><iframe></iframe></div><footer></footer>'''))
    p.route(src,lambda r:r.fulfill(content_type='text/html',body=fixture['css']+reset+'<body></body>'))
    p.goto(site)
    p.add_script_tag(content=fit)
    iframe=p.locator('iframe')
    iframe.evaluate('(f,src)=>f.src=src',src)
    f=p.frames[1]
    f.wait_for_url(src)
    f.add_script_tag(content=fit)
    f.add_script_tag(content=theme)
    for i in range(1,5):
        f.evaluate('html=>document.body.innerHTML=html',realistic(i))
        expect(f.locator(f'[data-mh-stage="{i}"]')).to_be_visible()
        f.evaluate('document.fonts.ready')
        p.wait_for_timeout(180)
        def check(condition,name):
            if not condition: failures.append((w,i,name))
        frame=p.locator('iframe').bounding_box()
        bottom=frame['y']+frame['height']
        check(f.evaluate('document.documentElement.scrollWidth<=innerWidth'),'overflow')
        check(f.locator('.ec-cart-summary td:last-child').evaluate_all("""cells=>cells.every(cell=>{
            const r=document.createRange();r.selectNodeContents(cell);
            return new Set(Array.from(r.getClientRects(),x=>x.top)).size===1
        })"""),'split price')
        check(bottom+20<=p.locator('footer').bounding_box()['y'],'footer')
        rail=f.locator('ol').bounding_box()
        main=f.locator('.ec-cart' if i<4 else '.receipt').bounding_box()
        check(main['y']-rail['y']-rail['height']>=11,'progress gap')
        if i==1:
            expect(f.locator('[data-mh-address-review]')).to_have_count(1)
            expect(f.get_by_role('checkbox')).not_to_be_checked()
            caption=f.locator('table.ec-cart__summary').evaluate('t=>getComputedStyle(t,"::after").content')
            check('confirm your address' in caption,'review caption')
            f.get_by_role('checkbox').check()
            expect(f.get_by_role('checkbox')).to_be_checked()
            f.locator('input').first.fill("Alex Test")
            expect(f.locator('input').first).to_have_value("Alex Test")
        if i!=1: expect(f.locator('[data-mh-address-review]')).to_have_count(0)
        if i in [2,3]:
            assert not f.locator(':checked').count()
            check(f.locator('.ec-cart-step__change').evaluate('e=>e.clientHeight <= parseFloat(getComputedStyle(e).lineHeight)+1'),'split edit link')
            option=f.locator('[data-magma-ship-theme-row],[data-magma-pay-theme-option]').nth(2 if i==2 else 0)
            check(option.locator('label').evaluate('e=>parseFloat(getComputedStyle(e).borderTopWidth)===0'),'nested borders')
            check(option.evaluate('e=>e.scrollHeight<=e.clientHeight+1 && e.scrollWidth<=e.clientWidth+1'),'clipped option')
            option.locator('input').check()
            assert f.locator(':checked').count()==1
        target=f.locator('.ec-form__row--continue button' if i<4 else '.receipt a')
        action=target.bounding_box()
        check(action['y']+action['height']<=bottom+1,'action clipped')
        target.click(trial=True)
        p.evaluate('scrollTo(0,0)')
        f.evaluate('scrollTo(0,0)')
        if w in (280,320,390,844,980,1277):
            p.evaluate('new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done())))')
            p.locator('#TPASection_mhdutxbi').screenshot(path=f'/tmp/fusion-check-{w}-{i}.png',animations='disabled')
        if i==3:
            f.locator('[data-magma-pay-theme-option]').evaluate('el=>el.toggleAttribute("data-magma-v15-payment-single",true)')
            check(f.locator('[data-magma-pay-theme-option]').bounding_box()['height']<=1,'native single option')
    # Replacing the iframe document at the same URL must still elicit a
    # measurement request, even without an unsolicited initial response.
    p.route(src,lambda r:r.fulfill(content_type='text/html',body='''<body><script>
    addEventListener('message',event=>{
        if(event.data.type==='mh:checkout-fit')parent.postMessage({type:'mh:checkout-fit',height:456},event.origin)
    })
    </script>'''))
    iframe.evaluate('f=>f.src=f.src')
    expect(iframe).to_have_css('height','456px')
    iframe.evaluate('f=>f.removeAttribute("src")')
    expect(p.locator('iframe[data-mh-fit]')).to_have_count(0)
    iframe.evaluate('(f,src)=>f.src=src',src)
    expect(iframe).to_have_css('height','456px')
    assert not errors,errors
    p.close()
    print('Checked',w,h,[e[1:] for e in failures if e[0]==w])
failures=[]
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'),args=['--host-resolver-rules=MAP * ~NOTFOUND'])
    for w,h in [(280,568),(320,568),(390,844),(667,375),(844,390),(768,1024),(980,800),(1277,800),(2048,1152)]:
        render(w,h)
    b.close()
assert not failures,failures
