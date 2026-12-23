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
 const controls='input:not([type=hidden]),select,textarea';
 // Ecwid layers a native select over a text face. Only collapse direct
 // siblings in this exact widget. Independently verify both displayed values.
 function selectPairs(step){
  const pairs=new Map();
  for(const wrapper of step.querySelectorAll('.form-control--select')){
   const face=wrapper.querySelector(':scope > input.form-control__text');
   const select=wrapper.querySelector(':scope > select.form-control__select');
   if(!face||face.type!=='text'||!select||wrapper.querySelectorAll(controls).length!==2)continue;
   pairs.set(face,select);
   pairs.set(select,face);
  }
  return pairs;
 }
 function sameOption(el,accepted,face){
  const selected=normalize(el?.value);
  if(!selected)return false;
  let matches=accepted.includes(selected);
  if(el instanceof HTMLSelectElement){
   const option=el.selectedOptions[0];
   const label=normalize(option?.label);
   if(!label||el.multiple||option.matches(':disabled')||!accepted.includes(label))return false;
   if(face){
    const shown=normalize(face.value);
    if(!accepted.includes(shown)||!face.validity.valid||face.matches('[aria-invalid=true]'))return false;
    // Some native lists use opaque numeric option IDs. A conflicting ISO
    // code always fails; an index requires agreeing names, not just codes.
    if(/^\d+$/.test(selected)&&shown===label&&shown!==accepted[0])matches=true;
   }
  }
  return matches;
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
 function identify(el,face,billing=false){
  const hints=new Set();
  function hint(raw){
   const label=normalize(raw).replace(/\s*\(OPTIONAL\)\s*$/,'');
   const key=label.toLowerCase().replace(/[^a-z0-9]/g,'');
   if(Object.hasOwn(aliases,key))hints.add(aliases[key]);
   if(/^STREET ADDRESS,/.test(label))hints.add('line1');
   if(/^(?:APARTMENT|APT|SUITE|UNIT)\b/.test(label))hints.add('line2');
  }
  for(const node of [el,face].filter(Boolean)){
   const ac=normalize(node.getAttribute('autocomplete')).toLowerCase().split(' ');
   if(ac.includes(billing?'shipping':'billing'))return null;
   hint(ac.at(-1));hint(node.name);hint(node.id);hint(node.placeholder);hint(node.getAttribute('aria-label'));
   for(const id of (node.getAttribute('aria-labelledby')||'').split(/\s+/)){
    if(id)hint(document.getElementById(id)?.textContent);
   }
  }
  if(el.type==='tel'||el.closest('.form-control--type-phone,.ec-form__cell--phone'))hints.add('phone');
  if(!hints.has('first')&&!hints.has('last')&&el.closest('.form-control--type-name,.ec-form__cell-name,.ec-form__cell--name'))hints.add('name');
  if(el.matches('[data-magma-v15-apt],[data-magma-cs14-line-two]'))hints.add('line2');
  for(const label of el.labels||[]){
   if(!label.querySelector('select'))hint(label.textContent);
   else for(const child of label.childNodes)if(child.nodeType===Node.TEXT_NODE)hint(child.nodeValue);
  }
  for(const wrapper of [el.closest('.form-control,.form-control--select'),el.closest('.ec-form__cell')]){
   if(!wrapper||wrapper.querySelectorAll(controls).length!==(face?2:1))continue;
   for(const label of wrapper.querySelectorAll('.form-control__placeholder,.form-control__placeholder-inner,.form-control__label,.ec-form__label,.ec-form__title,.ec-header-h6'))
    hint(label.textContent);
  }
  // The street cell can contain both lines. Require an independent hint
  // for line two, rather than guessing the unit from the element order.
  if(!hints.size&&el.closest('.ec-form__cell--street'))hints.add('line1');
  return hints.size===1?[...hints][0]:null;
 }
 const unitLabel=/^I CONFIRM (?:THAT MY ADDRESS HAS NO APARTMENT, SUITE, OR UNIT NUMBER|THIS ADDRESS DOES NOT HAVE AN APT\s*\/\s*SUITE\s*\/\s*UNIT NUMBER)\.?\s*\*?$/;
 const unitHeading=/^APT\s*\/\s*SUITE\s*\/\s*UNIT CONFIRMATION\s*\*?$/;
 function isUnit(el){
  if(el.parentElement.closest('[hidden],[aria-hidden=true],[inert],.ec-form__cell--autofill-hidden'))return false;
  const aria=normalize(el.getAttribute('aria-label'));
  if(aria&&!unitLabel.test(aria)&&!unitHeading.test(aria))return false;
  const labels=[...el.labels||[]].filter(visible);
  if(labels.some(label=>text(label)&&!unitLabel.test(text(label))&&!unitHeading.test(text(label))))return false;
  if(labels.some(label=>unitLabel.test(text(label)))||(visible(el)&&unitLabel.test(aria)))return true;
  // Some checkout templates place the title one level above the checkbox
  // and show its description as a sibling span, without a <label for>.
  for(let node=el.parentElement;node&&!node.matches('.ec-cart-step--current');node=node.parentElement){
   if(node.querySelectorAll(controls).length!==1||node.querySelector('button,iframe'))break;
   const marked=node.hasAttribute('data-magma-v15-unit');
   if(!marked&&![...node.querySelectorAll('h2,h3,h4,h5,h6,legend,div,span,p,label')].some(
    title=>visible(title)&&unitHeading.test(text(title))))continue;
   const options=[...node.querySelectorAll('[data-magma-v15-unit-label],.form-control__inline-label,label,span,p,div')];
   // The group must contain only the matching title and option. A nearby
   // explanatory sentence must never identify a different checkbox.
   const content=text(node).replace(/^APT\s*\/\s*SUITE\s*\/\s*UNIT CONFIRMATION\s*\*?\s*/,'');
   if(unitLabel.test(content)&&options.some(opt=>visible(opt)&&!opt.querySelector(controls)&&unitLabel.test(text(opt))))return true;
  }
  return false;
 }
 // Locate just the billing street controls. Never touch card fields or
 // interpret a trailing number without a match to the two saved lines.
 window.__mhBillingLines=step=>{
  const fields=[[],[]];
  for(const el of step.querySelectorAll('input[type=text],input:not([type])')){
   if(!visible(el)||disabled(el)||el.readOnly||el.closest('[aria-invalid=true],[aria-busy=true]'))continue;
   const token=normalize(el.autocomplete).split(' ').at(-1);
   const labels=[el.placeholder,el.getAttribute('aria-label'),...[...el.labels||[]].map(l=>l.textContent),
    ...[...el.closest('.form-control')?.querySelectorAll('.form-control__placeholder,.form-control__label,.form-control__placeholder-inner')||[]].map(l=>l.textContent)].map(normalize);
   if(token==='ADDRESS-LINE1'||labels.some(v=>/^STREET ADDRESS(?:,|$)/.test(v)))fields[0].push(el);
   if(token==='ADDRESS-LINE2'||labels.some(v=>/^(?:APARTMENT|APT|SUITE|UNIT)\b/.test(v)))fields[1].push(el);
  }
  if(fields.every(a=>a.length===1)&&fields[0][0]!==fields[1][0]&&!fields[1][0].value.trim())return fields.flat();
 };
 window.__mhBillingContact=step=>{
  const fields=Object.create(null);
  for(const el of step.querySelectorAll('input[type=text],input[type=tel],input[type=number],input:not([type])')){
   if(!visible(el)||disabled(el)||el.closest('.ec-payment-details,[data-magma-pay-theme-submit]')||
      /(?:^| )cc-/i.test(el.autocomplete))continue;
   let key=identify(el,null,true);
   if(!key){
    const cell=el.closest('.ec-form__cell');
    if(cell?.matches('.ec-form__cell--zip,.ec-form__cell--postal-code'))key='zip';
    if(cell?.matches('.ec-form__cell--city'))key='city';
   }
   if(!['name','line1','line2','phone','city','zip'].includes(key))continue;
   if(fields[key])return null;
   fields[key]=el;
  }
  if(!['name','phone','line1','line2','city','zip'].every(k=>fields[k]))return null;
  const read=k=>normalize(fields[k].value);
  return [read('name'),read('phone').replace(/\D/g,'').replace(/^1(?=\d{10}$)/,''),
   normalize(read('line1')+' '+read('line2')),read('city'),read('zip').replace(/[ -]/g,'')];
 };
 window.__mhDeliveryFields=(step,person,inspectJoined=false)=>{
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
  const fields=Object.create(null),pairs=selectPairs(step);
  let unit=null;
  for(const el of step.querySelectorAll(controls)){
   if(pairs.has(el)&&el instanceof HTMLInputElement)continue;
   const face=pairs.get(el);
   const check=el.type==='checkbox';
   const unitField=check&&isUnit(el);
   if(!visible(el)&&!(check&&([...el.labels||[]].some(visible)||unitField))){
    if(!el.disabled&&el.required&&!el.validity.valid)return null;
    continue;
   }
   if(disabled(el)||el.closest('.ec-cart-step--current')!==step)return null;
   if(unitField){
    if(unit||el.indeterminate||el.validity.customError)return null;
    unit=el;
    continue;
   }
   if(!el.validity.valid||(el.getAttribute('aria-required')==='true'&&!normalize(el.value)))return null;
   if(check){if(!el.checked||el.indeterminate)return null;continue;}
   if(!['text','textarea','tel','select-one','number'].includes(el.type))return null;
   const key=identify(el,face);
   if(!key||fields[key]||(face&&key!=='country'&&key!=='state'))return null;
   fields[key]=el;
  }
  const value=key=>normalize(fields[key]?.value);
  if(fields.name?(fields.first||fields.last||value('name')!==normalize(person.name)):
    (!value('first')||!value('last')||value('first')+' '+value('last')!==normalize(person.name)))return null;
  if(!fields.line1||!fields.line2||value('city')!==normalize(person.city))return null;
  const zip=postal(normalize(person.postalCode),country);
  const number=phone(normalize(person.phone),country);
  if(!zip||postal(value('zip'),country)!==zip)return null;
  const countries=[country];
  if(country==='US')countries.push('UNITED STATES','UNITED STATES OF AMERICA');
  else if(country==='CA')countries.push('CANADA');
  const states=[state];
  if(regionName)states.push(regionName);
  if(!sameOption(fields.country,countries,pairs.get(fields.country))||
     !sameOption(fields.state,states,pairs.get(fields.state)))return null;
  // A single-line input can flatten the saved street and unit on mount.
  // Recognize only the exact two saved lines, never guess a numeric suffix.
  // This result cannot be used to continue or confirm absence of a unit.
  if(inspectJoined&&lines.length===2&&!unit?.checked&&!value('line2')&&
     value('line1')===normalize(lines.join(' '))&&
     [fields.line1,fields.line2].every((el,i)=>el instanceof HTMLInputElement&&el.type==='text'&&
      !el.readOnly&&el.getAttribute('aria-readonly')!=='true'&&(el.maxLength<0||lines[i].length<=el.maxLength))){
   return {joined:[fields.line1,fields.line2]};
  }
  if(!number||phone(value('phone'),country)!==number)return null;
  if(value('line1')!==normalize(lines[0])||value('line2')!==normalize(lines[1])||
     Boolean(unit)!==(lines.length===1))return null;
  return {button,unit};
 };
})();
