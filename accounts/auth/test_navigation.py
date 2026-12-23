"""Offline, using the built account UI and synthetic data only."""
import os
from contextlib import nullcontext
from playwright.sync_api import sync_playwright, expect
import test_client as t

t.HTML = t.HTML.replace('<main', '<div style="height:150px"></div><main').replace('</main>', '</main><footer style="height:800px"></footer>')
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'), args=['--host-resolver-rules=MAP * ~NOTFOUND'])
    for w,h in [(320,568),(390,844),(812,375),(1024,768),(1440,900)]:
        touch = w < 1100
        s = t.MockStore(b,w,touch=touch)
        p = s.page
        p.set_viewport_size(dict(width=w,height=h))
        s.addresses[0].update(label='VacationHomeForExtendedFamily',recipient='Alexandria Montgomery Williams',line1='12345 Southwest Metropolitan Boulevard',line2='Suite 1101',city='West Palm Beach')
        t.fill(p,username='tester',password=t.PASSWORD)
        t.submit(p,'login')
        expect(p.locator('.receipt').first).to_be_visible()
        for act in ('details','addresses','edit','orders','home'):
            selector = '.quick' if act=='details' and w<=835 else 'button'
            target = p.locator(selector+'[data-act='+act+']:visible').first
            with p.expect_response('**/functions/v1/order-history') if act=='home' else nullcontext():
                if touch:
                    target.tap()
                else:
                    target.press('Enter')
            if act=='orders':
                expect(p.locator('.well')).to_contain_text('A123')
            if act=='home':
                p.evaluate('()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))')
                expect(p.locator('.receipt').first).to_be_visible()
            title = p.locator('.banner h2' if act=='home' else '.well h2').first
            expect(title).to_be_visible()
            expect(title).to_be_focused()
            top, bottom, overflow = title.evaluate('e=>[e.getBoundingClientRect().top,e.getBoundingClientRect().bottom,document.documentElement.scrollWidth-innerWidth]')
            assert min(150,h*.35)<=top and bottom<h-50 and overflow<=0,(act,w,top,bottom,overflow)
        print('PASS section navigation',w,h,'touch' if touch else 'keyboard')
        assert not s.errors, s.errors
        s.close()
    b.close()
