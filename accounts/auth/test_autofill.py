"""Check the built sign-in fields with Chromium's forced autofill state."""
import os
from playwright.sync_api import sync_playwright
import test_client as t

with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'),args=['--host-resolver-rules=MAP * ~NOTFOUND'])
    for width in (390,1200):
        f=t.MockStore(b,width,google=True)
        p=f.page
        t.fill(p,username='demo',password='SampleOnly')
        c=p.context.new_cdp_session(p)
        c.send('DOM.enable')
        c.send('CSS.enable')
        c.send('DOM.getDocument',{'depth':-1,'pierce':True})
        for name in ('username','password'):
            field=p.locator('input[name='+name+']')
            ref=c.send('Runtime.evaluate',{'expression':f'document.querySelector("main").shadowRoot.querySelector("input[name={name}]")'})['result']['objectId']
            node=c.send('DOM.requestNode',{'objectId':ref})['nodeId']
            c.send('CSS.forcePseudoState',{'nodeId':node,'forcedPseudoClasses':['autofill']})
            field.hover()
            field.focus()
            style=field.evaluate('(el)=>{let s=getComputedStyle(el);return [s.boxShadow,s.webkitTextFillColor,s.outlineStyle]}')
            print(width,name,style)
            assert 'rgb(16, 15, 20)' in style[0] and 'inset' in style[0]
            assert style[1]=='rgb(247, 245, 248)' and style[2]!='none'
        f.close()
    b.close()
