// Never sync sessions to other devices or expose storage directly to content scripts.
const store=chrome.storage.local;
const ready=store.setAccessLevel({accessLevel:'TRUSTED_CONTEXTS'});
const sessionKey='mh-preview-v1';
async function notify(except){
 // No credentials or account identifiers in notifications.
 const tabs=await chrome.tabs.query({});
 await Promise.allSettled(tabs.filter(t=>t.id!=null&&t.id!==except&&!t.incognito)
  .map(t=>chrome.tabs.sendMessage(t.id,{kind:'mh-preview-session-changed'},{frameId:0})));
}
chrome.runtime.onMessage.addListener((msg,sender,reply)=>{
 if(sender.id!==chrome.runtime.id||sender.frameId!==0||!sender.tab||sender.tab.incognito||
    sender.origin!=='https://www.magmahookah.com'||msg?.kind!=='mh-preview-storage'||
    !/^mh-preview-v1(?:-user|-(?:(?:flows|flow-[a-zA-Z0-9_-]+)-)?code-verifier)?$/.test(msg.key))return;
 async function run(){
  await ready;
  const k=msg.key;
  const old=(await store.get(k))[k]??null;
  if(msg.op==='read')return old;
  const next=msg.op==='remove'?null:msg.value;
  if(msg.op==='write'&&typeof next==='string')await store.set({[k]:next});
  else if(msg.op==='remove')await store.remove(k);
  else throw Error('Unsupported operation');
  if(k===sessionKey&&old!==next){
   const user=value=>value&&JSON.parse(value).user?.id;
   if(!old||!next||user(old)!==user(next))await notify(sender.tab.id);
  }
  return null;
 }
 run().then(value=>reply({ok:true,value}),()=>reply({ok:false}));
 return true;
});
