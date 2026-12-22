# Private Checkout Testing

Version 1.20.0 is for the private customer accounts project only. The Chrome preview still uses the existing storefront cart. Do not submit a purchase. No live Ecwid setting, payment method, production table or Wix script is changed by this release.

## What The Server Enforces

Apply `checkout-staging.sql` once after `address-confirmation.sql` in the dedicated preview project. The two invoker functions in the public API require the authenticated role. Their private implementations derive the member from the verified Supabase request and check the active session, confirmation, email, profile, saved address ownership, revision, phone and unit confirmation.

The preview asks for an authorization after matching the shopping cart and before continuing. Only one ticket is current per login session. A new checkout replaces it. Each stage rechecks the member, ticket, delivery record and two cart comparisons. The ticket expires after 30 minutes independently of the login. Expired rows are cleared on subsequent successful starts. Tickets stay in the extension and the private database. The iframe receives neither a Magma access token nor a ticket.

## Store Boundary

The comparisons identify changes in the browser. They cannot prove a store accepted an authenticated session. The public checkout functions never create an order, grant Ecwid access or authorize payment. Ecwid checkout outside this preview is unaffected.

The private test-app table is empty. The private test consumer has no client grants. It is a single-use database check for a future trusted adapter, not an Ecwid webhook. A test store ID cannot be the live ID. Do not expose the consumer over HTTP or trust browser-supplied customer, SSO, cart or store claims. Do not add a production ID or reuse production customer links.

Before any rollout, obtain confirmation of a supported, server-enforced pre-order and pre-payment check for the actual Wix integration, including native sign-in, direct links, repeat orders, instant site, recovered carts and express payment routes. Verify an independently authenticated current SSO identity, cart and contact through a trusted integration. If any path permits a guest or native-only shopper, keep rollout blocked. A notification after an order is created cannot prevent that order.

## Regression Tests

Run `python test_checkout_staging.py` to generate the SQL test. Execute the output as one transaction on a staging database with the Supabase Auth helpers. It creates isolated fictional fixtures, checks permission boundaries, revoked sessions, stale addresses, changed carts and one-time consumption, and rolls back. The test does not insert into Auth or read customer rows.

Build with `sh build-preview.sh`. Run `python test_direct_delivery.py`, `python test_preview.py`, `python test_return_cart.py`, `python test_fusion_cart.py`, `python test_checkout_responsive.py` and `npm test`. Browser tests use synthetic accounts and simulated storefront and RPC responses. They do not verify provider-side order rejection.
