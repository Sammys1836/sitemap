export function incompletePhone(country,phone){
 if(!['US','CA'].includes(country?.trim().toUpperCase()))return false;
 const value=phone?.trim()||'';
 return !/^\+?[\d ().-]+$/.test(value)||!(value.startsWith('+')?/^1[2-9]\d{9}$/:/^1?[2-9]\d{9}$/).test(value.replace(/\D/g,''));
}
export function checkPhone(form){
 const {phone,country}=form.elements;
 const alert=form.querySelector('[role=alert]');
 const value=phone.value.trim();
 const digits=value.replace(/\D/g,'');
 // A profile has no country selector. Accept explicit international numbers.
 const international=!country&&value.startsWith('+')&&!digits.startsWith('1');
 const invalid=international?!(/^\+[\d ().-]+$/.test(value)&&/^[2-9]\d{6,14}$/.test(digits)):
  incompletePhone(country?.value??'US',value);
 if(!invalid){
  if(alert.dataset.phoneError===alert.textContent)alert.textContent='';
  delete alert.dataset.phoneError;
  phone.removeAttribute('aria-invalid');
  return true;
 }
 const count=digits.length-(digits.startsWith('1')?1:0);
 const detail=count>=0&&count<10?' You entered '+count+(count===1?' digit.':' digits.'):
  ' Use only the area code and number, with an optional +1.';
 alert.dataset.phoneError=alert.textContent=international?'Enter the complete international number with its country code.':
  'Enter a 10-digit phone number, including the area code.'+(digits.startsWith('1')?' The country code 1 does not count.':'')+detail;
 phone.setAttribute('aria-invalid','true');
 return false;
}
export const star='<span class="req" aria-hidden="true"> *</span>';
export const hasUnitConfirmation=a=>!!a&&!a.line2?.trim()&&typeof a.no_unit_confirmed_at==='string'&&Number.isFinite(Date.parse(a.no_unit_confirmed_at));
const locationFields=['line1','line2','city','state','zip','country'];
const folded=value=>value.trim().toLowerCase();
export const sameLocation=(a,b)=>!!a&&!!b&&locationFields.every(key=>folded(a[key]||'')===folded(b[key]||''));
export function unitCheck(filled,confirmed=false){
 const hidden=filled||confirmed;
 return '<label class="wide check noUnit" '+(hidden?'hidden':'')+'><input type="checkbox" data-unit '+(confirmed?'data-saved-unit ':'')+(hidden?'disabled':'required')+'><span>I confirm this address does not have an Apt/Suite/Unit number.'+star+'</span></label>';
}
const textFields=new Set(['first_name','last_name','display_name','recipient','label',...locationFields]);
// Format the actual form values, including identity provider and saved values.
// Never change credentials, handles, email addresses or phone numbers.
export function properField(key,value,typing=false){
 if(!textFields.has(key)||typeof value!=='string')return value;
 if(key==='country'||key==='zip'||(key==='state'&&value.trim().length===2))return value.toUpperCase();
 return value.replace(/[\p{L}\p{M}\d]+/gu,part=>{
  if(/^\d+(st|nd|rd|th)$/i.test(part))return part.toLowerCase();
  if(/^(?:NE|NW|SE|SW|USA|US|PO|RR|II|III|IV|LLC|DC)$/i.test(part))return part.toUpperCase();
  if(/\d/.test(part)&&(key==='line2'||/^\d+[a-z]$|^[a-z]\d+[a-z]?$/i.test(part)))return part.toUpperCase();
  // Keep deliberate internal capitals in names such as McDonald and DriveCare.
  // While entering one letter at a time the final syllable can still be empty.
  const initial=part.replace(/^\p{Ll}/u,c=>c.toUpperCase());
  if(/^\p{Lu}\p{Ll}+(?:\p{Lu}\p{Ll}+)+$/u.test(initial)||(typing&&/^\p{Lu}\p{Ll}+(?:\p{Lu}\p{Ll}+)*\p{Lu}$/u.test(initial)))return initial;
  return part.toLowerCase().replace(/^\p{L}/u,c=>c.toUpperCase());
 });
}
function tidy(el,final=false,typing=false){
 if(!textFields.has(el.name))return;
 const value=properField(el.name,final?el.value.trim():el.value,typing);
 if(value===el.value)return;
 const start=el.selectionStart,end=el.selectionEnd,direction=el.selectionDirection;
 el.value=value;
 if(!final&&start!==null)el.setSelectionRange(start,end,direction);
}
export function bindForms(scope){
 function sync(form,reset=false){
  const check=form.querySelector('[data-unit]');if(!check)return;
  const filled=!!form.elements.line2.value.trim();
  const saved=check.hasAttribute('data-saved-unit')&&locationFields.every(name=>{
   const input=form.elements[name];return input&&folded(input.value)===folded(input.defaultValue);
  });
  const hide=filled||saved;
  if(hide||reset)check.checked=false;
  check.disabled=hide;check.required=!hide;check.closest('label').hidden=hide;
 }
 function changed(e){
  const el=e.target;if(!el.form||e.isComposing)return;
  el.setCustomValidity('');
  tidy(el,e.type==='change',e.inputType==='insertText'&&e.data?.length===1);
  if(['address','profile'].includes(el.form.dataset.key)&&['phone','country'].includes(el.name)&&el.form.querySelector('[data-phone-error]'))checkPhone(el.form);
  if(locationFields.includes(el.name))sync(el.form,true);
 }
 scope.addEventListener('input',changed);
 scope.addEventListener('change',changed);
 scope.addEventListener('compositionend',changed);
 scope.addEventListener('focusout',e=>{if(e.target.matches('input'))tidy(e.target,true)});
 scope.addEventListener('submit',e=>{
  const f=e.target;
  for(const el of f.querySelectorAll('input:not([type=password])')){
   tidy(el,true);
   if(el.required&&el.type!=='checkbox'&&!el.value.trim())el.setCustomValidity('Please complete this field.');
  }
  sync(f);
  if(!f.reportValidity()){e.preventDefault();e.stopImmediatePropagation();}
 },true);
}
export function googlePicture(user){
 const g=user?.identities?.find(i=>i.provider==='google')?.identity_data;
 const m=user?.app_metadata?.providers?.includes('google')?user.user_metadata:null;
 try{
  const u=new URL(g?.picture||g?.avatar_url||m?.picture||m?.avatar_url);
  if(u.protocol==='https:'&&/^lh\d+\.googleusercontent\.com$/.test(u.hostname)&&!u.username&&!u.password&&!u.port)return u.href;
 }catch{}
 return '';
}
export function photoControls(google,offline=false){
 return '<div class="photoBox"><div class="avatar"> </div><div><h3>Profile Picture</h3><p class="desc">'+(offline?'Sample account · Google photo available after Google sign-in.':google?'Your Google photo is used unless you choose another picture.':'Choose a photo or keep your initials.')+'</p><div class="buttons"><button type="button" class="outline mini" data-photo-pick>Choose Photo</button><input hidden type="file" accept="image/jpeg,image/png,image/webp" aria-label="Profile Picture"><button type="button" class="text" data-photo-clear>'+ (google?'Use Google Photo':'Remove Photo')+'</button></div><small>JPG, PNG or WebP up to 5 MB · '+(offline?'Preview only':'Saved to your account')+'</small><p class="photoMsg" aria-live="polite"></p></div></div>';
}
export function paint(scope,url,name,custom){
 for(const a of scope.querySelectorAll('.avatar')){
  a.textContent=(name||'Account').trim().split(/\s+/).slice(0,2).map(x=>x[0]).join('').toUpperCase();
  if(!url)continue;
  const img=document.createElement('img');img.alt='';img.referrerPolicy='no-referrer';
  img.onerror=()=>img.remove();img.src=url;a.append(img);
 }
 for(const b of scope.querySelectorAll('[data-photo-clear]'))b.hidden=!custom;
}
export function bindPhotos(scope,write){
 scope.addEventListener('click',e=>{
  const box=e.target.closest('.photoBox');if(!box)return;
  if(e.target.closest('[data-photo-pick]'))box.querySelector('input').click();
  if(e.target.closest('[data-photo-clear]'))write('',box).catch(()=>box.querySelector('.photoMsg').textContent='Could not remove photo.');
 });
 scope.addEventListener('change',async e=>{
  const box=e.target.closest('.photoBox'),file=e.target.files?.[0];if(!box||!file)return;
  e.target.value='';const msg=box.querySelector('.photoMsg');
  if(file.size>5242880||!['image/png','image/webp','image/jpeg'].includes(file.type)){msg.textContent='Choose a JPG, PNG or WebP up to 5 MB.';return;}
  try{
   const im=await createImageBitmap(file),d=Math.min(im.width,im.height),c=document.createElement('canvas');c.width=c.height=256;
   c.getContext('2d').drawImage(im,(im.width-d)/2,(im.height-d)/2,d,d,0,0,256,256);im.close();
   if(box.isConnected)await write(c.toDataURL('image/webp',.87),box);
  }catch{msg.textContent='Unable to use this picture. Try another file.';}
 });
}
