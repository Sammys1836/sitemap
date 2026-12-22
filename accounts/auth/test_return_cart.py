"""Offline exercise of Magma's sign-in and create-account links from checkout.

Run sh build-preview.sh before this test. All browser requests use local fixtures.
"""
import json
import os
import time
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
import test_client as t

CART = t.ORIGIN + '/online-store/cart'
SIGNIN = t.ACCOUNT + '?mhReturn=cart'
SIGNUP = SIGNIN + '&mhAuth=signup'
FRAME = 'https://wix.ecwid.com/wix/app/store/account?deviceType=desktop&viewMode=site&compId=TPASection_mhdutxbi'
PAGE = '''<!doctype html><meta name="viewport" content="width=device-width">
<style>body{margin:0;background:#000}iframe{border:0;width:100%}</style>
<div id="TPASection_mhdutxbi"><iframe src="FRAME_URL"></iframe></div>
<script>
const storage={'mh-preview-v1':INITIAL_SESSION};
window.chrome??={};
chrome.runtime={id:'test',onMessage:{addListener(){}},sendMessage:async({key,op,value})=>{
 if(op==='takeLogout')return {ok:true,value:PENDING_LOGOUT};
 if(op==='write')storage[key]=value;
 if(op==='remove')delete storage[key];
 return {ok:true,value:storage[key]??null};
}};
</script><script src="/customer-account.js"></script>'''


class Store(t.MockStore):
    existing = False
    logout = False
    unverified = False

    def mock(self, route):
        url = route.request.url
        if url.split('?')[0] == t.ACCOUNT:
            session = {**t.session(), 'user': t.USER, 'expires_at': int(time.time()) + 3600}
            body = PAGE.replace('FRAME_URL', FRAME).replace(
                'INITIAL_SESSION', json.dumps(json.dumps(session) if self.existing else None)
            ).replace('PENDING_LOGOUT', json.dumps(t.UID if self.logout else None))
            return route.fulfill(content_type='text/html', body=body)
        if url == FRAME:
            return route.fulfill(content_type='text/html', body='<form><input type=password></form>')
        if url == CART:
            return route.fulfill(content_type='text/html', body='<h1>Shopping Cart</h1>')
        if url.endswith('/auth/v1/user') and self.unverified and route.request.method == 'GET':
            return route.fulfill(json={**t.USER, 'email_confirmed_at': None}, headers=t.CORS)
        if url.endswith('/functions/v1/store-login'):
            self.history.append(('POST', '/functions/v1/store-login', {}, {}))
            return route.fulfill(json={'status': 'native'}, headers=t.CORS)
        return super().mock(route)


def returned(store):
    p = store.page
    expect(p).to_have_url(CART)
    expect(p.get_by_role('heading', name='Shopping Cart')).to_be_visible()
    assert not p.evaluate("sessionStorage.getItem('mh-preview-cart-return')")
    assert not store.calls('/functions/v1/store-login')
    assert not store.calls('/functions/v1/order-history')
    assert not store.calls('/rest/v1/wishlist')
    store.close()


def run(browser, width):
    store = Store(browser, width)
    p = store.page
    p.goto(SIGNIN)
    expect(p.locator('iframe')).to_be_hidden()
    expect(p.get_by_role('link', name='Back To Cart')).to_have_attribute('href', CART)
    t.fits(p)
    t.fill(p, username='tester', password='wrong')
    t.submit(p, 'login')
    expect(p.locator('[role=alert]')).to_contain_text('Could not sign in')
    t.fill(p, password=t.PASSWORD)
    t.submit(p, 'login')
    returned(store)
    print('PASS', width, 'sign-in failed, then returned to the cart')

    store = Store(browser, width)
    store.profile = None
    store.addresses = []
    p = store.page
    p.goto(SIGNUP)
    expect(p.locator('iframe')).to_be_hidden()
    expect(p.locator('form[data-key=register]')).to_be_visible()
    t.fits(p)
    t.fill(p, username='tester', email=t.EMAIL, next=t.PASSWORD, repeat=t.PASSWORD)
    t.submit(p, 'register')
    expect(p.locator('h2')).to_have_text('Check Your Inbox')
    t.action(p, 'finish')
    t.fill(p, email=t.EMAIL, password=t.PASSWORD)
    t.submit(p, 'finish')
    expect(p.locator('form[data-key=profile]')).to_be_visible()
    t.fill(p, first_name='Test', last_name='Shopper', display_name='Test', phone='2125550100')
    t.submit(p, 'profile')
    expect(p.locator('form[data-key=address]')).to_be_visible()
    t.fill(p, line1='1 Sample St', city='Example', state='NY', zip='10001')
    p.locator('[data-unit]').check()
    t.submit(p, 'address')
    returned(store)
    assert len(store.addresses) == 1 and store.addresses[0]['no_unit_confirmed_at']
    print('PASS', width, 'signup completed profile and saved address before return')

    store = Store(browser, width, google=True)
    p = store.page
    p.goto(SIGNIN)
    t.action(p, 'google')
    expect(p.locator('p')).to_contain_text('Mock provider')
    assert store.calls('/auth/v1/authorize')[0][3]['redirect_to'] == [t.ACCOUNT]
    p.goto(t.ACCOUNT + '?code=local-google')
    returned(store)
    print('PASS', width, 'Google callback with unchanged allowed URL')


def guards(browser):
    store = Store(browser, 390)
    store.page.goto(t.ACCOUNT + '?mhAuth=signup')
    expect(store.page.locator('form[data-key=register]')).to_be_visible()
    expect(store.page.get_by_role('link', name='Back To Cart')).to_have_count(0)
    store.close()
    print('PASS direct Magma signup outside cart')
    for mode in ['existing', 'logout', 'unverified', 'invalid-return']:
        store = Store(browser, 390)
        p = store.page
        store.existing = True
        store.logout = mode == 'logout'
        store.unverified = mode == 'unverified'
        p.goto(SIGNIN if mode != 'invalid-return' else t.ACCOUNT + '?mhReturn=https://example.invalid')
        if mode == 'existing':
            returned(store)
        else:
            if mode == 'unverified':
                expect(p.locator('h2')).to_have_text('Confirm Your Email')
                assert not store.calls('/rest/v1/profiles')
            elif mode == 'logout':
                expect(p.locator('form[data-key=login]')).to_be_visible()
                assert store.calls('/auth/v1/logout')
            else:
                expect(p.locator('.banner')).to_be_visible()
            assert p.url.startswith(t.ACCOUNT)
            store.close()
        print('PASS', mode)


if __name__ == '__main__':
    t.BUNDLE = Path('preview/preview.js').read_text()
    with sync_playwright() as pw:
        b = pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'),
                               args=['--host-resolver-rules=MAP * ~NOTFOUND'])
        for w in [390, 1280]:
            run(b, w)
        guards(b)
        b.close()
