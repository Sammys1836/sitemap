"""Offline checkout return tests. No payment provider or order requests."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
from test_return_cart import Store
import test_client as t

t.BUNDLE=Path('preview/preview.js').read_text()
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'),args=['--host-resolver-rules=MAP * ~NOTFOUND'])
    for w in (390,1280):
        Store.existing=True
        m=Store(browser,w)
        p=m.page
        p.set_default_timeout(10000)
        expect(p.locator('.receipt').first).to_be_visible()
        p.evaluate("history.replaceState(null,'','/online-store/#!/~/checkout/payment')")
        f=p.frames[1]
        f.evaluate("""()=>{document.body.innerHTML='<div class="ec-store__checkout-page"><div class="ec-cart">Private billing</div></div>'}""")
        f.add_script_tag(path='preview/cart-guard.js')
        f.add_script_tag(path='preview/fusion-cart.js')
        f.add_script_tag(path='preview/fusion-checkout.js')
        gate=f.locator('[data-mh-checkout-gate]')
        expect(gate.locator('h2')).to_have_text('Review Your Cart')
        expect(gate.locator('.signin')).to_be_hidden()
        expect(f.locator('.ec-cart')).to_be_hidden()
        f.evaluate("""()=>{for(const type of ['pagehide','pageshow'])dispatchEvent(new PageTransitionEvent(type,{persisted:true}))}""")
        expect(gate.locator('h2')).to_have_text('Review Your Cart')
        expect(gate.locator('.signin')).to_be_hidden()
        expect(f.locator('.ec-cart')).to_be_hidden()
        p.evaluate("history.replaceState(null,'','/online-store/')")
        expect(gate.locator('h2')).to_have_text('Return To Cart')
        expect(gate.locator('.signin')).to_be_hidden()
        expect(gate.locator('.back')).to_be_visible()
        p.evaluate("document.querySelector('iframe').contentWindow.postMessage({type:'mh:order-contact',pending:true},'https://wix.ecwid.com')")
        expect(gate.locator('h2')).to_have_text('Checking Your Account…')
        expect(gate.locator('h2')).to_have_text('Return To Cart',timeout=9000)
        expect(gate.locator('.signin')).to_be_hidden()
        expect(f.locator('.ec-cart')).to_be_hidden()
        p.evaluate("history.replaceState(null,'','/online-store/!/~/checkoutPD')")
        expect(gate.locator('h2')).to_have_text('Checking Your Account…')
        f.evaluate("""()=>{
          window.Ecwid={getOwnerId:()=>126092259,Cart:{get:cb=>cb({items:[{quantity:1}]})},OnCartChanged:{add:()=>{}}};
          const root=document.querySelector(".ec-store__checkout-page");
          root.dataset.mhAccess="approved";
          root.querySelector(".ec-cart").classList.add("ec-cart-step--payment","ec-cart-step--current");
        }""")
        expect(f.locator('.ec-cart')).to_be_visible()
        expect(gate).to_be_hidden()
        p.wait_for_timeout(1700)
        assert p.url.endswith('/!/~/checkoutPD')
        f.evaluate("document.querySelector('.ec-store__checkout-page').dataset.mhAccess='blocked'")
        expect(f.locator('.ec-cart')).to_be_hidden()
        p.wait_for_timeout(700)
        f.evaluate("""()=>{let receipt=document.createElement("div");receipt.className="ec-confirmation";receipt.textContent="Receipt";document.body.append(receipt)}""")
        p.wait_for_timeout(1750)
        expect(f.get_by_text("Receipt")).to_be_visible()
        expect(gate).to_be_hidden()
        assert p.url==t.ORIGIN+"/online-store/!/~/checkoutPD"
        f.evaluate("document.querySelector('.ec-confirmation').remove()")
        expect(p).to_have_url(t.ORIGIN+"/online-store/cart",timeout=7000)
        print("PASS receipt preserved and blocked payment returned to cart",w)
        assert not m.errors,m.errors
        m.close()
        print('PASS payment return, cached page, missing route, timeout and privacy',w)
    browser.close()
