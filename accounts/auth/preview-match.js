// Private preview only. Use the existing account session, never a browser-
// supplied customer ID. Matching is independent of store login and checkout.
const calls=new WeakMap();
export function matchPreview(client,user){
 if(!user?.id||!user.email_confirmed_at||!user.email||user.is_anonymous)return;
 const previous=calls.get(client);
 if(previous&&previous.id===user.id&&previous.email===user.email&&previous.until>Date.now())return;
 const attempt={id:user.id,email:user.email,until:Date.now()+60000};
 calls.set(client,attempt);
 void (async()=>{
  try{
   const res=await client.functions.invoke('preview-link',{body:{},signal:AbortSignal.timeout(11000)});
   if(!res.error&&res.data?.status==='accepted')return;
  }catch{}
  // A failure can retry on a later visit. Never delay checkout or fall back
  // to a native sign-in, or expose the existence of another customer's data.
  if(calls.get(client)===attempt)calls.delete(client);
 })();
}
