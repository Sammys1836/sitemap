"""Offline comparison of synthetic checkout forms. No network, accounts or cart writes."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

source = Path(__file__).with_name('preview').joinpath('delivery-fields.js').read_text()
person = dict(name='Test Person', street='12 Example Ave', phone='+1 (617) 555-0147',
              countryCode='US', stateOrProvinceCode='MA', postalCode='02108-0001', city='Boston')
markup = """
<main class="ec-store ec-store__checkout-page">
<section class="ec-cart-step ec-cart-step--address ec-cart-step--current">
 <div class="ec-cart-step__wrap"><h2>Shipping &amp; Delivery</h2>
 <form class="ec-form">
 <label>Country<select autocomplete="shipping country" id="cc"><option value="US">United States</option></select></label>
 <label>First And Last Name<input required id="recipient" autocomplete="shipping name" value="Test Person"></label>
 <label>Phone<input required type="tel" id="phone" value="617-555-0147"></label>
 <div class="form-control"><span class="form-control__placeholder">Street Address, P.O. Box, Company Name, C/O</span>
 <input required id="line" value="12 Example Ave"></div>
 <input data-magma-v15-apt id="apartment" aria-label="Apartment, Suite, Unit #">
 <section data-magma-v15-unit><h3>Apt / Suite / Unit Confirmation</h3>
 <label><input id="none" type="checkbox">I confirm this address does not have an Apt/Suite/Unit number.</label></section>
 <input required placeholder="City" id="city" value="Boston">
 <input required id="code" placeholder="ZIP Or ZIP+4" value="021080001">
 <select required id="region" autocomplete="shipping address-level1"><option value="MA">Massachusetts</option></select>
 <div class="ec-form__row--continue"><button class="form-control__button">Continue</button></div>
 </form></div>
</section></main>"""

with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'),
                           args=['--host-resolver-rules=MAP * ~NOTFOUND'])
    for width in [280, 390, 980]:
        p = b.new_page(viewport=dict(width=width, height=720))
        p.route('**/*', lambda r: r.abort())
        p.set_content('<!doctype html><body></body>')
        p.add_script_tag(content=source)
        p.evaluate("""([html, profile]) => {
          window.fixture=html; window.customer=profile;
          window.events=0;
          for(const name of ['input','click','change','submit','invalid'])
            document.addEventListener(name,ev=>{ev.preventDefault();events++},true);
        }""", [markup,person])

        def check(setup='', expected=None):
            actual = p.evaluate("""()=>{
              document.body.innerHTML=fixture;
              const step=document.querySelector('section'), user={...customer};
              const find=sel=>step.querySelector(sel), button=find('button'), none=find('#none');
              """ + setup + """
              const before=document.body.innerHTML, forms=new FormData(document.querySelector('form'));
              const observer=new MutationObserver(()=>{});
              observer.observe(document.body,{attributes:true,subtree:true,childList:true,characterData:true});
              const result=window.__mhDeliveryFields(step,user,true);
              const touched=observer.takeRecords().length;
              observer.disconnect();
              if(events||touched||before!==document.body.innerHTML||
                JSON.stringify([...new FormData(document.querySelector('form'))])!==JSON.stringify([...forms]))
                throw Error('The helper must be read only');
              if(result===null)return null;
              if(result.joined){
                if(result.button||result.unit||result.joined[0]!==find('#line')||result.joined[1]!==find('#apartment')
                   ||window.__mhDeliveryFields(step,user)!==null)throw Error('Joined values cannot authorize delivery');
                return 'joined';
              }
              if(result.button!==button||result.unit!==null&&result.unit!==none)throw Error('Unexpected control');
              return result.unit===null?'filled':result.unit.checked?'confirmed':'needs confirmation';
            }""")
            assert actual==expected,(width,setup,actual,expected)

        check('', 'needs confirmation')
        check("none.checked=true", 'confirmed')
        check('''const group=none.closest('section');group.removeAttribute('data-magma-v15-unit');
          group.className='ec-form__cell';const label=none.parentElement;
          label.replaceWith(none);none.insertAdjacentHTML('afterend','<span class="form-control__inline-label">'+label.textContent+'</span>');''','needs confirmation')
        check("none.required=true", 'needs confirmation')
        check("find('#cc').removeAttribute('autocomplete')", 'needs confirmation')
        check("none.parentElement.lastChild.data='I confirm that my address has no apartment, suite, or unit number.'", 'needs confirmation')
        check("button.innerText='Continue To Shipping Method';find('#line').value=' 12 EXAMPLE   ave '", 'needs confirmation')
        check("""find('#recipient').parentElement.outerHTML=
          '<input autocomplete="given-name" value="Test"><input autocomplete="family-name" value="Person">'""", 'needs confirmation')
        with_unit = """user.street+='\\nUnit 7';find('#apartment').value='Unit 7';
          none.closest('section').hidden=true;"""
        check(with_unit, 'filled')
        check(with_unit+"find('#apartment').value='Unit 17'")
        check(with_unit+"none.closest('section').hidden=false")
        check("""find('#cc').innerHTML='<option value=CA>Canada</option>';user.countryCode='CA';
          find('#region').innerHTML='<option value=ON>Ontario</option>';user.stateOrProvinceCode='ON';
          find('#code').value='A1A 1A1';user.postalCode='A1A1A1'""", 'needs confirmation')
        # Ecwid's displayed country/state face and native select occupy one
        # control. The custom unit title and option can be sibling blocks.
        storefront = """
          function pair(sel, title, display, code) {
            const old=find(sel);
            const host=old.closest('label')||old;
            host.outerHTML='<div class="ec-form__cell">'+
              '<div class="form-control form-control--select form-control--label">'+
              '<div class="form-control__label"><span>'+title+'</span></div>'+
              '<input class="form-control__text" readonly value="'+display+'">'+
              '<select id="'+sel.slice(1)+'" class="form-control__select" required>'+
              '<option value="'+code+'">'+display+'</option></select></div></div>';
          }
          pair('#cc','Country','United States','US');
          pair('#region','State','Massachusetts','MA');
          find('#recipient').parentElement.outerHTML=
            '<div class="ec-form__cell ec-form__cell-name"><div class="form-control form-control--type-name">'+
            '<input class="form-control__text" required value="Test Person"></div></div>';
          find('#phone').parentElement.outerHTML=
            '<div class="ec-form__cell ec-form__cell--phone"><div class="form-control form-control--type-phone">'+
            '<input class="form-control__text" value="6175550147"></div></div>';
          const street=find('#line').parentElement;
          street.className='ec-form__cell ec-form__cell--street';
          street.querySelector('span').remove();
          street.append(find('#apartment'));
          const group=none.closest('section');
          group.removeAttribute('data-magma-v15-unit');
          group.innerHTML='<div class="ec-header-h6"><span>Apt / Suite / Unit Confirmation</span></div>'+
            '<div class="ec-form__cell"><div class="form-control form-control--checkbox">'+
            '<span class="form-control__inline-label"><span>I confirm this address does not have an Apt/Suite/Unit number.</span></span>'+
            '</div></div>';
          find('.form-control--checkbox').prepend(none);
          const row=button.closest('.ec-form__row--continue');
          find('form').after(row);
        """
        check(storefront,'needs confirmation')
        joined = """user.street+='\\n3201';find('#line').value+=' 3201';
          user.name='test person';user.city='north example beach';find('#city').value='North Example Beach';
          user.stateOrProvinceCode='FL';find('#region').innerHTML='<option value="FL">Florida</option>';"""
        check(joined,'joined')
        check(joined+storefront.replace('Massachusetts','Florida').replace("'MA'","'FL'"),'joined')
        check(joined+"none.closest('section').hidden=true",'joined')
        for change in [
            "find('#line').value+='0'", "find('#line').value='12 Wrong Ave 3201'",
            "find('#apartment').value='3201'", "find('#apartment').value='41'",
            "find('#apartment').readOnly=true", "find('#line').readOnly=true",
            "find('#line').disabled=true", "find('#apartment').maxLength=3",
            "find('#city').value='Wrong City'", "find('#recipient').value='Other Person'",
            "none.checked=true", "none.disabled=true", "button.innerText='Pay'",
            "user.street='12 Example Ave'", "user.street+='\\nA'",
        ]:
            check(joined+change)
        check(storefront+"none.checked=true;find('.form-control__text').disabled=true;",'confirmed')
        check(storefront+"""find('#cc').options[0].value='229';find('#region').options[0].value='13';
          none.style.opacity='0';""",'needs confirmation')
        check(storefront+"""find('#cc').previousElementSibling.setAttribute('aria-hidden','true');
          find('#region').options[0].value='13';none.style.display='none';""",'needs confirmation')
        check(storefront+"""find('.ec-form__cell-name').outerHTML=
          '<div class="ec-form__cell"><div class="ec-header-h6"><span>First And Last Name</span></div>'+
          '<input value="Test Person"></div>';""",'needs confirmation')
        for change in [
            "find('#cc').previousElementSibling.value='Canada'",
            "find('#cc').previousElementSibling.value=''",
            "find('#region').previousElementSibling.value='New York'",
            "find('#region').options[0].value='FL'",
            "find('#cc').options[0].value='CA'",
            "find('#cc').options[0].value='unknown'",
            "find('#region').options[0].value='8';find('#region').options[0].label='New York'",
            "find('#region').options[0].value='8';find('#region').previousElementSibling.value='MA'",
            "find('#region').options[0].value='8';find('#region').previousElementSibling.remove()",
            "find('#region').disabled=true", "find('#cc').options[0].disabled=true",
            "find('#region').previousElementSibling.setAttribute('autocomplete','billing address-level1')",
            "find('#cc').parentElement.append(find('#cc').cloneNode(true))",
            "find('#cc').parentElement.append(find('#cc').previousElementSibling.cloneNode())",
            "find('.form-control__inline-label').textContent='I want to subscribe'",
            "find('.ec-header-h6').textContent='Newsletter'",
            "none.setAttribute('aria-label','Subscribe to newsletter')",
            "none.after(none.cloneNode())", "none.after('Other consent')",
            "none.parentElement.hidden=true", "none.closest('section').hidden=true",
        ]:
            check(storefront+change)
        for setup in [
            "step.classList.remove('ec-cart-step--current')",
            "step.classList.add('ec-cart-step--payment')",
            "step.classList.replace('ec-cart-step--address','ec-cart-step--delivery')",
            "step.after(step.cloneNode(true))", "step.hidden=true", "button.hidden=true", "button.disabled=true",
            "none.required=true;button.disabled=true", "none.checked=true;button.disabled=true",
            "button.innerText='Place Order'", "button.after(button.cloneNode(true))",
            "button.setAttribute('aria-label','Go To Payment')", "button.classList.remove('form-control__button')",
            "find('#cc').remove()", "find('#cc').options[0].label='Canada'", "find('#region').options[0].value='FL'",
            "user.stateOrProvinceCode='';find('#region').required=false;find('#region').options[0].value=''",
            "find('#region').required=false;find('#region').options[0].value=''",
            "find('#region').required=false;find('#region').options[0].label='  '",
            "find('#region').outerHTML='<input autocomplete=address-level1 value=\"  \">'",
            "user.stateOrProvinceCode='QQ';find('#region').outerHTML='<input autocomplete=address-level1 value=QQ>'",
            "find('#phone').value='+6175550147'",
            "find('#phone').value='6175550100'", "find('#phone').remove()", "find('#recipient').value='Other Person'",
            "find('#city').value=''", "find('#city').value='Providence'", "find('#code').value='21080001'",
            "find('#line').value='12 Other Ave'", "find('#line').after(find('#line').cloneNode())",
            "find('#line').setCustomValidity('invalid')", "find('#city').setAttribute('autocomplete','billing address-level2')",
            "find('#city').setAttribute('aria-invalid','true')", "find('#city').hidden=true",
            "user.street+='\\nUnit 1'", "find('#apartment').value='B'", "find('#apartment').remove()",
            "none.remove()", "none.indeterminate=true", "none.disabled=true", "none.parentElement.hidden=true",
            "none.parentElement.lastChild.data='Join mailing list'", "none.parentElement.after(none.parentElement.cloneNode(true))",
            "step.insertAdjacentHTML('beforeend','<label><input type=checkbox>Terms</label>')",
            "step.insertAdjacentHTML('beforeend','<input required>')", "step.insertAdjacentHTML('beforeend','<iframe></iframe>')",
            "step.insertAdjacentHTML('beforeend','<div role=alert>Error</div>')"
        ]:
            check(setup)
        print('PASS native delivery field comparison, confirmation, ambiguity and read-only checks',width)
        p.close()
    b.close()
