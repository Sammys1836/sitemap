import {bindLoyalty} from './loyalty.js';
import {dashboard,wishlist,historyPanel} from './dashboard.js';
import fusion from './fusion.css';
import {incompletePhone,star,unitCheck,hasUnitConfirmation,sameLocation,properField,bindForms,bindPhotos,googlePicture,photoControls,paint} from './preferences.js';
import preferences from './preferences.css';
// First-party account UI. Never attach to the Ecwid checkout or other frames.
import { createClient, navigatorLock } from '@supabase/supabase-js';
import theme from '../theme.css';
import {esc,icon,btn,title,banner,frame,addressText} from './shared.js';
const endpoint='https://idvyepvlxvipngpxkpox.supabase.co';
const key='sb_publishable_1OLdLkPgtQvmSuC5SDTtUA_rxF0rlQJ'; // publishable browser key, protected by row-level policies
const dest='https://www.magmahookah.com/online-store/account';
const cartDest='https://www.magmahookah.com/online-store/cart';
const cartReturnKey='mh-preview-cart-return';
const destination=new URL(dest);
const fields={
 username:['Username','username','text',30],first_name:['First Name','given-name'],last_name:['Last Name','family-name'],
 display_name:['Display Name','nickname'],instagram:['Instagram Username','off','text',31],phone:['Phone','tel','tel',40],
 email:['Email Address','email','email',254],password:['Password','current-password','password',256],
 next:['New Password','new-password','password',256],repeat:['Confirm Password','new-password','password',256],
 label:['Address Label','off'],recipient:['Full Name','shipping name','text',180],line1:['Street Address','shipping address-line1','text',180],line2:['Apt, Suite Or Unit','shipping address-line2','text',180],
 city:['City','shipping address-level2'],state:['State Or Province','shipping address-level1'],zip:['ZIP Or Postal Code','shipping postal-code','text',20],country:['Country Code','shipping country','text',2]
};
const field=(name,s={},wide=false)=>{
 const [label,autocomplete,type='text',size=90]=fields[name];
 let attrs=['instagram','line2'].includes(name)?'':'required ';
 if(name==='username')attrs+='autocapitalize="none" spellcheck="false" pattern="[a-zA-Z][a-zA-Z0-9._\\-]{2,29}" title="Start with a letter. Use 3–30 letters, numbers, dots, hyphens or underscores."';
 if(name==='country')attrs+='pattern="[A-Za-z]{2}" title="Two-letter country code, such as US"';
 if(name==='instagram')attrs+='pattern="@?[a-zA-Z0-9._]{1,30}" title="Use up to 30 letters, numbers, underscores or periods"';
 if(['next','repeat'].includes(name))attrs+='minlength="12"';
 return '<label class="'+(wide?'wide':'widePhone')+'">'+label+(attrs.startsWith('required')?star:'')+'<input type="'+type+'" name="'+name+'" '+attrs+' maxlength="'+size+'" autocomplete="'+autocomplete+'" value="'+(type==='password'?'':esc(properField(name,s[name])))+'"></label>';
};
export const formatted=row=>row&&Object.fromEntries(Object.entries(row).map(([key,value])=>[key,properField(key,value)]));
function result(r){if(r.error)throw r.error;return r.data}
const send=(label,alt='')=>'<div class="formend">'+alt+'<button type="submit" class="accent">'+label+'</button></div>';
const grid=(names,row={})=>'<div class="formgrid">'+names.map(v=>field(v,row,names.length===1)).join('')+'</div>';
const sheet=(k,h,b)=>'<form class="panel" data-key="'+k+'">'+title(h)+b+'<p class="notice" role="alert"></p></form>';
const profileFields=['username','display_name','first_name','last_name','instagram','phone'];
const humanMessage=err=>err?.code==='23505'?'That username is taken. Try another.':err?.code==='weak_password'?'Use a stronger password with at least 12 characters.':err?.code==='over_email_send_rate_limit'?'Please wait before requesting another email.':err?.code==='validation_failed'?'Check the details and try again.':'Unable to complete this request. Please try again.';
const googleIcon='<svg viewBox="0 0 24 24" style="stroke:none" aria-hidden="true"><path fill="#4285f4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.05 5.05 0 0 1-2.2 3.32v2.76h3.56c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34a853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.56-2.76c-.99.66-2.25 1.06-3.72 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23Z"/><path fill="#fbbc05" d="M5.84 14.11a6.6 6.6 0 0 1 0-4.22V7.05H2.18a11 11 0 0 0 0 9.9z"/><path fill="#ea4335" d="M12 5.36c1.62 0 3.07.56 4.21 1.65l3.15-3.15A10.57 10.57 0 0 0 12 1a11 11 0 0 0-9.82 6.05l3.66 2.84C6.71 7.29 9.14 5.36 12 5.36Z"/></svg>';
const safeSku=id=>Number.isSafeInteger(id)&&id>0;
// A brief connection failure during a page transition must not turn a member
// into a guest. Retry only the identity read. Never retry a checkout write.
export async function readAccount(auth,active){
 let response=await auth.getUser();
 for(const delay of [350,900]){
  const error=response.error;
  if(!active()||!error||!(error.status>=500||error.name==='AuthRetryableFetchError'))break;
  await new Promise(resolve=>setTimeout(resolve,delay));
  if(!active())break;
  response=await auth.getUser();
 }
 return response;
}
export function accountClient(options){
 const storeKey=options.preview?'mh-preview-v1':'mh-auth-v1';
 // The extension supplies isolated persistent storage. Standalone previews default to memory.
 const memory=new Map();
 const tabStore=options.sessionStore || (options.preview?{
  getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,v),removeItem:k=>memory.delete(k)
 }:sessionStorage);
 // Recovery and confirmation links often open a new tab. Share only short-lived
 // PKCE material across tabs. Never copy a password, session or token here.
 const verifier=k=>k.startsWith(storeKey+'-')&&k.endsWith('-code-verifier');
 const storage={
  getItem(k){
   if(!verifier(k))return tabStore.getItem(k);
   try{
    const item=JSON.parse(localStorage.getItem(k));
    if(item?.expires>Date.now()&&typeof item.value==='string')return item.value;
    localStorage.removeItem(k);
   }catch{}
   return tabStore.getItem(k);
  },
  setItem(k,value){
   if(verifier(k)){
    try{localStorage.setItem(k,JSON.stringify({value,expires:Date.now()+3600000}));return tabStore.removeItem(k);}catch{}
   }
   return tabStore.setItem(k,value);
  },
  removeItem(k){
   if(verifier(k))try{localStorage.removeItem(k);}catch{}
   return tabStore.removeItem(k);
  }
 };
 return createClient(endpoint,key,{auth:{...(options.sessionStore?{lock:navigatorLock}:{}),flowType:'pkce',storageKey:storeKey,storage,persistSession:true,detectSessionInUrl:false,autoRefreshToken:true}});
}
export function mountCustomerArea(host,options={}){
 if(!host?.isConnected||parent!==window||location.origin!==destination.origin||location.pathname.replace(/\/$/,'')!==destination.pathname||host.shadowRoot)return;
 const root=host.attachShadow({mode:'open'}),style=document.createElement('style'),app=document.createElement('div'),note=document.createElement('p');
 // Wix can constrain the store to a phone-width column inside a wider viewport.
 const styles=theme+preferences+fusion;
 const responsive=CSS.supports('container-type:inline-size')
  ? ':host{container:mhaccount / inline-size;min-width:0}'+styles
    .replace(/@media\s*\((min|max)-width:/g,'@container mhaccount ($1-width:')
    .replace(/(\d)vw\b/g,'$1cqw')
  : styles;
 style.textContent=responsive+' .auth{max-width:520px;margin:25px auto}.auth label+label.wide{margin-top:14px}.auth .row{flex-wrap:wrap;justify-content:space-between}.auth .formend{display:grid;grid-template-columns:1fr}.auth .formend:before{display:none}.google{display:flex;background:#fff;color:#181818;min-height:45px;width:100%;margin-top:14px}.alert{font-weight:500;color:#ff9db5}.well{overflow-wrap:anywhere}.wide{min-width:0}.signin-link{margin:14px auto 0}';
 note.setAttribute('role','status');note.className='notice';root.append(style,note,app);
 const client=options.client||accountClient(options);
 const auth=client.auth;
 let current=null,profile=null,addresses=[],saved=[],orders=null,tab='home',busy=false,revision=0,closed=false,idx=-1,google=false,offset=0;
 let returnToCart=options.preview===true&&options.returnToCart===true;
 // Keep the exact allowlisted Google callback. A one-use, tab-local expiry
 // remembers only the cart intent, never an identity, token or return URL.
 function rememberCart(){
  if(returnToCart)try{sessionStorage.setItem(cartReturnKey,String(Date.now()+10*60*1000));}catch{}
 }
 const authUI=inner=>{
  const backToCart=returnToCart?'<a style="display:inline-flex;align-items:center;color:#ff92ad;min-height:44px;text-decoration:none" href="'+cartDest+'">← Back To Cart</a>':'';
  app.innerHTML='<div class="auth">'+backToCart+inner+'</div>';
 };
 let custom='',recent=null,requestId=0;
 function refreshPicture(){
  if(!current)return;
  const photo=custom||googlePicture(current);
  options.onGreeting?.(properField('first_name',profile?.first_name||current.user_metadata?.given_name||""),photo);
  paint(app,photo,profile?.display_name||current.user_metadata?.name,custom);
 }
 bindForms(app);
 bindPhotos(app,async (url,box)=>{
  if(!current)return;
  const uid=current.id;
  if(!profile){
   custom=url;refreshPicture();box.querySelector('.photoMsg').textContent='Your photo will be saved when you finish this step.';return;
  }
  result(await client.from('profiles').update({photo_webp:url||null}).eq('id',uid).select('id').single());
  if(current?.id!==uid)return;
  custom=url;refreshPicture();
  box.querySelector('.photoMsg').textContent=url?'Photo updated.':'Custom photo removed.';
 });
 const back=()=>btn('signin','Back To Sign In','text signin-link');
 const gButton=()=>google?btn('google',googleIcon+'Continue With Google','google'):'';
 function signIn(){
  authUI(sheet('login','Sign In',field('username',{},true)+field('password',{},true)+send('Sign In')+gButton()+ '<div class="row bottom">'+btn('register','Create Account','text')+btn('forgot','Forgot Password?','text')+'</div>'));
 }
 function profileSheet(isNew){
  const google=current.identities?.find(i=>i.provider==='google')?.identity_data;
  const meta=current.user_metadata||{};
  const seed=isNew?{first_name:meta.given_name||google?.given_name||'',last_name:meta.family_name||google?.family_name||'',display_name:meta.name||meta.full_name||google?.name||google?.full_name||'',username:meta.requested_username||''}:profile;
  return sheet('profile',isNew?'Step 1 · Account Details':'Account Details',photoControls(googlePicture(current))+(isNew?'<label>Email Address'+star+'<input type="email" readonly required value="'+esc(current.email)+'"></label>':'')+grid(isNew?profileFields.filter(k=>k!=='instagram'):profileFields,seed)+send(isNew?'Continue To Shipping Address':'Save Details',isNew?btn('logout','Sign Out'):''));
 }
 function shippingSetup(){
  idx=-1;tab='shipping';
  authUI(addressSheet(true));
  app.querySelector('h2')?.scrollIntoView({block:'nearest'});
 }
 function addressSheet(setup=false){
  const a=addresses[idx]||{label:setup?'Home':'',country:'US',recipient:profile.first_name+' '+profile.last_name,phone:profile.phone};
  return sheet('address',setup?'Step 2 · Shipping Address':idx===-1?'Add Address':'Edit Address',
   (setup?'<p class="desc">Save your default shipping address for faster checkout. You can add more addresses or change your default in My Account.</p>':'')+grid(['label','recipient','line1','line2'],a)+unitCheck(a.line2?.trim(),hasUnitConfirmation(a))+grid(['city','state','zip','country','phone'],a)+(setup?send('Save Address And Finish')+btn('skipShipping','Skip For Now','text signin-link'):'<label class="check bottom"><input type="checkbox" name="makeDefault" '+(a.is_default||!addresses.length?'checked disabled':'')+'>Default Shipping Address</label>'+send('Save Address',btn('addresses','Cancel'))));
 }
 const storeBtn=(name,label)=>btn(name,label,'outline','arrow');
 function addressCard(a,i){
  return '<section class="panel">'+addressText(a,a.is_default)+'<div class="bottom buttons">'+btn('edit','Edit','text','edit',i)+(a.is_default?'':btn('default','Set Default','outline','',i))+btn('remove','Remove','ghost danger','',i)+'</div>'+(options.useAddress?'<div class="bottom">'+btn('use','Use For Cart','accent','cart',i)+'</div>':'')+'</section>';
 }
 // Only navigate on an explicit section change. Background order refreshes
 // may replace the focused heading, but must never scroll a reader back up.
 function focusSection(reveal=true){
  const heading=app.querySelector(tab==='home'?'.banner h2':'.well h2');
  if(!heading)return;
  heading.tabIndex=-1;
  heading.focus({preventScroll:true});
  if(!reveal)return;
  const box=heading.getBoundingClientRect();
  const inset=Math.min(156,window.innerHeight*.36);
  if(box.top<inset||box.bottom>window.innerHeight-60){
   window.scrollBy({top:box.top-Math.min(176,window.innerHeight*.42),behavior:'instant'});
  }
 }
 function display(){
  if(closed||!current||!profile)return;
  // Keep the original address rows for change checks and checkout. Apply display casing only to the view.
  const model={profile:{first:profile.first_name,last:profile.last_name,display:profile.display_name||profile.first_name,email:current.email},addresses:addresses.map(formatted),wishlistCount:saved.length,orderCount:recent?.total};
  let content='';
  if(tab==='home')content=dashboard({addresses:model.addresses,saved,products:options.products,recent,preview:options.preview});
  const providers=current.app_metadata?.providers;
  const googleLinked=providers?.includes('google')||current.identities?.some(i=>i.provider==='google');
  const googleOnly=googleLinked&&!providers?.includes('email');
  const security='<section class="panel">'+title('Sign-In &amp; Security')+'<div class="line"><b>Google</b><span class="badge">'+(googleLinked?'Connected':'Not Connected')+'</span></div></section>';
  const setupPassword=()=>'<section class="panel">'+title('Password Sign-In')+'<p>You use Google to sign in. To also sign in with your username and a password, request a setup link at '+esc(current.email)+'.</p><div class="bottom">'+btn('setupPassword','Send Password Setup Link','outline')+'</div></section>';
  const loyaltySheet=()=>'<form class="panel" data-key="loyalty">'+title('Loyalty &amp; Promotions')+
   '<label class="check"><input type="checkbox" name="promotions" disabled><span>Sign Up For Our Loyalty Program &amp; Receive Promotions</span></label>'+
   '<p class="sample">Get member offers by email. You can change this preference anytime.</p>'+
   '<div class="formend"><button type="submit" class="accent" disabled>Save Preferences</button></div><p class="notice" aria-live="polite"></p></form>';
  if(tab==='details')content=profileSheet(false)+loyaltySheet()+sheet('email','Email Address',field('email',current)+send('Update Email'))+security+(googleOnly?setupPassword():sheet('password','Change Password',grid(['password','next','repeat'])+send('Change Password')));
  if(tab==='addresses')content='<section class="panel collection">'+title('Addresses',btn('addaddr','Add Address','accent','add'))+'<div class="twocol">'+model.addresses.map(addressCard).join('')+'</div>'+(addresses.length?'':'<p class="empty">You have no saved addresses.</p>')+'</section>';
  if(tab==='editor')content=addressSheet();
  if(tab==='wishlist')content=wishlist(saved,options.products,options.preview);
  if(tab==='orders')content=historyPanel(orders,saved,offset,options.preview);
  const restoreHeading=app.querySelector("h2:focus");
  app.innerHTML=frame(model,tab==='editor'?'addresses':tab,content);refreshPicture();
  if(restoreHeading)focusSection(false);
  if(tab==='details'){
   bindLoyalty(app.querySelector('form[data-key=loyalty]'),client,current.id);
   for(const form of app.querySelectorAll('form[data-key=email],form[data-key=password]')){
    const heading=form.querySelector('h2'),toggle=document.createElement('button');
    toggle.type='button';toggle.className='fold';
    toggle.setAttribute('aria-expanded','false');
    toggle.append(heading.textContent);toggle.insertAdjacentHTML('beforeend',icon('arrow'));
    heading.after(toggle);
    toggle.onclick=()=>toggle.setAttribute('aria-expanded',String(toggle.getAttribute('aria-expanded')!=='true'));
   }
  }
 }
 let connectedUser='',storeTask=null,storeRequest=null;
 async function load(){
  const tag=++revision;
  const response=await readAccount(auth,()=>tag===revision&&!closed);
  if(tag!==revision||closed)return;
  const u=result(response).user;
  if(current&&current.id!==u.id){clear();return signIn();}
  const changed=current&&current.email!==u.email;
  if(changed){recent=orders=null;offset=0;}
  current=u;
  if(returnToCart&&(!u.email_confirmed_at||!u.email)){
   authUI('<section class="panel">'+title('Confirm Your Email')+'<p>Verify your email before returning to checkout.</p>'+btn('logout','Sign Out','text signin-link')+'</section>');
   return;
  }
  const owned=result(await client.from('profiles').select('*').eq('id',u.id).maybeSingle());
  if(tag!==revision||closed)return;
  profile=formatted(owned);
  custom=owned?.photo_webp?.startsWith('data:image/webp;base64,UklGR')?owned.photo_webp:'';
  if(!profile){authUI(profileSheet(true));refreshPicture();return;}
  options.matchPreview?.(client,u);
  if(returnToCart){
   // Checkout verifies the account and reads its own saved address. Never
   // request native login, load order history or auto-submit an order here.
   authUI('<p role="status">Returning to your shopping cart…</p>');
   try{sessionStorage.removeItem(cartReturnKey);}catch{}
   location.replace(cartDest);
   return;
  }
  const [a,w]=await Promise.all([
    client.from('addresses').select('*').eq('user_id',u.id).order('is_default',{ascending:false}).order('created_at'),
    client.from('wishlist').select('product_id,product_name,image_url').eq('user_id',u.id).order('created_at',{ascending:false})
  ]);
  if(tag!==revision||closed)return;
  addresses=result(a);saved=result(w).filter(x=>safeSku(x.product_id));display();
  if(tab==='home')void fetchOrders(0,true);
  if(tab==='orders')void fetchOrders(offset);
  if(options.connectStore&&connectedUser!==u.id){
   connectedUser=u.id;
   // The profile is ready. Keep its controls responsive during optional store sign-in.
   const request=storeRequest=new AbortController();
   const valid=()=>!request.signal.aborted&&!closed&&current?.id===u.id&&current.email===u.email;
   const invoke=()=>client.functions.invoke('store-login',{body:{},signal:request.signal});
   // Keep the store handoff in the background. My Orders reports its own errors.
   storeTask=options.connectStore(invoke,{id:u.id,email:u.email},valid).catch(()=> 'unavailable');
  }
 }
 async function fetchOrders(n=0,summary=false){
  if(!summary)options.matchPreview?.(client,current);
  const tag=revision,seq=++requestId;
  if(!summary){offset=n;orders=null;display();}
  let page={status:'error'};
  try{
   const r=await client.functions.invoke('order-history',{body:{offset:n},signal:AbortSignal.timeout(16000)});
   if(!r.error&&(r.data?.status==='pending'||(r.data?.status==='ready'&&Array.isArray(r.data.orders))))page=r.data;
  }catch{}
  if(closed||tag!==revision||seq!==requestId)return;
  if(n===0)recent=page;
  if(!summary)orders=page;
  if(tab===(summary?'home':'orders'))display();
 }
 function clear(){
  storeRequest?.abort();storeRequest=storeTask=null;
  ++revision;offset=0;recent=null;connectedUser='';custom='';current=profile=orders=null;addresses=[];saved=[];idx=-1;tab='home';note.textContent='';app.replaceChildren();
  options.onGreeting?.(null);
 }
 const passwordMatches=d=>d.next===d.repeat&&d.next.length>=12;
 async function submit(form){
  const task=form.dataset.key,d=Object.fromEntries(new FormData(form));
  const err=t=>{const n=form.querySelector('[role=alert]');if(n)n.textContent=t;else note.textContent=t;};
  for(const k in d)if(!['password','next','repeat'].includes(k))d[k]=d[k].trim();
  if(['register','password','recovery'].includes(task)&&!passwordMatches(d))return err('Enter matching passwords with at least 12 characters.');
  try{
   if(task==='login'){
    const res=await client.functions.invoke('username-login',{body:{username:d.username,password:d.password}});
    if(res.error||!res.data?.access_token)return err(res.error?.context?.status===429?'Please wait 15 minutes before trying again.':'Could not sign in. Check your username and password.');
    result(await auth.setSession({access_token:res.data.access_token,refresh_token:res.data.refresh_token}));
    return await load();
   }
   if(task==='register'){
    const r=result(await auth.signUp({email:d.email,password:d.next,options:{emailRedirectTo:dest,data:{requested_username:d.username}}}));
    if(r.session)return await load();
    rememberCart();
    authUI('<section class="panel">'+title('Check Your Inbox')+'<p>Open the link in your email to verify your address. If you verified it on another device, continue here to finish setup.</p>'+btn('finish','Finish Email Verification','text signin-link')+back()+'</section>');return;
   }
   if(task==='finish'){
    const {error}=await auth.signInWithPassword({email:d.email,password:d.password});
    if(error)return err('Sign-in failed. Verify your email and check your password.');
    return await load();
   }
   if(task==='forgot'){
    result(await auth.resetPasswordForEmail(d.email,{redirectTo:dest}));
    signIn();note.textContent='If your email is registered, check your inbox for the recovery steps.';return;
   }
   if(!current)return;
   if(task==='profile'){
    const record=Object.fromEntries(profileFields.map(k=>[k,d[k]??'']));
    if(profile)result(await client.from('profiles').update(record).eq('id',current.id).select('id').single());
    else {
     result(await client.from('profiles').insert({...record,id:current.id}).select('id').single());
     if(closed)return;
     profile=record;
     options.matchPreview?.(client,current);
     if(custom){
      const r=await client.from('profiles').update({photo_webp:custom}).eq('id',current.id).select('id').single();
      if(r.error)note.textContent='Profile saved. Please add your photo again in Account Details.';
     }
     return shippingSetup();
    }
    await load();note.textContent='Your profile is saved.';return;
   }
   if(task==='address'){
    const make=d.makeDefault;delete d.makeDefault;d.country=d.country.toUpperCase();
    if(['US','CA'].includes(d.country)){
     if(!/^[A-Za-z]{2}$/.test(d.state))return err('Use the two-letter state or province code, such as FL.');
     if(incompletePhone(d.country,d.phone)){
      form.elements.phone.focus();
      return err('Enter a 10-digit phone number, including the area code.');
     }
     d.state=d.state.toUpperCase();
    }
    const prior=addresses[idx];
    const check=form.querySelector('[data-unit]');
    if(d.line2)d.no_unit_confirmed_at=null;
    else if(!(hasUnitConfirmation(prior)&&sameLocation(prior,d))){
     if(!check?.checked||check.disabled)return err('Enter the unit number or confirm there is no unit.');
     d.no_unit_confirmed_at=new Date().toISOString();
    }
    let r=idx<0?client.from('addresses').insert({...d,user_id:current.id}):client.from('addresses').update(d).eq('id',prior.id).eq('user_id',current.id);
    if(Number.isInteger(prior?.address_revision))r=r.eq('address_revision',prior.address_revision);
    const update=await r.select('id').single();
    if(update.error?.code==='PGRST116')return err('This address changed. Reopen My Account to review it.');
    const row=result(update);
    if(make)result(await client.rpc('set_default_address',{p_id:row.id}));
    const onboarding=tab==='shipping';
    tab=onboarding?'home':'addresses';
    if(onboarding)authUI('<p role="status">'+(returnToCart?'Address saved. Returning to your cart…':'Address saved. Loading your dashboard…')+'</p>');
    await load();if(!onboarding)focusSection();note.textContent='Address saved.';return;
   }
   if(task==='email'){
    if(d.email===current.email)return err('Enter a different email address.');
    result(await auth.updateUser({email:d.email},{emailRedirectTo:dest}));note.textContent='Check both email accounts to confirm the change.';return;
   }
   if(task==='password'||task==='recovery'){
    if(task==='password'){
      const check=await auth.signInWithPassword({email:current.email,password:d.password});
      if(check.error||check.data.user?.id!==current.id)return err('Please check your current password.');
    }
    result(await auth.updateUser(task==='password'?{password:d.next,current_password:d.password}:{password:d.next}));
    form.reset();tab='details';await load();note.textContent='Password updated.';return;
   }
  }catch(e){if(form.isConnected)err(humanMessage(e));else note.textContent=humanMessage(e);}
 }
 async function choose(a,i){
  if(a==='logout'){
   const email=current?.email,pending=storeTask;
   if(options.preview)try{sessionStorage.removeItem(cartReturnKey);}catch{}
   clear();
   // A profile already sent to the frame must settle before native logout.
   const native=email&&options.signOutStore?Promise.resolve(pending).then(()=>options.signOutStore(email)).then(()=>true,()=>false):Promise.resolve(true);
   const {error}=await auth.signOut({scope:'local'});
   if(error&&options.forgetSession){
    await options.forgetSession();
    signIn();note.textContent='Signed out of this browser. The server could not confirm sign-out. Close any other open store tabs.';return;
   }
   if(error){note.textContent='Could not finish signing out. Try again.';authUI(btn('logout','Retry Sign Out'));return;}
   signIn();
   if(!await native)note.textContent='We couldn’t confirm sign-out everywhere. Close other shop tabs before leaving this browser.';
   return;
  }
  if(a==='signin'){signIn();return;}
  if(a==='google'&&google){
   rememberCart();
   result(await auth.signInWithOAuth({provider:'google',options:{redirectTo:dest,scopes:'openid email profile',queryParams:{prompt:'select_account'}}}));
   return;
  }
  if(a==='forgot'){authUI(sheet(a,'Reset Password',field('email')+send('Send Reset Email')+back()));return;}
  if(a==='finish'){authUI(sheet(a,'Finish Setup','<p class="desc">After confirming your email, sign in once to choose your username.</p>'+grid(['email','password'])+send('Continue')+back()));return;}
  if(a==='register'){authUI(sheet(a,'Create An Account',grid(['username','email','next','repeat'])+'<p class="sample">Choose a password with at least 12 characters. Confirm your email once to finish setup.</p>'+send('Create Account')+gButton()+btn('finish','Resume Account Setup','text signin-link')+back()));return;}
  if(!current||!profile)return;
  if(a==='tryShipping'&&options.preview&&!addresses.length)return shippingSetup();
  if(a==='skipShipping'&&tab==='shipping'){tab='home';return await load();}
  if(['home','details','addresses','wishlist','orders'].includes(a)){
   tab=a;
   if(tab==='orders')void fetchOrders();
   else if(tab==='home')await load();
   else display();
   focusSection();return;
  }
  if(a==='retryOrders'||a==='refreshOrders'){void fetchOrders(0,tab==='home');return;}
  if(a==='rebuy'&&tab==='orders'&&options.reviewProduct&&safeSku(i)&&orders?.orders?.some(o=>o.items.some(p=>p.productId===i))){
   try{await options.reviewProduct(i);}
   catch{note.textContent='Open the product name to check availability and options.';}
   return;
  }
  if(a==='saveItem'&&tab==='orders'&&safeSku(i)){
   const item=orders?.orders?.flatMap(o=>o.items).find(p=>p.productId===i);
   if(!item||saved.some(x=>x.product_id===i))return;
   const row={product_id:i,product_name:item.name.slice(0,512)||null,image_url:item.imageUrl||null};
   const uid=current.id;
   const r=await client.from('wishlist').insert({...row,user_id:uid});
   if(closed||current?.id!==uid)return;
   if(r.error){if(r.error.code==='23505')return await load();throw r.error;}
   saved.unshift(row);display();note.textContent='Saved to My Wishlist.';return;
  }
  if(a==='next'||a==='first')return await fetchOrders(a==='next'?orders.nextOffset:0);
  if(!options.preview&&(a==='nativeOrders'||a==='nativeWishlist')){
   try{await options.openStore(a==='nativeOrders'?'orders':'wishlist',current.email);}
   catch{note.textContent='We couldn’t open this section. Please try again.';}
   return;
  }
  if(a==='setupPassword'&&tab==='details'){
   result(await auth.resetPasswordForEmail(current.email,{redirectTo:dest}));
   note.textContent='Check your inbox. Open the password setup link in this browser.';return;
  }
  if(a==='unwish'){result(await client.from('wishlist').delete().eq('user_id',current.id).eq('product_id',saved[i].product_id));return await load();}
  if(a==='addaddr'||a==='edit'){idx=a==='addaddr'?-1:i;tab='editor';display();focusSection();return;}
  if(!addresses[i])return;
  const adr=addresses[i];
  if(a==='remove'&&window.confirm('Remove this shipping address?')){
   result(await client.from('addresses').delete().eq('id',adr.id).eq('user_id',current.id));await load();return;
  }
  if(a==='default'){result(await client.rpc('set_default_address',{p_id:adr.id}));await load();return;}
  if(a==='use'&&options.useAddress&&window.confirm('Use this shipping address for the current cart? It will replace the current delivery address.')){
   const fresh=result(await client.from('addresses').select('*').eq('id',adr.id).eq('user_id',current.id).single());
   if(Object.keys(adr).some(k=>adr[k]!==fresh[k])){await load();note.textContent='Address changed. Review it and choose again.';return;}
   try{await options.useAddress(fresh,current.email);note.textContent='Review your shipping address at checkout.';}
   catch{note.textContent=options.preview?'Open your cart and review the saved address under Ship To.':'Check your cart and shipping address before continuing.';}
  }
 }
 async function run(task){
  if(busy||closed)return;
  note.textContent='';busy=true;app.setAttribute('aria-busy','true');
  try{await task();}catch{note.textContent='Please reload your account and try again.';}
  finally{busy=false;app.removeAttribute('aria-busy');}
 }
 app.addEventListener('click',e=>{const button=e.target.closest('button[data-act]');if(e.isTrusted&&button)run(()=>choose(button.dataset.act,Number(button.dataset.idx)));});
 app.addEventListener('submit',e=>{e.preventDefault();if(e.isTrusted)run(()=>submit(e.target));});
 async function checkGoogle(){
  try{const settings=await fetch(endpoint+'/auth/v1/settings',{headers:{apikey:key},signal:AbortSignal.timeout(4000)});google=settings.ok&&(await settings.json()).external?.google===true;}catch{}
 }
 let recovering=false;
 const sub=auth.onAuthStateChange((event)=>{
   if(event==='SIGNED_OUT'&&!closed){clear();signIn();}
   if(event==='PASSWORD_RECOVERY')recovering=true;
 });
 run(async()=>{
  const provider=checkGoogle().then(()=>{
   if(!google||closed||app.querySelector('[data-act="google"]'))return;
   const submit=app.querySelector('form:is([data-key="login"],[data-key="register"]) .formend');
   if(submit)submit.insertAdjacentHTML('afterend',gButton());
  });
  const callback=new URL(location.href);
  const params=callback.searchParams;
  if(options.preview&&params.has('mhTab')){params.delete('mhTab');history.replaceState(history.state,'',callback);}
  const fragment=new URLSearchParams(callback.hash.slice(1));
  const failed=params.has('error')||fragment.has('error');
  if(options.preview)try{
   const expires=Number(sessionStorage.getItem(cartReturnKey));
   sessionStorage.removeItem(cartReturnKey);
   if((params.get('code')||failed)&&expires>Date.now()&&expires<=Date.now()+10*60*1000)returnToCart=true;
  }catch{}
  if(failed){
   for(const k of ['error','error_code','error_description','code','sb_flow_id'])params.delete(k);
   if(fragment.has('error'))callback.hash='';
   history.replaceState(history.state,'',callback);
  }
  const code=params.get('code'),flow=params.get('sb_flow_id');
  if(code){
    const url=new URL(location.href);url.searchParams.delete('code');url.searchParams.delete('sb_flow_id');history.replaceState(history.state,'',url);
    const {error,data}=await auth.exchangeCodeForSession(code,flow?{flowId:flow}:undefined);
    if(error){await provider;signIn();note.textContent='That link has expired or was opened in another browser. Open a fresh link in the browser where you started.';return;}
    if(recovering||data?.redirectType==='recovery'){
     returnToCart=false;
     current=data.user;authUI(sheet('recovery','Set A Password',grid(['next','repeat'])+send('Save Password')));return;
    }
  }
  const session=result(await auth.getSession()).session;
  if(session){try{
    if(await options.pendingLogout?.()===session.user.id){current=session.user;await choose('logout');return;}
    if(['wishlist','orders','addresses','details'].includes(options.initialTab))tab=options.initialTab;
    await load();
   }catch{clear();authUI(btn('logout','Start A New Session'));}return;}
  if(!closed){
   if(options.preview&&options.initialAuth==='signup'&&!failed)await choose('register');
   else signIn();
   if(failed)note.textContent='Sign-in was not completed. Try again or use your username and password.';
  }
 });
 return {navigate(key){
   if(key==='signin'){
    if(!current&&!busy&&!closed&&!app.querySelector('form[data-key=login]'))signIn();
    return;
   }
   if(key==='home'&&tab==='home'&&app.querySelector('.banner'))return;
   if(!['home','wishlist','orders','addresses','details','logout'].includes(key))return;
   run(()=>choose(key));
  },dispose(){closed=true;clear();sub.data.subscription.unsubscribe();if(!options.client){auth.stopAutoRefresh();auth.dispose?.();}root.replaceChildren();},
  async favorite(n,yes){
   if(!current||!profile||closed||!safeSku(n))return false;
   const uid=current.id;
   const r=await (yes?client.from('wishlist').insert({user_id:uid,product_id:n}):client.from('wishlist').delete().eq('user_id',uid).eq('product_id',n));
   if(r.error&&!(yes&&r.error.code==='23505'))throw r.error;
   if(!closed&&current?.id===uid)await load();
   return true;
  }};
}



