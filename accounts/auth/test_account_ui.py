"""Offline regression checks for slow store sign-in and responsive account layouts."""
import os
from playwright.sync_api import sync_playwright, expect
import test_client as t

t.HTML = t.HTML.replace("products:{", """
  connectStore:(invoke,identity,valid)=>new Promise(resolve=>{
    window.finishStore=()=>resolve(valid()?'connected':'unavailable')
  }),
  signOutStore:()=>window.native.push('signout'),
  products:{""").replace('body{', 'body{margin:0;')


def gap(first, second):
    a, b = first.bounding_box(), second.bounding_box()
    return b['y'] - a['y'] - a['height']


def login(page):
    t.fill(page, username='tester', password=t.PASSWORD)
    t.submit(page, 'login')
    expect(page.locator('.receipt').first).to_be_visible()
    page.wait_for_function('typeof window.finishStore === "function"')


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'),
                                 args=['--host-resolver-rules=MAP * ~NOTFOUND'])
    store = t.MockStore(browser, 320)
    page = store.page
    login(page)
    widths = (280, 320, 390, 768, 836, 980, 1280)
    for width in widths:
        page.set_viewport_size({'width': width, 'height': 720})
        t.fits(page)
        label = page.locator('.lava h1')
        greeting = page.locator('.lava h2 span:visible')
        assert label.evaluate("el=>getComputedStyle(el,'::before').content") == 'none'
        assert abs(label.bounding_box()['x'] - greeting.bounding_box()['x']) < 1
        assert gap(label, greeting) >= 0
        if width >= 836:
            bottom = 'element=>element.getBoundingClientRect().bottom'
            side = page.locator('.sidebar').evaluate(bottom)
            cards = page.locator('.homeCards').evaluate(bottom)
            assert abs(side - cards) < 1, (width, side, cards)
    # The account should be usable before optional store sign-in completes.
    page.set_viewport_size({'width': 280, 'height': 720})
    t.action(page, 'addresses')
    expect(page.locator('.address')).to_be_visible()
    t.action(page, 'addaddr')
    unit = page.locator('input[name=line2]')
    check = page.locator('.noUnit')
    city = page.locator('input[name=city]').locator('..')
    for width in widths:
        page.set_viewport_size({'width': width, 'height': 720})
        unit.fill('')
        expect(check).to_be_visible()
        assert gap(unit, check) >= 8 and gap(check, city) >= 8
        unit.fill('Unit 3B')
        expect(check).to_be_hidden()
        assert gap(unit, city) >= 8
        t.fits(page)
    page.evaluate('finishStore()')
    expect(page.locator('[role=status]')).to_be_empty()
    t.action(page, 'logout')
    expect(page.locator('form[data-key=login]')).to_be_visible()
    assert page.evaluate('window.native') == ['signout']
    # Invalidate a pending store login on sign-out before it can overwrite the UI.
    page.evaluate('delete window.finishStore')
    login(page)
    t.action(page, 'logout')
    expect(page.locator('form[data-key=login]')).to_be_visible()
    page.evaluate('finishStore()')
    page.wait_for_function('window.native.length === 2')
    expect(page.locator('[role=status]')).to_be_empty()
    assert page.evaluate('window.native') == ['signout', 'signout']
    store.close()
    browser.close()
    print('PASS pending store login, logout, desktop alignment and responsive address spacing')
