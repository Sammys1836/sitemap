import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
const script=readFileSync('preview/session-worker.js','utf8');
for(const mode of ['late','denied','unavailable','expired','wrong-user']){
 const listeners=[];
 let calls=0;
 const user={id:'member',email_confirmed_at:'yes',email:'test@example.invalid'};
 const access={uid:mode==='wrong-user'?'other':'member',until:Date.now()+(mode==='expired'?-1:60000),
  ticket:'ticket',cart:'cart',receipt:'receipt',nonce:'nonce'};
 const chrome={storage:{session:{get:async k=>({[k]:access})},local:{
  setAccessLevel:async()=>{},get:async k=>({[k]:JSON.stringify({user})})}},
  runtime:{id:'unit',onMessage:{addListener(fn){listeners.push(fn)}}},
  tabs:{sendMessage:async()=>{
   calls++;
   if(mode==='unavailable'||mode==='late'&&calls<3)throw Error('Receiving end does not exist.');
   return mode!=='denied';
  }}};
 runInNewContext(script,{chrome,URL,setTimeout:fn=>fn()});
 const sender={id:'unit',tab:{id:2},frameId:1,origin:'https://wix.ecwid.com',
 url:'https://wix.ecwid.com/wix/app/store/?deviceType=desktop&viewMode=site&compId=TPASection_mhdutxbi'};
 const result=await new Promise(done=>listeners[1]({kind:'mh-checkout-proof'},sender,done));
 assert.equal(calls,({late:3,denied:1,unavailable:6,expired:0,'wrong-user':0})[mode]);
 if(mode==='late')assert.equal(result.nonce,'nonce');
 else assert(!result||result.denied===true);
 console.log('PASS',mode);
}
