// The Magma parent alone calls the private preview RPCs. Keep tickets inside
// the extension. Nothing sent to the storefront can authorize a purchase.
const ticketPattern=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/;
function hex(value){
 const parts=typeof value==='string'&&value.length<=127?value.split('.'):[];
 if(parts.length!==32||!parts.every(v=>/^(?:0|[1-9][0-9]{0,2})$/.test(v)&&Number(v)<256))throw Error('Invalid cart comparison');
 return parts.map(v=>Number(v).toString(16).padStart(2,'0')).join('');
}
function proofs({cart,receipt}){
 const p_cart=hex(cart),p_receipt=hex(receipt);
 if(p_cart===p_receipt)throw Error('Missing receipt comparison');
 return {p_cart,p_receipt};
}
export async function beginCheckout(client,address,binding){
 const {id:p_address,address_revision:p_revision}=address;
 if(!ticketPattern.test(p_address)||!Number.isInteger(p_revision)||p_revision<0)return null;
 const {data,error}=await client.rpc('preview_checkout_start',{p_address,p_revision,...proofs(binding)})
   .abortSignal(AbortSignal.timeout(5000));
 return !error&&typeof data==='string'&&ticketPattern.test(data)?data:null;
}
export async function checkCheckout(client,access){
 if(!access||typeof access.ticket!=='string'||!ticketPattern.test(access.ticket))return false;
 const {data,error}=await client.rpc('preview_checkout_check',{p_ticket:access.ticket,...proofs(access)})
   .abortSignal(AbortSignal.timeout(3500));
 return !error&&data===true;
}
