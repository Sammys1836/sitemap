MagmaHookah.com | Private Account Preview

This desktop Chrome preview uses the real Magma Customer Accounts service.
Choose a Google test account. Signing in may create a real customer record.
Use a dedicated test account. Do not enter payment details. Only the server-approved pilot can attempt Ecwid single sign-on.
The live site is unchanged. Only a browser with this extension sees the panel.

If upgrading, replace the contents of the same unpacked folder, click Reload on the extension and refresh open store tabs. Keep only one preview enabled.

For first installation
1. Disable older preview extensions. Unzip the package. Open chrome://extensions in Chrome on your Mac.
2. Turn on Developer mode. Choose Load unpacked and select the folder containing manifest.json.
3. Open https://www.magmahookah.com/online-store/account directly in a fresh tab.
4. Look for Private Preview · 1.17.5. Click Continue with Google. Choose your test account.
5. After Google returns, look for Step 1 · Account Details or My Account.
6. Sign out after testing. Remove MagmaHookah Account Preview from chrome://extensions and restore the previous Developer mode setting.

Your account stays signed in across normal tabs and browser restarts in this Chrome profile. Use Sign Out before leaving a shared computer. Signing out clears this profile's saved session. A revoked or expired session or removing the extension can require sign-in again. The Ecwid store session is separate.
This extension also runs in the embedded Wix Ecwid store frame. My Orders and My Wishlist stay in the Magma dashboard. The sign-in flow redirects through Supabase to Google.

New profiles can save a default shipping address or choose Skip For Now.
Existing profiles without addresses can select Preview Shipping Step on the dashboard.
Your account photo and wishlist are saved to your profile. Choose your photo again if it was saved only in an older extension. Use My Orders to save products to My Wishlist. Store Favorites remains separate until store integration is complete. Open a product to check current pricing, options and availability. Google pictures require a Google identity that supplies a photo.

Check The Mobile Layout
In desktop Chrome, open Developer Tools and toggle the device toolbar. Select a phone and refresh the page so Wix serves its mobile layout. Check portrait and landscape. The desktop extension does not install on an iPhone.

Shopping Cart Preview · 1.17.5
Replace the contents of the existing unpacked folder, including preview.js, fusion-cart.js and store-fit.js. Reload the extension, then refresh any open store tabs. Use a dedicated test profile. Cart and address changes can affect your real cart.
1. Save a default address in My Account. Add a product to your cart.
2. Open https://www.magmahookah.com/online-store/cart. Review Ship To or select another address. Enter At Checkout keeps the store's existing delivery details for manual review.
3. Review any required confirmations. Guest Checkout shows Edit Email for a remembered address. Sign In opens the MagmaHookah account page. Guests without an email enter one for order updates. A verified sign-in supplies it automatically, even without a saved address. The promotions checkbox is optional and remains under your control. Resolve any conflicting cart or store identity before proceeding.
4. Click Continue To Checkout once. The preview transfers the selected address if applicable. Required checks still apply. Continue To Checkout does not submit an order, select shipping or change consent.
5. Review Delivery Details and Shipping Method. Only correct missing or inaccurate details. If the unit number is blank, enter it or confirm there is no unit. A matching verified handoff hides the completed email step. A page reload may show a compact Order Updates row. Expand it to review or correct the email. Stop before paying. Check that returning to the cart shows Fusion. The theme also covers the store Payment and Order Confirmation screens. Bankful controls its separate payment window.
6. Sign out, reload the cart, and check that the greeting and saved shipping address are gone. A remembered order email is separate from being signed in. These changes only affect browsers running this extension.
