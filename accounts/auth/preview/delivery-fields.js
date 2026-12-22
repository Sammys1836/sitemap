// Read-only comparison. A missing or unfamiliar control leaves the shopper in
// the full native form. Never infer a no-unit confirmation from an empty line.
;(()=>{
 'use strict';
 const normalize=value=>typeof value==='string'?value.normalize('NFC').trim().replace(/\s+/gu,' ').toUpperCase():'';
 const visible=el=>!!el?.getClientRects().length&&getComputedStyle(el).visibility==='visible'&&
  !el.closest('[hidden],[aria-hidden="true"],[inert],.ec-form__cell--autofill-hidden');
 const disabled=el=>el.matches(':disabled')||!!el.closest('[aria-disabled="true"],.form-control--disabled,.form-control--loading');
 const text=el=>normalize(el?.textContent);
 const regions={
  US:{AL:'Alabama',AK:'Alaska',AZ:'Arizona',AR:'Arkansas',CA:'California',CO:'Colorado',CT:'Connecticut',
   DE:'Delaware',DC:'District of Columbia',FL:'Florida',GA:'Georgia',HI:'Hawaii',ID:'Idaho',IL:'Illinois',
   IN:'Indiana',IA:'Iowa',KS:'Kansas',KY:'Kentucky',LA:'Louisiana',ME:'Maine',MD:'Maryland',MA:'Massachusetts',
   MI:'Michigan',MN:'Minnesota',MS:'Mississippi',MO:'Missouri',MT:'Montana',NE:'Nebraska',NV:'Nevada',
   NH:'New Hampshire',NJ:'New Jersey',NM:'New Mexico',NY:'New York',NC:'North Carolina',ND:'North Dakota',
   OH:'Ohio',OK:'Oklahoma',OR:'Oregon',PA:'Pennsylvania',RI:'Rhode Island',SC:'South Carolina',
   SD:'South Dakota',TN:'Tennessee',TX:'Texas',UT:'Utah',VT:'Vermont',VA:'Virginia',WA:'Washington',
   WV:'West Virginia',WI:'Wisconsin',WY:'Wyoming',PR:'Puerto Rico',GU:'Guam',VI:'U.S. Virgin Islands',
   AS:'American Samoa',MP:'Northern Mariana Islands'},
  CA:{AB:'Alberta',BC:'British Columbia',MB:'Manitoba',NB:'New Brunswick',NL:'Newfoundland and Labrador',
   NS:'Nova Scotia',NT:'Northwest Territories',NU:'Nunavut',ON:'Ontario',PE:'Prince Edward Island',
   QC:'Quebec',SK:'Saskatchewan',YT:'Yukon'}
 };
 function sameOption(el,accepted){
  const selected=normalize(el?.value);
  if(!selected||!accepted.includes(selected))return false;
  if(el instanceof HTMLSelectElement){
   const option=el.selectedOptions[0];
   const label=normalize(option?.label);
   if(!label||el.multiple||option.matches(':disabled')||!accepted.includes(label))return false;
  }
  return true;
 }
 function phone(value,country){
  if(!/^\+?[\d ().-]+$/.test(value))return '';
  const digits=value.replace(/\D/g,'');
  if(country==='US'||country==='CA'){
   if(value.startsWith('+')&&!/^1\d{10}$/.test(digits))return '';
   return /^1?\d{10}$/.test(digits)?digits.slice(-10):'';
  }
  return /^\d{7,15}$/.test(digits)?digits:'';
 }
 function postal(value,country){
  if(country==='US')return /^\d{5}(?:-?\d{4})?$/.test(value)?value.replace('-',''):'';
  if(country==='CA')return /^[A-Z]\d[A-Z] ?\d[A-Z]\d$/.test(value)?value.replace(' ',''):'';
  return value;
 }
 const aliases={
  name:'name',fullname:'name',customername:'name',firstandlastname:'name',
  firstname:'first',givenname:'first',lastname:'last',familyname:'last',
  phone:'phone',phonenumber:'phone',tel:'phone',telnational:'phone',
  address:'line1',address1:'line1',addressline1:'line1',street:'line1',street1:'line1',streetaddress:'line1',
  address2:'line2',addressline2:'line2',street2:'line2',apartment:'line2',suite:'line2',unit:'line2',
  city:'city',addresslevel2:'city',state:'state',stateorprovince:'state',stateorprovincecode:'state',
  province:'state',region:'state',stateprovince:'state',addresslevel1:'state',statecode:'state',
  zip:'zip',zipcode:'zip',postalcode:'zip',ziporpostalcode:'zip',zippostalcode:'zip',ziporzip4:'zip',
  country:'country',countrycode:'country',countryname:'country'
 };
 function identify(el){
  const hints=new Set();
  function hint(raw){
   const label=normalize(raw).replace(/\s*\(OPTIONAL\)\s*$/,'');
   const key=label.toLowerCase().replace(/[^a-z0-9]/g,'');
   if(Object.hasOwn(aliases,key))hints.add(aliases[key]);
   if(/^STREET ADDRESS,/.test(label))hints.add('line1');
   if(/^(?:APARTMENT|APT|SUITE|UNIT)\b/.test(label))hints.add('line2');
  }
  const ac=el.autocomplete?.split(/\s+/)||[];
  if(ac.includes('billing'))return null;
  hint(ac.at(-1));hint(el.name);hint(el.id);hint(el.placeholder);hint(el.getAttribute('aria-label'));
  if(el.type==='tel')hints.add('phone');
  if(el.matches('[data-magma-v15-apt],[data-magma-cs14-line-two]'))hints.add('line2');
  for(const label of el.labels||[]){
   if(!label.querySelector('select'))hint(label.textContent);
   else for(const child of label.childNodes)if(child.nodeType===Node.TEXT_NODE)hint(child.nodeValue);
  }
  for(const wrapper of [el.closest('.form-control'),el.closest('.ec-form__cell')]){
   if(!wrapper||wrapper.querySelectorAll('input:not([type=hidden]),textarea,select').length!==1)continue;
   for(const label of wrapper.querySelectorAll('.form-control__placeholder,.form-control__label,.ec-form__label,.ec-form__title'))
    hint(label.textContent);
  }
  return hints.size===1?[...hints][0]:null;
 }
 const unitLabel=/^I CONFIRM (?:THAT MY ADDRESS HAS NO APARTMENT, SUITE, OR UNIT NUMBER|THIS ADDRESS DOES NOT HAVE AN APT\s*\/\s*SUITE\s*\/\s*UNIT NUMBER)\.?\s*\*?$/;
 function isUnit(el){
  const group=el.closest('[data-magma-v15-unit],.ec-form__cell');
  const labels=[...el.labels||[]];
  if(group&&group.querySelectorAll('input[type=checkbox]').length===1&&
     (group.hasAttribute('data-magma-v15-unit')||[...group.querySelectorAll('h3,h4,legend,.ec-form__title')].some(
       node=>/^APT\s*\/\s*SUITE\s*\/\s*UNIT CONFIRMATION$/.test(text(node)))))
   labels.push(...group.querySelectorAll('[data-magma-v15-unit-label],.form-control__inline-label'));
  return labels.some(label=>unitLabel.test(text(label)))||unitLabel.test(normalize(el.getAttribute('aria-label')));
 }
 window.__mhDeliveryFields=(step,person)=>{
  if(!(step instanceof HTMLElement)||step.ownerDocument!==document||!person||
     !step.matches('.ec-store__checkout-page .ec-cart-step--address.ec-cart-step--current')||
     step.matches('.ec-cart-step--done,.ec-cart-step--empty,.ec-cart-step--payment,.ec-cart-step--delivery,.ec-cart-step--confirmation')||
     !visible(step)||step.closest('[aria-busy=true]')||document.querySelectorAll('.ec-store__checkout-page .ec-cart-step--current').length!==1)return null;
  const lines=typeof person.street==='string'?person.street.split(/\r?\n/):[];
  if(!lines.length||lines.length>2||lines.some(line=>!normalize(line)))return null;
  const country=normalize(person.countryCode),state=normalize(person.stateOrProvinceCode);
  if(!/^[A-Z]{2}$/.test(country)||!state||!normalize(person.name)||!normalize(person.city))return null;
  const regionName=normalize(regions[country]?.[state]);
  if(regions[country]&&!regionName)return null;
  const blocked='iframe,[role=alert],.form-control--error,[aria-invalid=true],[aria-busy=true],[data-magma-v15-invalid],'+
   '[data-magma-v15-invalid-input],.ec-cart-step__error,.ec-form__error,[role=checkbox]:not(input),[role=radio]:not(input)';
  if([...step.querySelectorAll(blocked)].some(visible))return null;
  const actions=[...step.querySelectorAll('.ec-form__row--continue button')].filter(visible);
  const button=actions[0],next=/^CONTINUE(?: TO SHIPPING(?: METHOD)?)?$/;
  if(actions.length!==1||!button.matches('.form-control__button')||disabled(button)||button.type==='reset'||
     !next.test(text(button))||(button.hasAttribute('aria-label')&&!next.test(normalize(button.getAttribute('aria-label')))))return null;
  const fields=Object.create(null);
  let unit=null;
  for(const el of step.querySelectorAll('input:not([type=hidden]),select,textarea')){
   const check=el.type==='checkbox';
   if(!visible(el)&&!(check&&[...el.labels||[]].some(visible))){
    if(!el.disabled&&el.required&&!el.validity.valid)return null;
    continue;
   }
   if(disabled(el)||el.closest('.ec-cart-step--current')!==step)return null;
   if(check&&isUnit(el)){
    if(unit||el.indeterminate||el.validity.customError)return null;
    unit=el;
    continue;
   }
   if(!el.validity.valid||(el.getAttribute('aria-required')==='true'&&!normalize(el.value)))return null;
   if(check){if(!el.checked||el.indeterminate)return null;continue;}
   if(!['text','textarea','tel','select-one','number'].includes(el.type))return null;
   const key=identify(el);
   if(!key||fields[key])return null;
   fields[key]=el;
  }
  const value=key=>normalize(fields[key]?.value);
  if(fields.name?(fields.first||fields.last||value('name')!==normalize(person.name)):
    (!value('first')||!value('last')||value('first')+' '+value('last')!==normalize(person.name)))return null;
  if(!fields.line2||value('line1')!==normalize(lines[0])||value('line2')!==normalize(lines[1])||
     value('city')!==normalize(person.city)||Boolean(unit)!==(lines.length===1))return null;
  const zip=postal(normalize(person.postalCode),country);
  const number=phone(normalize(person.phone),country);
  if(!zip||postal(value('zip'),country)!==zip||!number||phone(value('phone'),country)!==number)return null;
  const countries=[country];
  if(country==='US')countries.push('UNITED STATES','UNITED STATES OF AMERICA');
  else if(country==='CA')countries.push('CANADA');
  const states=[state];
  if(regionName)states.push(regionName);
  if(!sameOption(fields.country,countries)||!sameOption(fields.state,states))return null;
  return {button,unit};
 };
})();
