import os
from pathlib import Path
import test_client as t
from playwright.sync_api import sync_playwright,expect
t.BUNDLE=Path('preview/preview.js').read_text()
t.HTML='<!doctype html><main>Storefront</main><script src="/customer-account.js"></script>'
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'),args=['--host-resolver-rules=MAP * ~NOTFOUND'])
 t.exercise_google(b)
 t.exercise_signup(b)
 f=t.MockStore(b,320,google=True)
 f.profile=None
 f.addresses=[]
 p=f.page
 t.action(p,"google")
 expect(p.locator("p")).to_contain_text("Mock provider")
 p.goto(t.ACCOUNT+"?code=google-new")
 t.fill(p,username="tester",first_name="Test",last_name="Shopper",phone="5550100")
 t.submit(p,"profile")
 expect(p.locator("input[name=phone]")).to_have_value("5550100")
 expect(p.locator("input[name=recipient]")).to_have_value("Test Shopper")
 assert p.evaluate('document.querySelector("dialog").scrollWidth<=innerWidth')
 t.fill(p,line1="1 Sample St",city="Miami",state="Florida",zip="33101")
 t.submit(p,"address")
 expect(p.locator("[role=alert]")).to_contain_text("two-letter")
 assert not f.addresses
 t.fill(p,state="fl")
 t.submit(p,"address")
 expect(p.locator(".banner")).to_be_visible()
 assert len(f.addresses)==1 and f.addresses[0]["is_default"]
 t.action(p,"logout")
 t.action(p,"google")
 expect(p.locator("p")).to_contain_text("Mock provider")
 p.goto(t.ACCOUNT+"?code=returning")
 expect(p.locator(".banner")).to_be_visible()
 expect(p.locator("section").first).to_contain_text("1 Sample St")
 f.close()
 print("PASS Google shipping, validation, default and return")

 for width in [320,390,1280]:
  f=t.MockStore(b,width,google=True)
  f.addresses=[]
  p=f.page
  expect(p.locator('[data-act=google]')).to_be_visible()
  assert p.evaluate('document.querySelector("dialog").scrollWidth<=innerWidth')
  p.screenshot(path=f'/tmp/mh{width}.png')
  t.fill(p,username='tester',password=t.PASSWORD)
  t.submit(p,'login')
  expect(p.locator('.banner')).to_be_visible()
  t.action(p,"tryShipping")
  expect(p.locator("input[name=label]")).to_have_value("Home")
  p.screenshot(path=f"/tmp/ship{width}.png")
  t.action(p,"skipShipping")
  expect(p.locator(".banner")).to_be_visible()
  assert not f.addresses
  assert not p.evaluate('Object.keys(sessionStorage).length || Object.keys(localStorage).length')
  p.get_by_role('button',name='Close',exact=True).click()
  expect(p.locator('dialog')).to_have_count(0)
  f.close()
  print('PASS',width)
 b.close()
