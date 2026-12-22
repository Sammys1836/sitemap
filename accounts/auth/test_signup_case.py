"""Offline signup, account editing and verification checks. Build the preview first."""
import os
from pathlib import Path
from unittest.mock import patch

from playwright.sync_api import expect, sync_playwright

import test_client as t
from test_return_cart import CART, Store


def exercise(browser, width):
    store = Store(browser, width, google=True)
    store.profile = None
    store.addresses = []
    p = store.page

    def field(name):
        return p.locator(f'input[name={name}]')

    expect(p.locator('form[data-key=login]')).to_be_visible()
    expect(p.locator('[data-act=finish]')).to_have_count(0)
    t.action(p, 'register')
    expect(p.get_by_role('button', name='Resume Account Setup')).to_be_visible()
    t.action(p, 'finish')
    expect(p.locator('form[data-key=finish]')).to_be_visible()
    t.action(p, 'signin')
    t.action(p, 'register')
    t.fill(p, username='New_User', email='New.User@example.invalid', next=t.PASSWORD, repeat=t.PASSWORD)
    t.submit(p, 'register')
    expect(p.get_by_role('button', name='Finish Email Verification')).to_be_visible()
    signup = store.calls('/auth/v1/signup')[-1][2]
    assert signup['email'] == 'New.User@example.invalid' and signup['password'] == t.PASSWORD
    assert signup['data']['requested_username'] == 'New_User'
    t.action(p, 'signin')

    # Google can return a provider display name and separate identity fields.
    t.action(p, 'google')
    expect(p.locator('p')).to_contain_text('Mock provider')
    p.goto(t.ACCOUNT + '?code=local-google')
    expect(field('first_name')).to_have_value('Drive')
    expect(field('last_name')).to_have_value('Care')
    expect(field('display_name')).to_have_value('DriveCare AutoRepair')
    expect(field('instagram')).to_have_count(0)
    t.fill(p, username='New_User', phone='5551112222', first_name='drive')
    first = field('first_name')
    first.evaluate('el=>el.setSelectionRange(1,1)')
    first.press('Backspace')
    expect(first).to_have_value('Rive')
    assert first.evaluate('el=>el.selectionStart') == 0
    first.press('d')
    expect(first).to_have_value('Drive')
    assert first.evaluate('el=>el.selectionStart') == 1
    t.fill(p, first_name='ana-maría', last_name="o’NEILL")
    expect(first).to_have_value('Ana-María')
    expect(field('last_name')).to_have_value('O’Neill')
    field('last_name').evaluate("""el=>{
        el.value='mcLean';
        el.dispatchEvent(new Event('change',{bubbles:true}));
    }""")
    expect(field('last_name')).to_have_value('McLean')
    field('last_name').fill('')
    field('last_name').press_sequentially('CARE')
    field('last_name').press('Tab')
    expect(field('last_name')).to_have_value('Care')
    # A password manager or autofill may set the value without an input event.
    field('last_name').evaluate("el=>el.value='cARE'")
    t.fits(p)
    t.submit(p, 'profile')
    expect(field('recipient')).to_have_value('Ana-María Care')
    assert store.profile['first_name'] == 'Ana-María' and store.profile['last_name'] == 'Care'
    assert store.profile['display_name'] == 'DriveCare AutoRepair' and store.profile['username'] == 'New_User'

    t.fill(p, label='my office', recipient='drive care', line1='21 nw 56TH sT', line2='apt 3b',
           city='sunny isles BEACH', state='fl', country='us', zip='33000')
    expect(p.locator('[data-unit]')).to_be_hidden()
    for key, value in dict(label='My Office', recipient='Drive Care', line1='21 NW 56th St',
                           line2='Apt 3B', city='Sunny Isles Beach', country='US', state='FL').items():
        expect(field(key)).to_have_value(value)
    t.fits(p)
    t.submit(p, 'address')
    expect(p.locator('.banner')).to_be_visible()
    row = store.addresses[0]
    assert row['recipient'] == 'Drive Care' and row['city'] == 'Sunny Isles Beach'
    assert row['line1'] == '21 NW 56th St' and row['line2'] == 'Apt 3B'
    assert row['country'] == 'US' and row['state'] == 'FL' and not row['no_unit_confirmed_at']

    t.action(p, 'details')
    t.fill(p, display_name='alex McDonald', first_name='alex', instagram='keep_MY.Case')
    t.submit(p, 'profile')
    expect(p.locator('.ident')).to_contain_text('Alex McDonald')
    assert store.profile['first_name'] == 'Alex' and store.profile['instagram'] == 'keep_MY.Case'

    # A legacy lower-case saved address stays confirmed on display and edits.
    stamp = '2026-01-01T00:00:00Z'
    row.update(line1='10 main st', line2='', city='test city', no_unit_confirmed_at=stamp)
    store.profile.update(first_name='alex', display_name='alex test')
    store.existing = True
    p.reload()
    expect(p.locator('.banner')).to_contain_text('Alex Test')
    assert store.profile['first_name'] == 'alex' and row['line1'] == '10 main st'
    t.action(p, 'addresses')
    expect(p.locator('.address')).to_contain_text('10 Main St')
    # A real case-only change since display must still trip the exact change
    # guard. Once refreshed, the raw legacy address can be used for checkout.
    row['city'] = 'TEST CITY'
    t.action(p, 'use')
    expect(p.locator('[role=status]')).to_contain_text('Address changed')
    expect(p).to_have_url(t.ACCOUNT)
    t.action(p, 'use')
    expect(p).to_have_url(CART)
    assert p.evaluate("JSON.parse(sessionStorage.getItem('mh-cart-selection')).id") == row['id']
    p.goto(t.ACCOUNT)
    t.action(p, 'addresses')
    t.action(p, 'edit')
    expect(p.locator('[data-unit]')).to_be_hidden()
    t.fill(p, label='home', line1='10 MAIN ST')
    expect(p.locator('[data-unit]')).to_be_hidden()
    t.submit(p, 'address')
    expect(p.get_by_role('heading', name='Home', exact=True)).to_be_visible()
    assert row['no_unit_confirmed_at'] == stamp and row['address_revision'] == 0
    t.fits(p)
    store.close()
    print('PASS verification, Google, case, saved values, editing and unit confirmation', width)


if __name__ == '__main__':
    t.BUNDLE = Path('preview/preview.js').read_text()
    identity = dict(provider='google', identity_data={'family_name': 'CARE'})
    with patch.dict(t.USER, user_metadata=dict(given_name='drive', name='DriveCare AutoRepair'),
                    identities=[identity]), sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'),
                                     args=['--host-resolver-rules=MAP * ~NOTFOUND'])
        for w in (320, 1280):
            exercise(browser, w)
        browser.close()
