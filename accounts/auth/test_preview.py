import os
from pathlib import Path
import test_client as t
from playwright.sync_api import sync_playwright,expect
t.BUNDLE=Path('preview/preview.js').read_text()
t.HTML='<!doctype html><main>Storefront</main><script src="/customer-account.js"></script>'
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'),args=['--host-resolver-rules=MAP * ~NOTFOUND'])
 t.exercise_google(b)
 for width in [320,390,1280]:
  f=t.MockStore(b,width,google=True)
  p=f.page
  expect(p.locator('[data-act=google]')).to_be_visible()
  assert p.evaluate('document.querySelector("dialog").scrollWidth<=innerWidth')
  p.screenshot(path=f'/tmp/mh{width}.png')
  t.fill(p,username='tester',password=t.PASSWORD)
  t.submit(p,'login')
  expect(p.locator('.banner')).to_be_visible()
  assert not p.evaluate('Object.keys(sessionStorage).length || Object.keys(localStorage).length')
  p.get_by_role('button',name='Close',exact=True).click()
  expect(p.locator('dialog')).to_have_count(0)
  f.close()
  print('PASS',width)
 b.close()
