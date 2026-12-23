// Call only after the customer explicitly confirms replacing the delivery address.
// The public handshake carries a random request ID. A one-use private channel
// carries the email comparison and, only after the cart is checked, the address.
const storeOrigin = 'https://wix.ecwid.com';
const protocol = 'mh:shipping-address:1';
const unavailable = 'Open your cart with the same signed-in email and try again.';
const pending = new WeakSet();

function currentFrame(frame) {
  if (top !== window || location.origin !== 'https://www.magmahookah.com' ||
      !/^\/online-store\/(?:account(?:\/settings)?|cart)\/?$/.test(location.pathname) ||
      !(frame instanceof HTMLIFrameElement) || frame.ownerDocument !== document ||
      !frame.isConnected || !frame.contentWindow || frame.hasAttribute('srcdoc')) return false;
  const u = new URL(frame.src), p = u.searchParams;
  const exact = k => p.getAll(k).length === 1 && p.get(k);
  return u.origin === storeOrigin && exact('viewMode') === 'site' &&
    exact('compId') === 'TPASection_mhdutxbi' && ['desktop','mobile'].includes(exact('deviceType')) &&
    (/^\/wix\/app\/store(?:\/|$)/.test(u.pathname) ||
      (exact('deviceType') === 'mobile' && /^\/wix\/app\/mobile(?:\/|$)/.test(u.pathname)));
}

async function comparison(nonce, email) {
  const bytes = new TextEncoder().encode(nonce + '\n' + email.trim().toLowerCase());
  return new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
}

function shippingOnly(a) {
  const line = (v, size, optional = false) => {
    if (v == null && optional) return '';
    if (typeof v !== 'string' || (!optional && !v.trim()) || v.length > size ||
        /[\u0000-\u001f\u007f]/.test(v)) throw new Error('Check the saved address fields.');
    return v.trim();
  };
  const country = line(a?.country, 2).toUpperCase(), state = line(a.state, 90).toUpperCase();
  if (!/^[A-Z]{2}$/.test(country) || (['US','CA'].includes(country) && !/^[A-Z]{2}$/.test(state)))
    throw new Error('Use a country code and the two-letter state or province code for US and Canadian addresses.');
  return { recipient: line(a.recipient, 180), line1: line(a.line1, 180), line2: line(a.line2, 180, true),
    city: line(a.city, 90), state, zip: line(a.zip, 20), country, phone: line(a.phone, 40, true) };
}

export function makeCheckout(frame) {
  return {
    async useAddress(address, email, stillSignedIn=()=>true, confirmedGuest=false, fillBlank=false, replaceRemembered=false, applyBilling=false) {
      if (pending.has(frame) || !currentFrame(frame) || typeof email !== 'string' ||
          !/^[^\s@]+@[^\s@]+$/.test(email.trim())) throw new Error(unavailable);
      const shipping = address===null && confirmedGuest && fillBlank ? null : shippingOnly(address);
      pending.add(frame);
      try {
        const id = crypto.randomUUID();
        const proof = await comparison(id, email);
        const target = frame.contentWindow;
        return await new Promise((resolve, reject) => {
          let port, ended = false, sent = false;
          const current = () => stillSignedIn() && currentFrame(frame) && target === frame.contentWindow;
          const finish = (success, reason, binding) => {
            if (ended) return;
            ended = true;
            clearTimeout(timer);
            removeEventListener('message', receive);
            removeEventListener('pagehide', cancel);
            frame.removeEventListener('load', cancel);
            if (port) {
              if (!success) port.postMessage({ type: 'cancel' });
              port.close();
            }
            if (success) {
              if (shipping && fillBlank && confirmedGuest && binding?.nonce===id && typeof binding.cart==='string' && typeof binding.receipt==='string') {
                const {recipient,line1,line2,city,state,zip,country,phone}=shipping;
                resolve({nonce:id,cart:binding.cart,receipt:binding.receipt,person:{name:recipient,street:[line1,line2].filter(Boolean).join('\n'),
                  city,stateOrProvinceCode:state,postalCode:zip,countryCode:country,phone}});
              } else resolve();
            }
            else reject(new Error(['identity','empty','address','billing'].includes(reason) ? reason : sent ? 'Review your shipping address in the cart before trying again.' : unavailable));
          };
          const cancel = () => finish(false);
          function receive(event) {
            if (ended || port || event.origin !== storeOrigin || event.source !== target ||
                event.data?.type !== protocol + ':connected' || event.data.id !== id ||
                event.ports.length !== 1) return;
            if (!current()) return cancel();
            port = event.ports[0];
            port.onmessageerror = cancel;
            port.onmessage = ({ data }) => {
              if (ended || !current()) return cancel();
              if (!sent && data?.type === 'ready') {
                sent = true;
                port.postMessage({ type: 'apply', shipping });
              } else finish(sent && data?.type === 'applied', data?.reason, data?.binding);
            };
            port.postMessage({ type: 'verify', proof, ...(fillBlank&&confirmedGuest&&/^\/online-store\/cart\/?$/.test(location.pathname)?{orderEmail:email.trim()}:{}), applyBilling:applyBilling===true&&!!shipping&&fillBlank, replaceRemembered:replaceRemembered===true&&!!shipping&&fillBlank, guest:confirmedGuest && /^\/online-store\/cart\/?$/.test(location.pathname) });
          }
          const timer = setTimeout(cancel, 15000);
          if (!current()) return cancel();
          addEventListener('message', receive);
          addEventListener('pagehide', cancel, { once: true });
          frame.addEventListener('load', cancel, { once: true });
          try { target.postMessage({ type: protocol, id }, storeOrigin); }
          catch { cancel(); }
        });
      } finally { pending.delete(frame); }
    }
  };
}
