"""Offline browser test for the shipping handoff. No requests leave the fixture."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright
src=Path(__file__).parent
bridge=(src/'checkout-frame.js').read_text()
parent='https://www.magmahookah.com/online-store/account'
target='https://wix.ecwid.com/wix/app/store?deviceType=desktop&viewMode=site&compId=TPASection_mhdutxbi'
module=(src.parent/'auth'/'checkout.js').read_text().replace('export function','function')
sender=module+'''
window.sent=0;window.publicMessages=[];
const post=MessagePort.prototype.postMessage;
MessagePort.prototype.postMessage=function(obj,...other){
 if(obj?.shipping)window.sent++;
 return post.call(this,obj,...other);
};
window.address={recipient:'Alex',line1:'Example St',line2:'Apt 2',city:'Example',zip:'02001',state:'fl',country:'us',phone:'',internal:'strip'};
window.send=()=>makeCheckout(document.querySelector('iframe')).useAddress(window.address,'alex@example.test').then(()=>true,()=>false);
'''
receiver='''
window.out=[];window.reads=0;window.calls=[]; window.go=true;
window.publicKeys=[];
addEventListener('message',e=>publicKeys.push(Object.keys(e.data).sort().join(',')));
window.user={id:77,ownerId:126092259,email:'Alex@EXAMPLE.test'};
window.cart={cartId:'fixed-cart',items:[{quantity:1,product:{id:7}}]};
window.native=()=>{document.body.innerHTML='<div class="ec-store ec-store__cart-page"><div class="ec-cart-step--email ec-cart-step--current"><div class="ec-cart__email"><input type="email" id="ec-cart-email-input" value="alex@example.test"></div></div></div>'};
window.Ecwid={getOwnerId:()=>126092259,OnSetProfile:{add(fn){this.fire=fn}},
 Customer:{get(ok){reads++;ok(user)}},Cart:{get(ok){ok(cart)},setAddress(a,yes,no){out.push(a);if(go)yes();else no()}},
 openPage(page){calls.push(page);setTimeout(native,70)}};
'''
def pair(b, url=target, first=parent):
 p=b.new_page()
 errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
 p.route('**/*',lambda r:r.abort())
 p.route(first,lambda r:r.fulfill(body='<iframe src="'+url+'"></iframe>',content_type='text/html'))
 p.route(url,lambda r:r.fulfill(body='<div class="ec-store ec-store__account-page"></div>',content_type='text/html'))
 p.goto(first,wait_until='load')
 p.add_script_tag(content=sender); f=p.frames[1]
 f.add_script_tag(content=receiver); f.add_script_tag(content=bridge);f.add_script_tag(content=bridge)
 return p,f,errors
def tests(b):
 for url in [target,target.replace('desktop','mobile'),target.replace('desktop','mobile').replace('/app/store','/app/mobile')]:
  p,f,errors=pair(b,url)
  assert f.evaluate('reads===0 && !out.length && !calls.length')
  assert p.evaluate('send()')
  assert f.evaluate('calls')==['cart']
  assert f.evaluate('out')==[dict(name='Alex',street='Example St\nApt 2',city='Example',postalCode='02001',stateOrProvinceCode='FL',countryCode='US',phone='')]
  assert p.evaluate('sent')==1 and f.evaluate('publicKeys')==['id,type'] and not errors
  p.close()
 print('Desktop, mobile and delayed cart routing passed.')
 p,f,errors=pair(b)
 f.evaluate('native()')
 for setup in ['user=null','user.email="other@example.test"','user.ownerId=88','cart.items=[]','cart.cartId=""','cart.email="other@example.test"',
    'document.querySelector("input").value="other@example.test"','document.querySelector(".ec-store").classList.add("ec-store__checkout-page")',
    'Ecwid.getOwnerId=()=>12']:
  f.evaluate('''()=>{native();window.user={id:77,ownerId:126092259,email:'alex@example.test'};window.cart={cartId:'a',items:[{quantity:1,product:{id:7}}]};'''+setup+'}')
  assert not p.evaluate('send()'),setup
  assert f.evaluate('out.length===0') and p.evaluate('sent===0'),setup
 assert not errors,errors
 p.close()
 print('Signed-out, account mismatch, matching-cart, checkout, empty and wrong store guards passed.')
 for js in ['cart.cartId="different"','user.id=99','document.querySelector("input").value="other@example.test"','Ecwid.OnSetProfile.fire(null)']:
  p,f,errors=pair(b)
  f.evaluate('''()=>{native(); Ecwid.Cart.get=ok=>{if (reads===3){'''+js+''' }ok(cart)}}''')
  assert not p.evaluate('send()') and f.evaluate('out.length===0') and p.evaluate('sent===1'),js
  assert not errors,errors
  p.close()
 print('Pre-write cart/profile changes declined.')
 # Some Ecwid adapters implement Customer.get via OnSetProfile.add. The
 # subscription can replay the same guest or customer before the first write.
 for mobile in [False,True]:
  for guest in [False,True]:
   for delayed in [False,True]:
    url=target.replace('desktop','mobile').replace('/app/store','/app/mobile') if mobile else target
    p,f,errors=pair(b,url,parent.replace('/account','/cart'))
    f.evaluate("""([guest,delayed])=>{
      native(); if(guest)user=null;
      const input=document.querySelector('input');
      input.id='order-contact';input.value='';
      Ecwid.OnSetProfile.add=fn=>{if(delayed)setTimeout(()=>fn(user),0);else fn(user)};
      Ecwid.Customer.get=Ecwid.OnSetProfile.add;
      Ecwid.Cart.setCustomerEmail=(mail,ok)=>{calls.push(mail);input.replaceWith(input.cloneNode(false));ok()};
    }""",[guest,delayed])
    assert p.evaluate("makeCheckout(document.querySelector('iframe')).useAddress(address,'alex@example.test',()=>true,true,true).then(()=>true,()=>false)")
    assert f.evaluate("calls.length===1 && out.length===1 && document.querySelector('input').value==='alex@example.test'")
    assert not errors,errors
    p.close()
 print('First click, initial guest and signed-in profile replay, replacement contact and mobile passed.')
 for setup in ["user={...user,id:88};Ecwid.OnSetProfile.fire(user)", "Ecwid.OnSetProfile.fire({...user,email:'other@example.test'})", "document.querySelector('input').value='other@example.test'", "document.querySelector('input').insertAdjacentHTML('afterend','<input type=email>')"]:
  p,f,errors=pair(b,target,parent.replace('/account','/cart'))
  f.evaluate("""()=>{native();document.querySelector('input').value='';
   Ecwid.Cart.setCustomerEmail=(mail,ok)=>{"""+setup+""";ok()}}""")
  assert not p.evaluate("makeCheckout(document.querySelector('iframe')).useAddress(address,'alex@example.test',()=>true,true,true).then(()=>true,()=>false)")
  assert f.evaluate("out.length===0") and not errors, errors
  p.close()
 print('Account change, edited checkout email and competing fields during email fill blocked.')
 for url,host in [(target.replace('deviceType=desktop','deviceType=desktop&deviceType=mobile'),parent),(target.replace('store?','search?'),parent),(target.replace('TPASection','other'),parent),(target,parent.replace('www.magmahookah','unrelated')),(target,parent.replace('account','checkout'))]:
  p,f,errors=pair(b,url,host)
  assert not p.evaluate('send()') and f.evaluate('reads===0 && out.length===0') and not errors
  p.close()
 print('Origin, route and frame restrictions passed.')
 p,f,errors=pair(b)
 # A different frame cannot initiate the exchange, even on the same host.
 f.evaluate("window.postMessage({type:'mh:shipping-address:1',id:crypto.randomUUID()},location.origin)")
 p.wait_for_timeout(40)
 assert f.evaluate('reads===0 && !out.length')
 # SPA navigation elsewhere during a cart transition prevents address delivery.
 f.evaluate('Ecwid.openPage=()=>setTimeout(native,350)')
 p.evaluate('window.pending=send();true')
 f.wait_for_function('reads>0',timeout=1000)
 p.evaluate('history.pushState({}, "", "/online-store/checkout")')
 assert not p.evaluate('window.pending') and p.evaluate('sent===0') and f.evaluate('out.length===0')
 assert not errors,errors
 p.close()
 print('Wrong sender and route change after handshake declined.')
 p,f,errors=pair(b)
 f.evaluate('native();window.go=false')
 assert not p.evaluate('send()') and f.evaluate('out.length===1')
 f.evaluate('window.go=true')
 assert p.evaluate('Promise.all([send(),send()])')==[True,False] and f.evaluate('out.length===2')
 p.evaluate('window.address.line2="bad\\nvalue"')
 assert not p.evaluate('send()') and f.evaluate('out.length===2') and not errors
 p.close()
 print('Write failures, repeated clicks and unsafe input handling passed.')
if __name__=='__main__':
 with sync_playwright() as pw:
  executable=os.environ.get('CHROMIUM_PATH') or ('/tmp/chromium' if Path('/tmp/chromium').exists() else None)
  browser=pw.chromium.launch(executable_path=executable)
  tests(browser)
  browser.close()
