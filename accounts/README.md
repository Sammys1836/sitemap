# Magma customer accounts – staging only

The live store does not load this branch. The account code targets the dedicated customer project idvyepvlxvipngpxkpox. Keep this separate from SEO. No Ecwid customer import, automatic email match, checkout submission or payment changes are included.

## What is ready

- The customer database has the migrations in auth/throttle.sql and auth/schema.sql. The deployed username-login and order-history functions are in auth/login and auth/order-history. The browser knows only the publishable key.
- The login endpoint is public by design. It limits attempts, resolves a username privately and exchanges a password through Supabase Auth. It returns a session only after verifying the user's own profile. The orders endpoint verifies the bearer token, active session and store binding itself. Both functions run with gateway JWT verification disabled.
- Registration confirms an email once, then completes the profile. Usernames are unique, lowercase and editable. Passwords never enter profile records. Recovery and Google use PKCE. Only the temporary verifier is shared between tabs. Sessions are scoped to a tab.
- auth/customer-account.js is an inert browser bundle. Serve it from the trusted parent page on https://www.magmahookah.com/online-store/account only. Call MagmaAccounts.mountOnWix(host, frame, products) with an empty dedicated host above the existing store, the direct Wix Ecwid iframe and an optional product ID to metadata map. Dispose the returned controller on route teardown. Keep passwords and tokens out of all frames. The frame script on this branch includes the Ecwid dashboard, cart picker, ecwid/session-frame.js and ecwid/checkout-frame.js. A shipping address can be applied only after an explicit confirmation to a nonempty cart and a matching authenticated Ecwid store and cart email. Use two-letter state codes for US and Canada.
- Native orders, Buy Again and Store Favorites use the existing authenticated Ecwid session. The separate account wishlist API is exposed as controller.favorite(productId, saved). Existing catalog hearts still use Ecwid. Neither favorites nor orders have been imported. Automatic cross-site sign-on is not enabled.

## Before enabling on Wix

1. Configure Supabase Auth's site URL and allow the exact account redirect. Configure a verified store sender for confirmations, resets and email changes. Keep confirmations enabled. Review password requirements on the server, sender limits, redirect handling, and bot protection. The UI requests 12 characters for new passwords.
2. Configure Google OAuth as a web application with origin https://www.magmahookah.com and redirect https://idvyepvlxvipngpxkpox.supabase.co/auth/v1/callback. Enter provider credentials only in Supabase Auth. Use only openid, email and profile. Leave it disabled until tested.
3. For integrated order summaries configure the read-only customer and order credential ECWID_READ_TOKEN as an Edge Function secret. Populate ecwid_links only through a trusted process that independently verifies both accounts and the Ecwid customer ID. The service never assumes that an email alone proves ownership. Until then the account uses the native order history. Establish the store's supported SSO or migration route before retiring native sign-in. Keep guest access and existing orders available.
4. Connect the first-party account host in an unpublished Wix preview with the corresponding store-frame version. Test registration, confirmation, recovery, sign-out, returning accounts, order ownership and addresses with controlled accounts on phone and desktop. Verify header navigation and cart, age verification, delivery rules and Buy Again. Do not publish until the owner approves. To roll back remove the parent mount and revert the storefront script as a pair. Leave data intact.

## Local checks

From accounts/auth run npm ci, npm run build, npm test under Node 24. With Python Playwright and Chromium run python test_client.py, python test_site.py and python ../ecwid/test_checkout.py. The browser tests use intercepted local fixtures. The SQL test files are for a disposable database with Supabase Auth fixtures only.
