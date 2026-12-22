"""Verify independent store sessions using the built account bundle and two mocked origins."""
from pathlib import Path
import os
import test_client as t
from playwright.sync_api import sync_playwright, expect
target='https://wix.ecwid.com/wix/app/store?deviceType=desktop&viewMode=site&compId=TPASection_mhdutxbi'
frame='<div class="ec-store ec-store__account-page"></div><script>window.actions=[];window.user={ownerId:126092259,id:88,email:"local@example.invalid"};window.Ecwid={getOwnerId:()=>126092259,openPage:p=>actions.push(p),Customer:{get:fn=>fn(window.user),signOut:fn=>{actions.push("logout");fn(true)}}};'+(Path(__file__).parent.parent/'ecwid/session-frame.js').read_text()+'</script>'
t.HTML='<style>body{background:black}</style><main></main><iframe src="'+target+'"></iframe><script src="/customer-account.js"></script><script>window.unit=MagmaAccounts.mountOnWix(document.querySelector("main"),document.querySelector("iframe"));</script>'
mock=t.MockStore.mock
def with_store(self,route):
 if route.request.url==target:return route.fulfill(content_type='text/html',body=frame)
 return mock(self,route)
t.MockStore.mock=with_store
with sync_playwright() as pw:
 binary=os.environ.get("CHROMIUM_PATH","/tmp/chromium")
 b=pw.chromium.launch(executable_path=binary if Path(binary).is_file() else None,args=['--host-resolver-rules=MAP * ~NOTFOUND'])
 f=t.MockStore(b,1200)
 p=f.page
 t.fill(p,username='tester',password=t.PASSWORD)
 t.submit(p,'login')
 t.action(p,'wishlist')
 iframe=p.frames[1]
 iframe.evaluate('user.email="different@example.invalid"')
 t.action(p,'nativeWishlist')
 expect(p.locator('[role=status]')).to_contain_text('We couldn’t open this section. Please try again.')
 assert iframe.evaluate('actions')==[]
 iframe.evaluate('user.email="local@example.invalid"')
 t.action(p,'nativeWishlist')
 iframe.wait_for_function("actions.length===1")
 t.action(p,'logout')
 expect(p.locator('form[data-key=login]')).to_be_visible()
 iframe.wait_for_function("actions.length===2")
 assert iframe.evaluate("actions")==['account/favorites','logout']
 p.evaluate("history.pushState(null,'','/online-store/cart')")
 expect(p.locator('main')).to_have_count(0)
 f.close();b.close()
 print('PASS matched store opening, mismatch block, logout, navigation teardown')
