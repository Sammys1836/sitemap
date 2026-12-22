// A missing preference is false. A failed read must never appear to be a
// saved opt-out in Account Details, or allow a marketing opt-in at checkout.
export async function loyalty(client,member,choice=null){
 const {data,error}=await client.rpc('preview_loyalty_preference',{
  p_member:member,p_opted_in:choice
 }).abortSignal(AbortSignal.timeout(4000));
 if(error||typeof data!=='boolean')throw Error('Preference unavailable');
 return data;
}

export function bindLoyalty(form,client,member){
 const check=form.elements.promotions,button=form.querySelector('button[type=submit]');
 const status=form.querySelector('.notice');
 let saved=null,waiting=false;
 function update(){
  check.disabled=waiting||saved===null;
  button.disabled=waiting||saved===check.checked;
  button.textContent=saved===null&&!waiting?'Try Again':'Save Preferences';
 }
 async function sync(choice=null){
  if(waiting||!form.isConnected)return;
  waiting=true;
  update();
  status.textContent=choice===null?'Loading your preference…':'Saving…';
  try{
   const value=await loyalty(client,member,choice);
   if(!form.isConnected)return;
   check.checked=saved=value;
   status.textContent=choice===null?'':'Your preference is saved.';
  }catch{
   // A write may have succeeded even if the connection dropped. Read again
   // before allowing another change.
   saved=null;
   status.textContent=choice===null?'Couldn’t load your preference.':'Couldn’t confirm your change. Check your preference again.';
  }finally{waiting=false;update();}
 }
 check.onchange=()=>{status.textContent='';update();};
 form.onsubmit=event=>{
  event.preventDefault();
  event.stopPropagation();
  if(event.isTrusted&&!button.disabled)void sync(saved===null?null:check.checked);
 };
 void sync();
}
