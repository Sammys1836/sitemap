MagmaHookah.com | Private Account Preview

This desktop Chrome preview uses the real Magma Customer Accounts service.
The test authorization runs in the private backend. The Ecwid cart still belongs to the live store. Stop before payment.
Choose a Google test account. Signing in may create a real customer record.
Use a dedicated test account. Do not enter payment details. Only the server-approved pilot can attempt Ecwid single sign-on.
The live site is unchanged. Only a browser with this extension sees the panel.

If upgrading, replace the contents of the same unpacked folder, click Reload on the extension and refresh open store tabs. Keep only one preview enabled.

For first installation
1. Disable older preview extensions. Unzip the package. Open chrome://extensions in Chrome on your Mac.
2. Turn on Developer mode. Choose Load unpacked and select the folder containing manifest.json.
3. Open https://www.magmahookah.com/online-store/account directly in a fresh tab.
4. Look for Private Preview · 1.22.9. Click Continue with Google. Choose your test account.
5. After Google returns, look for Step 1 · Account Details or My Account.
6. Sign out after testing. Remove MagmaHookah Account Preview from chrome://extensions and restore the previous Developer mode setting.

Your account stays signed in across normal tabs and browser restarts in this Chrome profile. Use Sign Out before leaving a shared computer. Signing out clears this profile's saved session. A revoked or expired session or removing the extension can require sign-in again. The Ecwid store session is separate.
This extension also runs in the embedded Wix Ecwid store frame. My Orders and My Wishlist stay in the Magma dashboard. The sign-in flow redirects through Supabase to Google.

After email registration, use Check Your Inbox to finish verification. To return later, choose Create Account and Resume Account Setup. Names and shipping details are formatted during setup and editing.
My Account → Account Details → Loyalty & Promotions stores an optional email preference. It starts off for new members. Saving only records the choice in the private account service. The preview uses it at verified checkout. It does not send campaigns or sync mailing lists.
New profiles can save a default shipping address or choose Skip For Now.
Existing profiles without addresses can select Preview Shipping Step on the dashboard.
Your account photo and wishlist are saved to your profile. Choose your photo again if it was saved only in an older extension. Use My Orders to save products to My Wishlist. Store Favorites remains separate until store integration is complete. Open a product to check current pricing, options and availability. Google pictures require a Google identity that supplies a photo.

Check The Mobile Layout
In desktop Chrome, open Developer Tools and toggle the device toolbar. Select a phone and refresh the page so Wix serves its mobile layout. Check portrait and landscape. The desktop extension does not install on an iPhone.

Private Checkout Checks
The Magma server checks your active login, saved address and cart when you continue. It checks again as the preview moves between checkout steps. An Ecwid login alone cannot pass the Magma check. Keep the preview in one checkout tab. Starting another checkout replaces the previous approval in the same login session. After 30 minutes, return to the cart and continue again. You can stay signed in.

Shopping Cart Preview · 1.22.9
Start a fresh checkout from Cart after upgrading. Selecting Use This Address sets both shipping and initial billing. At Payment, the preview checks the initial billing details and can activate Use shipping address once. Use Other Address to edit billing after the check. If verification fails, Retry Billing Check repeats verification without submitting payment. If still blocked, note the check that failed and return to the cart.
 
US and Canadian shipping addresses require a 10-digit phone number with area code. A leading country code of 1 is accepted. Correct older entries in My Account → Addresses. The preview checks for a conflicting billing name when the store supplies it. Verify the name again on Bankful. Stop before entering payment details.
Replace all files in the same unpacked folder. Reload the extension and refresh open store tabs. Use a dedicated test profile. Cart and address changes can affect your real cart.

1. Open https://www.magmahookah.com/online-store/cart with a test item. While signed out, quantity, removal, promo code and shopping controls remain available. The cart offers Sign In To Checkout and Create Account. The store’s previous contact and delivery details stay hidden.
2. Both links open MagmaHookah accounts. Finish signing in or setting up the account to return to the cart. A verification link opened in a separate tab can finish on My Account. Reopen your cart there.
3. Review Ship To. Use Edit to select another saved address or Manage Addresses to make changes. Add an address in My Account if you do not have one. An older address without a recorded no-unit confirmation needs a single confirmation. Each new location with an empty unit field needs its own confirmation.
4. Press Continue To Checkout. Each fresh checkout starts billing with the selected shipping details. Review the name, phone and billing address at Payment and edit them there if necessary. If billing fails to update, the preview stops at the cart. The preview checks the account, cart, email and delivery details. An unchanged, complete, confirmed address advances to Shipping Method. A unit combined with the street is separated only when it matches your saved address. Choose a rate yourself. Edit can reopen delivery details. Validation errors, missing fields and unexpected store controls may require review.
5. If the store has another active customer, checkout stops before transferring the address. If you opened a direct checkout link without reviewing the current cart, return to the cart first.
6. Stop before paying. Age verification, required agreements, delivery rates and payment remain separate. The preview never chooses a rate, pays or places an order.
7. Sign out. Confirm that no saved contact or delivery details show on the cart or active checkout. An open checkout in another tab should require sign-in again.

This preview changes the experience only in the Chrome profile running it. Ecwid continues to process the order and may retain information in its own cart. This extension does not change production store access rules. Before launch, enforce membership on the store side and validate the payment handoff with an approved test order.

Automatic Customer Matching · Private Preview
Complete the profile after confirming your email or returning from Google. A private matching request uses your verified account. The same check runs when a signed-in customer opens the cart or returns to My Account. The latest check may be reused for 60 seconds. No additional prompt is needed.

An exact, unique match is recorded privately after checking the customer ID and email a second time. A missing customer stays pending until a later visit finds a record. A conflict requires review. Saving this match does not create an Ecwid customer, grant access to historical orders or start an Ecwid login. An existing verified link keeps working.

Returning From Payment
A blocked payment form can return a signed-in member to the cart automatically. If the return cannot be verified, use Back To Cart to review your items. Check My Orders before retrying an interrupted payment. Never submit payment twice.

Launch Status · Hold
This package is for private testing. It adds an early loading screen for the account and checkout routes. On refresh the browser can retry a missing verification receiver. It never retries an order or payment. Order history still requires a verified customer link. The separate sign-on pilot remains restricted to approved testers.

Before Launch
• Test two brand-new customers, one by email and one by Google, on desktop and an actual phone. Include verification, saved address with a unit, confirmed no unit, switching accounts, refresh and return from payment.
• Check membership enforcement on direct store links and accelerated checkout routes without the extension. Confirm no guest checkout or separate store login.
• Use an approved payment test environment. Verify exactly one order per successful payment, the amount and items, a matching customer, receipt, staff notification and My Orders. Check declined, cancelled, timed-out and interrupted payments, duplicate clicks and delayed callbacks. Do not resubmit a payment while its outcome is unknown.
• Reconcile payment and order records independently of the customer's browser. Alert staff for captured payments with no matching order, duplicates, amount mismatches, missing confirmations and stalled checkout traffic. Test the alert destination with a simulated failure before enabling real sales.
