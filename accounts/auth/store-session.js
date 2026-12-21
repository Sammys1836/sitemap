// Keep the signed profile in a single-use channel to the validated Ecwid frame.
export async function connectStore(frame,allowed,invoke,identity){
 if(!allowed())return 'unavailable';
 const response=await invoke();
 if(!allowed()||response.error)return 'unavailable';
 const data=response.data;
 if(data?.status!=='ready')return data?.status||'unavailable';
 if(!/^[A-Za-z0-9+/]+=* [0-9a-f]{64} [0-9]{10}$/.test(data.payload))return 'unavailable';
 const [body,,time]=data.payload.split(' ');
 const message=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(body),c=>c.charCodeAt(0))));
 if(Math.abs(Date.now()/1000-Number(time))>60||message.appClientId!=='custom-app-126092259-4'||
 message.userId!==identity.id||message.profile.email!==identity.email.trim().toLowerCase())return 'unavailable';
 const {port1,port2}=new MessageChannel();
 return new Promise(resolve=>{
  let sent=false;
  const finish=result=>{clearTimeout(timer);port1.close();resolve(result);};
  const timer=setTimeout(()=>finish('unavailable'),11000);
  port1.onmessage=e=>{
   if(!allowed())return finish('unavailable');
   if(!sent&&e.data==='guest'){
    sent=true;port1.postMessage({payload:data.payload,id:data.customerId});return;
   }
   finish(sent&&e.data==='connected'?'connected':'unavailable');
  };
  frame.contentWindow.postMessage({kind:'mh-sso-pilot'},'https://wix.ecwid.com',[port2]);
 });
}
