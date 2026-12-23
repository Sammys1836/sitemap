# Private Checkout Testing

Version 1.21.0 is for the private customer accounts project only. The Chrome preview still uses the existing storefront cart. Do not submit a purchase. No live Ecwid setting, payment method, production table or Wix script is changed by this release.

## What The Server Enforces

Apply `checkout-staging.sql` once after `address-confirmation.sql` in the dedicated preview project. The two invoker functions in the public API require the authenticated role. Their private implementations derive the member from the verified Supabase request and check the active session, confirmation, email, profile, saved address ownership, revision, phone and unit confirmation.

The preview asks for an authorization after matching the shopping cart and before continuing. Only one ticket is current per login session. A new checkout replaces it. Each stage rechecks the member, ticket, delivery record and two cart comparisons. The ticket expires after 30 minutes independently of the login. Expired rows are cleared on subsequent successful starts. Tickets stay in the extension and the private database. The iframe receives neither a Magma access token nor a ticket.

## Account Preferences And Saved Addresses

Apply `loyalty-preview.sql` once to the private account project. The preference is off by default and is tied to the member and verified email. Only an explicit save in Account Details changes it. A failed read offers a retry there and defaults to no marketing in checkout. The account service sends no subscriber exports. The cart checks the setting again at handoff and uses the existing optional control for the verified member only. Required agreements stay separate.

An exact match of both saved street lines joined with a space can be split back into two inputs. The extension verifies the remaining fields, account and cart before continuing to Shipping Method. It never infers a unit from a number or marks a unit address as having no unit. Editing, a conflicting address, an unrecognized control or a validation error stops automatic advancement.

## Store Boundary

The comparisons identify changes in the browser. They cannot prove a store accepted an authenticated session. The public checkout functions never create an order, grant Ecwid access or authorize payment. Ecwid checkout outside this preview is unaffected.

The private test-app table is empty. The private test consumer has no client grants. It is a single-use database check for a future trusted adapter, not an Ecwid webhook. A test store ID cannot be the live ID. Do not expose the consumer over HTTP or trust browser-supplied customer, SSO, cart or store claims. Do not add a production ID or reuse production customer links.

Before any rollout, obtain confirmation of a supported, server-enforced pre-order and pre-payment check for the actual Wix integration, including native sign-in, direct links, repeat orders, instant site, recovered carts and express payment routes. Verify an independently authenticated current SSO identity, cart and contact through a trusted integration. If any path permits a guest or native-only shopper, keep rollout blocked. A notification after an order is created cannot prevent that order.

## Regression Tests

Run `python test_checkout_staging.py` to generate the SQL test. Execute the output as one transaction on a staging database with the Supabase Auth helpers. It creates isolated fictional fixtures, checks permission boundaries, revoked sessions, stale addresses, changed carts and one-time consumption, and rolls back. The test does not insert into Auth or read customer rows.

Build with `sh build-preview.sh`. Run `python test_signup_case.py`, `python test_loyalty.py`, `python test_direct_delivery.py`, `python test_preview.py`, `python test_return_cart.py`, `python test_fusion_cart.py`, `python test_checkout_responsive.py` and `npm test`. Browser tests use synthetic accounts and simulated storefront and RPC responses. They do not verify provider-side order rejection.

## Private Test Store And Payment Checks

Apply checkout-monitor.sql then checkout-binding.sql after checkout-staging.sql in the private database only. Neither script registers an app or adds a public endpoint. The test store must differ from production. The live store ID is explicitly rejected.

After a trusted adapter verifies the current Ecwid SSO subject and store customer independently, bind_subject checks the active Magma session and profile. A conflicting ID requires review. start_attempt consumes one valid cart ticket for that customer and returns a correlation ID. Use the final positive amount in cents from the trusted order calculation. Zero totals and offline payments require a separate policy.

Ingest authenticated provider events only, with stable event IDs and one reference per charge or order. Verify each store, payment and delivery source independently. Treat conflicting replays as incidents. Delivery evidence must identify the matching paid order. Reconcile against independent settlement and store exports to catch dropped events. Review with SELECT * FROM checkout_staging.alerts. The view has no schedule or delivery channel. An empty view without connected feeds is not evidence of healthy payments.

Release remains blocked pending development store provisioning, trusted SSO and enforcement on all entry points, event adapters, alert delivery and a real Wix integration outside the Chrome extension. Confirm success, cancellation, decline and retry, customer and staff receipt, account history, age gate and a physical phone. Do not enable live test writes. Keep the existing storefront as the rollback target.
