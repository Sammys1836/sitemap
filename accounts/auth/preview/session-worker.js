// Keep preview credentials in extension-only memory, scoped to the originating tab.
const prefix=id=>'mh-account:'+id+':';
chrome.tabs.onRemoved.addListener(async id=>{
 const store=chrome.storage.session;
 const keys=Object.keys(await store.get(null)).filter(k=>k.startsWith(prefix(id)));
 if(keys.length)await store.remove(keys);
});
chrome.runtime.onMessage.addListener((msg,sender,reply)=>{
 if(sender.id!==chrome.runtime.id||sender.frameId!==0||!sender.tab||
    sender.origin!=='https://www.magmahookah.com'||msg?.kind!=='mh-preview-storage'||
    !/^mh-preview-v1(?:-user|-(?:(?:flows|flow-[a-zA-Z0-9_-]+)-)?code-verifier)?$/.test(msg.key))return;
 const store=chrome.storage.session,k=prefix(sender.tab.id)+msg.key;
 async function run(){
  if(msg.op==='read')return (await store.get(k))[k]??null;
  if(msg.op==='write'&&typeof msg.value==='string')await store.set({[k]:msg.value});
  else if(msg.op==='remove')await store.remove(k);
  else throw Error('Unsupported operation');
  return null;
 }
 run().then(value=>reply({ok:true,value}),()=>reply({ok:false}));
 return true;
});
