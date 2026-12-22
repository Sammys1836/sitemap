"""Account preferences and new-customer order copy in the built preview, offline."""
import os
from pathlib import Path
from playwright.sync_api import expect, sync_playwright
import test_client as t
from test_return_cart import Store

RPC = '/rest/v1/rpc/preview_loyalty_preference'


def exercise(browser, width):
    store = Store(browser, width)
    p = store.page
    expect(p.locator('form[data-key=login]')).to_be_visible()
    store.scenario = 'pending'
    store.existing = True
    p.reload()
    empty = p.get_by_text('Your orders will appear here.', exact=True)
    expect(empty).to_be_visible()
    t.action(p, 'orders')
    expect(empty).to_be_visible()
    expect(p.get_by_text('store account', exact=False)).to_have_count(0)
    assert not store.calls(RPC)
    t.action(p, 'details')
    form = p.locator('form[data-key=loyalty]')
    box = form.locator('input[name=promotions]')
    button = form.locator('button[type=submit]')
    status = form.locator('[aria-live=polite]')
    expect(box).to_be_enabled()
    expect(box).not_to_be_checked()
    expect(button).to_be_disabled()
    t.fits(p)
    box.check()
    assert all(call[2]['p_opted_in'] is None for call in store.calls(RPC))
    button.click()
    expect(status).to_contain_text('saved')
    assert store.promotions is True
    expect(button).to_be_disabled()
    p.reload()
    expect(empty).to_be_visible()
    t.action(p, 'details')
    expect(box).to_be_checked()
    box.uncheck()
    store.scenario = 'loyalty-error'
    button.click()
    expect(status).to_contain_text('confirm')
    expect(box).to_be_disabled()
    expect(button).to_have_text('Try Again')
    store.scenario = ''
    button.click()
    expect(box).to_be_enabled()
    expect(box).to_be_checked()
    box.uncheck()
    button.click()
    expect(status).to_contain_text('saved')
    assert store.promotions is False
    p.reload()
    expect(p.get_by_text('Order #A123')).to_be_visible()
    t.action(p, 'details')
    expect(box).to_be_enabled()
    expect(box).not_to_be_checked()
    writes = [body for _, _, body, _ in store.calls(RPC) if body["p_opted_in"] is not None]
    assert [b["p_opted_in"] for b in writes] == [True, False, False]
    assert all(b["p_member"] == t.UID for b in writes)
    t.fits(p)
    store.close()
    print('PASS loyalty, reload, retry, opt-out, new and returning member orders', width)


if __name__ == '__main__':
    t.BUNDLE = Path('preview/preview.js').read_text()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'),
                                     args=['--host-resolver-rules=MAP * ~NOTFOUND'])
        for w in (320, 390, 1280):
            exercise(browser, w)
        browser.close()
